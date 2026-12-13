import { BENCHMARKS, type Benchmark } from '../data/benchmarks'
import { CATEGORIES, type Category } from '../data/merchants'
import { PERSONALITIES, type Personality, type PersonalityMetric } from '../data/personalities'
import { findSubscriptions, type SubscriptionStats } from './subscriptions'
import type { Txn } from './types'

/**
 * All the numbers behind the slides. Every field that a slide needs is optional:
 * when there isn't enough data, it's left out and that slide is skipped.
 */

// ---- Minimums before a slide is shown ---------------------------------------------
export const MINIMUMS = {
  /** Food delivery slide: at least this many orders. */
  deliveryOrders: 3,
  /** Coffee / fast food slide: at least this many visits. */
  visits: 5,
  /** Top 5 slide: at least this many different merchants. */
  merchantsForTop5: 5,
  /** Month slide: spending in at least this many different months. */
  months: 3,
  /** Investing slide: at least this many dollars to invest. */
  investAmount: 100,
}

/**
 * "If you had invested it" slide. Decided Dec 13, 2026: show "every year"
 * (you invest this year's amount at the start of each of the next 10 years: the habit continues).
 * Change mode to 'once' to show a single one-time investment instead.
 */
export const INVEST: { rate: number; years: number; mode: 'every-year' | 'once' } = { rate: 0.08, years: 10, mode: 'every-year' }

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const

export interface Comparison { count: number; benchmark: Benchmark; text: string }
export interface MerchantStat { name: string; category: Category; total: number; visits: number; average: number }
export interface CategoryStat { category: Category; total: number; count: number; share: number }
export interface VisitStat { total: number; visits: number; top: MerchantStat; everyNDays: number }

export interface Stats {
  year: number
  total: number
  purchases: number
  firstDate: string
  lastDate: string
  /** Days covered by your data (first to last purchase). */
  days: number
  totalComparison?: Comparison

  categories: CategoryStat[]
  /** Biggest category, not counting Other and Bills and utilities (they make boring slides). */
  topCategory?: CategoryStat

  merchants: MerchantStat[]
  /** #1 and top 5 merchants, not counting Bills and utilities. */
  topMerchant?: MerchantStat
  top5?: MerchantStat[]

  foodDelivery?: { total: number; orders: number; share: number; top: MerchantStat; comparison?: Comparison }
  coffee?: VisitStat
  fastFood?: VisitStat

  subscriptions: SubscriptionStats

  biggestPurchase: Txn

  months: { month: number; name: string; total: number }[]
  topMonth?: { month: number; name: string; total: number }
  weekdays: { day: number; name: string; total: number; count: number }[]
  /** The weekday with the most money spent. */
  busiestDay: { day: number; name: string; total: number; count: number }
  weekendShare: number

  personality: Personality & { score: number }
  metrics: Record<PersonalityMetric, number>

  invest?: {
    base: string
    amount: number
    rate: number
    years: number
    mode: 'every-year' | 'once'
    /** The number the slide shows (depends on INVEST.mode). */
    grown: number
    oneTime: number
    everyYear: number
  }
}

const DAY = 86_400_000
const round2 = (n: number) => Math.round(n * 100) / 100
const dayNumber = (iso: string) => Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10)) / DAY
const weekday = (iso: string) => new Date(dayNumber(iso) * DAY).getUTCDay()

/**
 * Picks a fun comparison: "That's 14 round trip flights to Miami."
 * Only uses benchmarks with the given tag that give a count between 2 and 99.
 * `random` is there so tests can make the choice predictable.
 */
export function compare(amount: number, tag: Benchmark['tags'][number], random = Math.random, preferId?: string): Comparison | undefined {
  const fits = BENCHMARKS.filter((b) => b.tags.includes(tag)).map((b) => ({ b, count: Math.floor(amount / b.price) })).filter((x) => x.count >= 2 && x.count <= 99)
  if (fits.length === 0) return undefined
  const pick = fits.find((x) => x.b.id === preferId) ?? fits[Math.floor(random() * fits.length)]
  return { count: pick.count, benchmark: pick.b, text: `${pick.count} ${pick.b.many}` }
}

/** Money invested once, growing for `years`: amount × (1 + rate)^years */
export const growOneTime = (amount: number, rate = INVEST.rate, years = INVEST.years) => round2(amount * (1 + rate) ** years)
/** The same amount invested at the start of every year for `years`. */
export const growEveryYear = (amount: number, rate = INVEST.rate, years = INVEST.years) =>
  round2(amount * (((1 + rate) ** years - 1) / rate) * (1 + rate))

function merchantStats(txns: Txn[]): MerchantStat[] {
  const map = new Map<string, MerchantStat>()
  for (const t of txns) {
    const m = map.get(t.merchant) ?? { name: t.merchant, category: t.category, total: 0, visits: 0, average: 0 }
    m.total += t.amount
    if (t.amount > 0) m.visits++
    map.set(t.merchant, m)
  }
  return [...map.values()]
    .map((m) => ({ ...m, total: round2(m.total), average: m.visits ? round2(m.total / m.visits) : 0 }))
    .filter((m) => m.total > 0)
    .sort((a, b) => b.total - a.total || b.visits - a.visits)
}

function visitStat(txns: Txn[], category: Category, days: number): VisitStat | undefined {
  const list = txns.filter((t) => t.category === category)
  const visits = list.filter((t) => t.amount > 0).length
  if (visits < MINIMUMS.visits) return undefined
  const top = merchantStats(list).sort((a, b) => b.visits - a.visits || b.total - a.total)[0]
  return { total: round2(list.reduce((s, t) => s + t.amount, 0)), visits, top, everyNDays: Math.max(1, Math.round(days / top.visits)) }
}

export function pickPersonality(metrics: Record<PersonalityMetric, number>): Personality & { score: number } {
  let best: (Personality & { score: number }) | null = null
  for (const p of PERSONALITIES) {
    if (!p.metric || !p.threshold) continue
    const score = metrics[p.metric] / p.threshold
    if (score >= 1 && (!best || score > best.score)) best = { ...p, score: round2(score) }
  }
  return best ?? { ...PERSONALITIES.find((p) => !p.metric)!, score: 0 }
}

/** Works out every stat from cleaned transactions. Returns null if there's no spending at all. */
export function computeStats(txns: Txn[], year: number, random = Math.random): Stats | null {
  const purchases = txns.filter((t) => t.amount > 0)
  if (purchases.length === 0) return null
  const total = round2(txns.reduce((s, t) => s + t.amount, 0))
  const dates = purchases.map((t) => t.date).sort()
  const firstDate = dates[0]
  const lastDate = dates[dates.length - 1]
  const days = dayNumber(lastDate) - dayNumber(firstDate) + 1
  const share = (n: number) => (total > 0 ? Math.round((n / total) * 10000) / 10000 : 0)

  // Categories
  const categories = CATEGORIES.map((category) => {
    const list = txns.filter((t) => t.category === category)
    const sum = round2(list.reduce((s, t) => s + t.amount, 0))
    return { category, total: sum, count: list.filter((t) => t.amount > 0).length, share: share(sum) }
  }).filter((c) => c.total > 0).sort((a, b) => b.total - a.total)
  const catTotal = (c: Category) => categories.find((x) => x.category === c)?.total ?? 0
  const topCategory = categories.find((c) => c.category !== 'Other' && c.category !== 'Bills and utilities')

  // Merchants. Bills (rent, phone, power) are left out of the top merchant slides: "Your #1 merchant: Verizon" is no fun.
  const merchants = merchantStats(txns)
  const funMerchants = merchants.filter((m) => m.category !== 'Bills and utilities')

  // Food delivery
  const deliveryTxns = txns.filter((t) => t.category === 'Food delivery')
  const deliveryOrders = deliveryTxns.filter((t) => t.amount > 0).length
  const deliveryTotal = catTotal('Food delivery')
  const foodDelivery = deliveryOrders >= MINIMUMS.deliveryOrders
    ? { total: deliveryTotal, orders: deliveryOrders, share: share(deliveryTotal), top: merchantStats(deliveryTxns)[0], comparison: compare(deliveryTotal, 'food', random, 'raleigh-rent') }
    : undefined

  // Subscriptions
  const subscriptions = findSubscriptions(txns, lastDate)

  // Biggest purchase
  // Biggest purchase skips bills too ("Your biggest purchase: rent" isn't a fun slide), unless bills are all there is.
  const funPurchases = purchases.filter((t) => t.category !== 'Bills and utilities')
  const biggestPurchase = (funPurchases.length ? funPurchases : purchases).reduce((a, b) => (b.amount > a.amount ? b : a))

  // Months and weekdays
  const months = MONTH_NAMES.map((name, i) => ({
    month: i + 1,
    name,
    total: round2(txns.filter((t) => +t.date.slice(5, 7) === i + 1).reduce((s, t) => s + t.amount, 0)),
  }))
  const activeMonths = months.filter((m) => m.total > 0)
  const topMonth = activeMonths.length >= MINIMUMS.months ? activeMonths.reduce((a, b) => (b.total > a.total ? b : a)) : undefined
  const weekdays = WEEKDAYS.map((name, day) => {
    const list = txns.filter((t) => weekday(t.date) === day)
    return { day, name, total: round2(list.reduce((s, t) => s + t.amount, 0)), count: list.filter((t) => t.amount > 0).length }
  })
  const busiestDay = weekdays.reduce((a, b) => (b.total > a.total ? b : a))
  const weekendShare = share(weekdays[0].total + weekdays[6].total)

  // Personality
  const coffee = visitStat(txns, 'Coffee', days)
  const metrics: Record<PersonalityMetric, number> = {
    deliveryShare: share(deliveryTotal),
    deliveryOrders,
    subscriptionCount: subscriptions.list.length,
    weekendShare,
    coffeeVisits: coffee?.visits ?? 0,
    travelShare: share(catTotal('Travel')),
    onlineShare: share(catTotal('Shopping (online)')),
    nightOutShare: share(catTotal('Restaurants') + catTotal('Bars and nightlife')),
    groceryShare: share(catTotal('Groceries')),
  }

  // Investing: food delivery if there's enough of it, otherwise your top category.
  const investBase = deliveryTotal >= MINIMUMS.investAmount
    ? { base: 'Food delivery', amount: deliveryTotal }
    : topCategory && topCategory.total >= MINIMUMS.investAmount ? { base: topCategory.category, amount: topCategory.total } : undefined

  return {
    year,
    total,
    purchases: purchases.length,
    firstDate,
    lastDate,
    days,
    totalComparison: compare(total, 'big', random),
    categories,
    topCategory,
    merchants,
    topMerchant: funMerchants[0],
    top5: funMerchants.length >= MINIMUMS.merchantsForTop5 ? funMerchants.slice(0, 5) : undefined,
    foodDelivery,
    coffee,
    fastFood: visitStat(txns, 'Fast food', days),
    subscriptions,
    biggestPurchase,
    months,
    topMonth,
    weekdays,
    busiestDay,
    weekendShare,
    personality: pickPersonality(metrics),
    metrics,
    invest: investBase && {
      ...investBase,
      ...INVEST,
      oneTime: growOneTime(investBase.amount),
      everyYear: growEveryYear(investBase.amount),
      grown: INVEST.mode === 'once' ? growOneTime(investBase.amount) : growEveryYear(investBase.amount),
    },
  }
}
