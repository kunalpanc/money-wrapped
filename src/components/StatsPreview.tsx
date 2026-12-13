import { formatDate, formatMoney, plural } from '../lib/format'
import type { Stats } from '../lib/stats'

/**
 * TEMPORARY (Milestone 3): every slide's numbers as plain text, so we can check the math.
 * The real slides come in Milestone 4.
 */
export default function StatsPreview({ s }: { s: Stats }) {
  const pct = (n: number) => `${Math.round(n * 100)}%`
  const slides: [string, string | undefined][] = [
    ['1 · Total spent', `${formatMoney(s.total)}${s.totalComparison ? `. That’s ${s.totalComparison.text}.` : ''}`],
    ['2 · Top category', s.topCategory && `${s.topCategory.category}: ${formatMoney(s.topCategory.total)} (${pct(s.topCategory.share)} of everything)`],
    ['3 · #1 merchant', s.topMerchant && `${s.topMerchant.name}: ${formatMoney(s.topMerchant.total)}, ${plural(s.topMerchant.visits, 'visit')}, ${formatMoney(s.topMerchant.average, { cents: true })} per visit`],
    ['4 · Top 5', s.top5?.map((m, i) => `${i + 1}. ${m.name} ${formatMoney(m.total)}`).join('  ')],
    ['5 · Food delivery', s.foodDelivery && `${formatMoney(s.foodDelivery.total)} over ${plural(s.foodDelivery.orders, 'order')}${s.foodDelivery.comparison ? `. That’s ${s.foodDelivery.comparison.text}.` : ''}`],
    ['6 · Coffee', s.coffee && `${s.coffee.top.name} ${plural(s.coffee.top.visits, 'time')}. That’s once every ${plural(s.coffee.everyNDays, 'day')}. (${plural(s.coffee.visits, 'coffee')} total, ${formatMoney(s.coffee.total)})`],
    ['6 · Fast food', s.fastFood && `${s.fastFood.top.name} ${plural(s.fastFood.top.visits, 'time')}. (${plural(s.fastFood.visits, 'visit')} total, ${formatMoney(s.fastFood.total)})`],
    ['7 · Subscriptions', s.subscriptions.list.length ? `${plural(s.subscriptions.list.length, 'subscription')}: ${formatMoney(s.subscriptions.monthlyTotal, { cents: true })}/month now, ${formatMoney(s.subscriptions.yearTotal)} this year. ${s.subscriptions.list.map((x) => `${x.merchant} ${formatMoney(x.amount, { cents: true })}${x.active ? '' : ' (cancelled)'}`).join(', ')}` : undefined],
    ['8 · Biggest purchase', `${s.biggestPurchase.merchant}: ${formatMoney(s.biggestPurchase.amount, { cents: true })} on ${formatDate(s.biggestPurchase.date)}`],
    ['9 · Priciest month / day', s.topMonth && `${s.topMonth.name} (${formatMoney(s.topMonth.total)}). Biggest spending day: ${s.busiestDay.name}s.`],
    ['10 · Personality', `${s.personality.name}: ${s.personality.description}`],
    ['11 · If you had invested it', s.invest && `${formatMoney(s.invest.amount)} of ${s.invest.base.toLowerCase()} invested every year for 10 years at 8%: ${formatMoney(s.invest.grown)}. (Illustration only, not financial advice.)`],
  ]
  return (
    <section className="mt-8">
      <h2 className="text-sm font-bold uppercase tracking-widest text-white/50">Slide numbers</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {slides.map(([title, text]) => (
          <li key={title} className={`rounded-2xl p-4 ring-1 ${text ? 'bg-white/5 ring-white/10' : 'bg-transparent ring-white/5'}`}>
            <p className="text-xs font-bold uppercase tracking-wider text-lime-300">{title}</p>
            <p className={`mt-1 text-sm ${text ? '' : 'text-white/40'}`}>{text ?? 'Skipped: not enough data'}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
