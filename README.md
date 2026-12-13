# Money Wrapped

Spotify Wrapped, but for your spending. Drop in a bank or credit card CSV and get shareable story slides about your 2026 money.

**Everything runs in the browser.** No server, no database, no login, no AI calls. Transaction data never leaves the device and is never saved (not even in localStorage).

## Run it on your computer

```bash
npm install      # first time only
npm run dev      # starts the site at http://localhost:5173
npm test         # runs the unit tests
npm run build    # makes the production version in /dist
```

## Where things live

| Folder / file | What it is |
| --- | --- |
| `src/screens/` | Full pages (landing, upload, slides…) |
| `src/components/` | Reusable pieces (buttons, slide frame…) |
| `src/lib/` | Logic: CSV parsing, cleaning, stats math (with tests next to it) |
| `src/data/merchants.ts` | Merchant → category keyword map. **Safe to edit.** |
| `src/data/copy.ts` | All the funny slide text. **Safe to edit.** |
| `src/config.ts` | Site name, year, and the future paywall switches |
| `samples/` | Fake bank CSVs for tests and demos |
| `PROGRESS.md` | What's done, what's next, open questions |

## Stack

Vite + React + TypeScript, Tailwind CSS, Vitest. Hosted on Vercel (free tier) as a static site.
