# Design — Sortoff

Skills used: anthropics `frontend-design`, vercel-labs `web-design-guidelines`, addyosmani `web-quality-skills/accessibility`.

## Direction: fight-night poster
Every matchup is a bout. The look borrows from letterpress boxing posters and printed fight cards: warm newsprint, heavy condensed type, a red corner and a blue corner. It's loud in the matchup and quiet everywhere else.

## Type
- Display: **Big Shoulders Display** (800/900): condensed, scoreboard-like, used for options, headings and numbers.
- Body/UI: **Atkinson Hyperlegible** (400/700): designed for legibility, which fits the a11y goal.
- Numbers use `tabular-nums`. Headings use `text-wrap: balance`.

## Color
| Token | Hex | Use |
|---|---|---|
| paper | #F2ECDF | background |
| ink | #17140F | text, rules, borders |
| red corner | #C8321C | left option (white text, 5.3:1) |
| blue corner | #1D45B8 | right option (white text, 7.6:1) |
| muted | #6B6253 | secondary text on paper (5.2:1) |
| gold | #E8B53A | #1 highlight and progress fill (on ink) |

Dark mode is not shipped; the paper look is the identity. `color-scheme: light`.

## Spacing and shape
A 4px base scale (4/8/12/16/24/32/48). Hard edges with no rounded "card" look; 2px ink rules and offset ink shadows (4px 4px 0) like a misregistered print. The layout is a single column, max 720px; the matchup fills the viewport height on phones (two stacked corners) and sits side by side on ≥640px.

## Motion
- Pick: the chosen corner punches (scale 1.04 → 1), the other dips, and the next pair slides in. 160ms, transform/opacity only.
- Result rows stagger in (30ms each).
- `prefers-reduced-motion`: all of it is off.

## Voice
A ringside announcer, but brief. "Which wins?" · "Bout 4 · about 11 to go" · "Undisputed: Pepperoni". No exclamation-mark spam, no marketing filler. Errors say how to fix them ("Add at least 2 items, one per line").

## Icons
No emoji. Tiny inline SVGs only where needed (undo arrow, share); text labels are preferred.
