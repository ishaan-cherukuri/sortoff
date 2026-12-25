# Sortoff

**Rank anything by picking between two. Send it to a friend and see what % of matchups you agree on.**

Live: **https://sortoff.vercel.app**. Free, no sign-up, no ads.

![Sortoff matchup screen: Sausage vs Olives, "Which wins?"](docs/screenshot.png)

## What it does
- Opens straight into a matchup (pizza toppings to start). Pick the better one until your list is ranked: 8 items take at most 17 picks.
- Pick a preset or paste any list (2–40 items, one per line).
- **Challenge a Friend** sends a link. Your friend ranks the same list without seeing yours, then both rankings are revealed with an agreement score (the % of item pairs you put in the same order) and your biggest disagreement.
- **Send This Back** returns a link showing both rankings side by side. **Save Image** makes a PNG card for stories and group chats.
- Keyboard: `←` / `→` to pick, `Z` to undo. Works on phones, with progress saved in your browser.

<img src="docs/compare-phone.png" width="300" alt="Comparison screen on a phone: agreement percentage and two rankings side by side">

## Privacy
There's no backend. Lists and rankings live in the link's `#hash`, which browsers never send to the server, and in your own browser's localStorage. No accounts, no tracking.

## Run it locally
```bash
npm install
npm run dev          # http://localhost:5173
npm test             # core logic: sorter, agreement score, link codec
npm run lint && npm run build
npx playwright install chromium
npm run preview &    # http://localhost:4173
node scripts/smoke.mjs http://localhost:4173 shots   # end-to-end + axe + screenshots
```

## How it works
- `src/sorter.ts`: binary insertion sort replayed from a log of answers. That keeps it close to the minimum number of comparisons, and undo is just "drop the last answer and replay".
- `src/link.ts`: share links as base64url JSON, validated on decode.
- `src/main.ts`: the UI, in vanilla TypeScript with no framework. `src/card.ts` draws the share image on a canvas.

Built with Vite + TypeScript. Fonts: Big Shoulders Display and Atkinson Hyperlegible (OFL).

## Feedback
Found a bug or want a feature? [Open an issue](https://github.com/ishaan-cherukuri/sortoff/issues/new).
