import { toBlob } from 'html-to-image'
import { WRAPPED_YEAR } from '../config'
import type { Slide } from './slides'

/**
 * Turning slides into images. Happens 100% on your device: the slide is drawn into a
 * picture in the browser. Nothing is uploaded.
 *
 * Slides are laid out at 360×640 and drawn at 3× = 1080×1920 (Instagram/TikTok story size).
 */
export const EXPORT_CSS = { width: 360, height: 640 }
export const FULL_SCALE = 3 // 1080×1920
export const BASIC_SCALE = 2 // 720×1280, for when full HD gets locked behind the paywall later

export async function slideToBlob(node: HTMLElement, scale: number): Promise<Blob> {
  const opts = { ...EXPORT_CSS, pixelRatio: scale, skipFonts: true, cacheBust: false }
  // Safari sometimes draws the very first picture incomplete, so we draw it twice the first time.
  if (!warmedUp) {
    await toBlob(node, opts).catch(() => null)
    warmedUp = true
  }
  const blob = await toBlob(node, opts)
  if (!blob) throw new Error('Could not create the image.')
  return blob
}
let warmedUp = false

export function fileName(slide: Slide, index: number) {
  return `money-wrapped-${WRAPPED_YEAR}-${String(index + 1).padStart(2, '0')}-${slide.id}.png`
}

export function toFile(blob: Blob, name: string) {
  return new File([blob], name, { type: 'image/png' })
}

/** Can this phone/browser share image files (iPhone, Android, some desktops)? */
export function canShareFiles(files: File[]) {
  try {
    return typeof navigator.share === 'function' && !!navigator.canShare?.({ files })
  } catch {
    return false
  }
}

/** Saves a file to the device by "clicking" a hidden download link. */
export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
