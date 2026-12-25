# Decisions

- **2026-12-24 — No past project to improve.** LOG.md did not exist, so there are no usage numbers. Starting a new product.
- **Idea: Sortoff (pairwise sorter + friend agreement %).** Highest score (32/35); see RESEARCH.md.
- **Name: Sortoff.** `rankoff.vercel.app`, `tastematch`, `rankduel` and `duelrank` were taken on Vercel; `sortoff` was free on both Vercel and GitHub.
- **Algorithm: binary insertion sort replayed from an answer log.** It's close to the comparison minimum, and undo is just "pop the last answer and replay". Deterministic, so it's easy to test. Merge-insertion (Ford–Johnson) saves only a few comparisons for the extra complexity.
- **No ties.** They make the ranking worse and the code bigger.
- **Agreement metric: % of item pairs ordered the same way** (Kendall-tau as a percentage). It can be explained in one sentence.
- **State in the URL hash, base64url JSON.** No backend, no accounts, works on static hosting. The hash never reaches the server, so share links stay private to whoever has them.
- **Vanilla TS + Vite, no framework.** Three screens, zero runtime deps.
- **Analytics not added.** Vercel Web Analytics must be turned on in the dashboard by the owner; other free options need an account. Setup steps are in the morning report.
- **Skills:** frontend-design (anthropics, 1.3M installs) and web-design-guidelines (vercel-labs, 1M) were already installed; added accessibility (addyosmani/web-quality-skills, 85K). It's markdown only: no scripts, no network calls.
