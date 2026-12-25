# Plan — Sortoff

## Core action
Pick the better of two things. Repeat until your list is ranked.

## First 30 seconds (new visitor, no link)
1. 0s: the page opens on a live matchup from a preloaded list ("Pizza toppings", 8 items). Two big buttons, "Which wins?", and a progress line.
2. 1–25s: tap/click (or ← / →) through about 15 matchups. Undo is always there.
3. ~25s: the full ranking appears with a "Challenge a friend" button.
4. "Change list" (top bar) opens presets or a paste box for your own list. Nothing is asked before it's needed; the optional name field only appears at share time.

## First 30 seconds (opened from a friend's link)
1. The page opens directly on the same list's first matchup, with the banner "Maya ranked this. Their order stays hidden until you finish."
2. Finish → reveal: "You agree on 78% of matchups", side-by-side lists, and the biggest disagreement highlighted.
3. "Send this back" copies a link holding both rankings; opening it shows the comparison right away.

## Sharing loop
ranking → challenge link → friend ranks → agreement % (the screenshot-worthy moment) → friend sends back or challenges their own friends. Also: "Save image" makes a PNG card of the ranking for stories/group chats.

## Smallest complete feature set
- Binary insertion sorter with undo, keyboard and touch
- List editor: 6 presets + paste your own (2–40 items, deduped), shows the estimated number of picks
- Result: ranked list, share link (Web Share API → clipboard fallback), PNG card
- Challenge and compare links (state in URL hash; no backend)
- localStorage resume of an in-progress sort
- Meta, favicon, OG image, feedback link to GitHub Issues

## Cut
Ties/"no opinion" (they hurt accuracy and add complexity), images per item, accounts, public galleries, community-wide rankings, dynamic per-link OG images (needs a server function), and analytics (Vercel Analytics must be enabled in the dashboard by the owner).

## Stack
Vite + vanilla TypeScript, no framework (a 3-screen state machine doesn't need one). Vitest for core logic, ESLint + tsc. Fonts self-hosted via @fontsource. Static deploy to Vercel. Total runtime deps: 0 (fonts are CSS assets).
