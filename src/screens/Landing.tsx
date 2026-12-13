import type { Screen } from '../App'
import { WRAPPED_YEAR } from '../config'

const PRIVACY_POINTS = [
  { icon: '📱', title: 'Runs on your phone', text: 'Your file is read right here in your browser. Nothing is uploaded.' },
  { icon: '🙅', title: 'No login, no account', text: 'We don’t know who you are, and we like it that way.' },
  { icon: '🧹', title: 'Gone when you close the tab', text: 'We don’t save your transactions anywhere. Close the tab and they’re gone.' },
]

export default function Landing({ onNavigate }: { onNavigate: (s: Screen) => void }) {
  return (
    <main className="relative overflow-hidden">
      {/* Background gradient blobs */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-0">
        <div className="blob absolute -left-24 -top-24 h-80 w-80 rounded-full bg-fuchsia-600/60 blur-3xl" />
        <div className="blob-slow absolute -right-20 top-40 h-96 w-96 rounded-full bg-lime-400/40 blur-3xl" />
        <div className="blob absolute -bottom-10 left-10 h-72 w-72 rounded-full bg-indigo-600/50 blur-3xl" />
      </div>

      <section className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-between px-6 pb-10 pt-8">
        <header className="rise flex items-center gap-3 text-sm font-bold uppercase tracking-[0.25em] text-white/80">
          <img src="/favicon.svg" alt="" width="32" height="32" className="h-8 w-8" />
          Money Wrapped
        </header>

        <div className="py-10">
          <h1 className="rise-solid text-[3.4rem] font-black leading-[0.92] tracking-tighter sm:text-7xl" style={{ animationDelay: '80ms' }}>
            Your {WRAPPED_YEAR} money,{' '}
            <span className="bg-gradient-to-r from-lime-300 via-yellow-200 to-fuchsia-300 bg-clip-text text-transparent">
              wrapped.
            </span>
          </h1>
          <p className="rise-solid mt-6 text-lg leading-snug text-white/80" style={{ animationDelay: '160ms' }}>
            See where every dollar went. Free. No login. Your data never leaves your phone.
          </p>
        </div>

        <div className="rise flex flex-col gap-3" style={{ animationDelay: '240ms' }}>
          <button
            onClick={() => onNavigate('sample')}
            className="w-full rounded-full bg-lime-300 px-6 py-5 text-lg font-black text-black shadow-[0_10px_40px_-10px_rgba(190,242,100,0.8)] transition active:scale-[0.97]"
          >
            Try it with sample data ✨
          </button>
          <button
            onClick={() => onNavigate('upload')}
            className="w-full rounded-full border-2 border-white/80 bg-white/5 px-6 py-4 text-lg font-bold backdrop-blur transition active:scale-[0.97]"
          >
            Use my bank file
          </button>
          <div className="mt-2 flex justify-center gap-5 text-sm text-white/60">
            <button onClick={() => onNavigate('guide')} className="underline underline-offset-4">How to get your file</button>
            <button onClick={() => onNavigate('privacy')} className="underline underline-offset-4">Is this private?</button>
          </div>
        </div>
      </section>

      <section className="relative mx-auto max-w-md px-6 pb-16">
        <h2 className="text-3xl font-black tracking-tight">Private by design.</h2>
        <ul className="mt-6 flex flex-col gap-4">
          {PRIVACY_POINTS.map((p) => (
            <li key={p.title} className="flex gap-4 rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/10">
              <span className="text-3xl" aria-hidden>{p.icon}</span>
              <div>
                <h3 className="font-bold">{p.title}</h3>
                <p className="mt-1 text-white/70">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <button onClick={() => onNavigate('privacy')} className="mt-5 w-full rounded-full border border-white/25 px-5 py-3 font-bold text-white/85 active:scale-[0.97]">
          Read the full privacy page
        </button>
        <p className="mt-8 text-xs leading-relaxed text-white/50">
          Just for fun. Not financial advice. Not affiliated with Spotify or any bank.
        </p>
      </section>
    </main>
  )
}
