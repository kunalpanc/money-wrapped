import { useEffect, useMemo, useRef, useState } from 'react'
import { canShareFiles, download, EXPORT_CSS, fileName, slideToBlob, toFile, BASIC_SCALE, FULL_SCALE } from '../lib/exportImage'
import type { Slide } from '../lib/slides'
import { isFullExportUnlocked } from '../lib/unlock'
import SlideView from './SlideView'

interface Props {
  slides: Slide[]
  index: number
  onClose: () => void
}

/**
 * Bottom sheet for saving and sharing slides as images.
 * Images are made in advance (current slide first) so the Share button works instantly:
 * phones only allow the share menu right after a tap, not after a long wait.
 */
export default function ShareSheet({ slides, index, onClose }: Props) {
  const scale = isFullExportUnlocked() ? FULL_SCALE : BASIC_SCALE
  const nodes = useRef<(HTMLDivElement | null)[]>([])
  const [blobs, setBlobs] = useState<(Blob | undefined)[]>([])
  const [error, setError] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)

  // Draw the current slide first, then the rest.
  useEffect(() => {
    let cancelled = false
    const order = [index, ...slides.map((_, i) => i).filter((i) => i !== index)]
    ;(async () => {
      await document.fonts?.ready
      for (const i of order) {
        if (cancelled) return
        const node = nodes.current[i]
        if (!node) continue
        try {
          const blob = await slideToBlob(node, scale)
          if (cancelled) return
          setBlobs((b) => { const next = [...b]; next[i] = blob; return next })
        } catch {
          if (!cancelled) setError('Sorry, we couldn’t make the image. Try taking a screenshot instead.')
          return
        }
      }
    })()
    return () => { cancelled = true }
  }, [slides, index, scale])

  const current = blobs[index]
  const allReady = slides.every((_, i) => blobs[i])
  const preview = useMemo(() => (current ? URL.createObjectURL(current) : null), [current])
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview) }, [preview])

  const currentFiles = current ? [toFile(current, fileName(slides[index], index))] : []
  const allFiles = allReady ? slides.map((s, i) => toFile(blobs[i]!, fileName(s, i))) : []
  const shareOne = currentFiles.length > 0 && canShareFiles(currentFiles)
  const shareAll = allFiles.length > 0 && canShareFiles(allFiles)
  const readyCount = blobs.filter(Boolean).length

  async function share(files: File[]) {
    setNote(null)
    try {
      await navigator.share({ files })
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setNote('Sharing didn’t work here. Use Save instead.')
    }
  }

  async function saveAll() {
    for (const [i, f] of allFiles.entries()) {
      download(f, f.name)
      if (i < allFiles.length - 1) await new Promise((r) => setTimeout(r, 350))
    }
    setNote(`Saved ${allFiles.length} images. If your browser asks, allow multiple downloads.`)
  }

  const btn = 'w-full rounded-full px-5 py-3.5 font-black transition active:scale-[0.97] disabled:opacity-40'

  return (
    <div className="fixed inset-0 z-40 flex flex-col justify-end bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div className="rise mx-auto w-full max-w-md rounded-t-[2rem] bg-[#17111f] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 ring-1 ring-white/10" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-4">
          <div className="aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/15">
            {preview ? <img src={preview} alt="Preview of your slide" className="h-full w-full object-cover" /> : <div className="h-full w-full animate-pulse bg-white/10" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xl font-black leading-tight">Share your Wrapped</p>
            <p className="mt-1 text-sm text-white/60">
              Story-sized images ({EXPORT_CSS.width * scale}×{EXPORT_CSS.height * scale}). Made on your phone, never uploaded.
            </p>
            <p className="mt-2 text-xs font-semibold text-white/40">{allReady ? `All ${slides.length} slides ready` : `Getting slides ready… ${readyCount}/${slides.length}`}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className="-mr-1 -mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-white/80">✕</button>
        </div>

        {error ? (
          <p className="mt-5 rounded-2xl bg-rose-500/15 p-4 text-sm font-semibold text-rose-200">{error}</p>
        ) : (
          <div className="mt-5 flex flex-col gap-2.5">
            {shareOne && (
              <button disabled={!current} onClick={() => share(currentFiles)} className={`${btn} bg-lime-300 text-black`}>
                Share this slide
              </button>
            )}
            <button disabled={!current} onClick={() => current && download(current, currentFiles[0].name)} className={`${btn} ${shareOne ? 'bg-white/10 text-white ring-1 ring-white/20' : 'bg-lime-300 text-black'}`}>
              Save this slide
            </button>
            <button disabled={!allReady} onClick={() => (shareAll ? share(allFiles) : saveAll())} className={`${btn} bg-white/10 text-white ring-1 ring-white/20`}>
              {shareAll ? `Share all ${slides.length} slides` : `Save all ${slides.length} slides`}
            </button>
            {shareAll && <p className="text-center text-xs text-white/45">Tip: on iPhone, pick “Save Images” to put them all in Photos.</p>}
            {note && <p className="text-center text-sm text-white/70">{note}</p>}
          </div>
        )}
      </div>

      {/* The slides, drawn off-screen at story size with no animation, for turning into images. */}
      <div aria-hidden className="pointer-events-none fixed left-[-9999px] top-0">
        {slides.map((s, i) => (
          <div key={i} ref={(el) => { nodes.current[i] = el }} style={{ width: EXPORT_CSS.width, height: EXPORT_CSS.height }}>
            <SlideView slide={s} animate={false} />
          </div>
        ))}
      </div>
    </div>
  )
}
