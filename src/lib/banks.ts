import type { AccountKind, ColumnMapping } from './types'
import { normalizeHeader, parseAmount, parseDate } from './values'

/**
 * Known bank CSV formats.
 *
 * Header names are written in "normalized" form: lowercase, punctuation turned into
 * spaces. So "Trans. Date" is written "trans date" and "Amount (USD)" is "amount usd".
 *
 * ⚠️ These are our best guesses from public info. See PROGRESS.md "Unsure about" list.
 */
export interface BankProfile {
  id: string
  label: string
  accountKind: AccountKind
  /** Every one of these headers must be present. */
  columns: {
    date: string
    description: string
    merchant?: string
    category?: string
    type?: string
    amount?: string
    debit?: string
    credit?: string
  }
  amountMode: ColumnMapping['amountMode']
  purchasesAre?: 'negative' | 'positive'
  /** Extra headers that must be present for this profile to win (helps tell banks apart). */
  alsoRequires?: string[]
}

export const BANK_PROFILES: BankProfile[] = [
  {
    id: 'chase-card', label: 'Chase credit card', accountKind: 'card',
    columns: { date: 'transaction date', description: 'description', category: 'category', type: 'type', amount: 'amount' },
    alsoRequires: ['post date'],
    amountMode: 'single', purchasesAre: 'negative',
  },
  {
    id: 'chase-checking', label: 'Chase checking', accountKind: 'bank',
    columns: { date: 'posting date', description: 'description', type: 'type', amount: 'amount' },
    alsoRequires: ['details', 'balance'],
    amountMode: 'single', purchasesAre: 'negative',
  },
  {
    id: 'bofa-checking', label: 'Bank of America checking', accountKind: 'bank',
    columns: { date: 'date', description: 'description', amount: 'amount' },
    alsoRequires: ['running bal'],
    amountMode: 'single', purchasesAre: 'negative',
  },
  {
    id: 'bofa-card', label: 'Bank of America credit card', accountKind: 'card',
    columns: { date: 'posted date', description: 'payee', amount: 'amount' },
    alsoRequires: ['reference number'],
    amountMode: 'single', purchasesAre: 'negative',
  },
  {
    id: 'capone-card', label: 'Capital One credit card', accountKind: 'card',
    columns: { date: 'transaction date', description: 'description', category: 'category', debit: 'debit', credit: 'credit' },
    alsoRequires: ['card no'],
    amountMode: 'split',
  },
  {
    id: 'capone-360', label: 'Capital One 360', accountKind: 'bank',
    columns: { date: 'transaction date', description: 'transaction description', type: 'transaction type', amount: 'transaction amount' },
    amountMode: 'typed',
  },
  {
    id: 'discover', label: 'Discover card', accountKind: 'card',
    columns: { date: 'trans date', description: 'description', category: 'category', amount: 'amount' },
    amountMode: 'single', purchasesAre: 'positive',
  },
  {
    id: 'amex', label: 'American Express', accountKind: 'card',
    columns: { date: 'date', description: 'description', amount: 'amount' },
    alsoRequires: ['card member'],
    amountMode: 'single', purchasesAre: 'positive',
  },
  {
    id: 'amex-extended', label: 'American Express', accountKind: 'card',
    columns: { date: 'date', description: 'description', amount: 'amount', category: 'category' },
    alsoRequires: ['extended details'],
    amountMode: 'single', purchasesAre: 'positive',
  },
  {
    id: 'apple-card', label: 'Apple Card', accountKind: 'card',
    columns: { date: 'transaction date', description: 'description', merchant: 'merchant', category: 'category', type: 'type', amount: 'amount usd' },
    alsoRequires: ['clearing date'],
    amountMode: 'single', purchasesAre: 'positive',
  },
]

/** How many rows at the top of a file we search for the header row. */
const HEADER_SEARCH_ROWS = 30

export interface Detection {
  bankId: string
  label: string
  accountKind: AccountKind
  mapping: ColumnMapping
  /** true when we matched a known bank. false when we guessed from column names. */
  confident: boolean
}

function profileMapping(p: BankProfile, headerRow: number, headers: string[]): ColumnMapping | null {
  const need = [...Object.values(p.columns), ...(p.alsoRequires ?? [])]
  if (!need.every((h) => headers.includes(h))) return null
  const col = (name?: string) => (name ? headers.indexOf(name) : undefined)
  return {
    headerRow,
    date: col(p.columns.date)!,
    description: col(p.columns.description)!,
    merchant: col(p.columns.merchant),
    category: col(p.columns.category),
    type: col(p.columns.type),
    amount: col(p.columns.amount),
    debit: col(p.columns.debit),
    credit: col(p.columns.credit),
    amountMode: p.amountMode,
    purchasesAre: p.purchasesAre,
  }
}

/** Wells Fargo files have no header: date, amount, "*", check number, description. */
function looksLikeWellsFargo(rows: string[][]): boolean {
  const sample = rows.slice(0, 5)
  return sample.length > 0 && sample.every((r) =>
    r.length === 5 && r[2].trim() === '*' && parseDate(r[0]) !== null && parseAmount(r[1]) !== null)
}

// Common alternate names for each column, best first. Used when we don't know the bank.
export const HEADER_ALIASES = {
  date: ['transaction date', 'trans date', 'date', 'posting date', 'posted date', 'post date', 'posted', 'transaction posted date', 'effective date', 'booking date'],
  description: ['description', 'transaction description', 'original description', 'payee', 'merchant', 'merchant name', 'name', 'memo', 'narrative', 'transaction', 'details'],
  amount: ['amount', 'transaction amount', 'amount usd', 'amt', 'value'],
  debit: ['debit', 'debits', 'withdrawal', 'withdrawals', 'debit amount', 'money out', 'outflow', 'paid out', 'charges'],
  credit: ['credit', 'credits', 'deposit', 'deposits', 'credit amount', 'money in', 'inflow', 'paid in', 'payments'],
  category: ['category', 'transaction category'],
}

function findAlias(headers: string[], names: string[]): number | undefined {
  for (const n of names) {
    const i = headers.indexOf(n)
    if (i >= 0) return i
  }
  return undefined
}

/** Looks at the numbers to guess whether purchases are negative or positive: purchases are usually the majority. */
export function guessPurchaseSign(rows: string[][], amountCol: number): 'negative' | 'positive' {
  let neg = 0
  let pos = 0
  for (const r of rows) {
    const a = parseAmount(r[amountCol])
    if (a == null || a === 0) continue
    if (a < 0) neg++
    else pos++
  }
  return neg > pos ? 'negative' : 'positive'
}

/** Best-effort mapping from column names when the bank isn't one we know. */
export function guessMapping(rows: string[][]): ColumnMapping | null {
  for (let i = 0; i < Math.min(rows.length, HEADER_SEARCH_ROWS); i++) {
    const headers = rows[i].map(normalizeHeader)
    const date = findAlias(headers, HEADER_ALIASES.date)
    const description = findAlias(headers, HEADER_ALIASES.description)
    if (date === undefined || description === undefined) continue
    const amount = findAlias(headers, HEADER_ALIASES.amount)
    const debit = findAlias(headers, HEADER_ALIASES.debit)
    const credit = findAlias(headers, HEADER_ALIASES.credit)
    const category = findAlias(headers, HEADER_ALIASES.category)
    const body = rows.slice(i + 1)
    if (debit !== undefined && credit !== undefined) {
      return { headerRow: i, date, description, category, amountMode: 'split', debit, credit }
    }
    if (amount !== undefined) {
      return { headerRow: i, date, description, category, amountMode: 'single', amount, purchasesAre: guessPurchaseSign(body, amount) }
    }
  }
  return null
}

/** Figures out which bank a file came from, and how to read its columns. */
export function detectBank(rows: string[][]): Detection | null {
  if (looksLikeWellsFargo(rows)) {
    return {
      bankId: 'wells-fargo', label: 'Wells Fargo', accountKind: 'bank', confident: true,
      mapping: { headerRow: -1, date: 0, amount: 1, description: 4, amountMode: 'single', purchasesAre: 'negative' },
    }
  }
  for (let i = 0; i < Math.min(rows.length, HEADER_SEARCH_ROWS); i++) {
    const headers = rows[i].map(normalizeHeader)
    for (const p of BANK_PROFILES) {
      const mapping = profileMapping(p, i, headers)
      if (mapping) return { bankId: p.id, label: p.label, accountKind: p.accountKind, mapping, confident: true }
    }
  }
  const guess = guessMapping(rows)
  if (guess) return { bankId: 'generic', label: 'Your bank', accountKind: 'unknown', mapping: guess, confident: false }
  return null
}
