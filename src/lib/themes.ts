import type { SlideId } from './slides'

/** Each slide gets its own color theme. Safe to tweak colors here. */
export interface Theme {
  background: string
  /** Main text color. */
  fg: string
  /** Highlight color for the big number. */
  accent: string
  /** Two soft shapes floating in the background. */
  blobs: [string, string]
}

export const THEMES: Record<SlideId, Theme> = {
  intro: { background: '#0b0710', fg: '#ffffff', accent: '#bef264', blobs: ['#c026d3', '#4f46e5'] },
  total: { background: 'linear-gradient(160deg,#d9f99d 0%,#4ade80 55%,#16a34a 100%)', fg: '#052e16', accent: '#052e16', blobs: ['#fef08a', '#14532d'] },
  topCategory: { background: 'linear-gradient(160deg,#f472b6 0%,#a855f7 55%,#6d28d9 100%)', fg: '#ffffff', accent: '#fde047', blobs: ['#fda4af', '#3b0764'] },
  topMerchant: { background: 'linear-gradient(160deg,#fdba74 0%,#f97316 45%,#e11d48 100%)', fg: '#ffffff', accent: '#fef9c3', blobs: ['#fde68a', '#881337'] },
  top5: { background: 'linear-gradient(160deg,#38bdf8 0%,#2563eb 55%,#1e1b4b 100%)', fg: '#ffffff', accent: '#a5f3fc', blobs: ['#67e8f9', '#312e81'] },
  delivery: { background: 'linear-gradient(160deg,#fb7185 0%,#dc2626 50%,#450a0a 100%)', fg: '#ffffff', accent: '#fecdd3', blobs: ['#fda4af', '#7f1d1d'] },
  coffee: { background: 'linear-gradient(160deg,#fde68a 0%,#f59e0b 50%,#92400e 100%)', fg: '#1c0a00', accent: '#1c0a00', blobs: ['#fffbeb', '#78350f'] },
  subscriptions: { background: 'linear-gradient(160deg,#5eead4 0%,#14b8a6 50%,#134e4a 100%)', fg: '#ffffff', accent: '#ecfeff', blobs: ['#ccfbf1', '#042f2e'] },
  biggest: { background: 'linear-gradient(160deg,#c4b5fd 0%,#7c3aed 50%,#1e1b4b 100%)', fg: '#ffffff', accent: '#d9f99d', blobs: ['#f0abfc', '#1e1b4b'] },
  month: { background: 'linear-gradient(160deg,#fef08a 0%,#facc15 40%,#ea580c 100%)', fg: '#1a0b00', accent: '#1a0b00', blobs: ['#ffffff', '#c2410c'] },
  personality: { background: '#0b0710', fg: '#ffffff', accent: '#f0abfc', blobs: ['#db2777', '#0891b2'] },
  invest: { background: 'linear-gradient(160deg,#6ee7b7 0%,#10b981 45%,#064e3b 100%)', fg: '#ffffff', accent: '#ecfccb', blobs: ['#d9f99d', '#022c22'] },
  summary: { background: '#0b0710', fg: '#ffffff', accent: '#bef264', blobs: ['#a21caf', '#0d9488'] },
}
