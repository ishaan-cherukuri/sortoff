# Research — 2026-12-24

## Method
Web searches across Reddit, app/extension stores, Product Hunt, HN and press. The search tool rarely returned Reddit threads directly, so most evidence is from app reviews, store pages, press coverage and one Reddit thread mirror. Where evidence is weak or vendor-written, it is labeled. Nothing below is invented; **[A]** marks an assumption.

## Ideas scored (1–5)
Columns: Demand evidence · Time to first value · Built-in sharing · Reachability · Difference · One-night feasibility · Useful with zero users. Max 35.

| # | Idea | Category | D | T | S | R | Df | F | Z | Total |
|---|------|----------|---|---|---|---|----|---|---|-------|
| 1 | **Pairwise "rank anything" sorter + friend agreement score** | Creative toy / social | 4 | 5 | 5 | 5 | 3 | 5 | 5 | **32** |
| 2 | Original daily puzzle game with emoji share grid | Game | 3 | 5 | 4 | 4 | 2 | 4 | 5 | 27 |
| 3 | Mobile-first group availability poll (when2meet replacement) | Student / community | 3 | 3 | 5 | 4 | 2 | 2 | 1 | 20 |
| 4 | No-account bill/receipt splitter via link | Web tool | 4 | 3 | 4 | 3 | 1 | 3 | 2 | 20 |
| 5 | Ad-free tier list maker | Creative toy | 3 | 4 | 4 | 4 | 1 | 4 | 5 | 25 |
| 6 | Colorblind outfit / palette clash checker | Accessibility | 2 | 4 | 2 | 3 | 1 | 4 | 5 | 21 |
| 7 | Dyslexia-friendly reader extension that doesn't break sites | Accessibility / extension | 3 | 4 | 1 | 3 | 2 | 2 | 5 | 20 |
| 8 | No-signup bracket maker for friends | Community tool | 3 | 4 | 4 | 4 | 1 | 4 | 3 | 23 |
| 9 | "What do I need on the final" grade calculator | Student utility | 3 | 5 | 1 | 4 | 1 | 5 | 5 | 24 |
| 10 | Teacher random group / seating generator | Student / teacher | 2 | 5 | 1 | 4 | 1 | 5 | 5 | 23 |
| 11 | Secret Santa draw without email | Community tool | 3 | 4 | 5 | 3 | 1 | 5 | 1 | 22 — and it's Dec 24, too late |

### Evidence and sources
1. **Sorter**: A Tumblr-made Taylor Swift song sorter was written up by mainstream outlets ([PopBuzz](https://www.popbuzz.com/music/artists/taylor-swift/news/song-sorter-rank-order-how/), [Capital FM](https://capitalfm.com/artists/taylor-swift/song-sorter-rank-order-how), [Inquirer](https://lifestyle.inquirer.net/68827/top-taylor-swift-favorite-songs-generator/amp)); the full version "includes over 1000 battles", which is the main pain point. An r/twentyonepilots sorter thread ([mirror](https://redlib.belloworld.it/r/twentyonepilots/comments/1f7ctsx/twenty_one_pilots_sorter/llaazbz/?context=3)) has users saying "256 questions is too much… any way to shorten?". Open-source fandom sorters ([charasort](https://github.com/execfera/charasort)) need a code edit and a new data file to change the list. Friend-compare demand: apps like [Ranked](https://www.producthunt.com/p/ranked-2/ranked-3) and [Moonwax](https://apps.apple.com/ph/app/id6762300743) sell "taste match with friends", but behind app installs and accounts.
2. **Daily game**: Show HN daily word games get traction (e.g. [One More Letter, 59 comments](https://zeli.app/en/story/48928402)); PC Gamer keeps listing Wordle-likes ([1](https://www.pcgamer.com/best-games-like-wordle)). Very saturated.
3. **Availability poll**: mobile grid complaints exist but come mostly from vendor blogs ([meetergo](https://meetergo.com/en/magazine/when2meet), [Product Hunt uFree](https://www.producthunt.com/posts/ufree)). Rallly, Crab Fit and LettuceMeet already exist, and it needs shared server state.
4. **Bill split**: Splitwise free-tier paywall complaints on the [App Store](https://apps.apple.com/us/app/splitwise/id458023433) and [Trustpilot](https://au.trustpilot.com/review/splitwise.com). Dozens of no-account competitors (Tab.team, Splitbillin, Splitie…).
5. **Tier lists**: complaints about ads and forced signups ([dev.to LibreTier](https://dev.to/ahmedabdat/i-built-an-open-source-tier-list-maker-because-i-was-tired-of-ads-and-forced-sign-ups-34g2)); many free alternatives already exist ([AlternativeTo](https://alternativeto.net/software/tiermaker/)).
6. **Colorblind**: existing apps and simulators cover it ([Color Blindness Simulator](https://artincontext.org/color-blindness-simulator/), [Color Butler](https://apps.apple.com/mm/app/color-butler/id1331148988)).
7. **Dyslexia extension**: reviews report site breakage and broken premium purchases ([Bionic Reader reviews](https://addons.mozilla.org/fr/firefox/addon/bionic-reader/reviews/?score=2)). Publishing to the Chrome Web Store needs a paid developer account, so it's blocked tonight.
8. **Brackets**: crowded ([Brackly](https://www.producthunt.com/posts/brackly), mybracket.app, Challonge).
9–10. **Calculators / group makers**: plenty of free tools ([Omni](https://www.omnicalculator.com/other/grade), [seatingplan.com](https://seatingplan.com/tools/groupmaker)).

## Top 3: trying to disprove each
**Sorter + agreement score**
- Competitors: fandom sorters (one fixed list each, often 200–1000+ battles), [youpick.best](https://youpick.best/articles) (community-wide votes, not you vs a friend), [pairwise-ranker.pages.dev](https://pairwise-ranker.pages.dev) (no social loop), Ranked/Moonwax (app plus account, movies/music only), tier list makers (drag and drop, no "how much do we agree").
- Why people might ignore it: "just another ranking site". Long lists still need many picks (an information-theory floor of about n·log₂n). Mitigations: binary insertion is close to that floor; the preset needs about 15 picks; the list editor shows the pick count before you start.
- Legal/API/cost: none. No external API, no backend; list contents are user text. Preset lists are generic nouns (pizza toppings), not copyrighted material.

**Daily puzzle game**
- Competitors: hundreds of Wordle-likes. It needs a genuinely novel mechanic, which can't be validated in one night, and the user already has 2 games in their portfolio. Risk of a forgettable clone is high.

**Availability poll**
- Competitors: Rallly (free, open source), Crab Fit, LettuceMeet, When2meet itself. It needs shared state (a backend/DB), and I can't create accounts or credentials for one tonight. It's useless with zero other users.

## Decision
**Sortoff**, a pairwise sorter for any list.
- **Pitch:** Rank anything by picking between two, then send it to a friend and see what % of matchups you agree on.
- **Target user:** teens and young adults in fandoms (music, K-pop, anime, games) and friend group chats who already post rankings and argue about them.
- **Why it won:** the highest built-in sharing (the result is a challenge link that drops a friend straight into the same duel, and the payoff is a comparison that's worth sending back), it works fully solo, it needs no backend (state lives in the URL), and there's real evidence that existing sorters are fixed-list and too long.
- **Assumptions [A]:** that people will rank custom lists, not just fandom presets; that an agreement % is a strong enough hook to make friends reply. Both are unvalidated; LAUNCH.md defines how to measure them.
