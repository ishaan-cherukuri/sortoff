# Launch kit — Sortoff

Live: https://sortoff.vercel.app · Repo: https://github.com/ishaan-cherukuri/sortoff

**Before posting anywhere:** re-read that community's rules on the live page. The rules below came from searches on 2026-12-24, some via unofficial mirrors, and are marked where unverified. Post from your own account, say you made it, reply to comments, and never ask for upvotes.

**A good demo link to include:** finish a ranking, tap Challenge a Friend, and post *that* link. People land directly in a matchup.

---

## 1. Hacker News: Show HN
- Link: https://news.ycombinator.com/submit (rules: https://news.ycombinator.com/showhn.html)
- Rules: it must be something people can try right now (it is: no signup). The title starts with "Show HN:". No landing pages, and don't solicit upvotes or comments. A 2026 third-party guide reports moderators asked that Show HN text be written by hand, not by an LLM [unverified]. **Rewrite the text below in your own words before posting.**
- Draft notes to rewrite:
  - Title: `Show HN: Sortoff – rank any list by picking between two, then compare with a friend`
  - Points to make in your own voice: you're a high school student; fandom "sorters" are fun but fixed to one list and often 200+ questions; this one takes any list, uses binary insertion (8 items ≤ 17 picks), and the friend-compare score is the % of pairs ordered the same (Kendall tau). No backend: state lives in the URL hash. Ask for feedback on the agreement metric and on long lists.

## 2. r/InternetIsBeautiful
- Link: https://www.reddit.com/r/InternetIsBeautiful/
- Rules (from an undated mirror, so verify): a 90/10 rule, meaning you can't post if almost all your Reddit activity is promoting your own stuff. No aggregator sites, and no articles, videos or images as posts. Post the site URL directly.
- Post title: `Sortoff: paste any list and rank it by picking between two, then send it to a friend to see how much you agree`
- First comment: "I made this (high school student, it's free and has no sign-up or ads). It opens on pizza toppings so you can try it in about 20 seconds. Your list and ranking live in the link itself, so nothing is stored on a server. Happy to hear what's confusing."

## 3. r/SideProject
- Link: https://www.reddit.com/r/SideProject/
- Rules: a community for sharing side projects and getting feedback. I couldn't find an official rules page, so check the sidebar. Lead with what you learned, not a pitch.
- Post: **Title:** `I built a "rank anything" tool where you send your ranking to a friend and get an agreement %`
  **Body:** "I'm a high school CS student. Fan-made song sorters always took me 200+ clicks and only worked for one artist, so I made one for any list. It uses binary insertion sort (8 items in ≤ 17 picks) with undo, and the share link drops your friend straight into the same matchups. When they finish, both rankings show side by side with the % of pairs you agree on. No backend: everything is in the URL hash. Free, no sign-up: https://sortoff.vercel.app. What would make you actually send this to someone?"

## 4. r/webdev: Showoff Saturday only
- Link: https://www.reddit.com/r/webdev/
- Rules (from mirrors, so verify): project showcases are allowed **only on Saturdays** ("Showoff Saturday"), and are removed on other days. The 9:1 self-promotion rule applies, no commercial promotion, and posts that read like ads get removed.
- Post (Saturday): **Title:** `[Showoff Saturday] A pairwise ranking app with zero backend: all state lives in the URL hash`
  **Body:** "Built this as a high schooler: https://sortoff.vercel.app (source: https://github.com/ishaan-cherukuri/sortoff). Vanilla TS + Vite, 0 runtime deps, about 6 KB of gzipped JS. The sorter is binary insertion replayed from an answer log, so undo is just pop + replay. Share links are base64url JSON validated on decode, and the friend comparison uses a Kendall-tau agreement %. Playwright smoke test with axe-core in CI-style script. Feedback on the code very welcome."

## 5. Product Hunt
- Link: https://www.producthunt.com/posts/new
- Rules: makers may launch their own products. Don't ask for upvotes directly (PH guidelines discourage vote solicitation). You need a PH account, so create it yourself.
- Tagline: `Rank anything two at a time, then see how much your friends agree`
- Description: "Paste a list (or pick pizza toppings) and choose between two until it's ranked. Send the link to a friend: they rank the same list blind, then you both see an agreement score and your biggest split. Free, no sign-up, no ads; your list lives in the link."
- Maker comment: "Hi! I'm a high school student and built this because song sorters were too long and stuck to one list. I'd love to hear which lists you'd rank first."

---

## Text to 10 friends
> made a thing: you pick between two until your list is ranked, then send it to me and it shows what % we agree on. it starts with pizza toppings, takes like 20 sec: [paste your own Challenge-a-Friend link here]

(Send your challenge link, not the home page. It's more fun, and you get a result back.)

## 20-second demo video shot list (phone screen recording, vertical)
1. 0–2s: the app opens on "WHICH WINS?" Pepperoni vs Pineapple. Text overlay: "rank anything".
2. 2–8s: fast taps through 6–8 matchups. Show one Undo.
3. 8–11s: the ranking appears, "UNDISPUTED: …" with the #1 row in black.
4. 11–13s: tap Challenge a Friend; the share sheet opens; pick Messages.
5. 13–18s: cut to a second phone opening the link: the "Maya ranked this…" banner, a few taps, then the big red **%** reveal.
6. 18–20s: Biggest split line, then end card: "sortoff.vercel.app".

## What to measure (first 7 days)
Analytics aren't on yet (see the morning report for the 2-click setup). Once on, track:
- **Visitors** and **% who reach a result** (result screen views ÷ visitors). The result screen is the core value.
- **Share rate:** clicks on Challenge a Friend or Save Image ÷ results. (Vercel Analytics custom events need a paid plan, so in practice use the proxy: visits with a `#` link vs plain visits, from referrers/paths, or just ask.)
- **Loop rate:** challenge-link visits that finish and press Send This Back.
- **Qualitative:** GitHub issues, Reddit/HN comments, which custom lists people mention.

**Decide on day 7:**
- **Continue** if there are ≥ 300 visitors, ≥ 40% reach a result, and you see people sharing challenge links without being asked (posts, replies, return links). Then add per-link preview images and fandom presets people request.
- **Change** if people finish rankings but don't share. Make the result more screenshot-worthy, or try a fandom-specific angle (e.g. post a ready-made "rank every album by X" challenge link in that fan subreddit, within its rules).
- **Drop** if there are < 100 visitors after posting to all 5 places, or < 20% reach a result. The hook isn't landing; move on and note why in LOG.md.
