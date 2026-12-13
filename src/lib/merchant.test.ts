import { describe, expect, it } from 'vitest'
import { MERCHANTS } from '../data/merchants'
import { cleanMerchantName, findKnownMerchant, identifyMerchant } from './merchant'

describe('merchant list', () => {
  it('has about 300 merchants', () => {
    const count = Object.values(MERCHANTS).flat().length
    expect(count).toBeGreaterThanOrEqual(300)
  })
  it('has no merchant listed twice', () => {
    const names = Object.values(MERCHANTS).flat().map((l) => l[0])
    expect(names.filter((n, i) => names.indexOf(n) !== i)).toEqual([])
  })
})

describe('findKnownMerchant', () => {
  it.each([
    ['DOORDASHCHIPOTLE', 'DoorDash', 'Food delivery'],
    ['DOORDASH*SWEETGREEN 855-973-1040 CA USA', 'DoorDash', 'Food delivery'],
    ['DD *DOORDASH CHIPOTLE', 'DoorDash', 'Food delivery'],
    ['DOORDASH DASHPASS', 'DashPass', 'Subscriptions and streaming'],
    ['UBER   *EATS', 'Uber Eats', 'Food delivery'],
    ['UBER EATS help.uber.com CA', 'Uber Eats', 'Food delivery'],
    ['UBER   *TRIP', 'Uber', 'Rideshare'],
    ['UBER *ONE MEMBERSHIP', 'Uber One', 'Subscriptions and streaming'],
    ['AMAZON MKTPL*ZX12AB3C4', 'Amazon', 'Shopping (online)'],
    ['AMAZON PRIME*AB12C', 'Amazon Prime', 'Subscriptions and streaming'],
    ['Prime Video Channels', 'Amazon Prime', 'Subscriptions and streaming'],
    ['AMZN Mktp US*2K3J45', 'Amazon', 'Shopping (online)'],
    ['WHOLEFDS OAK 10234', 'Whole Foods', 'Groceries'],
    ['STARBUCKS STORE 12345', 'Starbucks', 'Coffee'],
    ['SQ *BLUE BOTTLE COFFEE 1234 OAKLAND CA', 'Blue Bottle Coffee', 'Coffee'],
    ['COSTCO GAS #0123 SAN JOSE CA', 'Costco Gas', 'Gas'],
    ['COSTCO WHSE #0123', 'Costco', 'Groceries'],
    ['SHELL OIL 57444212', 'Shell', 'Gas'],
    ['BP#1234567 CIRCLE', 'BP', 'Gas'],
    ['WALMART.COM 8009256278', 'Walmart.com', 'Shopping (online)'],
    ['WAL-MART #1234', 'Walmart', 'Shopping (in store)'],
    ['APPLE.COM/BILL 866-712-7753 CA', 'Apple Services', 'Subscriptions and streaming'],
    ['CVS/PHARMACY #01234', 'CVS', 'Health and fitness'],
    ['PG&E WEB ONLINE', 'PG&E', 'Bills and utilities'],
    ['MCDONALD\'S F12345', "McDonald's", 'Fast food'],
    ['7-ELEVEN 12345', '7-Eleven', 'Gas'],
    ['GOOGLE *YouTube TV', 'YouTube TV', 'Subscriptions and streaming'],
    ['PAYPAL *NETFLIX', 'Netflix', 'Subscriptions and streaming'],
  ])('%s -> %s (%s)', (desc, name, category) => {
    expect(findKnownMerchant(desc)).toEqual({ name, category })
  })

  it.each(['BPOINT SOLUTIONS', 'SEASHELL CAFE', 'TST* JOES PIZZA', 'THE MILL'])('does not wrongly match %s', (desc) => {
    expect(findKnownMerchant(desc)).toBeNull()
  })
})

describe('cleanMerchantName', () => {
  it.each([
    ['SQ BLUE BOTTLE COFFEE 1234 OAKLAND CA', 'Blue Bottle Coffee'],
    ['TST* JOES PIZZA', 'Joes Pizza'],
    ['TST* JOES PIZZA BROOKLYN NY', 'Joes Pizza'],
    ['SQ *THE MILL SAN FRANCISCO CA S386163123456789 CARD 1234', 'The Mill'],
    ['PURCHASE AUTHORIZED ON 06/12 SQ *THE MILL SAN FRANCISCO CA S386163123456789 CARD 1234', 'The Mill'],
    ['CHECKCARD 0311 SQ *SIGHTGLASS COFFEE San Francisco CA 24692163071000123456789', 'Sightglass Coffee'],
    ['POS DEBIT HARRIS TEETER #0123 RALEIGH NC', 'Harris Teeter'],
    ['PAYPAL *LOCALSHOP', 'Localshop'],
    ['CORNER TAVERN 123 MAIN ST AUSTIN 78701 TX USA', 'Corner Tavern'],
    ['THE COZY BAR & GRILL', 'The Cozy Bar & Grill'],
    ['MIKES BIKES      PORTLAND     OR', 'Mikes Bikes'],
    ['GOODWILL STORE #12 DENVER CO', 'Goodwill Store'],
  ])('%s -> %s', (desc, name) => expect(cleanMerchantName(desc)).toBe(name))
})

describe('identifyMerchant', () => {
  it('uses Apple Card’s merchant column when we don’t know the merchant', () => {
    expect(identifyMerchant('CORNER TAVERN 123 MAIN ST AUSTIN', 'Corner Tavern', 'Alcohol')).toEqual({ name: 'Corner Tavern', category: 'Bars and nightlife', known: false })
  })
  it('falls back to the bank’s category', () => {
    expect(identifyMerchant('THE COZY BAR & GRILL', undefined, 'Dining').category).toBe('Restaurants')
  })
  it('falls back to words in the name', () => {
    expect(identifyMerchant('TST* JOES PIZZA').category).toBe('Restaurants')
    expect(identifyMerchant('SQ *SIGHTGLAZE COFFEE ROASTERS').category).toBe('Coffee')
    expect(identifyMerchant('MURPHYS PUB').category).toBe('Bars and nightlife')
  })
  it('says Other when it has no clue', () => {
    expect(identifyMerchant('SQ *THE MILL')).toEqual({ name: 'The Mill', category: 'Other', known: false })
  })
})
