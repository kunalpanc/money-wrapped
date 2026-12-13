import { Component, type ReactNode } from 'react'

/** If anything crashes, show a friendly message instead of a blank screen. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { crashed: boolean }> {
  state = { crashed: false }

  static getDerivedStateFromError() {
    return { crashed: true }
  }

  render() {
    if (!this.state.crashed) return this.props.children
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6">
        <p className="text-5xl" aria-hidden>🫠</p>
        <h1 className="mt-4 text-4xl font-black leading-none tracking-tight">Oops, that’s on us.</h1>
        <p className="mt-4 text-lg text-white/75">
          Something went wrong while making your Wrapped. Your data is still only on your device and nothing was sent anywhere.
        </p>
        <p className="mt-3 text-white/60">Starting over usually fixes it. You’ll need to add your files again.</p>
        <button onClick={() => location.assign(location.pathname)} className="mt-8 w-full rounded-full bg-lime-300 px-6 py-4 text-lg font-black text-black active:scale-[0.97]">
          Start over
        </button>
      </main>
    )
  }
}
