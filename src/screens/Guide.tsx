import { useState } from 'react'
import { BANK_GUIDES, GENERAL_TIPS } from '../data/bankGuides'

export default function Guide({ onBack, onUpload }: { onBack: () => void; onUpload: () => void }) {
  const [open, setOpen] = useState<string | null>(null)
  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pb-36 pt-6">
      <button onClick={onBack} className="text-sm text-white/60">← Back</button>
      <h1 className="mt-4 text-4xl font-black leading-none tracking-tight">How to get your file</h1>
      <p className="mt-3 text-white/70">Takes about 2 minutes per account. Your file stays on your device the whole time.</p>

      <ol className="mt-6 flex flex-col gap-3">
        {GENERAL_TIPS.map((t, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-lime-300 text-sm font-black text-black">{i + 1}</span>
            <span className="text-[15px] leading-snug text-white/85">{t}</span>
          </li>
        ))}
      </ol>

      <h2 className="mt-9 text-sm font-bold uppercase tracking-widest text-white/50">Pick your bank</h2>
      <ul className="mt-3 flex flex-col gap-2">
        {BANK_GUIDES.map((b) => {
          const isOpen = open === b.id
          return (
            <li key={b.id} className="overflow-hidden rounded-2xl bg-white/[0.06] ring-1 ring-white/10">
              <button onClick={() => setOpen(isOpen ? null : b.id)} aria-expanded={isOpen} className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left">
                <span>
                  <span className="block text-lg font-black leading-tight">{b.name}</span>
                  <span className="block text-sm text-white/55">{b.covers}</span>
                </span>
                <span className={`text-xl text-white/60 transition ${isOpen ? 'rotate-45' : ''}`} aria-hidden>+</span>
              </button>
              {isOpen && (
                <div className="px-4 pb-5">
                  <ol className="flex flex-col gap-2.5">
                    {b.steps.map((s, i) => (
                      <li key={i} className="flex gap-3 text-[15px] leading-snug">
                        <span className="w-5 shrink-0 font-black text-lime-300">{i + 1}.</span>
                        <span className="text-white/85">{s}</span>
                      </li>
                    ))}
                  </ol>
                  {b.tip && <p className="mt-4 rounded-xl bg-lime-300/10 p-3 text-sm text-lime-100 ring-1 ring-lime-300/25">💡 {b.tip}</p>}
                </div>
              )}
            </li>
          )
        })}
      </ul>

      <p className="mt-6 text-xs leading-relaxed text-white/45">
        Banks change their websites often, so button names may be a little different. Look for “Download” or “Export” near your transactions.
        PDF statements won’t work, only CSV files.
      </p>

      <div className="fixed inset-x-0 bottom-0 bg-gradient-to-t from-[#0b0710] via-[#0b0710] to-transparent px-5 pb-6 pt-8">
        <button onClick={onUpload} className="mx-auto block w-full max-w-md rounded-full bg-lime-300 px-6 py-4 text-lg font-black text-black active:scale-[0.97]">
          I have my file →
        </button>
      </div>
    </main>
  )
}
