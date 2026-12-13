import { describe, expect, it } from 'vitest'
import { cleanTransactions } from './clean'
import { generateSampleYear } from './sampleData'
import { computeStats } from './stats'

// The demo is what we screen-record for TikTok. These tests make sure it never changes by accident
// and always shows every slide.
describe('sample data demo', () => {
  const cleaned = cleanTransactions(generateSampleYear(), 2026)
  const s = computeStats(cleaned.txns, 2026, () => 0)!

  it('is the same every time', () => {
    expect(generateSampleYear()).toEqual(generateSampleYear())
    expect(s.total).toBe(27787.62)
    expect(s.purchases).toBe(701)
  })

  it('goes through real cleaning (payments, paychecks, transfers and the interest charge are left out)', () => {
    expect(cleaned.summary.skipped).toMatchObject({ payments: 24, income: 24, transfers: 13, fees: 1 })
    expect(cleaned.summary.refunds).toBe(1)
  })

  it('has data for every slide', () => {
    for (const key of ['totalComparison', 'topCategory', 'topMerchant', 'top5', 'foodDelivery', 'coffee', 'fastFood', 'topMonth', 'invest'] as const) {
      expect(s[key], key).toBeDefined()
    }
    expect(s.subscriptions.list.length).toBeGreaterThanOrEqual(5)
  })

  it('tells a fun story', () => {
    expect(s.topCategory?.category).toBe('Food delivery')
    expect(s.topMerchant?.name).toBe('DoorDash')
    expect(s.coffee?.top.name).toBe('Starbucks')
    expect(s.personality.name).toBe('The DoorDash Diplomat')
    expect(s.foodDelivery?.comparison?.text).toBe('3 months of rent in Raleigh')
    expect(s.biggestPurchase.merchant).toBe('Best Buy')
    expect(s.invest?.grown).toBe(83353.21)
  })

  it('detects the Netflix price increase and the cancelled Hulu', () => {
    const netflix = s.subscriptions.list.find((x) => x.merchant === 'Netflix')!
    expect(netflix).toMatchObject({ amount: 17.99, charges: 12, active: true })
    expect(s.subscriptions.list.find((x) => x.merchant === 'Hulu')?.active).toBe(false)
  })
})
