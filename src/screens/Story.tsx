import { useCallback, useEffect, useRef, useState } from 'react'
import ShareSheet from '../components/ShareSheet'
import SlideView from '../components/SlideView'
import type { Vibe } from '../data/copy'
import type { Slide } from '../lib/slides'
import { isSavageUnlocked } from '../lib/unlock'

interface Props {
  slides: Slide[]
  vibe: Vibe
  onClose: () => void
  onSwitchVibe: (v: Vibe) => void
  onDetails: () => void
}

const HOLD_MS = 220
const SWIPE_PX = 45

/** Full-screen, Instagram-style story viewer. */
export default function Story({ slides, vibe, onClose, onSwitchVibe, onDetails }: Props) {
  const [index, setIndex] = useState(0)
  const [held, setHeld] = useState(false)
  const [sharing, setSharing] = useState(false)
  const paused = held || sharing
  const press = useRef<{ x: number; y: number; t: number; timer: number; held: boolean } | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const slide = slides[index]
  const last = index === slides.length - 1

  const go = useCallback((delta: number) => setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + delta))), [slides.length])

  // New slide list (vibe switched): start over.
  useEffect(() => {
    setIndex(0)
  }, [slides])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sharing) {
        if (e.key === 'Escape') setSharing(false)
        return
      }
      if (e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); go(1) }
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, onClose, sharing])

  function onPointerDown(e: React.PointerEvent) {
    if ((e.target as HTMLElement).closest('button')) return
    const timer = window.setTimeout(() => { if (press.current) { press.current.held = true; setHeld(true) } }, HOLD_MS)
    press.current = { x: e.clientX, y: e.clientY, t: Date.now(), timer, held: false }
  }

  function onPointerUp(e: React.PointerEvent) {
    const p = press.current
    press.current = null
    if (!p) return
    clearTimeout(p.timer)
    setHeld(false)
    if (p.held) return // press-and-hold just pauses
    const dx = e.clientX - p.x
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(e.clientY - p.y)) return go(dx < 0 ? 1 : -1)
    const rect = frame.current!.getBoundingClientRect()
    go(e.clientX - rect.left < rect.width * 0.33 ? -1 : 1)
  }

  const otherVibe: Vibe = vibe === 'nice' ? 'savage' : 'nice'
  const canSwitch = otherVibe === 'nice' || isSavageUnlocked()

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black">
      <div
        ref={frame}
        className="relative h-full w-full touch-none select-none overflow-hidden sm:h-[min(100dvh-2rem,920px)] sm:w-auto sm:aspect-[9/16] sm:rounded-[2rem] sm:shadow-2xl"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => { if (press.current) clearTimeout(press.current.timer); press.current = null; setHeld(false) }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <div key={`${vibe}-${index}`} className="slide-in h-full w-full">
          <SlideView slide={slide} />
        </div>

        {/* Progress bar */}
        <div className="absolute inset-x-0 top-0 z-10 flex gap-1 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
          {slides.map((s, i) => (
            <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35">
              <div
                key={`${vibe}-${index}-${i}`}
                className="h-full rounded-full bg-white"
                style={
                  i < index ? { width: '100%' }
                  : i > index ? { width: '0%' }
                  : s.duration
                    ? { animation: `progress ${s.duration}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }
                    : { width: '100%' }
                }
                onAnimationEnd={i === index ? () => go(1) : undefined}
              />
            </div>
          ))}
        </div>

        <div className="absolute right-2 top-[max(1.25rem,calc(env(safe-area-inset-top)+0.5rem))] z-10 flex items-center gap-1">
          {!last && (
            <button onClick={() => setSharing(true)} aria-label="Share" className="grid h-10 w-10 place-items-center rounded-full text-white/90 mix-blend-difference">
              <ShareIcon />
            </button>
          )}
          <button onClick={onClose} aria-label="Close" className="grid h-10 w-10 place-items-center rounded-full text-xl text-white/90 mix-blend-difference">
            ✕
          </button>
        </div>

        {last && (
          <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2 bg-gradient-to-t from-black/80 via-black/50 to-transparent px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-16">
            <button onClick={() => setSharing(true)} className="flex items-center justify-center gap-2 rounded-full bg-lime-300 px-4 py-3.5 text-lg font-black text-black active:scale-95">
              <ShareIcon /> Share my Wrapped
            </button>
            <div className="flex gap-2">
              <button onClick={() => setIndex(0)} className="flex-1 rounded-full bg-white/15 px-4 py-3 font-black text-white ring-1 ring-white/30 backdrop-blur active:scale-95">↺ Replay</button>
              {canSwitch && (
                <button onClick={() => onSwitchVibe(otherVibe)} className="flex-1 rounded-full bg-white/15 px-4 py-3 font-black text-white ring-1 ring-white/30 backdrop-blur active:scale-95">
                  {otherVibe === 'savage' ? '😈 Go savage' : '😇 Go nice'}
                </button>
              )}
            </div>
            <button onClick={onDetails} className="py-1 text-sm font-semibold text-white/70 underline underline-offset-4">See every transaction</button>
          </div>
        )}
      </div>
      {sharing && <ShareSheet slides={slides} index={index} onClose={() => setSharing(false)} />}
    </div>
  )
}

function ShareIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  )
}
