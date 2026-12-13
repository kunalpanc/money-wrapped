import { describe, expect, it } from 'vitest'
import { formatDate, formatMoney, plural } from './format'

describe('formatMoney', () => {
  it('drops cents on big amounts', () => {
    expect(formatMoney(1234.56)).toBe('$1,235')
  })
  it('keeps cents on small amounts', () => {
    expect(formatMoney(6.5)).toBe('$6.50')
  })
})

describe('formatDate', () => {
  it('formats short and long', () => {
    expect(formatDate('2026-01-03')).toBe('Jan 3')
    expect(formatDate('2026-12-31', { year: true })).toBe('Dec 31, 2026')
  })
})

describe('plural', () => {
  it('picks the right word', () => {
    expect(plural(1, 'fee')).toBe('1 fee')
    expect(plural(1284, 'transaction')).toBe('1,284 transactions')
    expect(plural(2, 'paycheck or deposit', 'paychecks or deposits')).toBe('2 paychecks or deposits')
  })
})
