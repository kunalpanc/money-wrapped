import { describe, expect, it } from 'vitest'
import { normalizeHeader, parseAmount, parseDate } from './values'

describe('parseDate', () => {
  it.each([
    ['12/31/2026', '2026-12-31'],
    ['1/5/2026', '2026-01-05'],
    ['01/05/26', '2026-01-05'],
    ['2026-03-09', '2026-03-09'],
    ['2026/3/9', '2026-03-09'],
    ['Mar 9, 2026', '2026-03-09'],
    ['March 1 2026', '2026-03-01'],
    ['12/31/2026 08:15:00', '2026-12-31'],
  ])('%s -> %s', (input, out) => expect(parseDate(input)).toBe(out))

  it.each(['', 'hello', '13/01/2026', '02/31/2026', '*'])('rejects %j', (input) => {
    expect(parseDate(input)).toBeNull()
  })
})

describe('parseAmount', () => {
  it.each([
    ['12.34', 12.34],
    ['-12.34', -12.34],
    ['1,234.56', 1234.56],
    ['"1,234.56"', 1234.56],
    ['$5.00', 5],
    ['-$5.00', -5],
    ['$5.00-', -5],
    ['(7.25)', -7.25],
    ['+3', 3],
    [' 0.1 ', 0.1],
  ])('%s -> %s', (input, out) => expect(parseAmount(input)).toBe(out))

  it.each(['', '  ', 'abc', '*', '1.2.3'])('rejects %j', (input) => {
    expect(parseAmount(input)).toBeNull()
  })
})

describe('normalizeHeader', () => {
  it('ignores case, spaces and punctuation', () => {
    expect(normalizeHeader('  Transaction   Date ')).toBe('transaction date')
    expect(normalizeHeader('Amount (USD)')).toBe('amount usd')
    expect(normalizeHeader('Trans. Date')).toBe('trans date')
    expect(normalizeHeader('﻿Date')).toBe('date')
  })
})
