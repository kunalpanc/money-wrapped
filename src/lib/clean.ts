import { identifyMerchant } from './merchant'
import type { RawTxn, Txn } from './types'

/**
 * What kind of transaction is this?
 * Only "spend" (and refunds we can match to a merchant) count toward your Wrapped.
 */
export type Kind = 'spend' | 'refund' | 'payment' | 'transfer' | 'income' | 'fee' | 'cash'

// Words that tell us what a transaction is. Checked against the uppercase description.
const RULES: { kind: Kind; re: RegExp; moneyInOnly?: boolean }[] = [
  {
    // Paying off a credit card or loan. Excluded so card spending isn't counted twice.
    kind: 'payment',
    re: /PAYMENT THANK YOU|PAYMENT - THANK YOU|THANK YOU FOR (YOUR )?PAYMENT|AUTOPAY|AUTO PAY|AUTOMATIC PAYMENT|\bE-?PAYMENT|MOBILE PA?YMT|MOBILE PAYMENT|ONLINE PAYMENT|INTERNET PAYMENT|DIRECTPAY|CRD PMT|CARD PMT|CREDIT CARD PAYMENT|CREDIT CRD|CRCARDPMT|PAYMENT TO .*CARD|CARD PAYMENT|APPLECARD GSBANK|GSBANK PAYMENT|AMEX EPAYMENT|AMERICAN EXPRESS ACH|CAPITAL ONE .*(PMT|PYMT)|CREDIT CARD BILL PAYMENT|DISCOVER E-PAYMENT|CITI (CARD|AUTOPAY)|BARCLAYCARD|SYNCHRONY|LOAN PMT|LOAN PAYMENT|STUDENT LN|NAVIENT|NELNET|MOHELA|SALLIE MAE|AIDVANTAGE|MORTGAGE|AFFIRM|KLARNA|AFTERPAY/,
  },
  {
    // Paychecks, interest, rewards. Only checked for money coming in.
    kind: 'income',
    moneyInOnly: true,
    re: /PAYROLL|DIRECT DEP|DIR DEP|SALARY|INTEREST (EARNED|PAID|PAYMENT)|DIVIDEND|TAX REF|IRS TREAS|CASHBACK|CASH BACK|REWARD|DAILY CASH|STATEMENT CREDIT|STMT CRDT|MOBILE DEPOSIT|ATM DEPOSIT/,
  },
  {
    // Moving money between your own accounts, to friends, or into investments.
    kind: 'transfer',
    re: /TRANSFER|XFER|ZELLE|VENMO|CASH APP|SQUARE CASH|PAYPAL INST|WIRE (TYPE|OUT|IN)|ROBINHOOD|VANGUARD|FIDELITY|SCHWAB|COINBASE|BETTERMENT|WEALTHFRONT|ACORNS|STASH|E\*TRADE|ETRADE|SAVINGS|WITHDRAWAL TO/,
  },
  {
    // Interest and bank fees. Left out of Wrapped: we don't joke about these.
    kind: 'fee',
    re: /INTEREST CHARGE|PURCHASE INTEREST|FINANCE CHARGE|LATE FEE|ANNUAL (MEMBERSHIP )?FEE|OVERDRAFT|NSF FEE|RETURNED ITEM|MONTHLY (SERVICE|MAINTENANCE) FEE|SERVICE CHARGE|FOREIGN TRANSACTION FEE|ATM FEE/,
  },
  { kind: 'cash', re: /\bATM\b|CASH WITHDRAWAL|WITHDRWL/ },
]

/** Bank "Type" column values that settle the question on their own. */
const TYPE_HINTS: [RegExp, Kind][] = [
  [/^payment$/i, 'payment'],
  [/^(return|refund|credit)$/i, 'refund'],
  [/^(fee|interest|adjustment)$/i, 'fee'],
  [/daily cash/i, 'income'],
  [/^loan_pmt$/i, 'payment'],
  [/^acct_xfer$|^quickpay/i, 'transfer'],
  [/^atm$/i, 'cash'],
]

export function classify(t: RawTxn): Kind {
  const desc = t.description.toUpperCase()
  if (t.bankType) for (const [re, kind] of TYPE_HINTS) if (re.test(t.bankType.trim())) return kind
  if (/^payments?( and credits)?$|^payment\/credit$/i.test(t.bankCategory ?? '') && /PAY|PMT|PYMT/.test(desc)) return 'payment'
  for (const { kind, re, moneyInOnly } of RULES) {
    if (moneyInOnly && t.amount > 0) continue
    if (re.test(desc)) return kind
  }
  if (t.amount > 0) return 'spend'
  // Money coming in that isn't a payment, transfer or paycheck.
  if (/REFUND|RETURN|REVERSAL|CREDIT VOUCHER/.test(desc)) return 'refund'
  // On a card, money in is almost always a merchant refund. On a bank account, only if it looks like a store.
  if (t.accountKind === 'card') return 'refund'
  return identifyMerchant(t.description, t.merchantHint).known ? 'refund' : 'income'
}

export interface CleanSummary {
  /** Purchases kept (not counting refunds). */
  purchases: number
  refunds: number
  firstDate: string | null
  lastDate: string | null
  /** Total spent, after subtracting matched refunds. */
  total: number
  skipped: {
    otherYears: number
    duplicates: number
    payments: number
    transfers: number
    income: number
    fees: number
    cash: number
    /** Refunds we couldn't match to anything you bought this year. */
    unmatchedRefunds: number
  }
}

export interface CleanResult { txns: Txn[]; summary: CleanSummary }

const dupKey = (t: RawTxn) => `${t.date}|${t.amount}|${t.description.toUpperCase().replace(/\s+/g, ' ')}`

/**
 * Removes duplicates caused by uploading the same or overlapping files.
 * Two identical rows in ONE file are kept (you really can buy two coffees). But if the same row
 * appears in two files, we keep only as many copies as the file with the most of them.
 */
export function removeDuplicates(raw: RawTxn[]): { kept: RawTxn[]; removed: number } {
  const perFile = new Map<string, Map<string, number>>()
  for (const t of raw) {
    const k = dupKey(t)
    const m = perFile.get(k) ?? new Map<string, number>()
    m.set(t.fileId, (m.get(t.fileId) ?? 0) + 1)
    perFile.set(k, m)
  }
  const allowed = new Map<string, number>()
  for (const [k, m] of perFile) allowed.set(k, Math.max(...m.values()))
  const kept: RawTxn[] = []
  for (const t of raw) {
    const k = dupKey(t)
    const left = allowed.get(k)!
    if (left > 0) {
      kept.push(t)
      allowed.set(k, left - 1)
    }
  }
  return { kept, removed: raw.length - kept.length }
}

const round2 = (n: number) => Math.round(n * 100) / 100

/** Takes every row from every file and returns only this year's spending, cleaned up. */
export function cleanTransactions(raw: RawTxn[], year: number): CleanResult {
  const skipped: CleanSummary['skipped'] = { otherYears: 0, duplicates: 0, payments: 0, transfers: 0, income: 0, fees: 0, cash: 0, unmatchedRefunds: 0 }

  const inYear = raw.filter((t) => t.date.startsWith(`${year}-`))
  skipped.otherYears = raw.length - inYear.length

  const { kept, removed } = removeDuplicates(inYear)
  skipped.duplicates = removed

  const spends: Txn[] = []
  const refunds: Txn[] = []
  kept.forEach((t, i) => {
    const kind = classify(t)
    switch (kind) {
      case 'payment': skipped.payments++; return
      case 'transfer': skipped.transfers++; return
      case 'income': skipped.income++; return
      case 'fee': skipped.fees++; return
      case 'cash': skipped.cash++; return
    }
    const m = identifyMerchant(t.description, t.merchantHint, t.bankCategory)
    const txn: Txn = {
      id: `${t.fileId}:${i}`,
      date: t.date,
      amount: kind === 'refund' ? -Math.abs(t.amount) : Math.abs(t.amount),
      merchant: m.name,
      category: m.category,
      description: t.description,
      fileId: t.fileId,
    }
    ;(kind === 'refund' ? refunds : spends).push(txn)
  })

  // Keep a refund only if you bought from that merchant this year; it's subtracted from that merchant.
  const spentAt = new Map<string, Txn>()
  for (const s of spends) spentAt.set(s.merchant, s)
  const matched: Txn[] = []
  for (const r of refunds) {
    const purchase = spentAt.get(r.merchant)
    if (purchase) matched.push({ ...r, category: purchase.category })
    else skipped.unmatchedRefunds++
  }

  const txns = [...spends, ...matched].sort((a, b) => a.date.localeCompare(b.date))
  const dates = spends.map((t) => t.date).sort()
  return {
    txns,
    summary: {
      purchases: spends.length,
      refunds: matched.length,
      firstDate: dates[0] ?? null,
      lastDate: dates[dates.length - 1] ?? null,
      total: round2(txns.reduce((sum, t) => sum + t.amount, 0)),
      skipped,
    },
  }
}
