/**
 * PRICE BENCHMARKS — safe to edit!
 *
 * Used for comparisons like "That's 14 round trip flights to Miami."
 * We divide an amount by the price and only use a benchmark when the answer is a
 * nice number (between 2 and 99).
 *
 * one:  how to say one of it   ("round trip flight to Miami")
 * many: how to say several     ("round trip flights to Miami")
 * price: rough US price in dollars, late 2026
 * tags: which slides may use it. "big" = for big totals, "food" = for food spending.
 */
export interface Benchmark {
  id: string
  one: string
  many: string
  price: number
  tags: ('big' | 'food' | 'small')[]
}

export const BENCHMARKS: Benchmark[] = [
  { id: 'miami-flight', one: 'round trip flight to Miami', many: 'round trip flights to Miami', price: 350, tags: ['big'] },
  { id: 'raleigh-rent', one: 'month of rent in Raleigh', many: 'months of rent in Raleigh', price: 1550, tags: ['big', 'food'] },
  { id: 'iphone', one: 'brand new iPhone', many: 'brand new iPhones', price: 1099, tags: ['big'] },
  { id: 'airpods', one: 'pair of AirPods Pro', many: 'pairs of AirPods Pro', price: 249, tags: ['big', 'food'] },
  { id: 'ps5', one: 'PlayStation 5', many: 'PlayStation 5s', price: 499, tags: ['big'] },
  { id: 'japan-trip', one: 'week-long trip to Japan', many: 'week-long trips to Japan', price: 3200, tags: ['big'] },
  { id: 'vegas-weekend', one: 'weekend in Vegas', many: 'weekends in Vegas', price: 800, tags: ['big', 'food'] },
  { id: 'concert', one: 'floor seat at a stadium concert', many: 'floor seats at stadium concerts', price: 300, tags: ['big', 'food'] },
  { id: 'netflix-year', one: 'year of Netflix', many: 'years of Netflix', price: 216, tags: ['big', 'food', 'small'] },
  { id: 'gym-year', one: 'year of gym membership', many: 'years of gym membership', price: 600, tags: ['food'] },
  { id: 'chipotle', one: 'Chipotle burrito bowl', many: 'Chipotle burrito bowls', price: 12, tags: ['food', 'small'] },
  { id: 'grocery-week', one: 'week of groceries', many: 'weeks of groceries', price: 120, tags: ['food', 'small'] },
  { id: 'latte', one: 'oat milk latte', many: 'oat milk lattes', price: 6.5, tags: ['small'] },
  { id: 'movie', one: 'movie ticket', many: 'movie tickets', price: 15, tags: ['small'] },
]
