/**
 * "How to get your file" steps for each bank. Safe to edit!
 *
 * Banks rename buttons often. If someone says a step is wrong, fix the words here.
 * Keep each step short: one tap or one choice.
 */

export interface BankGuide {
  id: string
  name: string
  /** Shown under the name, e.g. "Checking and credit cards". */
  covers: string
  steps: string[]
  /** One extra tip, shown highlighted. */
  tip?: string
}

export const GENERAL_TIPS = [
  'Use your bank’s website, not the app. Most bank apps can’t download files. On your phone, open the website in Safari or Chrome.',
  'Pick the dates January 1, 2026 to today.',
  'Choose CSV (sometimes called “Spreadsheet”, “Excel” or “Comma delimited”). Not PDF.',
  'Do this for every card and account you spend from, then add all the files at once.',
]

export const BANK_GUIDES: BankGuide[] = [
  {
    id: 'chase',
    name: 'Chase',
    covers: 'Checking and credit cards',
    steps: [
      'Sign in at chase.com and tap the account.',
      'Tap the download icon (an arrow pointing down) above your transactions.',
      'File type: Spreadsheet (Excel, CSV).',
      'Activity: choose a date range, January 1, 2026 to today.',
      'Tap Download. Repeat for each Chase account.',
    ],
  },
  {
    id: 'bofa',
    name: 'Bank of America',
    covers: 'Checking and credit cards',
    steps: [
      'Sign in at bankofamerica.com and tap the account.',
      'Tap Download, just above your transactions.',
      'Checking: pick the dates January 1, 2026 to today. Credit card: pick a statement period (you may need one file per statement).',
      'File type: Microsoft Excel Format (it’s really a CSV, that’s fine).',
      'Tap Download.',
    ],
  },
  {
    id: 'wells-fargo',
    name: 'Wells Fargo',
    covers: 'Checking and credit cards',
    steps: [
      'Sign on at wellsfargo.com.',
      'Open the account, then find Download Account Activity.',
      'Pick the dates January 1, 2026 to today.',
      'File format: Comma Delimited (CSV).',
      'Tap Download.',
    ],
  },
  {
    id: 'capital-one',
    name: 'Capital One',
    covers: 'Credit cards, 360 Checking, and former Discover cards',
    steps: [
      'Sign in at capitalone.com and open the card or account.',
      'Tap View More Transactions or Download Transactions.',
      'Pick the dates January 1, 2026 to today.',
      'File type: CSV.',
      'Tap Export or Download.',
    ],
    tip: 'Had a Discover card? If it still shows on discover.com, go to Activity & Statements, choose Download, and pick “Spreadsheet (CSV)”.',
  },
  {
    id: 'amex',
    name: 'American Express',
    covers: 'Credit and charge cards',
    steps: [
      'Sign in at americanexpress.com.',
      'Go to Statements & Activity.',
      'Choose the time period: Year to Date (or custom: January 1, 2026 to today).',
      'Tap the download icon and pick CSV.',
      'Tick “Include all additional transaction details” if you see it, then Download.',
    ],
  },
  {
    id: 'apple-card',
    name: 'Apple Card',
    covers: 'From your iPhone',
    steps: [
      'Open the Wallet app and tap your Apple Card.',
      'Tap Card Balance, then scroll down to Statements.',
      'Tap a month, then Export Transactions.',
      'Choose Comma Separated Values (CSV) and save it to Files.',
      'Repeat for each month of 2026, then add all the files here.',
    ],
    tip: 'Apple Card only exports one month at a time, and only after the month’s statement is ready. Add all of them at once: we put them together for you.',
  },
  {
    id: 'other',
    name: 'Other banks and credit unions',
    covers: 'Most banks work',
    steps: [
      'Sign in on your bank’s website and open the account.',
      'Look for Download, Export, or a down-arrow icon near your transactions.',
      'Pick January 1, 2026 to today, and choose CSV.',
      'Add the file here. If we don’t recognize it, we’ll ask you which column is which. It takes 20 seconds.',
    ],
  },
]
