# Progress

Deadline: public version live by **Dec 29, 2026**. Launch window Dec 29 – Jan 20.

Live site: https://money-wrapped-puce.vercel.app (updates automatically on every push to `main`)
Code: https://github.com/kunalpanc/money-wrapped (private)

## Milestones

- [x] **1. Setup**: Vite + React + TS, Tailwind, folders, README, landing page, live on Vercel
- [x] **2. Parsing**: sample CSVs, bank detection, column mapper, cleaning, tests
- [ ] 3. Stats engine + sample data demo
- [ ] 4. Slides UI
- [ ] 5. Export and share
- [ ] 6. Polish
- [ ] 7. Launch check

## Done in Milestone 2

- **Reads 10 bank formats**: Chase (card + checking), Bank of America (card + checking), Wells Fargo, Capital One (card + 360 checking), Discover, American Express, Apple Card. Fake samples for each are in `samples/`.
- **Unknown banks**: first we try to guess columns from common names ("Post Date", "Memo", "Withdrawal"...). If that fails, a column mapper asks the user, with a live preview ("Mar 1 · Coffee place · spent $4.50").
- **Cleaning**: keeps 2026 only, and leaves out card payments, transfers (incl. Zelle/Venmo/investing), paychecks/deposits, interest and fees, ATM withdrawals and duplicates. Refunds are subtracted from the merchant you bought from.
- **Merchant list**: 320+ merchants in `src/data/merchants.ts`, plus fallbacks (the bank's own category, then words like "PIZZA" or "COFFEE").
- **Upload screen**: multiple files, drag and drop, plain-English errors (PDF, Excel, Quicken, duplicate file, empty file), summary line ("We found 21 transactions from Jan 3 to Dec 28, 2026"), and a tip if the file doesn't cover the whole year.
- **Temporary "Behind the scenes" screen** after Continue: totals by category and every kept transaction. It's there so we can check accuracy; the slides replace it in Milestone 4.
- **Tests**: 150+ unit tests. Every sample file's total is checked against hand-calculated numbers.

## Next

Milestone 3: stats engine (all the numbers for the 12 slides) + a big realistic sample dataset for "Try it with sample data".

## Decisions I made (tell me if you disagree)

1. **Venmo / Zelle / Cash App are left out** as transfers. We can't tell paying a friend back for dinner from paying rent.
2. **Interest, late fees and annual card fees are left out.** We promised never to joke about debt, and these would otherwise show up as "biggest purchase" or a top merchant.
3. **Loan, mortgage and buy-now-pay-later payments (Affirm, Klarna, Afterpay) are left out**, same reason.
4. **ATM cash is left out**: we can't know what it was spent on.
5. **Rent and utilities paid by card or bank are kept** (as "Bills and utilities").
6. **Refunds with no matching purchase this year are dropped** (e.g. refunded in Feb for something bought last December).
7. **Same row in two different files = duplicate.** Two identical rows in one file are both kept (two $5 coffees on the same day is real).

## Unsure about: please check against real exports

When you have real files (with personal info removed), these are what I most want to verify:

1. **Chase checking**: column names `Details, Posting Date, Description, Amount, Type, Balance, Check or Slip #`, and the extra comma at the end of each row.
2. **Bank of America checking**: the summary block on top and the `Running Bal.` header.
3. **Bank of America credit card**: `Posted Date, Reference Number, Payee, Address, Amount`.
4. **Wells Fargo**: no header row, 5 columns (date, amount, `*`, check number, description).
5. **Capital One credit card**: `Transaction Date, Posted Date, Card No., Description, Category, Debit, Credit`.
6. **Capital One 360**: amounts always positive with a `Transaction Type` of Debit/Credit; dates like `12/08/26`.
7. **Discover**: `Trans. Date, Post Date, Description, Amount, Category`, purchases positive.
8. **Amex**: purchases positive. The basic download may only have `Date, Description, Amount`; that one is read by guessing.
9. **Apple Card**: `Transaction Date, Clearing Date, Description, Merchant, Category, Type, Amount (USD), Purchased By`.
10. **The exact wording of card payments** in checking accounts ("Payment to Chase card ending in 1234", "APPLECARD GSBANK PAYMENT", etc.). If one slips through, spending gets counted twice, so this matters most.

## Open questions

1. **Domain / final name.** The watermark currently says `moneywrapped.app` as a placeholder.
