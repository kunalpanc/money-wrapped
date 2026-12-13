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
