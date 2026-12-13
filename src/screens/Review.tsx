import { useMemo } from 'react'
import StatsPreview from '../components/StatsPreview'
import { WRAPPED_YEAR } from '../config'
import { CATEGORIES } from '../data/merchants'
import type { CleanResult } from '../lib/clean'
import { formatDate, formatMoney, plural } from '../lib/format'
import { computeStats } from '../lib/stats'

/**
 * TEMPORARY screen for Milestone 2 testing: shows exactly what we kept and how we sorted it.
 * Replaced by the story slides in Milestone 4.
 */
export default function Review({ result, onBack, isSample }: { result: CleanResult; onBack: () => void; isSample?: boolean }) {
  const { txns, summary } = result
  const stats = useMemo(() => computeStats(txns, WRAPPED_YEAR), [txns])
  const byCategory = CATEGORIES.map((c) => ({ c, total: txns.filter((t) => t.category === c).reduce((s, t) => s + t.amount, 0) }))
    .filter((x) => x.total !== 0)
    .sort((a, b) => b.total - a.total)
  const max = Math.max(...byCategory.map((x) => x.total))

  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pb-16 pt-6">
      <button onClick={onBack} className="text-sm text-white/60">← Back</button>
      <p className="mt-4 text-xs font-bold uppercase tracking-widest text-lime-300">{isSample ? 'Sample data · ' : ''}Behind the scenes · for testing</p>
      <h1 className="mt-1 text-4xl font-black tracking-tight">{formatMoney(summary.total)}</h1>
      <p className="text-white/70">spent across {plural(summary.purchases, 'purchase')}{summary.refunds ? `, minus ${plural(summary.refunds, 'refund')}` : ''}.</p>

      {stats && <StatsPreview s={stats} />}

      <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-white/50">By category</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {byCategory.map(({ c, total }) => (
          <li key={c}>
            <div className="flex justify-between text-sm"><span>{c}</span><span className="font-bold">{formatMoney(total)}</span></div>
            <div className="mt-1 h-2 rounded-full bg-white/10">
              <div className="h-2 rounded-full bg-lime-300" style={{ width: `${Math.max(2, (total / max) * 100)}%` }} />
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-white/50">Every transaction we kept</h2>
      <ul className="mt-3 divide-y divide-white/10 rounded-2xl bg-white/5 ring-1 ring-white/10">
        {txns.slice(0, 1000).map((t) => (
          <li key={t.id} className="px-4 py-3 text-sm">
            <div className="flex justify-between gap-3">
              <span className="font-bold">{t.merchant}</span>
              <span className={t.amount < 0 ? 'font-bold text-lime-300' : 'font-bold'}>{t.amount < 0 ? '−' : ''}{formatMoney(Math.abs(t.amount), { cents: true })}</span>
            </div>
            <div className="mt-0.5 flex justify-between gap-3 text-xs text-white/50">
              <span className="truncate">{formatDate(t.date)} · {t.description}</span>
              <span className="shrink-0">{t.category}</span>
            </div>
          </li>
        ))}
      </ul>
    </main>
  )
}
