import type { CSSProperties } from 'react'
import { SITE_URL } from '../config'
import { formatCount, formatMoney } from '../lib/format'
import type { BigNumber, Slide } from '../lib/slides'
import { THEMES } from '../lib/themes'
import { useCountUp } from './useCountUp'

/**
 * Draws one slide. Every size is in "cqw" (percent of the slide's width), so the same
 * slide looks identical on a 360px phone and in a 1080×1920 export.
 */

const formatBig = (b: BigNumber, v: number) =>
  b.kind === 'money' ? formatMoney(Math.round(v), { cents: false }) : b.kind === 'percent' ? `${Math.round(v)}%` : formatCount(Math.round(v))

function Big({ big, color, animate }: { big: BigNumber; color: string; animate: boolean }) {
  const v = useCountUp(big.value, { enabled: animate })
  const final = formatBig(big, big.value)
  // Shrink long numbers so they always fit on one line.
  const size = Math.min(25, 160 / final.length)
  return (
    <p className="pop font-black leading-none tracking-[-0.05em] tabular-nums" style={{ fontSize: `${size}cqw`, color, animationDelay: '120ms' }}>
      {formatBig(big, v)}
      {big.suffix && <span className="ml-[2cqw] align-baseline tracking-tight" style={{ fontSize: `${size * 0.3}cqw` }}>{big.suffix}</span>}
    </p>
  )
}

const titleSize = (t: string) => (t.length <= 9 ? 14 : t.length <= 14 ? 11.5 : t.length <= 22 ? 9.5 : 7.5)
/** Shrinks a summary value so its longest word fits inside a half-width box. */
const cellSize = (v: string) => Math.min(7.5, 52 / Math.max(5, ...v.split(' ').map((w) => w.length)), v.length > 14 ? 5.5 : 99)
const delay = (ms: number): CSSProperties => ({ animationDelay: `${ms}ms` })

export default function SlideView({ slide, animate = true }: { slide: Slide; animate?: boolean }) {
  const t = THEMES[slide.id]
  const isSummary = slide.id === 'summary'
  const isList = !!slide.list
  return (
    <div className={`slide relative h-full w-full overflow-hidden [container-type:size] ${animate ? '' : 'no-anim'}`} style={{ background: t.background, color: t.fg }}>
      {/* Floating background shapes */}
      <div aria-hidden className="blob absolute -left-[25cqw] -top-[20cqw] h-[85cqw] w-[85cqw] rounded-full opacity-60 blur-[14cqw]" style={{ background: t.blobs[0] }} />
      <div aria-hidden className="blob-slow absolute -bottom-[25cqw] -right-[25cqw] h-[100cqw] w-[100cqw] rounded-full opacity-60 blur-[16cqw]" style={{ background: t.blobs[1] }} />
      <div aria-hidden className="spin-slow absolute right-[-18cqw] top-[22cqw] h-[60cqw] w-[60cqw] rounded-[14cqw] border-[1.2cqw] opacity-15" style={{ borderColor: t.fg }} />

      <div className="relative flex h-full flex-col px-[8cqw] pb-[13cqw] pt-[17cqw]">
        <p className="rise text-[4.4cqw] font-extrabold uppercase tracking-[0.18em] opacity-85">{slide.kicker}</p>

        <div className={`flex flex-1 flex-col ${isList || isSummary ? 'justify-start pt-[6cqw]' : 'justify-center'}`}>
          {slide.emoji && !isSummary && <p className="pop text-[14cqw] leading-none" style={delay(60)}>{slide.emoji}</p>}

          {slide.title && !isSummary && (
            <h2 className="rise mt-[2cqw] font-black leading-[0.95] tracking-[-0.04em] [text-wrap:balance]" style={{ fontSize: `${titleSize(slide.title)}cqw`, ...delay(80) }}>
              {slide.title}
            </h2>
          )}

          {slide.big && <div className="mt-[3cqw]"><Big big={slide.big} color={t.accent} animate={animate} /></div>}

          {slide.detail && !isSummary && (
            <p className={`rise mt-[3cqw] font-bold leading-snug opacity-90 ${slide.id === 'personality' ? 'text-[6cqw]' : 'text-[4.8cqw]'}`} style={delay(260)}>
              {slide.detail}
            </p>
          )}

          {slide.list && (
            <ol className="mt-[5cqw] flex flex-col gap-[2.6cqw]">
              {slide.list.map((item, i) => (
                <li key={i} className="rise flex items-center gap-[3cqw] rounded-[4cqw] bg-black/15 px-[4cqw] py-[3cqw] backdrop-blur-sm" style={delay(200 + i * 140)}>
                  {slide.id === 'top5' && <span className="w-[7cqw] text-[7cqw] font-black leading-none" style={{ color: t.accent }}>{i + 1}</span>}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[5.2cqw] font-extrabold leading-tight">{item.label}</span>
                    {item.note && <span className="block text-[3.4cqw] font-semibold opacity-75">{item.note}</span>}
                  </span>
                  <span className="shrink-0 text-[5cqw] font-black tabular-nums">{item.value}</span>
                </li>
              ))}
            </ol>
          )}

          {isSummary && (
            <>
              <div className="pop mt-[2cqw] flex items-center gap-[4cqw]" style={delay(60)}>
                <span className="text-[15cqw] leading-none">{slide.emoji}</span>
                <h2 className="font-black leading-[0.95] tracking-[-0.04em] [text-wrap:balance]" style={{ fontSize: `${titleSize(slide.title ?? '') * 0.85}cqw`, color: t.accent }}>
                  {slide.title}
                </h2>
              </div>
              <div className="mt-[7cqw] grid grid-cols-2 gap-[3cqw]">
                {slide.cells?.map((c, i) => (
                  <div key={c.label} className="rise rounded-[5cqw] bg-white/[0.08] p-[4.5cqw] ring-1 ring-white/15" style={delay(200 + i * 120)}>
                    <p className="text-[3.3cqw] font-bold uppercase tracking-wider opacity-70">{c.label}</p>
                    <p className="mt-[1.5cqw] font-black leading-[1.05] tracking-tight" style={{ fontSize: `${cellSize(c.value)}cqw` }}>{c.value}</p>
                  </div>
                ))}
              </div>
              <p className="rise mt-[6cqw] text-[6cqw] font-extrabold leading-[1.15] [text-wrap:pretty]" style={delay(700)}>{slide.line}</p>
            </>
          )}
        </div>

        {!isSummary && <p className="rise text-[6cqw] font-extrabold leading-[1.15] tracking-[-0.01em] [text-wrap:pretty]" style={delay(isList ? 900 : 520)}>
          {slide.line}
        </p>}
        {slide.footnote && <p className="rise mt-[3cqw] text-[3cqw] font-semibold leading-snug opacity-75" style={delay(700)}>{slide.footnote}</p>}
      </div>

      {/* Watermark */}
      <p className="absolute inset-x-0 bottom-[5cqw] text-center text-[3.2cqw] font-extrabold uppercase tracking-[0.3em] opacity-70">
        {SITE_URL}
      </p>
    </div>
  )
}
