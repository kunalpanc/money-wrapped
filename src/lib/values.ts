/** Helpers that turn messy text from bank files into dates and numbers. */

const MONTHS: Record<string, number> = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
}

function iso(y: number, m: number, d: number): string | null {
  if (y < 100) y += 2000
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 1990 || y > 2100) return null
  const dt = new Date(Date.UTC(y, m - 1, d))
  if (dt.getUTCMonth() !== m - 1) return null // e.g. Feb 31
  return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`
}

/**
 * Reads a date like 12/31/2026, 12/31/26, 2026-12-31 or "Dec 31, 2026".
 * US banks only, so 03/04 means March 4. Returns YYYY-MM-DD, or null if it isn't a date.
 */
export function parseDate(input: string | undefined): string | null {
  if (!input) return null
  const s = input.trim().replace(/^"|"$/g, '')
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
  if (m) return iso(+m[1], +m[2], +m[3])
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})\b/)
  if (m) return iso(+m[3], +m[1], +m[2])
  m = s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{4})/)
  if (m) {
    const mon = MONTHS[m[1].toLowerCase().slice(0, 3)]
    if (mon) return iso(+m[3], mon, +m[2])
  }
  return null
}

/**
 * Reads money like "1,234.56", "-$12.34", "$12.34-", "(12.34)" or "USD 5".
 * Returns null for blank cells or text that isn't a number.
 */
export function parseAmount(input: string | undefined): number | null {
  if (input == null) return null
  let s = input.trim().replace(/^"|"$/g, '')
  if (!s) return null
  let negative = false
  if (/^\(.*\)$/.test(s)) { negative = true; s = s.slice(1, -1) }
  if (s.endsWith('-')) { negative = true; s = s.slice(0, -1) }
  s = s.replace(/usd|\$|,|\s/gi, '')
  if (s.startsWith('-')) { negative = !negative; s = s.slice(1) }
  else if (s.startsWith('+')) s = s.slice(1)
  if (!/^\d*\.?\d+$/.test(s)) return null
  const n = Number(s)
  return Math.round((negative ? -n : n) * 100) / 100
}

/** "Transaction Date " -> "transaction date", "Amount (USD)" -> "amount usd", "Trans. Date" -> "trans date" */
export function normalizeHeader(h: string): string {
  return h.replace(/^﻿/, '').toLowerCase().replace(/[^a-z0-9#]+/g, ' ').trim().replace(/\s+/g, ' ')
}
