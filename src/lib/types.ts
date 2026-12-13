import type { Category } from '../data/merchants'

/** One row from a bank file, after we've figured out its columns. Nothing cleaned yet. */
export interface RawTxn {
  /** YYYY-MM-DD */
  date: string
  description: string
  /** Positive = money going out (a purchase). Negative = money coming in. */
  amount: number
  /** A clean merchant name some banks give us (Apple Card). */
  merchantHint?: string
  /** The bank's own category label, if the file has one. */
  bankCategory?: string
  /** The bank's own transaction type label (Sale, Payment, Return, ATM, ...). */
  bankType?: string
  /** Which uploaded file this came from. */
  fileId: string
  /** Is this file a credit card or a bank account? Affects how we read money coming in. */
  accountKind: AccountKind
}

export type AccountKind = 'card' | 'bank' | 'unknown'

/** A cleaned spending transaction, ready for stats. */
export interface Txn {
  id: string
  date: string
  /** Positive = spent. Negative = a refund we matched to a merchant you also bought from. */
  amount: number
  merchant: string
  category: Category
  description: string
  fileId: string
}

/** How to read the columns of a CSV. Column numbers start at 0. */
export interface ColumnMapping {
  /** Row number of the header row, or -1 if the file has no header row. */
  headerRow: number
  date: number
  description: number
  merchant?: number
  category?: number
  type?: number
  /**
   * single: one Amount column (purchasesAre says which sign a purchase has)
   * split:  separate Debit (money out) and Credit (money in) columns
   * typed:  amount is always positive, a Type column says Debit or Credit
   */
  amountMode: 'single' | 'split' | 'typed'
  amount?: number
  debit?: number
  credit?: number
  purchasesAre?: 'negative' | 'positive'
}
