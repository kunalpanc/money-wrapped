import { describe, expect, it } from 'vitest'
import { formatMoney } from './format'

describe('formatMoney', () => {
  it('drops cents on big amounts', () => {
    expect(formatMoney(1234.56)).toBe('$1,235')
  })
  it('keeps cents on small amounts', () => {
    expect(formatMoney(6.5)).toBe('$6.50')
  })
})
