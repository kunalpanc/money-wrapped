# Progress

Deadline: public version live by **Dec 29, 2026**. Launch window Dec 29 – Jan 20.

## Milestones

- [x] **1. Setup**: Vite + React + TS, Tailwind, folders, README, landing page
  - [x] Code on GitHub: github.com/kunalpanc/money-wrapped (private)
  - [x] Vercel connected: every push to `main` deploys automatically
- [ ] 2. Parsing: sample CSVs, bank detection, column mapper, cleaning, tests
- [ ] 3. Stats engine + sample data demo
- [ ] 4. Slides UI
- [ ] 5. Export and share
- [ ] 6. Polish
- [ ] 7. Launch check

## Done in Milestone 1

- Project created (Vite 8, React 19, TypeScript, Tailwind 4, Vitest).
- Landing page with headline, both buttons, privacy section, "not financial advice" note.
- Both buttons go to a "Cooking this up" placeholder for now.
- Vercel Analytics added (page views only).
- Removed the `oxlint` linter: its lockfile entries broke Vercel's install. TypeScript still checks the code.
- Commits use the GitHub noreply email so Vercel accepts them.
- `src/config.ts` has `PAYWALL` switches so savage mode / full export can be locked later without a rewrite.

## Next

Milestone 2: parsing.

## Open questions

1. **Domain / final name.** The watermark currently says `moneywrapped.app` as a placeholder. Do you have a domain in mind?
