import { BANK_CATEGORY_HINTS, GENERIC_WORDS, MERCHANTS, type Category } from '../data/merchants'

/** Uppercase, punctuation turned into single spaces: "Sq *Blue-Bottle #12" -> "SQ BLUE BOTTLE 12" */
export const spaced = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim()
/** Uppercase with only letters and digits: "DOORDASH*CHIPOTLE" -> "DOORDASHCHIPOTLE" */
export const compact = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '')

interface Rule { name: string; category: Category; keyword: string; whole: boolean; re?: RegExp }

/** Keywords this short must match a whole word. */
const WHOLE_WORD_MAX = 5

const RULES: Rule[] = Object.entries(MERCHANTS).flatMap(([category, lines]) =>
  lines.flatMap(([name, ...keywords]) =>
    keywords.map((k) => {
      const c = compact(k)
      const whole = c.length <= WHOLE_WORD_MAX
      return {
        name,
        category: category as Category,
        keyword: whole ? spaced(k) : c,
        whole,
        re: whole ? new RegExp(`(?:^| )${spaced(k)}(?= |$)`) : undefined,
      }
    }),
  ),
)

export interface KnownMerchant { name: string; category: Category }

/** Finds a merchant from our list inside a bank description, or null. */
export function findKnownMerchant(description: string): KnownMerchant | null {
  const sp = spaced(description)
  const cp = compact(description)
  let best: { rule: Rule; pos: number; len: number } | null = null
  for (const rule of RULES) {
    let pos: number
    if (rule.whole) {
      const m = rule.re!.exec(sp)
      if (!m) continue
      // convert the position in the spaced text to a position in the compact text
      pos = sp.slice(0, m.index).replace(/ /g, '').length
    } else {
      pos = cp.indexOf(rule.keyword)
      if (pos < 0) continue
    }
    const len = rule.keyword.replace(/ /g, '').length
    if (!best || pos < best.pos || (pos === best.pos && len > best.len)) best = { rule, pos, len }
  }
  return best ? { name: best.rule.name, category: best.rule.category } : null
}

// ---- Cleaning up names we don't know ------------------------------------------------

/** Junk banks put in front of the merchant name. Removed again and again until none are left. */
const PREFIXES: RegExp[] = [
  /^(PURCHASE|RECURRING PAYMENT|RECURRING PURCHASE) AUTHORIZED ON \d{1,2}\/\d{1,2}\s+/,
  /^CHECKCARD \d{4}\s+/,
  /^PURCHASE \d{4}\s+/,
  /^(POS PURCHASE|POS DEBIT|POS WITHDRAWAL|POS|DEBIT CARD PURCHASE|DEBIT CARD|DBT CRD \d+|DEBIT PURCHASE|CARD PURCHASE WITH PIN|CARD PURCHASE|VISA DDA PUR|PURCHASE)\s*[-:]?\s+/,
  /^(SQ|TST|SP|PP|PAYPAL|DD|IC|GOOGLE|GGL|APL|FS|PY|BT|EB|TM|WWW|SQU|CKO|LS|IN|SPO|PAR|TOAST)\s?\*\s*/,
  /^(SQ|TST)\s+/,
  /^APLPAY\s+/,
  /^GOOGLE PAY\s+/,
]

const US_STATES = new Set('AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC PR'.split(' '))
/** First words of two-word city names, so "SAN FRANCISCO CA" is removed whole. */
const CITY_FIRST_WORDS = new Set('SAN LOS LAS NEW SANTA SAINT ST FORT FT EL LA PALO SALT CEDAR GRAND COLORADO JERSEY OKLAHOMA KANSAS BATON CORPUS VIRGINIA LONG WEST EAST NORTH SOUTH'.split(' '))
const LOWER_WORDS = new Set(['and', 'of', 'the', 'at', 'on', 'in', 'for', 'a', 'de'])

function titleCase(s: string): string {
  return s
    .toLowerCase()
    .split(' ')
    .map((w, i) => (i > 0 && LOWER_WORDS.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(' ')
}

/**
 * Turns a messy bank description into a readable merchant name.
 * "SQ *BLUE BOTTLE COFFEE 1234 OAKLAND CA" -> "Blue Bottle Coffee"
 */
export function cleanMerchantName(description: string): string {
  let s = description.toUpperCase().trim()
  // Banks often pad with lots of spaces before the city or ID: keep only the first chunk.
  s = s.split(/\s{2,}/)[0]
  let prev
  do {
    prev = s
    for (const p of PREFIXES) s = s.replace(p, '')
  } while (s !== prev)
  // "MERCHANT*ORDERID" -> "MERCHANT"
  if (s.includes('*')) s = s.split('*')[0].trim() || s.split('*')[1].trim()
  s = s
    .replace(/\b(HTTPS?:\/\/)?(WWW\.)?[A-Z0-9-]+\.(COM|NET|ORG|CO|IO)(\/\S*)?/g, (m) => (s.indexOf(m) === 0 ? m.replace(/\.(COM|NET|ORG|CO|IO).*/, '') : ''))
    .replace(/\b\d{3}[-.]\d{3}[-.]\d{4}\b/g, ' ') // phone numbers
    .replace(/#\s*\d+/g, ' 0 ') // store numbers: becomes a digit word, so we cut there below
    .replace(/\b(INC|LLC|CORP|LTD)\b\.?/g, ' ')
    .replace(/[^A-Z0-9&' -]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

  let words = s.split(' ').filter(Boolean)
  // Cut at the first word with a digit in it (store number, date, reference), but never the first word.
  const cut = words.findIndex((w, i) => i > 0 && /\d/.test(w))
  if (cut > 0) words = words.slice(0, cut)
  // Drop "... CITY ST" endings.
  if (words.length >= 3 && US_STATES.has(words[words.length - 1])) {
    words.pop()
    if (words.length >= 3) {
      const city = words.pop()!
      if (words.length >= 2 && CITY_FIRST_WORDS.has(words[words.length - 1]) && city) words.pop()
    }
  }
  while (words.length > 1 && /^[-&]$/.test(words[words.length - 1])) words.pop()
  const name = titleCase(words.join(' ').trim())
  return name || titleCase(description.trim().slice(0, 40)) || 'Unknown'
}

export interface MerchantInfo { name: string; category: Category; known: boolean }

/** Works out the merchant name and category for one transaction. */
export function identifyMerchant(description: string, merchantHint?: string, bankCategory?: string): MerchantInfo {
  const known = findKnownMerchant(description) ?? (merchantHint ? findKnownMerchant(merchantHint) : null)
  if (known) return { ...known, known: true }

  const name = merchantHint?.trim() || cleanMerchantName(description)
  if (bankCategory) {
    for (const [re, category] of BANK_CATEGORY_HINTS) if (re.test(bankCategory)) return { name, category, known: false }
  }
  const words = spaced(name + ' ' + description)
  for (const [re, category] of GENERIC_WORDS) if (re.test(words)) return { name, category, known: false }
  return { name, category: 'Other', known: false }
}
