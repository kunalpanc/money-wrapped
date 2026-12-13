import { describe, expect, it } from 'vitest'
import { EXPORT_CSS, FULL_SCALE, fileName } from './exportImage'
import type { Slide } from './slides'

describe('export', () => {
  it('full size is 1080×1920', () => {
    expect(EXPORT_CSS.width * FULL_SCALE).toBe(1080)
    expect(EXPORT_CSS.height * FULL_SCALE).toBe(1920)
  })
  it('names files in story order', () => {
    expect(fileName({ id: 'total' } as Slide, 1)).toBe('money-wrapped-2026-02-total.png')
  })
})
