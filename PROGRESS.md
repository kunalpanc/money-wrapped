# Progress

Deadline: public version live by **Dec 29, 2026**. Launch window Dec 29 – Jan 20.

Live site: https://money-wrapped-puce.vercel.app (updates automatically on every push to `main`)
Code: https://github.com/kunalpanc/money-wrapped (private)

## Milestones

- [x] **1. Setup**: Vite + React + TS, Tailwind, folders, README, landing page, live on Vercel
- [x] **2. Parsing**: sample CSVs, bank detection, column mapper, cleaning, tests
- [x] **3. Stats engine** + sample data demo
- [x] **4. Slides UI**: story viewer, 13 slides, nice/savage, animations
- [x] **5. Export and share**: 1080×1920 PNGs, save one or all, share on phones
- [x] **6. Polish**: bank guide, privacy page, errors, back button, speed
- [ ] 7. Launch check

## Done in Milestone 2

- **Reads 10 bank formats**: Chase (card + checking), Bank of America (card + checking), Wells Fargo, Capital One (card + 360 checking), Discover, American Express, Apple Card. Fake samples for each are in `samples/`.
- **Unknown banks**: first we try to guess columns from common names ("Post Date", "Memo", "Withdrawal"...). If that fails, a column mapper asks the user, with a live preview ("Mar 1 · Coffee place · spent $4.50").
- **Cleaning**: keeps 2026 only, and leaves out card payments, transfers (incl. Zelle/Venmo/investing), paychecks/deposits, interest and fees, ATM withdrawals and duplicates. Refunds are subtracted from the merchant you bought from.
- **Merchant list**: 320+ merchants in `src/data/merchants.ts`, plus fallbacks (the bank's own category, then words like "PIZZA" or "COFFEE").
- **Upload screen**: multiple files, drag and drop, plain-English errors (PDF, Excel, Quicken, duplicate file, empty file), summary line ("We found 21 transactions from Jan 3 to Dec 28, 2026"), and a tip if the file doesn't cover the whole year.
- **Temporary "Behind the scenes" screen** after Continue: totals by category and every kept transaction. It's there so we can check accuracy; the slides replace it in Milestone 4.
- **Tests**: 150+ unit tests. Every sample file's total is checked against hand-calculated numbers.

## Done in Milestone 3

- **Stats engine** (`src/lib/stats.ts`): every number for slides 1–11. Each slide's data is skipped automatically when there isn't enough (minimums are at the top of the file: e.g. 5 coffee visits, 3 delivery orders).
- **Subscriptions** (`src/lib/subscriptions.ts`): same merchant + similar price + monthly or weekly timing. Handles price increases (Netflix $15.49 → $17.99 counts as one), two plans from one company (iCloud + Apple Music), cancelled subscriptions (counted in the yearly total, not the monthly), and ignores your weekly latte and your phone bill.
- **Comparisons** (`src/data/benchmarks.ts`, editable): "That's 3 months of rent in Raleigh". Only used when the count comes out between 2 and 99.
- **Personalities** (`src/data/personalities.ts`, editable): 8 types + The Quiet Saver fallback. Each has a simple rule (e.g. DoorDash Diplomat = food delivery is 10%+ of spending).
- **Investing** math: 8% a year for 10 years, both "invested once" and "invested every year".
- **Sample data demo**: "Try it with sample data" now works. It's a made-up year (701 purchases, $27,788) generated from a fixed seed, so **the numbers are the same every time** (good for recordings). It goes through the same cleaning as real uploads.
- The Behind the scenes screen now shows each slide's numbers as text, so you can check the math.
- **188 tests** pass.

## Done in Milestone 4

- **Vibe picker** (Nice 😇 / Savage 😈) after sample data or Continue. Same numbers, different wording. You can flip vibes on the last slide.
- **Story viewer**: full screen, 9:16. Tap right = next, tap left = back, swipe either way, **press and hold to pause**, arrow keys on a computer. Progress bar on top, auto-advances (6–8 seconds a slide), ✕ to close. Watermark at the bottom of every slide.
- **13 slides**: intro, total, top category, #1 spot, top 5, food delivery, coffee (falls back to fast food), subscriptions, biggest purchase, priciest month + busiest day, money personality, "if you had invested it" (with the not-financial-advice note), and a summary card with 4 stats. Slides without enough data are skipped (a tiny file gets 7 slides).
- **All the wording is in `src/data/copy.ts`**: 6–7 nice and 6–7 savage lines per slide, plus 2 nice and 2 savage descriptions per personality. Edit freely. A test checks every line fills in correctly and blocks words like "broke", "debt" or "poor".
- **Design**: a different color theme per slide (`src/lib/themes.ts`), floating shapes, numbers that count up, text that slides in. Plain CSS animations, no extra library. Every size is relative to the slide's width, so it looks the same on a 360px phone and will export cleanly at 1080×1920 in Milestone 5.
- **Paywall switch ready**: `src/lib/unlock.ts`. Turn on `PAYWALL.lockSavageMode` in `src/config.ts` and Savage shows a 🔒. Nothing is locked today.
- **"See every transaction"** link on the last slide (the old Behind the scenes screen, kept so people can check the math).
- **213 tests** pass. Checked at 390px and 360px.

## Done in Milestone 5

- **Share button** (↑ icon, top right) on every slide, plus a big **Share my Wrapped** button on the last slide. Opening it pauses the story.
- **Share sheet** with a preview of the image:
  - **Share this slide**: opens the phone's share menu (Instagram, TikTok, Messages, Save Image…). Only shown where the browser supports it.
  - **Save this slide**: downloads the PNG.
  - **Share all 13 slides** on phones (on iPhone, "Save Images" puts them all in Photos), or **Save all** on computers (downloads them one by one).
- **Images are exactly 1080×1920** (story size), checked in the browser. They look the same as the slide on screen, watermark included, with no animations half-finished.
- **Made on the device.** The library (`html-to-image`) draws the slide into a picture inside the browser. I checked the Network tab while exporting: no requests except the app's own files.
- The slide you're on is made first (ready almost instantly); the rest follow in the background (about 10 seconds for all 13 in testing).
- **Paywall switch ready**: if `PAYWALL.lockFullExport` is turned on, images drop to 720×1280 until unlocked.
- Fixed: very long numbers (like $83,353) touched the edge of the slide.
- **215 tests** pass. Checked at 390px and 360px.

## Done in Milestone 6

- **"How to get your file" page** (`/#how-to`): 4 general tips plus tap-to-open steps for Chase, Bank of America, Wells Fargo, Capital One (and Discover), Amex, Apple Card, and "other banks". Steps live in `src/data/bankGuides.ts`, which you can edit. Linked from the landing page, the upload screen, and every file error.
- **Privacy page** (`/#privacy`): plain English, covers what we count (Vercel page views, no cookies), the not-financial-advice note, and a "check it yourself" tip (turn on airplane mode after the page loads and it all still works).
- **Phone Back button / back swipe** now moves between screens instead of leaving the site.
- **Errors**: a file that can't be opened shows a message instead of getting stuck on "Reading…". Every file error links to the bank guide. If anything crashes, a friendly "Start over" screen appears instead of a blank page.
- **Link previews**: title and description tags for when the link is pasted in a bio or text. iPhone notch/home-bar spacing handled.
- **Speed check** (Lighthouse, Google's tool, set to a mid-range phone on slow 4G): **score 99–100, page fully visible in 1.4–1.6 seconds**, 131 KB total. Fixed one issue: the headline used to fade in from invisible, which made the page "count" as loaded later (3.3s → 1.6s).
- Checked every screen at 360px and 390px: no sideways scrolling.

## Next

Milestone 7: launch check (go through the launch checklist, network check with an explanation, real phone tests, real bank files).

## Decisions I made (tell me if you disagree)

1. **Venmo / Zelle / Cash App are left out** as transfers. We can't tell paying a friend back for dinner from paying rent.
2. **Interest, late fees and annual card fees are left out.** We promised never to joke about debt, and these would otherwise show up as "biggest purchase" or a top merchant.
3. **Loan, mortgage and buy-now-pay-later payments (Affirm, Klarna, Afterpay) are left out**, same reason.
4. **ATM cash is left out**: we can't know what it was spent on.
5. **Rent and utilities paid by card or bank are kept** (as "Bills and utilities").
6. **Refunds with no matching purchase this year are dropped** (e.g. refunded in Feb for something bought last December).
7. **Same row in two different files = duplicate.** Two identical rows in one file are both kept (two $5 coffees on the same day is real).

8. **Bills are left out of "Top category", "#1 merchant" and "Top 5"** (they still count in your total). "Your #1 merchant: Verizon" is boring and rent would win every time.
9. **Subscriptions only look at subscription-type categories** (streaming, apps, gyms, shopping, entertainment). Phone, internet and utility bills don't count as subscriptions.
10. **Busiest day of the week = the day with the most money spent** (not the most purchases).
11. **"If you had invested it" shows "invested every year"** (Kunal decided, Dec 13): this year's amount invested at the start of each of the next 10 years at 8%. Demo: $5,328 → about $83,350. Switch with `INVEST.mode` in `src/lib/stats.ts`.

12. **Biggest purchase skips bills** too (rent would win every time), unless bills are all there is.
13. **Coffee slide shows your #1 coffee shop's visit count** as the big number ("Starbucks · 84 visits"), with fast food as a bonus line. If you never buy coffee, that slide becomes your fast food slide instead.
14. **Savage roasts habits only.** I wrote every line myself to the rules in the brief. Read through `src/data/copy.ts` once and delete anything that doesn't feel like your brand.

15. **No .zip for "save all".** Phones can't open zip files easily, so on phones we use the share menu; computers download the images one by one (the browser may ask once to allow multiple downloads).
16. **Shared images don't include a link or caption.** On iPhone, adding text to a share can hide the "Save Image" option. The watermark carries the site name instead.

17. **Bank guide steps are written from how these sites usually work, not checked live** (I can't sign into banks). Banks rename buttons often. If a friend says a step is wrong, fix the words in `src/data/bankGuides.ts`.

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

- **Link preview image.** Once the domain is final, add a picture for link previews (needs the full web address).

- **Please test sharing on your actual phone.** I can't open a real iPhone/Android share menu from here, so this is the one part I couldn't check myself.


1. **Domain / final name.** The watermark currently says `moneywrapped.app` as a placeholder.
