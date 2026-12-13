import type { Category } from '../data/merchants'
import type { Txn } from './types'

/**
 * Finds recurring charges: same merchant, similar amount, regular timing.
 *
 * Rules (tuned to avoid false alarms like "you buy the same $5.45 latte every week"):
 * - Only categories where subscriptions live (not food, gas, rides, travel or bills).
 * - Charges are grouped by amount: within $1 or 8% of each other count as "the same price".
 * - A group must have at least 3 charges (2 if the merchant is a known streaming/subscription service).
 * - At least 75% of the gaps between charges must look monthly (25–36 days) or weekly (6–8 days).
 * - A price change (Netflix going from $15.49 to $17.99) is merged into one subscription.
 */

const NEVER_SUBSCRIPTIONS: Category[] = [
  'Food delivery', 'Fast food', 'Restaurants', 'Coffee', 'Bars and nightlife', 'Groceries',
  'Rideshare', 'Gas', 'Travel', 'Bills and utilities',
]

export interface Subscription {
  merchant: string
  category: Category
  /** The latest price charged. */
  amount: number
  cadence: 'monthly' | 'weekly'
  /** Price per month (weekly charges × 52 ÷ 12). */
  monthly: number
  /** What it actually cost this year. */
  yearTotal: number
  charges: number
  firstDate: string
  lastDate: string
  /** Still being charged near the end of your data? */
  active: boolean
}

export interface SubscriptionStats {
  list: Subscription[]
  /** Monthly cost of the ones still active. */
  monthlyTotal: number
  /** Everything all of them cost this year. */
  yearTotal: number
  activeCount: number
}

const DAY = 86_400_000
const toDay = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY
const round2 = (n: number) => Math.round(n * 100) / 100
const samePrice = (a: number, b: number) => Math.abs(a - b) <= Math.max(1, 0.08 * Math.max(a, b))

function cadenceOf(dates: string[]): 'monthly' | 'weekly' | null {
  const days = dates.map(toDay)
  const gaps = days.slice(1).map((d, i) => d - days[i])
  if (gaps.length === 0) return null
  const share = (lo: number, hi: number) => gaps.filter((g) => g >= lo && g <= hi).length / gaps.length
  if (share(25, 36) >= 0.75) return 'monthly'
  if (share(6, 8) >= 0.75) return 'weekly'
  return null
}

/** Groups a merchant's charges into price groups ("same price" chains). */
function priceGroups(charges: Txn[]): Txn[][] {
  const sorted = [...charges].sort((a, b) => a.amount - b.amount)
  const groups: Txn[][] = []
  for (const t of sorted) {
    const g = groups[groups.length - 1]
    if (g && samePrice(g[g.length - 1].amount, t.amount)) g.push(t)
    else groups.push([t])
  }
  return groups.map((g) => g.sort((a, b) => a.date.localeCompare(b.date)))
}

export function findSubscriptions(txns: Txn[], dataLastDate: string): SubscriptionStats {
  const byMerchant = new Map<string, Txn[]>()
  for (const t of txns) {
    if (t.amount <= 0 || NEVER_SUBSCRIPTIONS.includes(t.category)) continue
    byMerchant.set(t.merchant, [...(byMerchant.get(t.merchant) ?? []), t])
  }

  const found: Subscription[] = []
  for (const [merchant, charges] of byMerchant) {
    const knownService = charges[0].category === 'Subscriptions and streaming'
    const subs: Subscription[] = []
    for (const g of priceGroups(charges)) {
      if (g.length < (knownService ? 2 : 3)) continue
      const cadence = cadenceOf(g.map((t) => t.date))
      if (!cadence) continue
      const last = g[g.length - 1]
      const graceDays = cadence === 'monthly' ? 45 : 14
      subs.push({
        merchant,
        category: last.category,
        amount: last.amount,
        cadence,
        monthly: round2(cadence === 'monthly' ? last.amount : (last.amount * 52) / 12),
        yearTotal: round2(g.reduce((s, t) => s + t.amount, 0)),
        charges: g.length,
        firstDate: g[0].date,
        lastDate: last.date,
        active: toDay(dataLastDate) - toDay(last.date) <= graceDays,
      })
    }
    // Merge price changes: an old price that ended before a new price started is the same subscription.
    subs.sort((a, b) => a.firstDate.localeCompare(b.firstDate))
    const merged: Subscription[] = []
    for (const s of subs) {
      const prev = merged.find((m) => m.lastDate < s.firstDate && m.cadence === s.cadence && toDay(s.firstDate) - toDay(m.lastDate) <= 40)
      if (prev) {
        Object.assign(prev, { ...s, firstDate: prev.firstDate, charges: prev.charges + s.charges, yearTotal: round2(prev.yearTotal + s.yearTotal) })
      } else merged.push(s)
    }
    found.push(...merged)
  }

  found.sort((a, b) => b.monthly - a.monthly)
  const active = found.filter((s) => s.active)
  return {
    list: found,
    monthlyTotal: round2(active.reduce((s, x) => s + x.monthly, 0)),
    yearTotal: round2(found.reduce((s, x) => s + x.yearTotal, 0)),
    activeCount: active.length,
  }
}
