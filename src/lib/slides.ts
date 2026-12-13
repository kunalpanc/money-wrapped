import { CATEGORY_EMOJI, CATEGORY_WORDS, COPY, INVEST_DISCLAIMER, KICKERS, PERSONALITY_COPY, PERSONALITY_EMOJI, type CopyKey, type Vibe } from '../data/copy'
import { formatCount, formatDate, formatMoney, plural } from './format'
import type { Stats } from './stats'

export type SlideId =
  | 'intro' | 'total' | 'topCategory' | 'topMerchant' | 'top5' | 'delivery' | 'coffee'
  | 'subscriptions' | 'biggest' | 'month' | 'personality' | 'invest' | 'summary'

/** A number that counts up when the slide appears. */
export interface BigNumber { value: number; kind: 'money' | 'count' | 'percent'; suffix?: string }

export interface Slide {
  id: SlideId
  kicker: string
  /** Big text (a name), shown above or instead of the number. */
  title?: string
  big?: BigNumber
  /** Line under the big number (e.g. "121 visits · $39.65 each"). */
  detail?: string
  /** The nice/savage line. */
  line: string
  emoji?: string
  list?: { label: string; value: string; note?: string }[]
  /** Summary card cells. */
  cells?: { label: string; value: string }[]
  footnote?: string
  /** How long before auto-advancing, in milliseconds. 0 = never (last slide). */
  duration: number
}

/** Replaces {placeholders}. Returns null if any placeholder has no value. */
export function fill(template: string, vars: Record<string, string | undefined>): string | null {
  let missing = false
  const out = template.replace(/\{(\w+)\}/g, (_, k: string) => {
    const v = vars[k]
    if (v === undefined) missing = true
    return v ?? ''
  })
  return missing ? null : out
}

/** Picks a random line for a slide whose placeholders are all available. */
export function pickLine(key: CopyKey, vibe: Vibe, vars: Record<string, string | undefined>, random = Math.random): string {
  const options = COPY[key][vibe].map((t) => fill(t, vars)).filter((x): x is string => x !== null)
  if (options.length === 0) throw new Error(`No usable "${vibe}" line for slide "${key}"`)
  return options[Math.floor(random() * options.length)]
}

const money = (n: number) => formatMoney(n, { cents: n < 100 })
const pct = (share: number) => `${Math.round(share * 100)}%`
const words = (category: string) => CATEGORY_WORDS[category] ?? category.toLowerCase()
const every = (days: number) => (days <= 1 ? 'every day' : `every ${days} days`)

/** Turns stats into the list of slides, skipping any that don't have enough data. */
export function buildSlides(s: Stats, vibe: Vibe, random = Math.random): Slide[] {
  const line = (key: CopyKey, vars: Record<string, string | undefined> = {}) => pickLine(key, vibe, vars, random)
  const slides: Slide[] = []
  const D = 6500

  slides.push({ id: 'intro', kicker: KICKERS.intro, title: `Your ${s.year}, wrapped.`, line: line('intro'), duration: 4500 })

  slides.push({
    id: 'total', kicker: KICKERS.total,
    big: { value: s.total, kind: 'money' },
    detail: `across ${plural(s.purchases, 'purchase')}`,
    line: line('total', { amount: money(s.total), perDay: money(s.total / s.days), comparison: s.totalComparison?.text }),
    duration: D,
  })

  if (s.topCategory) {
    const c = s.topCategory
    slides.push({
      id: 'topCategory', kicker: KICKERS.topCategory, title: c.category, emoji: CATEGORY_EMOJI[c.category],
      big: { value: Math.round(c.share * 100), kind: 'percent' },
      detail: `of your spending · ${money(c.total)}`,
      line: line('topCategory', { category: words(c.category), share: pct(c.share), amount: money(c.total) }),
      duration: D,
    })
  }

  if (s.topMerchant) {
    const m = s.topMerchant
    slides.push({
      id: 'topMerchant', kicker: KICKERS.topMerchant, title: m.name,
      big: { value: m.total, kind: 'money' },
      detail: `${plural(m.visits, 'visit')} · ${money(m.average)} each`,
      line: line('topMerchant', { merchant: m.name, amount: money(m.total), visits: plural(m.visits, 'visit'), times: plural(m.visits, 'time'), avg: money(m.average) }),
      duration: D,
    })
  }

  if (s.top5) {
    slides.push({
      id: 'top5', kicker: KICKERS.top5,
      list: s.top5.map((m) => ({ label: m.name, value: money(m.total), note: plural(m.visits, 'visit') })),
      line: line('top5', { merchant: s.top5[0].name }),
      duration: 8000,
    })
  }

  if (s.foodDelivery) {
    const f = s.foodDelivery
    slides.push({
      id: 'delivery', kicker: KICKERS.delivery, emoji: '🛵',
      big: { value: f.total, kind: 'money' },
      detail: `${plural(f.orders, 'order')} · mostly ${f.top.name}`,
      line: line('delivery', { amount: money(f.total), orders: plural(f.orders, 'order'), merchant: f.top.name, avg: money(f.total / f.orders), comparison: f.comparison?.text }),
      duration: D,
    })
  }

  // Coffee slide (falls back to fast food if you don't do coffee). Fast food is a bonus line when both exist.
  const v = s.coffee ?? s.fastFood
  if (v) {
    const key: CopyKey = s.coffee ? 'coffee' : 'fastFood'
    const extra = s.coffee && s.fastFood ? `Plus ${plural(s.fastFood.visits, 'fast food run')}, mostly ${s.fastFood.top.name}.` : undefined
    slides.push({
      id: 'coffee', kicker: KICKERS[key], emoji: s.coffee ? '☕' : '🍟',
      big: { value: v.top.visits, kind: 'count', suffix: v.top.visits === 1 ? 'visit' : 'visits' },
      title: v.top.name,
      detail: extra,
      line: line(key, { merchant: v.top.name, visits: formatCount(v.visits), every: every(v.everyNDays), amount: money(v.total) }),
      duration: D,
    })
  }

  if (s.subscriptions.list.length > 0) {
    const sub = s.subscriptions
    slides.push({
      id: 'subscriptions', kicker: KICKERS.subscriptions,
      big: { value: sub.monthlyTotal || sub.yearTotal, kind: 'money', suffix: sub.monthlyTotal ? '/month' : 'this year' },
      list: sub.list.slice(0, 6).map((x) => ({
        label: x.merchant,
        value: `${money(x.amount)}${x.cadence === 'weekly' ? '/wk' : '/mo'}`,
        note: x.active ? undefined : 'cancelled',
      })),
      detail: `${money(sub.yearTotal)} this year${sub.list.length > 6 ? ` · +${sub.list.length - 6} more` : ''}`,
      line: line('subscriptions', { subs: plural(sub.list.length, 'subscription'), monthly: money(sub.monthlyTotal), yearly: money(sub.yearTotal) }),
      duration: 8000,
    })
  }

  const b = s.biggestPurchase
  slides.push({
    id: 'biggest', kicker: KICKERS.biggest, title: b.merchant,
    big: { value: b.amount, kind: 'money' },
    detail: formatDate(b.date, { year: true }),
    line: line('biggest', { merchant: b.merchant, amount: money(b.amount), date: formatDate(b.date) }),
    duration: D,
  })

  if (s.topMonth) {
    slides.push({
      id: 'month', kicker: KICKERS.month, title: s.topMonth.name,
      big: { value: s.topMonth.total, kind: 'money' },
      detail: `Biggest spending day: ${s.busiestDay.name}s`,
      line: line('month', { month: s.topMonth.name, amount: money(s.topMonth.total), day: s.busiestDay.name }),
      duration: D,
    })
  }

  const p = s.personality
  const descriptions = PERSONALITY_COPY[p.id]?.[vibe] ?? [p.description]
  slides.push({
    id: 'personality', kicker: KICKERS.personality, title: p.name, emoji: PERSONALITY_EMOJI[p.id] ?? '✨',
    detail: descriptions[Math.floor(random() * descriptions.length)],
    line: line('personality', { personality: p.name }),
    duration: 7000,
  })

  if (s.invest) {
    const i = s.invest
    slides.push({
      id: 'invest', kicker: KICKERS.invest,
      big: { value: i.grown, kind: 'money' },
      detail: `${money(i.amount)} of ${words(i.base)}, invested every year for ${i.years} years`,
      line: line('invest', { amount: money(i.amount), grown: money(i.grown), base: words(i.base) }),
      footnote: INVEST_DISCLAIMER,
      duration: 7500,
    })
  }

  // Summary: the 4 best stats.
  const cells: Slide['cells'] = [{ label: 'Total spent', value: money(s.total) }]
  if (s.topCategory) cells.push({ label: 'Top category', value: s.topCategory.category })
  if (s.topMerchant) cells.push({ label: 'Top spot', value: s.topMerchant.name })
  if (s.coffee) cells.push({ label: `${s.coffee.top.name} visits`, value: formatCount(s.coffee.top.visits) })
  else if (s.foodDelivery) cells.push({ label: 'Delivery orders', value: formatCount(s.foodDelivery.orders) })
  if (cells.length < 4 && s.subscriptions.list.length) cells.push({ label: 'Subscriptions', value: `${money(s.subscriptions.monthlyTotal)}/mo` })
  if (cells.length < 4) cells.push({ label: 'Biggest purchase', value: money(b.amount) })
  slides.push({
    id: 'summary', kicker: KICKERS.summary, title: p.name, emoji: PERSONALITY_EMOJI[p.id] ?? '✨',
    cells: cells.slice(0, 4),
    line: line('summary'),
    duration: 0,
  })

  return slides
}
