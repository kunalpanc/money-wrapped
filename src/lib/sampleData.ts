import type { RawTxn } from './types'

/**
 * A made-up but realistic year of spending for "Try it with sample data".
 *
 * It's generated from a fixed seed, so the demo shows the SAME numbers every time
 * (important for screen recordings). Change SEED to get a different (but stable) year.
 *
 * The rows look like real bank descriptions ("DOORDASH*CHIPOTLE", "SQ *BLUE BOTTLE")
 * and include card payments, paychecks and refunds, so the demo goes through exactly
 * the same cleaning as a real upload.
 */
const SEED = 2026

/** Small, fast pseudo-random generator (mulberry32). Same seed, same numbers. */
function makeRandom(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateSampleYear(year = 2026): RawTxn[] {
  const rand = makeRandom(SEED)
  const pick = <T,>(list: T[]) => list[Math.floor(rand() * list.length)]
  const money = (min: number, max: number) => Math.round((min + rand() * (max - min)) * 100) / 100
  const out: RawTxn[] = []
  const card = (date: string, description: string, amount: number) => out.push({ date, description, amount, fileId: 'demo-card', accountKind: 'card' })
  const bank = (date: string, description: string, amount: number) => out.push({ date, description, amount, fileId: 'demo-checking', accountKind: 'bank' })
  const iso = (d: Date) => d.toISOString().slice(0, 10)
  const day = (m: number, d: number) => `${year}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`

  const restaurants = ['CHIPOTLE', 'SWEETGREEN', 'SHAKE SHACK', 'THAI BASIL KITCHEN', 'PANDA EXPRESS', 'JOES PIZZA', 'SUSHI ZONE', 'TACOS EL GORDO', 'CAVA', 'HALAL GUYS']
  const localSpots = ['TST* LUCKYS TAVERN', 'TST* THE NOODLE BAR', 'SQ *MAMAS KITCHEN', 'TST* OSTERIA LUCA', 'SQ *TAQUERIA LA FONDA', 'TST* BRICK OVEN PIZZA']
  const bars = ['TST* THE DEAD RABBIT BAR', 'SQ *HOPS & BARLEY BREWING', 'TST* MIDNIGHT LOUNGE', 'SQ *CORNER TAVERN']

  for (let d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
    const date = iso(d)
    const wd = d.getUTCDay()
    const weekend = wd === 0 || wd === 5 || wd === 6
    const m = d.getUTCMonth() + 1

    // Coffee: Starbucks most weekdays-ish
    if (rand() < (weekend ? 0.15 : 0.29)) card(date, `STARBUCKS STORE ${10000 + Math.floor(rand() * 9000)}`, pick([5.45, 5.95, 6.25, 6.75, 7.15]))
    if (rand() < 0.05) card(date, 'SQ *BLUE BOTTLE COFFEE', pick([5.5, 6.0, 7.25]))
    // Food delivery: the star of the show, heavier on weekends
    if (rand() < (weekend ? 0.42 : 0.2)) card(date, `DOORDASH*${pick(restaurants)}`, money(19, 58))
    if (rand() < 0.05) card(date, 'UBER   *EATS', money(22, 48))
    // Fast food
    if (rand() < 0.07) card(date, `CHIPOTLE ${1000 + Math.floor(rand() * 8000)}`, money(11.5, 16))
    if (rand() < 0.05 && wd !== 0) card(date, 'CHICK-FIL-A #0' + Math.floor(rand() * 9000), money(9, 15))
    if (rand() < 0.025) card(date, "MCDONALD'S F" + Math.floor(rand() * 90000), money(7, 13))
    // Going out
    if (rand() < (weekend ? 0.12 : 0.04)) card(date, pick(localSpots), money(28, 95))
    if (rand() < (weekend ? 0.15 : 0.02)) card(date, pick(bars), money(22, 85))
    // Groceries (every ~10 days) and Costco now and then
    if (rand() < 0.1) card(date, `TRADER JOE S #${100 + Math.floor(rand() * 800)}`, money(38, 96))
    if (rand() < 0.025) card(date, 'WHOLEFDS MKT 10155', money(25, 70))
    if (rand() < 0.012) card(date, 'COSTCO WHSE #0123', money(110, 240))
    // Getting around
    if (rand() < (weekend ? 0.2 : 0.07)) card(date, 'UBER   *TRIP', money(11, 38))
    if (rand() < 0.03) card(date, 'LYFT   *RIDE', money(12, 30))
    if (rand() < 0.06) card(date, `SHELL OIL ${57000000 + Math.floor(rand() * 999999)}`, money(38, 62))
    // Shopping
    if (rand() < 0.16) card(date, `AMAZON MKTPL*${Math.floor(rand() * 1e9).toString(36).toUpperCase()}`, money(9, 85))
    if (rand() < 0.035) card(date, 'TARGET T-1234', money(18, 95))
    if (rand() < 0.012) card(date, 'SEPHORA.COM', money(30, 90))
    if (rand() < 0.01) card(date, 'TJ MAXX #0812', money(25, 80))
    // Fun
    if (rand() < 0.015) card(date, 'AMC THEATRES ONLINE', money(16, 34))
    if (rand() < 0.02) card(date, 'CVS/PHARMACY #01234', money(7, 35))
    // Paydays and card payments on the checking account
    if (d.getUTCDate() === 1 || d.getUTCDate() === 15) bank(date, 'ACME CORP DES:PAYROLL ID:XXXXX12345', -2650)
    if (d.getUTCDate() === 25) bank(date, 'Payment to Chase card ending in 1234', 2400)
    if (d.getUTCDate() === 25) card(date, 'Payment Thank You-Mobile', -2400)
    if (d.getUTCDate() === 2) bank(date, 'Zelle payment to LANDLORD RENT', 1650)
    if (m === 6 && d.getUTCDate() === 30) bank(date, 'Online Transfer to SAV ...1234', 500)
  }

  // Subscriptions (fixed day each month). Netflix raises its price in July. Hulu gets cancelled after August.
  for (let m = 1; m <= 12; m++) {
    card(day(m, 3), 'NETFLIX.COM', m < 7 ? 15.49 : 17.99)
    card(day(m, 8), 'SPOTIFY USA', 11.99)
    card(day(m, 11), 'APPLE.COM/BILL', 2.99)
    card(day(m, 14), 'OPENAI *CHATGPT SUBSCR', 20)
    card(day(m, 19), 'DOORDASH DASHPASS', 9.99)
    card(day(m, 22), 'PLANET FITNESS', 24.99)
    if (m <= 8) card(day(m, 27), 'HULU 877-8244858', 9.99)
    // Bills on checking
    bank(day(m, 5), 'VERIZON WIRELESS DES:PAYMENTS', 85)
    bank(day(m, 9), 'PGANDE WEB ONLINE', money(55, 130))
  }

  // One-off big moments
  card(day(3, 14), 'DELTA AIR 0062345678901', 412.6) // spring break flight
  card(day(3, 20), 'AIRBNB * HMABC1234', 886)
  card(day(7, 12), 'TICKETMASTER', 248.5) // concert
  card(day(8, 2), 'SOUTHWES 5262345678901', 239.96)
  card(day(8, 3), 'MARRIOTT AUSTIN DOWNTOWN', 318.4)
  card(day(10, 31), 'SQ *SPIRIT HALLOWEEN', 64.99)
  card(day(11, 27), 'BEST BUY 00012345', 1299.99) // Black Friday TV
  card(day(12, 6), 'BEST BUY 00012345', -200) // price adjustment refund
  card(day(12, 12), 'AMAZON MKTPL*HOLIDAY1', 342.18) // holiday gifts
  card(day(4, 18), 'APPLE STORE R123', 249) // AirPods
  card(day(9, 9), 'PURCHASE INTEREST CHARGE', 18.4) // left out by cleaning (fee)

  return out.sort((a, b) => a.date.localeCompare(b.date))
}
