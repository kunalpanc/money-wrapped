import { useEffect, useState } from 'react'

const reduceMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/** Counts from 0 up to `target` with an ease-out, after `delay` ms. */
export function useCountUp(target: number, { duration = 1400, delay = 250, enabled = true } = {}) {
  const instant = !enabled || reduceMotion()
  const [value, setValue] = useState(instant ? target : 0)
  useEffect(() => {
    if (instant) {
      setValue(target)
      return
    }
    let raf = 0
    let start = 0
    const tick = (now: number) => {
      if (!start) start = now + delay
      const p = Math.min(1, Math.max(0, (now - start) / duration))
      setValue(target * (1 - Math.pow(1 - p, 4)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration, delay, instant])
  return value
}
