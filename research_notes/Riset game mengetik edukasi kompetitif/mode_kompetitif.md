# Competitive modes and retention design in educational and typing games

Research date: 24 December 2026.

Evidence labels used on every finding:
- **[Primary]** I read the source itself (page, code, or paper text).
- **[Snippet]** I saw only a search-result summary; the page was blocked or not opened. Verify before quoting an exact number.
- **[Vendor]** The claim comes from the company selling the product. **[Independent]** means academic or third party.

## 1. How do existing products implement competition, and what results are published?

### Takeaway
The recurring pattern is small, weekly, similar-effort groups (Duolingo), live races (TypeRacer, Nitro Type) and teacher-hosted rooms (Kahoot, Blooket, Gimkit). Published uplift figures are nearly all vendor claims about time spent, not learning.

### Cited Findings

**Duolingo (asynchronous weekly leagues)**
- 10 leagues, up from 5 in early versions; first tested in 2018. Each week learners are matched with others who have similar study habits and a similar time zone, across all courses. Post dated 3 May 2023. [Primary, Vendor] — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- Learners can leave leaderboards by turning off the public profile. Accounts with illegitimate XP gains are removed. [Primary, Vendor] — [Duolingo blog](https://blog.duolingo.com/duolingo-leagues-leaderboards/)
- Reported results: overall learning time +17%, and the number of highly engaged learners (at least 1 hour a day, 5 days a week) roughly tripled. The design was adapted from FarmVille 2, simplified, with automatic opt-in and matching on the prior week's engagement. Published 28 Feb 2023 by a former Duolingo executive, so an insider account. [Primary, Vendor] — [Lenny's Newsletter](https://www.lennysnewsletter.com/p/how-duolingo-reignited-user-growth)
- The CEO gave a different figure, 20% more time spent (3 May 2021). [Primary, Vendor] — [TechCrunch](https://techcrunch.com/?p=2145036). The 17% and 20% figures conflict slightly; cite as "about 17-20%, company claim".
- Streak A/B test (post dated 19 Nov 2020): letting one lesson extend the streak, separate from the daily goal, raised day-14 retention 3.3%, daily active learners 1%, daily learners on a streak 10.5% (19% among new learners). Fewer learners reached their daily goal. [Primary, Vendor] — [Duolingo blog](https://blog.duolingo.com/improving-the-streak)

**TypeRacer (live text race, plus self-race)**
- Races pair players on a randomly chosen quote, and all errors must be corrected. There are private tracks via link, themed "universes", and points-based timed competitions. Points = words x net WPM / 60. [Primary, tertiary source] — [Wikipedia](https://en.wikipedia.org/wiki/TypeRacer)
- Its practice mode is a single-player option called "ghosting". [Primary, tertiary source] — [Wikipedia](https://en.wikipedia.org/wiki/TypeRacer)

**Nitro Type (live car race, teams, leagues)**
- It retired its "Top Teams" leaderboard, citing increasing bots and unfair practices there, and announced Leagues as the replacement. Date not visible. [Snippet, Vendor] — [Nitro Type news](https://nitrotype.com/news/read/261/farewell-to-top-teams-hello-to--soon--leagues)
- Friend races allow only canned, predefined messages. The stated reason is that schools are a major user group. [Snippet, Vendor] — [Nitro Type support](https://nitrotype.com/support)

**Monkeytype (asynchronous leaderboards)**
- Its open-source backend has all-time, daily and weekly-XP leaderboards. The default eligibility rule is 7,200 seconds (2 hours) of total typing time. Daily and weekly boards are off in the repository defaults, so live settings may differ. [Primary] — [base-configuration.ts](https://raw.githubusercontent.com/monkeytypegame/monkeytype/master/backend/src/constants/base-configuration.ts)
- Users can opt out of leaderboards. [Primary] — [result.ts](https://raw.githubusercontent.com/monkeytypegame/monkeytype/master/backend/src/api/controllers/result.ts)

**Classroom products**
- Blooket: over 15 modes, playable live, solo or as homework. [Snippet, Vendor] — [Blooket help](https://help.blooket.com/hc/en-us/articles/31616660563479). Several live modes support teams. [Snippet, Vendor] — [Blooket teams](https://help.blooket.com/hc/en-us/articles/16178822877847). Hosts can force random nicknames. [Snippet, Vendor] — [Blooket names](https://help.blooket.com/hc/en-us/articles/16001464321559)
- Gimkit: nickname generator available in any live mode; class-roster games use student accounts instead. [Snippet, Vendor] — [Gimkit help](https://help.gimkit.com/en/article/nickname-generator-1ng9lwx)
- Kahoot: a review of 93 studies concluded that it can have positive effects on learning, classroom dynamics, attitudes and anxiety, while some studies found little or no effect. [Snippet, Independent] — [Wang & Tahir 2020](https://research.gold.ac.uk/id/eprint/39435)
- Kahoot's own blog cites a 2025 meta-analysis (43 studies; 1,706 experimental and 1,647 control students) reporting a moderate anxiety reduction. [Snippet, Vendor summary of independent work] — [Kahoot blog](https://kahoot.com/blog/2025/01/15/new-research-kahoot-improves-learning-outcomes-retention-motivation/)
- A 2023 meta-analysis of real-time classroom competition says there is no consensus on its contribution to academic performance. [Snippet, Independent] — [PeerJ CS 1310](https://peerj.com/articles/cs-1310)

**Prodigy (maths RPG, the closest genre relative)**
- On 19 Feb 2021 a coalition of 22 groups filed an FTC complaint, alleging the "free" game pushes children toward memberships costing up to $107 a year and that its learning claims lack support. The company said 95% of players use the free version. These are allegations; I found no FTC outcome. [Snippet] — [EdWeek](https://www.edweek.org/technology/popular-interactive-math-game-prodigy-is-target-of-complaint-to-federal-trade-commission/2021/02), [Axios](https://www.axios.com/2021/02/19/prodigy-math-game-ftc-complaint)

### Inferences
- Duolingo's league works without real-time networking. That makes it a better model for a small team than a live race.
- Matching on last week's effort, not skill, lets a slow but diligent player win. This suits an educational product.
- Prodigy's exposure came from monetisation and unsupported learning claims, not from fighting monsters. The product should avoid claiming learning gains it has not measured.

### Gaps
- Nitro Type league tiers, season rules, team rules and matchmaking: official pages render only "Loading..." and the fan wiki refused access.
- Duolingo's group size of 30 appears only in secondary sources; the official post does not state it.
- No product published a learning (rather than engagement) effect specifically from leaderboards.
- Prodigy's arena or leaderboard mechanics: nothing found.

## 2. What does the evidence say about leaderboards for different skill levels?

### Takeaway
Gamification helps modestly on average, but plain public ranking is risky for weaker learners. The best-supported designs score personal improvement, show only nearby rivals, or combine team cooperation with competition.

### Cited Findings

**Average effects**
- Meta-analysis: small positive effects on cognitive (g = .49, 95% CI .30-.69, k = 19) and motivational outcomes (g = .36, CI .18-.54, k = 16). [Snippet, Independent] — [Sailer & Homner 2020, catalogue record](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_journals_2273607100)
- In the same meta-analysis, combining competition with collaboration was particularly effective for behavioural outcomes. [Snippet, Independent] — [Springer](https://link.springer.com/article/10.1007/S10648-019-09498-W). Motivational and behavioural effects were less stable in high-rigour studies. [Snippet, Independent] — [Augsburg repository](https://opus.bibliothek.uni-augsburg.de/opus4/frontdoor/index/index/docId/109056)
- Another meta-analysis (35 interventions, about 2,500 participants) found a small effect on intrinsic motivation (g = 0.257). [Snippet, Independent] — [Springer, 2023](https://link.springer.com/article/10.1007/s11423-023-10337-7)

**Typing-specific**
- TypeClash, a competitive multiplayer mobile typing game released publicly by TU Wien researchers (CHI 2022 extended abstract), found competitive play significantly improved both speed and accuracy. [Primary for abstract only, Independent] — [TU Wien repository](https://repositum.tuwien.at/handle/20.500.12708/139854?mode=full). It covers phone typing and performance during play, not long-term learning; sample size not obtained.
- A University of Cape Town dissertation concluded gamification improved typing speed and accuracy for novice computer users. [Snippet, Independent] — [UCT](https://open.uct.ac.za/server/api/core/bitstreams/3ec6bd53-aabf-4375-ace5-fc14b917e6ff/content)

**Harm to weaker learners**
- Large natural experiment in Greek high schools on disclosing national and school rank: high achievers improved by 0.15 SD while low achievers fell by 0.30 SD. The effects were stronger for females. Working paper, Oct 2015. [Primary abstract, Independent] — [Goulas & Megalokonomou](https://ageconsearch.umn.edu/record/270019/files/twerp_1075_megalokonomou.pdf). High-stakes exams, not games.
- 16-week study of two courses (71 students): the course with leaderboard and badges showed falling motivation, satisfaction and empowerment, and lower exam scores through lower intrinsic motivation. Only two courses, so weak on causation. [Snippet, Independent] — [Hanus & Fox 2015, record](https://ersearch2.cvtisr.sk/vufind/SummonRecord/FETCH-LOGICAL-c408t-d82df39d2133f93d47d3d98f9c9aadee3039f9f89021367e6820fad79509cf9e3/Details?lng=en)

**Contradicting evidence**
- Pre-registered RCT, 386 Spanish undergraduates, June 2026: privately telling students their percentile raised final exam scores by 0.41 points out of 10 (17% of an SD). It worked best for students with lower baseline scores, women, and over-optimistic students. [Primary abstract, Independent] — [EdWorkingPaper 26-1504](https://edworkingpapers.com/sites/default/files/ai26-1504.pdf). This was private, one-off information, not a public board.

**Designs that protect weaker learners**
- Class-randomised trial, about 400 primary school children, maths software used three lessons a week for five weeks. Ranking children on *individual improvement* significantly raised motivation, effort and maths performance for low achievers without hurting high achievers. Effects were much stronger for girls. Discussion paper, 23 June 2019. [Primary, Independent] — [Hermes et al.](https://download.uni-mainz.de/RePEc/pdf/Discussion_Paper_1908.pdf)
- Fully online classes: a relative board (only neighbouring rivals shown) gave higher engagement and performance than an absolute full board. Middle- and bottom-ranked students in the absolute group reported rising peer pressure. [Snippet, Independent] — [Bai & Hew 2025](https://hub.hku.hk/bitstream/10722/368255/1/content.pdf)
- Earlier work by the same group: students felt less peer pressure from the relative board and said it helped them focus on personal goals. [Snippet, Independent] — [Bai et al. 2021](https://opus.bibliothek.uni-augsburg.de/opus4/files/109038/109038.pdf)

### Inferences
- Order of preference for this product: (1) beat your own record, (2) improvement ranking, (3) nearby-rivals board, (4) team or class goal, (5) global top list as an optional extra.
- Rank feedback differs by format: private or improvement-based looks safe, public absolute rank looks risky. This reconciles most of the conflicting studies, but no single study tested all formats together.
- Do not show a player "rank 4,812 of 4,900". Show "3 places from the next player" or "your best week so far".

### Gaps
- No study found that tests leaderboards inside a typing *action/dungeon* game, or among Indonesian learners.
- No independent evidence comparing personal-best ghosts with leaderboards directly.
- Kahoot anxiety evidence covers quiz use in general, not the competitive element on its own.

## 3. How do typing games match fairly and detect cheating?

### Takeaway
Fairness rests on a standard WPM formula plus an accuracy gate. Credible anti-cheat requires a server: it recomputes results, checks timing, inspects per-key spacing and duration, and challenges unusually fast players.

### Cited Findings

**Scoring**
- TypeRacer standardised on 5 characters = 1 word in May 2008, so that different texts are comparable. [Primary, Vendor] — [TypeRacer blog](https://blog.typeracer.com/2008/05/19/new-speedometer-and-improved-cheat-protection)
- TypeRacer skill bands by average WPM: Beginner 0-24, Intermediate 25-30, Average 31-41, Pro 42-54, Typemaster 55-79, Megaracer 80+. The article presents these as labels, not as a matchmaking rule. [Primary, tertiary source] — [Wikipedia](https://en.wikipedia.org/wiki/TypeRacer)
- Monkeytype rejects results under 75% accuracy, unless the user has opted out of leaderboards. [Primary] — [result.ts](https://raw.githubusercontent.com/monkeytypegame/monkeytype/master/backend/src/api/controllers/result.ts)

**Challenge test (TypeRacer)**
- As of May 2008: the test triggers at 110 WPM (raised from 100). The player must type within 25% of the race speed, from a distorted image, because cheaters used OCR on the earlier plain images. Retries are allowed, and passing certifies the player up to 25% above the certified speed. [Primary, Vendor] — [TypeRacer blog](https://blog.typeracer.com/2008/05/19/new-speedometer-and-improved-cheat-protection)
- Keystroke replays are also used. [Primary, tertiary source] — [Wikipedia](https://en.wikipedia.org/wiki/TypeRacer)

**Server validation (Monkeytype, read from code on 24 Dec 2026)** — all from [result.ts](https://raw.githubusercontent.com/monkeytypegame/monkeytype/master/backend/src/api/controllers/result.ts) [Primary]
- Recomputes a hash of the submitted result and rejects mismatches.
- Runs a plausibility check ("Result data doesn't make sense"); this does not auto-ban.
- Uses server time, and rejects a result that finished sooner than physically possible after the previous one.
- For fast results by unverified users, requires key-spacing and key-duration data and runs bot detection. A failure is recorded toward an auto-ban.
- Rejects duplicate results. Logs, but does not reject, results above 250 WPM.
- The anti-cheat module itself is loaded separately, and the code handles it being absent, so the detection rules are not in this file.

**Why client-only checks fail**
- A 2021 disclosure reported that Monkeytype leaderboard controls could be bypassed by spoofing POST requests. Old, and current status unknown. [Snippet, Independent] — [disclose.io](https://community.disclose.io/t/multiple-severe-vulnerabilities-in-monkeytype-com-chat-based-xss-auth-bypass-user-spoofing/308)
- Nitro Type says it detects and bans cheaters automatically. [Snippet, Vendor] — [Nitro Type support](https://nitrotype.com/support)
- Anti-cheat can hit legitimate users: Monkeytype release notes mention stenography typists being unable to save results. [Snippet] — [Monkeytype releases](https://www.github.com/monkeytypegame/monkeytype/releases?page=7)

### Inferences
- Minimum viable stack for a public board: server-issued run seed and start time; upload of the keystroke log; server recomputes WPM, accuracy and score; minimum plausible time; duplicate check; manual review of the top entries.
- In a dungeon game, raw damage or clear time mixes typing skill with gear and levels. Ranked runs should use fixed stats and gear for everyone.
- A handicap can be simple: score a run as a percentage of the player's own rolling average WPM, multiplied by accuracy. This is a design proposal, not an observed product rule, and it needs protection against deliberately playing slowly to lower the average.
- Paste is easy to block by accepting only individual key events. Macros are not, which is why timing variance matters.

### Gaps
- No official documentation found for matchmaking in TypeRacer or Nitro Type, or for any formal WPM handicap in a commercial typing game.
- No independent false-positive or accuracy rates for keystroke-based bot detection in typing games.

## 4. Which modes fit a small team with no backend, and which need a server?

### Takeaway
Personal bests, self-ghosts, a date-seeded daily dungeon and shareable challenge links can ship with no backend. Any trusted public ranking needs a small server. Live duels and classroom rooms cost the most and depend on having enough simultaneous players.

### Cited Findings
- Daily challenges are an established genre pattern; Kotaku credits Spelunky with popularising them. [Snippet] — [Kotaku](https://kotaku.com/more-games-need-daily-challenge-modes-1740109783)
- One-attempt rules are common: leaving a Binding of Isaac daily run ends it. [Snippet, community wiki] — [Isaac wiki](https://bindingofisaacrebirth.wiki.gg/wiki/Daily_run)
- TypeRacer free accounts can save up to 10 practice races a day. [Primary, tertiary source] — [Wikipedia](https://en.wikipedia.org/wiki/TypeRacer)
- Hosting cost reference, Cloudflare Durable Objects free plan (page modified 23 Dec 2026): 100,000 requests/day, 13,000 GB-s/day, 5 million rows read/day, 100,000 rows written/day, 5 GB storage. Incoming WebSocket messages bill at 20:1 and outgoing messages are free. [Primary, Vendor] — [Cloudflare pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/)
- Exceeding a free limit makes further operations of that type fail. [Snippet, Vendor] — [Cloudflare pricing](https://developers.cloudflare.com/durable-objects/platform/pricing)

### Inferences

Mode catalogue. Effort and fit ratings are my judgement, not sourced facts.

| Mode | Needs a server? | Main benefit | Main risk | Effort | Suggested priority |
|---|---|---|---|---|---|
| Personal best per dungeon (time, WPM, accuracy) | No, browser storage | Fair at every skill level | Lost if browser data is cleared | Low | 1 |
| Ghost of your own best run | No | Visible rival who is always your level | Needs repeatable runs (seeded) | Low-medium | 1 |
| Daily dungeon, same seed for all, from the date | No for play; yes for ranking | Daily reason to return, easy to discuss | Seed can be read or practised in advance; clock can be changed | Low-medium | 1 |
| Challenge link or code (seed + score, possibly ghost) | No, if data fits in link or file | Friend rivalry with no accounts | Scores can be forged; fine among friends | Low-medium | 2 |
| Same-keyboard or same-screen turn duel | No | Works in a classroom or at home today | Limited reach | Low | 2 |
| Asynchronous board: nearby rivals, improvement score | Yes, small (database + validation) | Best match to the evidence for weaker learners | Cheating, names, child data | Medium | 3 |
| Weekly league, matched on effort | Yes, plus scheduled job | Strongest vendor engagement claims | Pressure, grind, empty groups at small scale | Medium | 4 |
| Team or class goal, e.g. shared boss health | Yes, small | Competition + cooperation has meta-analytic support | Weak members blamed if contributions are shown | Medium | 4 |
| Teacher-hosted live room with code | Yes, real-time | Solves the "nobody online" problem | Teacher tools, school networks, support load | High | 5 |
| Real-time 1v1 duel with strangers | Yes, real-time + matchmaking | Excitement | Needs many players online, latency, cheating | High | Last |

- Technical prerequisite shared by the first four modes: a deterministic, seeded run (same word list, enemies and obstacles) with fixed ranked stats. Building this first unlocks most later modes.
- A ghost needs only timestamps of completed words and room progress, not full 3D positions. It can be drawn as a rival progress marker.
- Capacity estimate, my arithmetic: sending progress once a second for a 5-minute race is 300 messages per player, or 15 billed requests. 100,000 requests/day would cover about 6,600 player-races before connection and duration limits. Sending every keystroke would cut this several-fold.
- Typing obstacles should be in the seeded run too, and scored the same way (speed x accuracy), so ranked runs reward typing rather than movement.

### Gaps
- No postmortem found with real build cost, player concurrency thresholds or retention uplift for ghosts or daily seeds.
- Not checked: whether the current game code is already deterministic.

## 5. What are the risks: child safety, chat, names, dark patterns?

### Takeaway
The safest default is no free chat, generated nicknames, private profiles and opt-in ranking. Streaks work but backfire when broken, so they need forgiveness built in.

### Cited Findings

**US rule (COPPA, amended)**
- Published 22 Apr 2025, effective 23 June 2025, main compliance deadline 22 Apr 2026, so it is in force. [Snippet, Primary regulator text] — [Federal Register text](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm)
- A screen or user name counts as personal information where it functions like online contact information (allows direct contact), or when combined with other personal information. The FTC declined to widen this to all user names. [Primary] — [Federal Register text](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm)
- A persistent identifier used solely for internal operations, with no other personal information, is exempt from parental consent but requires a notice. [Primary] — [Federal Register text](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm)
- Children's data may be kept only as long as reasonably necessary, under a written, published retention policy. [Primary] — [Federal Register text](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm)
- The FTC did not adopt its proposed limit on engagement prompts, but said it "remains deeply concerned" about push notifications and techniques that prolong children's time online. [Primary] — [Federal Register text](https://www.govinfo.gov/content/pkg/FR-2025-04-22/html/2025-05904.htm)

**Indonesia (PP Tunas, PP 17/2025)**
- Reported in effect since 28 March 2026, with Komdigi Regulation 9/2026 as the implementing rule, and covering online games. Reported duties include age verification, parental controls, limits on profiling and reporting tools. [Snippet, news] — [Bisnis.com](https://teknologi.bisnis.com/read/20260306/101/1958347/pp-tunas-berlaku-platform-wajib-tunda-akses-anak-ke-layanan-digital-berisiko-tinggi), [Kontan](https://industri.kontan.co.id/news/pp-tunas-berlaku-platform-digital-wajib-verifikasi-usia-dan-batasi-profiling-anak)
- Services rated high-risk must offer features limiting contact with child users. [Snippet, news] — [Bisnis.com](https://teknologi.bisnis.com/read/20260506/84/1971852/pp-tunas-wajibkan-platform-punya-fitur-yang-batasi-kontak-anak-ini-alasannya)
- In September 2026 industry was still asking for clearer technical rules. [Snippet, news] — [Bisnis.com](https://teknologi.bisnis.com/read/20260916/84/2004421/sasaran-pp-tunas-meluas-industri-digital-minta-aturan-teknis-diperjelas)

**UK Children's code**
- Do not nudge children to give more data or weaken privacy settings; nudges toward wellbeing, such as breaks, are encouraged. [Snippet, regulator] — [ICO standard 13](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/13-nudge-techniques/)

**Streaks**
- Seven studies (Journal of Consumer Research, 2023): showing an intact streak raises later engagement compared with showing a broken one. The harm is greater when people blame themselves, and smaller when the streak can be repaired. [Primary abstract, Independent] — [Silverman & Barasch](https://udspace.udel.edu/items/42ce576b-8e1f-429a-8541-e29e48dbcfbb)
- In one exercise-app study, about 66% continued with an intact streak versus about 58% with a broken one. [Snippet, news coverage] — [CU Boulder](https://www.colorado.edu/business/news/2023/04/20/research-streaks-marketing-tech-barasch)

**What established products do about names and chat**
- Nitro Type: preset phrases only. [Snippet, Vendor] — [support](https://nitrotype.com/support). Blooket and Gimkit: generated nicknames. [Snippet, Vendor] — [Blooket](https://help.blooket.com/hc/en-us/articles/16001464321559), [Gimkit](https://help.gimkit.com/en/article/nickname-generator-1ng9lwx)

### Inferences
- Staying local-only at first avoids most data duties, because no personal data leaves the device. The first online board is the point where a legal check becomes necessary.
- Recommended guardrails: two-word generated names, preset emotes instead of chat, opt-in boards, no email for children, short data retention, no paid advantage in ranked modes.
- Prefer "days practised this week: 4 of 7" over an all-or-nothing streak. If streaks are used, include free automatic forgiveness and never sell the repair.
- Avoid countdown pressure, guilt messages, and losing earned items after absence. End a session at a natural break after a dungeon.

### Gaps
- I did not read the full text of PP 17/2025 or Regulation 9/2026; game-specific age limits and small-developer thresholds need a separate check. This is not legal advice.
- No research found specifically on "streak anxiety" in children.
- The ICO page blocked access, so its wording on games and extended use was not verified.
