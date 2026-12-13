import { useMemo, useRef, useState } from 'react'
import ColumnMapper from '../components/ColumnMapper'
import { WRAPPED_YEAR } from '../config'
import { cleanTransactions, type CleanResult, type CleanSummary } from '../lib/clean'
import { formatDate, formatCount, plural } from '../lib/format'
import { applyMapping, importCsvText } from '../lib/importFile'
import type { ColumnMapping, RawTxn } from '../lib/types'

/** One file the user added. Lives only in memory: gone when the tab closes. */
interface Entry {
  id: string
  name: string
  text: string
  status: 'ok' | 'needs-mapping' | 'error'
  label?: string
  guessed?: boolean
  rows?: string[][]
  mapping?: ColumnMapping
  txns: RawTxn[]
  message?: string
}

const MAX_BYTES = 20 * 1024 * 1024
let nextId = 1

async function readFile(file: File, existing: Entry[]): Promise<Entry> {
  const id = `file${nextId++}`
  const base = { id, name: file.name, text: '', txns: [] as RawTxn[] }
  if (file.size > MAX_BYTES) return { ...base, status: 'error', message: 'This file is too big (over 20 MB). Try downloading just 2026.' }
  let text: string
  try {
    text = await file.text()
  } catch {
    return { ...base, status: 'error', message: 'We couldn’t open this file. Try downloading it from your bank again.' }
  }
  if (existing.some((e) => e.text === text)) return { ...base, status: 'error', message: 'You already added this file.' }
  const r = importCsvText(text, file.name, id)
  if (r.status === 'error') return { ...base, text, status: 'error', message: r.message }
  if (r.status === 'needs-mapping') return { ...base, text, status: 'needs-mapping', rows: r.rows, mapping: r.detection?.mapping }
  return { ...base, text, status: 'ok', label: r.detection.label, guessed: !r.detection.confident, rows: r.rows, mapping: r.detection.mapping, txns: r.txns }
}

function skippedLine(s: CleanSummary['skipped']): string {
  const parts = [
    s.payments + s.transfers && plural(s.payments + s.transfers, 'card payment or transfer', 'card payments and transfers'),
    s.income && plural(s.income, 'paycheck or deposit', 'paychecks and deposits'),
    s.fees && plural(s.fees, 'fee or interest charge', 'fees and interest charges'),
    s.cash && plural(s.cash, 'ATM withdrawal'),
    s.otherYears && `${formatCount(s.otherYears)} from other years`,
    s.duplicates && plural(s.duplicates, 'duplicate'),
  ].filter(Boolean) as string[]
  if (parts.length === 0) return ''
  const list = parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
  return `We left out ${list}, so nothing gets counted twice.`
}

export default function Upload({ onBack, onDone, onGuide }: { onBack: () => void; onDone: (r: CleanResult) => void; onGuide: () => void }) {
  const [entries, setEntries] = useState<Entry[]>([])
  const [mapping, setMapping] = useState<Entry | null>(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const input = useRef<HTMLInputElement>(null)

  async function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return
    setBusy(true)
    const added: Entry[] = []
    for (const f of Array.from(list)) {
      try {
        added.push(await readFile(f, [...entries, ...added]))
      } catch {
        added.push({ id: `file${nextId++}`, name: f.name, text: '', txns: [], status: 'error', message: 'Something went wrong reading this file. Make sure it’s the CSV from your bank.' })
      }
    }
    setEntries((prev) => [...prev, ...added])
    setBusy(false)
    const first = added.find((e) => e.status === 'needs-mapping')
    if (first) setMapping(first)
  }

  function saveMapping(entry: Entry, m: ColumnMapping) {
    const txns = applyMapping(entry.rows!, m, entry.id, 'unknown')
    setEntries((prev) => prev.map((e) => (e.id === entry.id ? { ...e, status: 'ok', label: 'Your columns', guessed: false, mapping: m, txns } : e)))
    setMapping(null)
  }

  const result = useMemo(() => {
    const ok = entries.filter((e) => e.status === 'ok')
    return ok.length ? cleanTransactions(ok.flatMap((e) => e.txns), WRAPPED_YEAR) : null
  }, [entries])
  const s = result?.summary
  const partialYear = s?.firstDate && s.lastDate && (s.firstDate > `${WRAPPED_YEAR}-02-15` || s.lastDate < `${WRAPPED_YEAR}-11-15`)

  if (mapping) {
    return <ColumnMapper fileName={mapping.name} rows={mapping.rows!} initial={mapping.mapping} onCancel={() => setMapping(null)} onSave={(m) => saveMapping(mapping, m)} />
  }

  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pb-36 pt-6">
      <button onClick={onBack} className="text-sm text-white/60">← Back</button>
      <h1 className="mt-4 text-4xl font-black leading-none tracking-tight">Add your bank files</h1>
      <p className="mt-3 text-white/70">
        Add a CSV from each account you spend from: checking, credit cards, all of them. Your files stay on this device.
      </p>
      <button onClick={onGuide} className="mt-3 text-sm font-bold text-lime-300 underline underline-offset-4">
        Don’t have your file yet? Here’s how to get it →
      </button>

      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer.files) }}
        className={`mt-6 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed px-6 py-10 text-center transition ${dragging ? 'border-lime-300 bg-lime-300/10' : 'border-white/25 bg-white/[0.04]'}`}
      >
        <span className="text-4xl" aria-hidden>📄</span>
        <span className="text-lg font-bold">{busy ? 'Reading…' : entries.length ? 'Add another file' : 'Tap to choose files'}</span>
        <span className="text-sm text-white/60">or drag them here. CSV files only.</span>
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv,text/comma-separated-values,application/vnd.ms-excel"
          multiple
          className="sr-only"
          onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
        />
      </label>

      {entries.length > 0 && (
        <ul className="mt-5 flex flex-col gap-3">
          {entries.map((e) => (
            <li key={e.id} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
              <div className="flex items-start gap-3">
                <span className="text-xl" aria-hidden>{e.status === 'ok' ? '✅' : e.status === 'error' ? '⚠️' : '🧩'}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold">{e.name}</p>
                  {e.status === 'ok' && (
                    <p className="text-sm text-white/70">
                      {e.label} · {plural(e.txns.length, 'row')}
                      {e.guessed && <> · <button className="underline" onClick={() => setMapping(e)}>we guessed the columns, check?</button></>}
                    </p>
                  )}
                  {e.status === 'error' && (
                    <p className="text-sm text-rose-200">
                      {e.message} <button onClick={onGuide} className="font-bold underline">How to get the right file</button>
                    </p>
                  )}
                  {e.status === 'needs-mapping' && (
                    <button onClick={() => setMapping(e)} className="mt-1 text-sm font-bold text-lime-300 underline">
                      We don’t recognize this bank. Help us read it →
                    </button>
                  )}
                </div>
                <button
                  aria-label={`Remove ${e.name}`}
                  onClick={() => setEntries((prev) => prev.filter((x) => x.id !== e.id))}
                  className="-m-2 p-2 text-white/40"
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {s && (
        <section className="mt-6 rounded-3xl bg-gradient-to-br from-fuchsia-600/40 to-indigo-600/40 p-5 ring-1 ring-white/15">
          {s.purchases > 0 ? (
            <>
              <p className="text-2xl font-black leading-tight">
                We found {plural(s.purchases, 'transaction')} from {formatDate(s.firstDate!)} to {formatDate(s.lastDate!, { year: true })}.
              </p>
              {skippedLine(s.skipped) && <p className="mt-2 text-sm text-white/75">{skippedLine(s.skipped)}</p>}
              {partialYear && (
                <p className="mt-3 rounded-2xl bg-black/25 p-3 text-sm">
                  💡 That’s not the whole year. For the best Wrapped, download Jan 1 to today from your bank.
                </p>
              )}
            </>
          ) : (
            <p className="text-lg font-bold">
              We couldn’t find any {WRAPPED_YEAR} spending in these files. Make sure you downloaded {WRAPPED_YEAR} (Jan 1 to today).
            </p>
          )}
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0710] via-[#0b0710] to-transparent px-5 pb-6 pt-8">
        <button
          disabled={!result || result.summary.purchases === 0}
          onClick={() => result && onDone(result)}
          className="mx-auto block w-full max-w-md rounded-full bg-lime-300 px-6 py-4 text-lg font-black text-black transition active:scale-[0.97] disabled:opacity-30"
        >
          Continue
        </button>
      </div>
    </main>
  )
}
