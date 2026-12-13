import { describe, expect, it } from 'vitest'
import { cleanTransactions, removeDuplicates } from './clean'
import { importCsvText } from './importFile'
import { sample } from './importFile.test'
import type { RawTxn } from './types'

function raw(file: string, fileId = file): RawTxn[] {
  const r = importCsvText(sample(file), file, fileId)
  if (r.status !== 'ok') throw new Error(file)
  return r.txns
}
const clean = (...files: string[]) => cleanTransactions(files.flatMap((f) => raw(f)), 2026)

// Totals worked out by hand from the sample files (see samples/README.md).
describe('each bank file, start to finish', () => {
  it.each([
    // file,                   total,  purchases, refunds, skipped
    ['chase-credit.csv',       204.08, 9, 1, { payments: 1, fees: 1, otherYears: 1 }],
    ['chase-checking.csv',     177.17, 4, 0, { payments: 1, income: 1, transfers: 4, cash: 1 }],
    ['bofa-checking.csv',      210.83, 5, 1, { payments: 1, income: 2, transfers: 1, cash: 1 }],
    ['bofa-credit.csv',        872.91, 5, 1, { payments: 1, fees: 1 }],
    ['wells-fargo.csv',        180.24, 6, 0, { payments: 1, income: 1, transfers: 1, cash: 1 }],
    ['capital-one-credit.csv', 277.93, 7, 1, { payments: 1 }],
    ['capital-one-360.csv',     81.04, 3, 0, { payments: 1, income: 2, transfers: 1 }],
    ['discover.csv',            92.75, 4, 0, { payments: 2, income: 1 }],
    ['amex.csv',               493.69, 6, 1, { payments: 1, fees: 1 }],
    ['apple-card.csv',         232.41, 6, 1, { payments: 1, income: 1 }],
  ] as const)('%s: $%d', (file, total, purchases, refunds, skipped) => {
    const { summary } = clean(file)
    expect(summary.total).toBe(total)
    expect(summary.purchases).toBe(purchases)
    expect(summary.refunds).toBe(refunds)
    const none = { otherYears: 0, duplicates: 0, payments: 0, transfers: 0, income: 0, fees: 0, cash: 0, unmatchedRefunds: 0 }
    expect(summary.skipped).toEqual(Object.assign(none, skipped))
  })
})

describe('cleaning rules', () => {
  it('does not double count when you upload checking AND the card it pays off', () => {
    const { summary } = clean('chase-checking.csv', 'chase-credit.csv')
    expect(summary.total).toBe(204.08 + 177.17)
  })

  it('keeps only 2026', () => {
    const { txns, summary } = clean('chase-credit.csv')
    expect(txns.every((t) => t.date.startsWith('2026-'))).toBe(true)
    expect(summary.firstDate).toBe('2026-01-03')
    expect(summary.lastDate).toBe('2026-12-28')
  })

  it('subtracts a refund from the merchant you bought from', () => {
    const amazon = clean('chase-credit.csv').txns.filter((t) => t.merchant === 'Amazon')
    expect(amazon.map((t) => t.amount)).toEqual([42.99, -15])
    expect(amazon.reduce((s, t) => s + t.amount, 0)).toBeCloseTo(27.99)
  })

  it('drops refunds that don’t match anything you bought', () => {
    const r = cleanTransactions([
      { date: '2026-02-01', description: 'NIKE.COM', amount: -50, fileId: 'a', accountKind: 'card' },
      { date: '2026-02-02', description: 'STARBUCKS', amount: 5, fileId: 'a', accountKind: 'card' },
    ], 2026)
    expect(r.summary.total).toBe(5)
    expect(r.summary.skipped.unmatchedRefunds).toBe(1)
  })

  it('names and sorts merchants', () => {
    const { txns } = clean('chase-credit.csv', 'wells-fargo.csv', 'apple-card.csv', 'bofa-checking.csv')
    const byDesc = (s: string) => txns.find((t) => t.description.includes(s))!
    expect(byDesc('DOORDASH*CHIPOTLE')).toMatchObject({ merchant: 'DoorDash', category: 'Food delivery' })
    expect(byDesc('BLUE BOTTLE')).toMatchObject({ merchant: 'Blue Bottle Coffee', category: 'Coffee' })
    expect(byDesc('JOES PIZZA')).toMatchObject({ merchant: 'Joes Pizza', category: 'Restaurants' })
    expect(byDesc('THE MILL')).toMatchObject({ merchant: 'The Mill', category: 'Other' })
    expect(byDesc('CORNER TAVERN')).toMatchObject({ merchant: 'Corner Tavern', category: 'Bars and nightlife' })
    expect(byDesc('SIGHTGLASS')).toMatchObject({ merchant: 'Sightglass Coffee', category: 'Coffee' })
    expect(byDesc('MTA*NYCT')).toMatchObject({ merchant: 'NYC Subway', category: 'Other' })
    expect(byDesc('DISNEY PLUS')).toMatchObject({ merchant: 'Disney+', category: 'Subscriptions and streaming' })
  })

  it('never includes interest, fees, card payments or paychecks', () => {
    const { txns } = clean(
      'chase-credit.csv', 'chase-checking.csv', 'bofa-checking.csv', 'bofa-credit.csv', 'wells-fargo.csv',
      'capital-one-credit.csv', 'capital-one-360.csv', 'discover.csv', 'amex.csv', 'apple-card.csv',
    )
    const bad = txns.filter((t) => /INTEREST|\bFEE\b|THANK YOU|PAYROLL|TRANSFER|ZELLE|\bATM\b|DIRECTPAY|PYMT|DAILY CASH|CARD ENDING|BILL PAYMENT|AUTO PAY/i.test(t.description))
    expect(bad.map((t) => t.description)).toEqual([])
  })
})

describe('duplicates', () => {
  const t = (fileId: string, description = 'STARBUCKS', amount = 5): RawTxn =>
    ({ date: '2026-03-01', description, amount, fileId, accountKind: 'card' })

  it('keeps two identical coffees in the same file', () => {
    expect(removeDuplicates([t('a'), t('a')]).kept).toHaveLength(2)
  })
  it('removes the copy when the same file is uploaded twice', () => {
    expect(removeDuplicates([t('a'), t('a'), t('b'), t('b')])).toMatchObject({ removed: 2 })
  })
  it('handles overlapping downloads (Jan–Jun and Jan–Dec)', () => {
    const r = removeDuplicates([t('jan-jun'), t('jan-dec'), t('jan-dec', 'TARGET', 20)])
    expect(r.kept).toHaveLength(2)
    expect(r.removed).toBe(1)
  })
  it('counts removed duplicates in the summary', () => {
    const twice = [...raw('amex.csv', 'one'), ...raw('amex.csv', 'two')]
    const r = cleanTransactions(twice, 2026)
    expect(r.summary.total).toBe(493.69)
    expect(r.summary.skipped.duplicates).toBe(9)
  })
})
