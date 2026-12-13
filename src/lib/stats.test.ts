import { describe, expect, it } from 'vitest'
import type { Category } from '../data/merchants'
import { compare, computeStats, growEveryYear, growOneTime, pickPersonality } from './stats'
import type { Txn } from './types'

let n = 0
const t = (merchant: string, category: Category, date: string, amount: number): Txn =>
  ({ id: String(n++), merchant, category, date, amount, description: merchant, fileId: 'f' })
const each = (dates: string[], merchant: string, category: Category, amount: number) => dates.map((d) => t(merchant, category, d, amount))
const monthly = (day: number) => Array.from({ length: 12 }, (_, i) => `2026-${String(i + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)

// A small made-up year. Every expected number below was worked out by hand.
const YEAR: Txn[] = [
  ...each(['2026-01-05', '2026-01-12', '2026-01-19', '2026-01-26', '2026-02-02', '2026-02-09', '2026-02-16', '2026-02-23', '2026-03-02', '2026-03-09'], 'Starbucks', 'Coffee', 5),
  t('DoorDash', 'Food delivery', '2026-01-03', 30),
  t('DoorDash', 'Food delivery', '2026-01-10', 40),
  t('DoorDash', 'Food delivery', '2026-01-17', 20),
  t('DoorDash', 'Food delivery', '2026-01-24', 10),
  ...each(['2026-01-06', '2026-01-13', '2026-01-20', '2026-01-27', '2026-02-03', '2026-02-10'], 'Chipotle', 'Fast food', 12),
  t('Best Buy', 'Shopping (in store)', '2026-11-27', 500),
  ...each(monthly(15), 'Spotify', 'Subscriptions and streaming', 11.99),
  t('Amazon', 'Shopping (online)', '2026-03-04', 50),
  t('Amazon', 'Shopping (online)', '2026-04-04', 30),
  t('Amazon', 'Shopping (online)', '2026-04-10', -20),
  t('Target', 'Shopping (in store)', '2026-05-02', 40),
  t('Target', 'Shopping (in store)', '2026-06-06', 40),
  ...each(monthly(1), 'Verizon', 'Bills and utilities', 85),
]

describe('computeStats', () => {
  const s = computeStats(YEAR, 2026, () => 0)!

  it('totals', () => {
    expect(s.total).toBe(2025.88)
    expect(s.purchases).toBe(YEAR.length - 1)
    expect(s.firstDate).toBe('2026-01-01')
    expect(s.lastDate).toBe('2026-12-15')
    expect(s.days).toBe(349)
    expect(s.totalComparison?.text).toBe('5 round trip flights to Miami')
  })

  it('slide 2: top category skips Bills and Other', () => {
    expect(s.categories[0].category).toBe('Bills and utilities')
    expect(s.topCategory).toMatchObject({ category: 'Shopping (in store)', total: 580, count: 3 })
    expect(s.topCategory!.share).toBeCloseTo(580 / 2025.88, 4)
  })

  it('slides 3 and 4: top merchants (refunds subtracted, bills skipped)', () => {
    expect(s.topMerchant).toMatchObject({ name: 'Best Buy', total: 500, visits: 1, average: 500 })
    expect(s.top5!.map((m) => m.name)).toEqual(['Best Buy', 'Spotify', 'DoorDash', 'Target', 'Chipotle'])
    expect(s.merchants.find((m) => m.name === 'Amazon')).toMatchObject({ total: 60, visits: 2, average: 30 })
  })

  it('slide 5: food delivery', () => {
    expect(s.foodDelivery).toMatchObject({ total: 100, orders: 4, top: { name: 'DoorDash' } })
  })

  it('slide 6: coffee and fast food', () => {
    expect(s.coffee).toMatchObject({ visits: 10, total: 50, top: { name: 'Starbucks', visits: 10 }, everyNDays: 35 })
    expect(s.fastFood).toMatchObject({ visits: 6, total: 72, top: { name: 'Chipotle' } })
  })

  it('slide 7: subscriptions (phone bill is not one)', () => {
    expect(s.subscriptions.list.map((x) => x.merchant)).toEqual(['Spotify'])
    expect(s.subscriptions.monthlyTotal).toBe(11.99)
    expect(s.subscriptions.yearTotal).toBe(143.88)
  })

  it('slide 8: biggest purchase', () => {
    expect(s.biggestPurchase).toMatchObject({ merchant: 'Best Buy', amount: 500, date: '2026-11-27' })
  })

  it('slide 9: priciest month and busiest weekday', () => {
    expect(s.topMonth).toMatchObject({ name: 'November', total: 596.99 })
    expect(s.months[0].total).toBe(264.99)
    expect(s.busiestDay).toMatchObject({ name: 'Friday', total: 576.99 })
  })

  it('slide 10: personality falls back to The Quiet Saver', () => {
    expect(s.personality.id).toBe('quiet-saver')
  })

  it('slide 11: investing uses food delivery', () => {
    expect(s.invest).toMatchObject({ base: 'Food delivery', amount: 100, oneTime: 215.89, everyYear: 1564.55, mode: 'every-year', grown: 1564.55 })
  })

  it('returns null with no spending', () => {
    expect(computeStats([], 2026)).toBeNull()
  })
})

describe('skipping slides without enough data', () => {
  const s = computeStats([t('Target', 'Shopping (in store)', '2026-03-01', 40), t('Starbucks', 'Coffee', '2026-03-02', 5)], 2026)!
  it.each(['foodDelivery', 'coffee', 'fastFood', 'top5', 'topMonth', 'invest'] as const)('no %s', (key) => {
    expect(s[key]).toBeUndefined()
  })
  it('still has a total, top merchant and personality', () => {
    expect(s.total).toBe(45)
    expect(s.topMerchant?.name).toBe('Target')
    expect(s.personality.id).toBeTruthy()
  })
})

describe('personality', () => {
  const none = { deliveryShare: 0, deliveryOrders: 0, subscriptionCount: 0, weekendShare: 0.3, coffeeVisits: 0, travelShare: 0, onlineShare: 0, nightOutShare: 0, groceryShare: 0 }
  it('picks the strongest habit', () => {
    expect(pickPersonality({ ...none, deliveryShare: 0.15, coffeeVisits: 130 }).id).toBe('doordash-diplomat')
    expect(pickPersonality({ ...none, deliveryShare: 0.11, coffeeVisits: 200 }).id).toBe('caffeine-loyalist')
    expect(pickPersonality({ ...none, subscriptionCount: 9 }).id).toBe('subscription-hoarder')
    expect(pickPersonality({ ...none, weekendShare: 0.6 }).id).toBe('weekend-warrior')
  })
  it('falls back to The Quiet Saver', () => {
    expect(pickPersonality(none).id).toBe('quiet-saver')
  })
})

describe('money math', () => {
  it('8% for 10 years', () => {
    expect(growOneTime(1000)).toBe(2158.92)
    expect(growEveryYear(1000)).toBe(15645.49)
  })
  it('comparisons only use nice numbers', () => {
    expect(compare(700, 'big', () => 0)?.text).toBe('2 round trip flights to Miami')
    expect(compare(100, 'big')).toBeUndefined()
    expect(compare(4650, 'food', () => 0, 'raleigh-rent')?.text).toBe('3 months of rent in Raleigh')
    expect(compare(1_000_000, 'small')).toBeUndefined()
  })
})
