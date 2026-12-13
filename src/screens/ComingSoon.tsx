export default function ComingSoon({ onBack }: { onBack: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="text-5xl">🚧</p>
      <h1 className="text-3xl font-black tracking-tight">Cooking this up.</h1>
      <p className="text-white/70">This part is being built. Check back soon.</p>
      <button
        onClick={onBack}
        className="rounded-full bg-white px-6 py-3 font-bold text-black active:scale-95"
      >
        Back
      </button>
    </main>
  )
}
