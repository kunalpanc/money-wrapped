import Papa from 'papaparse'
import { detectBank, type Detection } from './banks'
import type { AccountKind, ColumnMapping, RawTxn } from './types'
import { parseAmount, parseDate } from './values'

/** Splits CSV text into rows of cells. Handles quotes, commas inside quotes, BOMs and blank lines. */
export function parseCsv(text: string): string[][] {
  const result = Papa.parse<string[]>(text.replace(/^﻿/, ''), { skipEmptyLines: 'greedy' })
  return result.data.filter((r) => r.some((c) => c.trim() !== ''))
}

/** Words in the Type column that mean "money went out" (Capital One 360 style). */
const TYPE_MONEY_OUT = /^(debit|withdrawal|dr)$/i

/** Turns CSV rows into transactions using a column mapping. Rows without a valid date or amount are skipped. */
export function applyMapping(rows: string[][], m: ColumnMapping, fileId: string, accountKind: AccountKind): RawTxn[] {
  const out: RawTxn[] = []
  for (const r of rows.slice(m.headerRow + 1)) {
    const date = parseDate(r[m.date])
    if (!date) continue
    let amount: number | null = null
    if (m.amountMode === 'single' && m.amount !== undefined) {
      const a = parseAmount(r[m.amount])
      if (a !== null) amount = m.purchasesAre === 'negative' ? -a : a
    } else if (m.amountMode === 'split' && m.debit !== undefined && m.credit !== undefined) {
      const d = parseAmount(r[m.debit])
      const c = parseAmount(r[m.credit])
      if (d) amount = Math.abs(d)
      else if (c) amount = -Math.abs(c)
      else if (d === 0 || c === 0) amount = 0
    } else if (m.amountMode === 'typed' && m.amount !== undefined && m.type !== undefined) {
      const a = parseAmount(r[m.amount])
      if (a !== null) amount = TYPE_MONEY_OUT.test((r[m.type] ?? '').trim()) ? Math.abs(a) : -Math.abs(a)
    }
    if (amount === null || amount === 0) continue
    const cell = (i?: number) => (i === undefined ? undefined : r[i]?.trim() || undefined)
    out.push({
      date,
      amount,
      description: (r[m.description] ?? '').trim(),
      merchantHint: cell(m.merchant),
      bankCategory: cell(m.category),
      bankType: m.amountMode === 'typed' ? undefined : cell(m.type),
      fileId,
      accountKind,
    })
  }
  return out
}

export type ImportResult =
  | { status: 'ok'; detection: Detection; rows: string[][]; txns: RawTxn[] }
  | { status: 'needs-mapping'; rows: string[][]; detection?: Detection }
  | { status: 'error'; message: string }

const WRONG_FILE_TYPES: [RegExp, string][] = [
  [/\.pdf$/i, 'This is a PDF statement. We need the CSV download instead (it looks like a spreadsheet). Check your bank’s “Download transactions” option.'],
  [/\.(xlsx|xls|numbers)$/i, 'This is a spreadsheet file, not a CSV. Open it and choose “Save as CSV”, or download the CSV version from your bank.'],
  [/\.(qfx|ofx|qbo|qif)$/i, 'This is a Quicken/QuickBooks file. Go back to your bank and choose the CSV option instead.'],
  [/\.(png|jpe?g|heic|gif|webp)$/i, 'This is a picture. We need the CSV file you download from your bank’s website.'],
]

/** Reads one file's text: works out the bank and turns it into transactions. */
export function importCsvText(text: string, fileName: string, fileId: string): ImportResult {
  for (const [re, message] of WRONG_FILE_TYPES) if (re.test(fileName)) return { status: 'error', message }
  if (text.startsWith('%PDF')) return { status: 'error', message: WRONG_FILE_TYPES[0][1] }
  if (text.startsWith('PK')) return { status: 'error', message: WRONG_FILE_TYPES[1][1] }
  if (!text.trim()) return { status: 'error', message: 'This file is empty. Try downloading it from your bank again.' }

  const rows = parseCsv(text)
  if (rows.length < 2) return { status: 'error', message: 'We couldn’t find any transactions in this file. Make sure you picked a date range with some activity.' }

  const detection = detectBank(rows)
  if (!detection) return { status: 'needs-mapping', rows }
  const txns = applyMapping(rows, detection.mapping, fileId, detection.accountKind)
  if (txns.length === 0) return { status: 'needs-mapping', rows, detection }
  return { status: 'ok', detection, rows, txns }
}
