import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { applyMapping, importCsvText, parseCsv } from './importFile'

export const sample = (name: string) => readFileSync(join(__dirname, '../../samples', name), 'utf8')

function load(name: string) {
  const r = importCsvText(sample(name), name, name)
  if (r.status !== 'ok') throw new Error(`${name}: ${r.status}`)
  return r
}

describe('bank detection', () => {
  it.each([
    ['chase-credit.csv', 'chase-card', 'card', 13],
    ['chase-checking.csv', 'chase-checking', 'bank', 11],
    ['bofa-checking.csv', 'bofa-checking', 'bank', 11],
    ['bofa-credit.csv', 'bofa-card', 'card', 8],
    ['wells-fargo.csv', 'wells-fargo', 'bank', 10],
    ['capital-one-credit.csv', 'capone-card', 'card', 9],
    ['capital-one-360.csv', 'capone-360', 'bank', 7],
    ['discover.csv', 'discover', 'card', 7],
    ['amex.csv', 'amex', 'card', 9],
    ['apple-card.csv', 'apple-card', 'card', 9],
  ])('%s is %s with %d transactions', (file, bankId, kind, count) => {
    const r = load(file)
    expect(r.detection.bankId).toBe(bankId)
    expect(r.detection.accountKind).toBe(kind)
    expect(r.detection.confident).toBe(true)
    expect(r.txns).toHaveLength(count)
  })

  it('reads purchases as positive and money in as negative, whatever the bank does', () => {
    const purchase = (file: string, text: string) =>
      load(file).txns.find((t) => t.description.includes(text))!.amount
    expect(purchase('chase-credit.csv', 'STARBUCKS')).toBe(6.45)
    expect(purchase('chase-credit.csv', 'Payment Thank You')).toBe(-850)
    expect(purchase('amex.csv', 'SWEETGREEN')).toBe(16.95)
    expect(purchase('amex.csv', 'AUTOPAY')).toBe(-640)
    expect(purchase('capital-one-credit.csv', 'WHOLEFDS')).toBe(45.67)
    expect(purchase('capital-one-credit.csv', 'MOBILE PYMT')).toBe(-300)
    expect(purchase('capital-one-360.csv', 'SAFEWAY')).toBe(58.9)
    expect(purchase('capital-one-360.csv', 'PAYROLL')).toBe(-2000)
    expect(purchase('wells-fargo.csv', 'COSTCO')).toBe(73.4)
    expect(purchase('discover.csv', 'DIRECTPAY')).toBe(210.55 * -1)
    expect(purchase('apple-card.csv', 'WALMART')).toBe(56.32)
  })

  it('finds the real header under Bank of America’s summary block', () => {
    const r = load('bofa-checking.csv')
    expect(r.detection.mapping.headerRow).toBe(5)
    expect(r.txns[0]).toMatchObject({ date: '2026-01-05', amount: 54.12 })
  })

  it('handles Chase checking’s extra trailing comma', () => {
    expect(load('chase-checking.csv').txns[2]).toMatchObject({ date: '2026-12-10', amount: 64.23 })
  })

  it('reads 2-digit years', () => {
    expect(load('capital-one-360.csv').txns[0].date).toBe('2026-12-08')
  })

  it('keeps Apple Card’s merchant name and bank labels', () => {
    expect(load('apple-card.csv').txns[0]).toMatchObject({ merchantHint: 'DoorDash', bankCategory: 'Restaurants', bankType: 'Purchase' })
  })
})

describe('unknown banks', () => {
  it('guesses columns from common names (Withdrawal / Deposit)', () => {
    const r = load('credit-union.csv')
    expect(r.detection.confident).toBe(false)
    expect(r.txns.map((t) => t.amount)).toEqual([9.45, -1500, 76.1])
  })

  it('guesses that purchases are positive when most amounts are positive', () => {
    const r = load('amex-basic.csv')
    expect(r.detection.confident).toBe(false)
    expect(r.detection.mapping.purchasesAre).toBe('positive')
    expect(r.txns[0].amount).toBe(5.85)
  })

  it('asks for help when it can’t guess', () => {
    const r = importCsvText(sample('weird-bank.csv'), 'weird-bank.csv', 'w')
    expect(r.status).toBe('needs-mapping')
  })

  it('reads a file once the user maps the columns', () => {
    const rows = parseCsv(sample('weird-bank.csv'))
    const txns = applyMapping(rows, { headerRow: 0, date: 0, description: 1, amount: 2, amountMode: 'single', purchasesAre: 'positive' }, 'w', 'unknown')
    expect(txns).toMatchObject([
      { date: '2026-03-01', description: 'Coffee place', amount: 4.5 },
      { date: '2026-03-02', description: 'Pizza', amount: 20 },
    ])
  })
})

describe('wrong files', () => {
  it.each([
    ['statement.pdf', '%PDF-1.4', 'PDF'],
    ['export.xlsx', 'PK...', 'spreadsheet'],
    ['export.qfx', 'OFXHEADER', 'Quicken'],
    ['empty.csv', '   ', 'empty'],
    ['one-line.csv', 'Date,Description,Amount', 'couldn’t find'],
  ])('%s gives a plain-English error', (name, text, words) => {
    const r = importCsvText(text, name, 'x')
    expect(r.status).toBe('error')
    if (r.status === 'error') expect(r.message).toContain(words)
  })
})
