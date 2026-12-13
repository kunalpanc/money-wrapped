/** Formats a number of dollars like "$1,234" (or "$12.50" when cents matter). */
export function formatMoney(amount: number, opts: { cents?: boolean } = {}): string {
  const cents = opts.cents ?? Math.abs(amount) < 100
  return amount.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents ? 2 : 0,
    maximumFractionDigits: cents ? 2 : 0,
  })
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-01-03" -> "Jan 3" (or "Jan 3, 2026" with year) */
export function formatDate(iso: string, opts: { year?: boolean } = {}): string {
  const [y, m, d] = iso.split('-').map(Number)
  return `${MONTHS_SHORT[m - 1]} ${d}${opts.year ? `, ${y}` : ''}`
}

/** 1284 -> "1,284" */
export const formatCount = (n: number) => n.toLocaleString('en-US')

/** "1 fee" / "3 fees" */
export const plural = (n: number, one: string, many = one + 's') => `${formatCount(n)} ${n === 1 ? one : many}`
