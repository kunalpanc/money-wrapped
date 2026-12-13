import type { Vibe } from '../data/copy'
import { isSavageUnlocked } from '../lib/unlock'

export default function VibePicker({ onPick, onBack }: { onPick: (v: Vibe) => void; onBack: () => void }) {
  const savageLocked = !isSavageUnlocked()
  return (
    <main className="relative mx-auto flex min-h-dvh max-w-md flex-col px-5 pb-10 pt-6">
      <button onClick={onBack} className="self-start text-sm text-white/60">← Back</button>
      <div className="flex flex-1 flex-col justify-center">
        <p className="rise text-sm font-bold uppercase tracking-[0.25em] text-lime-300">Almost there</p>
        <h1 className="rise mt-3 text-5xl font-black leading-[0.95] tracking-tighter" style={{ animationDelay: '60ms' }}>
          Pick your vibe.
        </h1>
        <p className="rise mt-4 text-lg text-white/70" style={{ animationDelay: '120ms' }}>
          Same numbers either way. Just a different attitude.
        </p>

        <div className="mt-8 flex flex-col gap-4">
          <button
            onClick={() => onPick('nice')}
            className="rise group relative overflow-hidden rounded-[2rem] p-6 text-left text-black transition active:scale-[0.97]"
            style={{ animationDelay: '180ms', background: 'linear-gradient(135deg,#bef264,#5eead4)' }}
          >
            <span className="text-5xl" aria-hidden>😇</span>
            <span className="mt-3 block text-3xl font-black tracking-tight">Nice</span>
            <span className="mt-1 block font-semibold opacity-75">Kind, warm, a little proud of you.</span>
          </button>

          <button
            onClick={() => (savageLocked ? alert('Savage mode unlock is coming soon.') : onPick('savage'))}
            className="rise group relative overflow-hidden rounded-[2rem] p-6 text-left text-white transition active:scale-[0.97]"
            style={{ animationDelay: '240ms', background: 'linear-gradient(135deg,#f43f5e,#7c3aed)' }}
          >
            <span className="text-5xl" aria-hidden>😈</span>
            <span className="mt-3 flex items-center gap-2 text-3xl font-black tracking-tight">
              Savage {savageLocked && <span className="rounded-full bg-black/30 px-3 py-1 text-sm">🔒 Unlock</span>}
            </span>
            <span className="mt-1 block font-semibold opacity-80">Roasts your habits. Never you.</span>
          </button>
        </div>
      </div>
    </main>
  )
}
