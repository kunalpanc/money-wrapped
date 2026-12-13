import { SITE_NAME } from '../config'

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: 'Your file never leaves your device',
    body: [
      `When you add a bank file, ${SITE_NAME} reads it right here in your browser. It is never uploaded to us or anyone else.`,
      'All the math, the funny lines and the images you share are made on your phone or computer.',
    ],
  },
  {
    title: 'Nothing is saved',
    body: [
      'We don’t store your transactions anywhere: not on a server, not in a database, not in your browser’s storage.',
      'Close the tab and your data is gone. Come back later and you’ll add your file again.',
    ],
  },
  {
    title: 'No accounts, no bank logins',
    body: [
      'You never sign up, and we never ask for your bank password. We don’t connect to your bank at all. You download the file yourself and choose what to add.',
    ],
  },
  {
    title: 'What we do count',
    body: [
      'We use Vercel Analytics to count page visits: which page was opened, the type of device, and the rough country. It doesn’t use cookies and doesn’t see anything from your file.',
    ],
  },
  {
    title: 'Check it yourself',
    body: [
      'Once this page has loaded, turn on airplane mode. Everything still works (adding files, the slides, saving images) because nothing needs the internet.',
      'Developers can open the Network tab in their browser’s developer tools and see that no transaction data is ever sent.',
    ],
  },
  {
    title: 'Just for fun',
    body: [
      `${SITE_NAME} is for entertainment. It is not financial advice. Numbers come from the files you add and may not match your bank exactly. The “If you had invested it” slide is an illustration, not a prediction.`,
      `${SITE_NAME} is not affiliated with Spotify or any bank.`,
    ],
  },
]

export default function Privacy({ onBack }: { onBack: () => void }) {
  return (
    <main className="mx-auto min-h-dvh max-w-md px-5 pb-16 pt-6">
      <button onClick={onBack} className="text-sm text-white/60">← Back</button>
      <p className="mt-6 text-5xl" aria-hidden>🔒</p>
      <h1 className="mt-3 text-4xl font-black leading-none tracking-tight">Privacy, in plain English</h1>
      <p className="mt-3 text-lg text-white/75">Short version: your money data stays on your device. Always.</p>
      <div className="mt-8 flex flex-col gap-4">
        {SECTIONS.map((s) => (
          <section key={s.title} className="rounded-3xl bg-white/[0.06] p-5 ring-1 ring-white/10">
            <h2 className="text-lg font-black leading-tight">{s.title}</h2>
            {s.body.map((p, i) => <p key={i} className="mt-2 leading-relaxed text-white/75">{p}</p>)}
          </section>
        ))}
      </div>
      <p className="mt-8 text-xs text-white/40">Last updated December 2026.</p>
    </main>
  )
}
