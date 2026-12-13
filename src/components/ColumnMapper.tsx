import { useState } from 'react'
import { guessPurchaseSign } from '../lib/banks'
import { applyMapping } from '../lib/importFile'
import { formatDate, formatMoney } from '../lib/format'
import type { ColumnMapping } from '../lib/types'
import { parseDate } from '../lib/values'

interface Props {
  fileName: string
  rows: string[][]
  initial?: ColumnMapping
  onCancel: () => void
  onSave: (m: ColumnMapping) => void
}

/** Lets the user tell us which column is which, for banks we don't recognize. */
export default function ColumnMapper({ fileName, rows, initial, onCancel, onSave }: Props) {
  const firstRowIsHeader = initial ? initial.headerRow >= 0 : !rows[0].some((c) => parseDate(c))
  const [hasHeader, setHasHeader] = useState(firstRowIsHeader)
  const headerRow = hasHeader ? Math.max(initial?.headerRow ?? 0, 0) : -1
  const width = Math.max(...rows.slice(0, 20).map((r) => r.length))
  const body = rows.slice(headerRow + 1)

  const columns = Array.from({ length: width }, (_, i) => {
    const name = hasHeader ? rows[headerRow]?.[i]?.trim() : ''
    const example = body.find((r) => r[i]?.trim())?.[i]?.trim() ?? ''
    return { i, label: `${name || `Column ${i + 1}`}${example ? ` (e.g. ${example.slice(0, 24)})` : ''}` }
  })

  const guessCol = (test: (v: string) => boolean) => columns.find((c) => body.slice(0, 5).some((r) => test(r[c.i] ?? '')))?.i ?? 0
  const [date, setDate] = useState(initial?.date ?? guessCol((v) => !!parseDate(v)))
  const [description, setDescription] = useState(initial?.description ?? guessCol((v) => /[a-z]{3}/i.test(v) && !parseDate(v)))
  const [mode, setMode] = useState<'single' | 'split'>(initial?.amountMode === 'split' ? 'split' : 'single')
  const [amount, setAmount] = useState(initial?.amount ?? guessCol((v) => /^-?\$?[\d,]+\.\d\d$/.test(v.trim())))
  const [debit, setDebit] = useState(initial?.debit ?? 0)
  const [credit, setCredit] = useState(initial?.credit ?? 0)
  const [sign, setSign] = useState<'negative' | 'positive'>(initial?.purchasesAre ?? guessPurchaseSign(body, amount))

  const mapping: ColumnMapping = { headerRow, date, description, amountMode: mode, amount, debit, credit, purchasesAre: sign }
  const preview = applyMapping(rows, mapping, 'preview', 'unknown')

  const select = (label: string, value: number, set: (n: number) => void) => (
    <label className="block">
      <span className="text-sm font-bold text-white/80">{label}</span>
      <select
        value={value}
        onChange={(e) => set(Number(e.target.value))}
        className="mt-1 w-full rounded-2xl bg-white/10 px-4 py-3 text-base ring-1 ring-white/15 focus:outline-none focus:ring-lime-300"
      >
        {columns.map((c) => <option key={c.i} value={c.i} className="text-black">{c.label}</option>)}
      </select>
    </label>
  )

  const choice = (active: boolean, onClick: () => void, text: string) => (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 rounded-2xl px-3 py-3 text-sm font-bold ring-1 transition ${active ? 'bg-lime-300 text-black ring-lime-300' : 'bg-white/5 ring-white/15'}`}
    >
      {text}
    </button>
  )

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto bg-[#0b0710]">
      <div className="mx-auto max-w-md px-5 pb-32 pt-6">
        <button onClick={onCancel} className="text-sm text-white/60">← Back</button>
        <h2 className="mt-4 text-3xl font-black tracking-tight">Help us read this file</h2>
        <p className="mt-2 text-white/70">
          We don’t recognize <span className="font-bold text-white">{fileName}</span> yet. Tell us which column is which. The preview below updates as you go.
        </p>

        <div className="mt-6 flex flex-col gap-4">
          <label className="flex items-center gap-3 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10">
            <input type="checkbox" checked={hasHeader} onChange={(e) => setHasHeader(e.target.checked)} className="h-5 w-5 accent-lime-300" />
            <span>The first row has column names</span>
          </label>
          {select('Date', date, setDate)}
          {select('Description (where you spent)', description, setDescription)}

          <div>
            <span className="text-sm font-bold text-white/80">How does your file show amounts?</span>
            <div className="mt-1 flex gap-2">
              {choice(mode === 'single', () => setMode('single'), 'One Amount column')}
              {choice(mode === 'split', () => setMode('split'), 'Separate In / Out columns')}
            </div>
          </div>

          {mode === 'single' ? (
            <>
              {select('Amount', amount, (n) => { setAmount(n); setSign(guessPurchaseSign(body, n)) })}
              <div>
                <span className="text-sm font-bold text-white/80">Purchases look like…</span>
                <div className="mt-1 flex gap-2">
                  {choice(sign === 'negative', () => setSign('negative'), 'Negative: -25.00')}
                  {choice(sign === 'positive', () => setSign('positive'), 'Positive: 25.00')}
                </div>
              </div>
            </>
          ) : (
            <>
              {select('Money out (Debit / Withdrawal)', debit, setDebit)}
              {select('Money in (Credit / Deposit)', credit, setCredit)}
            </>
          )}
        </div>

        <h3 className="mt-8 text-sm font-bold uppercase tracking-widest text-white/50">Preview</h3>
        {preview.length === 0 ? (
          <p className="mt-2 rounded-2xl bg-rose-500/15 p-4 text-rose-200 ring-1 ring-rose-400/30">
            We can’t find any transactions with these choices. Check that Date and Amount point to the right columns.
          </p>
        ) : (
          <ul className="mt-2 divide-y divide-white/10 rounded-2xl bg-white/5 ring-1 ring-white/10">
            {preview.slice(0, 4).map((t, i) => (
              <li key={i} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
                <span className="w-14 shrink-0 text-white/60">{formatDate(t.date)}</span>
                <span className="flex-1 truncate">{t.description}</span>
                <span className={`shrink-0 font-bold ${t.amount > 0 ? '' : 'text-lime-300'}`}>
                  {t.amount > 0 ? `spent ${formatMoney(t.amount, { cents: true })}` : `got ${formatMoney(-t.amount, { cents: true })}`}
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-white/50">A coffee should say “spent”. A paycheck or card payment should say “got”.</p>
      </div>

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0710] via-[#0b0710] to-transparent px-5 pb-6 pt-8">
        <button
          disabled={preview.length === 0}
          onClick={() => onSave(mapping)}
          className="mx-auto block w-full max-w-md rounded-full bg-lime-300 px-6 py-4 text-lg font-black text-black transition active:scale-[0.97] disabled:opacity-40"
        >
          Looks right
        </button>
      </div>
    </div>
  )
}
