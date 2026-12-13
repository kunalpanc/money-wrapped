import { describe, expect, it } from 'vitest'
import type { Category } from '../data/merchants'
import { findSubscriptions } from './subscriptions'
import type { Txn } from './types'

let n = 0
const t = (merchant: string, date: string, amount: number, category: Category = 'Subscriptions and streaming'): Txn =>
  ({ id: String(n++), merchant, date, amount, category, description: merchant, fileId: 'f' })
const monthly = (merchant: string, amount: number, months: number[], day = 5, category?: Category) =>
  months.map((m) => t(merchant, `2026-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`, amount, category))

describe('findSubscriptions', () => {
  it('finds a plain monthly subscription', () => {
    const r = findSubscriptions(monthly('Spotify', 11.99, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), '2026-12-20')
    expect(r.list).toHaveLength(1)
    expect(r.list[0]).toMatchObject({ merchant: 'Spotify', cadence: 'monthly', monthly: 11.99, yearTotal: 143.88, charges: 12, active: true })
    expect(r.monthlyTotal).toBe(11.99)
    expect(r.yearTotal).toBe(143.88)
  })

  it('handles charges that land on slightly different days (weekends, short months)', () => {
    const dates = ['2026-01-31', '2026-02-28', '2026-03-31', '2026-04-30', '2026-06-01', '2026-06-30']
    const r = findSubscriptions(dates.map((d) => t('Gym', d, 24.99, 'Health and fitness')), '2026-07-10')
    expect(r.list[0]?.cadence).toBe('monthly')
  })

  it('merges a price increase into one subscription', () => {
    const txns = [...monthly('Netflix', 15.49, [1, 2, 3, 4, 5]), ...monthly('Netflix', 17.99, [6, 7, 8, 9, 10, 11, 12])]
    const r = findSubscriptions(txns, '2026-12-20')
    expect(r.list).toHaveLength(1)
    expect(r.list[0]).toMatchObject({ amount: 17.99, charges: 12, firstDate: '2026-01-05', yearTotal: 15.49 * 5 + 17.99 * 7 })
  })

  it('keeps two different plans from the same company apart (iCloud + Apple Music)', () => {
    const txns = [...monthly('Apple Services', 2.99, [1, 2, 3, 4, 5, 6], 3), ...monthly('Apple Services', 10.99, [1, 2, 3, 4, 5, 6], 15)]
    const r = findSubscriptions(txns, '2026-06-20')
    expect(r.list.map((s) => s.amount).sort()).toEqual([10.99, 2.99])
    expect(r.monthlyTotal).toBe(13.98)
  })

  it('marks cancelled subscriptions as not active, but still counts what they cost', () => {
    const r = findSubscriptions(monthly('Hulu', 9.99, [1, 2, 3, 4, 5, 6, 7, 8]), '2026-12-20')
    expect(r.list[0].active).toBe(false)
    expect(r.monthlyTotal).toBe(0)
    expect(r.yearTotal).toBe(79.92)
    expect(r.activeCount).toBe(0)
  })

  it('finds a weekly charge and converts it to a monthly cost', () => {
    const dates = ['2026-03-01', '2026-03-08', '2026-03-15', '2026-03-22', '2026-03-29', '2026-04-05']
    const r = findSubscriptions(dates.map((d) => t('Patreon', d, 5)), '2026-04-06')
    expect(r.list[0]).toMatchObject({ cadence: 'weekly', monthly: 21.67 })
  })

  it('needs 3 charges for an unknown merchant, 2 for a known streaming service', () => {
    expect(findSubscriptions(monthly('Some Box Co', 30, [10, 11], 1, 'Shopping (online)'), '2026-11-15').list).toHaveLength(0)
    expect(findSubscriptions(monthly('Some Box Co', 30, [9, 10, 11], 1, 'Shopping (online)'), '2026-11-15').list).toHaveLength(1)
    expect(findSubscriptions(monthly('Max', 16.99, [10, 11]), '2026-11-15').list).toHaveLength(1)
  })

  it('ignores your weekly latte and your monthly phone bill', () => {
    const latte = ['2026-03-02', '2026-03-09', '2026-03-16', '2026-03-23'].map((d) => t('Starbucks', d, 5.45, 'Coffee'))
    const phone = monthly('Verizon', 85, [1, 2, 3, 4, 5], 1, 'Bills and utilities')
    expect(findSubscriptions([...latte, ...phone], '2026-05-10').list).toEqual([])
  })

  it('ignores random repeat purchases at the same store', () => {
    const amazon = [['2026-01-04', 23.1], ['2026-01-09', 23.5], ['2026-03-30', 22.99], ['2026-08-01', 23.4]].map(([d, a]) => t('Amazon', d as string, a as number, 'Shopping (online)'))
    expect(findSubscriptions(amazon, '2026-12-01').list).toEqual([])
  })

  it('ignores refunds', () => {
    const txns = [...monthly('Spotify', 11.99, [1, 2, 3]), t('Spotify', '2026-03-06', -11.99)]
    expect(findSubscriptions(txns, '2026-03-10').list[0].charges).toBe(3)
  })
})
