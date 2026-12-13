import { describe, expect, it } from 'vitest'
import { COPY, PERSONALITY_COPY, type Vibe } from '../data/copy'
import { PERSONALITIES } from '../data/personalities'
import { cleanTransactions } from './clean'
import { generateSampleYear } from './sampleData'
import { buildSlides, fill } from './slides'
import { computeStats } from './stats'
import type { Txn } from './types'

const demo = computeStats(cleanTransactions(generateSampleYear(), 2026).txns, 2026, () => 0)!
const VIBES: Vibe[] = ['nice', 'savage']

describe('copy', () => {
  it.each(Object.keys(COPY))('%s has at least 6 nice and 6 savage lines', (key) => {
    const c = COPY[key as keyof typeof COPY]
    expect(c.nice.length).toBeGreaterThanOrEqual(6)
    expect(c.savage.length).toBeGreaterThanOrEqual(6)
  })

  it('every personality has nice and savage descriptions', () => {
    for (const p of PERSONALITIES) {
      expect(PERSONALITY_COPY[p.id]?.nice.length, p.id).toBeGreaterThan(0)
      expect(PERSONALITY_COPY[p.id]?.savage.length, p.id).toBeGreaterThan(0)
    }
  })

  it('never jokes about sensitive topics', () => {
    const all = [...Object.values(COPY), ...Object.values(PERSONALITY_COPY)].flatMap((c) => [...c.nice, ...c.savage]).join('\n').toLowerCase()
    const banned = ['broke', 'poor', 'debt', 'fat', 'ugly', 'loser', 'stupid', 'dumb', 'idiot', 'salary', 'income', 'paycheck', 'diet', 'weight']
    for (const word of banned) expect(all, word).not.toMatch(new RegExp(`\\b${word}\\b`))
  })
})

describe('fill', () => {
  it('fills placeholders', () => {
    expect(fill('Hi {name}, {n}!', { name: 'Kunal', n: '3' })).toBe('Hi Kunal, 3!')
  })
  it('returns null when a placeholder is missing', () => {
    expect(fill('That’s {comparison}.', {})).toBeNull()
  })
})

describe('buildSlides', () => {
  it.each(VIBES)('demo has every slide (%s)', (vibe) => {
    const slides = buildSlides(demo, vibe, () => 0)
    expect(slides.map((s) => s.id)).toEqual(['intro', 'total', 'topCategory', 'topMerchant', 'top5', 'delivery', 'coffee', 'subscriptions', 'biggest', 'month', 'personality', 'invest', 'summary'])
  })

  it('never leaves a {placeholder} behind, whatever line is picked', () => {
    for (const vibe of VIBES) {
      for (let i = 0; i < 12; i++) {
        const r = i / 12
        for (const s of buildSlides(demo, vibe, () => r)) {
          const text = [s.line, s.detail, s.title, ...(s.cells ?? []).map((c) => c.value)].join(' ')
          expect(text, s.id).not.toMatch(/[{}]/)
          expect(text, s.id).not.toContain('undefined')
          expect(text, s.id).not.toContain('NaN')
        }
      }
    }
  })

  it('nice and savage use the same numbers', () => {
    const nice = buildSlides(demo, 'nice', () => 0)
    const savage = buildSlides(demo, 'savage', () => 0)
    expect(nice.map((s) => s.big)).toEqual(savage.map((s) => s.big))
    expect(nice.map((s) => s.line)).not.toEqual(savage.map((s) => s.line))
  })

  it('shows the demo numbers', () => {
    const by = Object.fromEntries(buildSlides(demo, 'nice', () => 0).map((s) => [s.id, s]))
    expect(by.total.big).toEqual({ value: 27787.62, kind: 'money' })
    expect(by.topCategory.title).toBe('Food delivery')
    expect(by.topMerchant.title).toBe('DoorDash')
    expect(by.coffee).toMatchObject({ title: 'Starbucks', big: { value: 84, kind: 'count' } })
    expect(by.personality.title).toBe('The DoorDash Diplomat')
    expect(by.invest.footnote).toMatch(/not financial advice/i)
    expect(by.summary.cells).toHaveLength(4)
  })

  it('skips slides without enough data and still works with very little', () => {
    const tiny: Txn[] = [
      { id: '1', date: '2026-03-01', amount: 40, merchant: 'Target', category: 'Shopping (in store)', description: 'TARGET', fileId: 'f' },
      { id: '2', date: '2026-03-02', amount: 5, merchant: 'Mystery Shop', category: 'Other', description: 'X', fileId: 'f' },
    ]
    const s = computeStats(tiny, 2026, () => 0)!
    for (const vibe of VIBES) {
      const ids = buildSlides(s, vibe).map((x) => x.id)
      expect(ids).toEqual(['intro', 'total', 'topCategory', 'topMerchant', 'biggest', 'personality', 'summary'])
    }
  })
})

describe('biggest purchase', () => {
  it('skips bills', () => {
    const txns: Txn[] = [
      { id: '1', date: '2026-03-01', amount: 1500, merchant: 'Rent', category: 'Bills and utilities', description: 'RENT', fileId: 'f' },
      { id: '2', date: '2026-03-02', amount: 80, merchant: 'Target', category: 'Shopping (in store)', description: 'TARGET', fileId: 'f' },
    ]
    expect(computeStats(txns, 2026, () => 0)!.biggestPurchase.merchant).toBe('Target')
  })
})
