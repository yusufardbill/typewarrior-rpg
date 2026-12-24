# Learning science behind typing practice and typing games

Compiled 2026-12-24. How each source was read is marked, because it limits how hard it can be leaned on:
**[full]** = paper text read; **[abstract]** = abstract only; **[snippet]** = search-result excerpt only, primary text not opened; **[own calc]** = computed for these notes.
Strength labels (Strong / Moderate / Weak / None) are the researcher's judgement. Everything under "Inferences" is inference, not a finding.

## 1. How do people learn to type and improve?

### Takeaway
Best-supported: short sessions spread over days beat long ones, and deliberately pushing speed goes with higher skill. Formal ten-finger technique matters less for adult speed than commonly claimed. No typing study was found that directly tests forced correction against free flow, so the overwrite rule is a design choice, not an evidence-backed one.

### Cited Findings

**Spacing and session length (Moderate-Strong: controlled, typing-specific, but 1978, adults, code material)**
- Baddeley & Longman (1978) trained four groups (12 postmen and 6 higher-grade postmen per schedule planned) on alphanumeric codes, for one or two hours, once or twice a day. One hour once a day was most efficient; two 2-hour sessions a day was worst — [Baddeley & Longman 1978, full](https://gwern.net/doc/psychology/spaced-repetition/1978-baddeley.pdf)
- Mean hours needed to learn the whole keyboard: 34.9 (1x1h), 42.6 (2x1h), 43.2 (1x2h), 49.7 (2x2h). After a nominal 60 h, about 79 correct keystrokes/min for 1x1h versus about 67 for 2x2h; uncorrected errors 1.09% versus 2.06% — [same paper, full; scan is OCR'd](https://gwern.net/doc/psychology/spaced-repetition/1978-baddeley.pdf)
- Speed fell about 30% in retention tests after 1, 3 or 9 months without practice — [same, full](https://gwern.net/doc/psychology/spaced-repetition/1978-baddeley.pdf)
- The authors warn that trainees' own ratings would have favoured a schedule with the slowest learning, worst accuracy and poorest retention. What feels good is not a safe guide — [same, full](https://gwern.net/doc/psychology/spaced-repetition/1978-baddeley.pdf)

**Touch typing versus self-taught (Moderate for adults: correlational)**
- In 30 adults with motion capture (2016), touch typists averaged 57.8 WPM and non-touch typists 58.9 WPM, no significant difference; range 34-79 WPM — [Feit, Weir & Oulasvirta, CHI 2016, full](https://userinterfaces.aalto.fi/how-we-type/resources/HowWeType_CHI16.pdf)
- Predictors of speed were a consistent finger-to-key mapping, preparing upcoming keystrokes, and little global hand movement — [How We Type project page, snippet](https://userinterfaces.aalto.fi/how-we-type). Untrained typists looked at their fingers about twice as much — [Aalto news, snippet](https://www.aalto.fi/en/news/ten-fingers-not-needed-for-fast-typing)
- At scale (n = 168,960; CHI 2018) people who had taken a course averaged 54.4 WPM versus 49.0 for those who had not, a small effect (d = 0.27) — [Dhakal et al. 2018, full](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf)
- Among 1,301 French university students (2022), only 17 reported formal training, yet the top-third group averaged 80 WPM. Sustained everyday use can produce high skill — [Pinet et al. 2022, full text partly read](https://link.springer.com/article/10.1186/s41235-022-00424-3)

**Deliberate practice (Moderate: correlational, n = 60, self-report)**
- The best performance came from students who had taken a typing class AND adopted a goal of typing fast in everyday use. The class alone had no significant main effect. The speed goal related strongly to performance in class-takers (beta about .73) and not in others (beta .15 or less) — [Keith & Ericsson 2007, full preprint](https://www.humanw.tu-darmstadt.de/media/orgpsy/keithericsson2007_preprint.pdf)
- Digit-symbol perceptual speed and finger tapping did not significantly predict typing skill — [same](https://www.humanw.tu-darmstadt.de/media/orgpsy/keithericsson2007_preprint.pdf)

**How fast children progress (Moderate: longitudinal, but a selected group)**
- 62 children (mean age 12.6) in an adaptive online touch-typing course (Typegarden, Netherlands, 2015): modelled time per keystroke fell from 885 ms at the start to 441 ms after about 10,000 keystrokes and 219 ms after about 20,000. Only the top 25% of finishers with over 10,000 keystrokes were included, on home-row items, counting correct keystrokes only, so typical learners will be slower — [van den Bergh et al. 2015, full text partly read](https://pure.uva.nl/ws/files/29156171/23.25.PMS.pdf)
- Finger/key skill plateaued with less practice than word-level skill — [same, abstract](https://pure.uva.nl/ws/files/29156171/23.25.PMS.pdf)
- That course introduces keys in eight progressive levels, colours each letter green or red immediately, gives 20 s per item, scores speed plus accuracy, matches item difficulty to ability, and rewards frequent practice with coins. It is a real precedent for this game's design, though the study had no comparison group, so it does not prove those features work — [same](https://pure.uva.nl/ws/files/29156171/23.25.PMS.pdf)

**Speed versus accuracy (Moderate as description; Weak as training advice)**
- Speed and accuracy go together across people: WPM correlates -0.21 with uncorrected errors and -0.36 with error corrections. The authors note that a small reduction in errors can yield a large speed gain because corrections cost time — [Dhakal et al. 2018, full](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf)
- Below about 25 WPM typists make and correct many mistakes; from about 30 WPM up, faster typists need steadily fewer keystrokes per character — [same, full](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf)
- "Accuracy first" is common advice from vendors, but the pages found are not controlled experiments — [Typing.com, snippet](https://www.typing.com/blog/wp-json/wp/v2/posts/413)

**Error feedback and correction (Weak for typing training)**
- Crump & Logan (2013): skilled typists slow down after an error when backspace is disabled and speed up when it is available. This is moment-to-moment behaviour, not learning — [Crump & Logan 2013, snippet](http://www.psy.vanderbilt.edu/faculty/logan/CrumpLogan2013.pdf)
- In general motor learning, very frequent or immediate feedback can help practice performance yet weaken retention (guidance hypothesis); results vary by task — [PMC1780106, snippet](https://pmc.ncbi.nlm.nih.gov/articles/PMC1780106)

### Inferences
- **Overwrite rule** (typo not deleted, cursor waits, next correct key replaces it): this is forced correction without a backspace. It keeps flow and avoids training backspace use. The cost is that it differs from real typing, where 6.3% of input is correction, so in-game WPM will not match ordinary typing tests. Offer a separate standard-test mode if the game claims real-world WPM gains.
- **Session design**: aim for one short daily run, with daily goals or streaks that cap out, rather than rewards that grow with marathon play. The study compared 1 h with 2 h, so it does NOT show that 10 minutes is optimal; shorter is extrapolation.
- **Progress expectations** [own calc]: 885, 441 and 219 ms per key equal about 14, 27 and 55 WPM. A player typing about 1,000 keystrokes a day would need about 20 days to reach 20,000. Treat this as a best case for motivated children.
- **Speed goals**: a visible personal-best target fits the deliberate-practice evidence, but only as something to push after key locations are known.
- **Fingering**: do not require ten fingers to progress. Teach a consistent finger map as optional help, chiefly for beginners.

### Gaps
- No controlled study found comparing forced correction, free flow and overwrite for typing learning.
- No randomised speed-first versus accuracy-first typing trial was read. Older work exists: a [1949 Boston University thesis on forced correction, snippet](https://open.bu.edu/server/api/core/bitstreams/a055ff4e-346e-40c5-ae35-799483c110e5/content) could not be opened, so its result is unknown here.

## 2. WPM and accuracy distributions for calibrating difficulty

### Takeaway
40 WPM as "normal" is reasonable for older teens and adults but far too fast for primary-school children, whose measured averages are about 12 WPM in grade 4 and 30 in grade 8 (US, 2011). An Indonesian grade 4 class measured 12.7 WPM.

### Cited Findings

| Group | Speed | Accuracy / errors | Source and year | Strength |
|---|---|---|---|---|
| Online volunteers, mean age 24.5, n = 168,960 | mean 51.6 WPM, SD 20.2 | 1.17% uncorrected errors; 6.3% corrections | [Dhakal et al., CHI 2018, full](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf) | Strong for size, but self-selected; 68% US, 72% took a course |
| Same, slowest 10% | below about 26 WPM (group mean 20.9) | 1.78% uncorrected; 9.05% corrections | same | same |
| Same, fastest 10% | above about 78 WPM (group mean 89.6) | 0.71% uncorrected; 3.4% corrections | same | same |
| French students, bottom / top third, n = 1,301 | 54 / 80 WPM | 79% / 88% (stricter metric than the row above, not comparable) | [Pinet et al. 2022](https://link.springer.com/article/10.1186/s41235-022-00424-3) | Moderate; authors say short sentences may have raised speed |
| US grade 4 | about 12 WPM | not given | [NCES/NAEP, 2011 usability study](https://nces.ed.gov/nationsreportcard/pubs/writing/2015119.aspx) | Moderate; sample size not on page, old |
| US grade 8 | about 30 WPM | not given | same | same |
| Indonesian grade 4, one school, n = 32 | 12.66 (SD 4.41) before, 15.00 (SD 6.08) after | not extracted | [Simaremare et al., Educatio 2024, full](https://e-journal.hamzanwadi.ac.id/index.php/edc/article/download/24586/5494/171543) | Weak as a norm |

- Vendor targets, not norms: grades 3-5, 8-20 WPM at 85% accuracy; grades 6-8, 20-30 WPM at 90%; high school, 95% accuracy — [Typing.com support, snippet](https://support.typing.com/en/articles/9045953)
- The Aalto speed distribution is slightly right-skewed (skewness 0.513) — [Dhakal et al. 2018, full](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf)

### Inferences
- **[own calc]** With mean 51.6 and SD 20.2, 40 WPM sits near the 28th percentile of Aalto volunteers (normal approximation, though the data are skewed). So it is slightly easy for that group. Real Indonesian adults may be slower than these self-selected volunteers.
- **[own calc]** If tempo is proportional to WPM (an assumption; the formula was not checked), 0.85x corresponds to 34 WPM and 1.7x to 68 WPM. The floor would then not reach the average grade 8 (0.75x) or grade 4 student (0.3x). **The lower clamp is the biggest calibration risk for a school audience.**
- **[own calc]** At the standard 5 characters per word, a 5-letter word takes 1.5 s at 40 WPM, 5 s at 12 WPM and 0.75 s at 80 WPM. A 10-letter word takes 10 s at 12 WPM. Reading and reaction time come on top.
- Suggested starting tiers (inference, to be tuned with telemetry): Pemula under 20 WPM; Dasar 20-35; Menengah 35-55; Mahir 55-80; Ahli over 80. Place players with a short calibration run rather than by age.
- Per-key accuracy in the overwrite system is not the same as Aalto's uncorrected error rate, which counts only errors left after correction. Do not use "98.8%" as the normal in-game accuracy; roughly 90-95% first-press accuracy is a more plausible guess for average adults, unverified.

### Gaps
- No Indonesian norms by age were found (only the one-school figure above), and no peer-reviewed grade-by-grade norm set.
- Percentiles for players typing Indonesian (rather than English) words are unknown.

## 3. Do typing games improve typing skill more than regular practice?

### Takeaway
Typing practice software, games included, improves typing. There is no good evidence that the game format teaches typing better than drills. The honest claim is "comparable learning, potentially more willingness to practise", and even the second half needs the product's own data.

### Cited Findings
- **Direct comparison (Weak-Moderate, one study):** with 160 second-year junior high students, both drill-based and game-based software improved speed, with no significant difference between them (2009) — [Springer chapter "Do Improve Typing Skill But No Significant Difference between Drill-Based and Game-Based Typing Software", snippet](https://rd.springer.com/chapter/10.1007/978-3-642-03364-3_19)
- **Structured course versus free web activities (Moderate, quasi-experimental):** 786 versus 953 US pupils, K-5. All schools improved; Keyboarding Without Tears schools gained more in speed and accuracy. On technique, large effects favoured the course in K-2, small effects favoured the free activities in grades 3-5 (2019) — [Donica, Giroux & Kim, OJOT 2019, abstract](https://scholarworks.wmich.edu/ojot/vol7/iss4/3/)
- **Transfer to schoolwork (Moderate-Weak):** 154 pupils in grades 4-6 taking a touch-typing course progressed more in typing, spelling and computer narrative writing than 53 controls. The abstract does not state random assignment, and this was a course, not a game — [van Weerdenburg et al., online 2018, abstract](https://doi.org/10.1111/jcal.12323)
- **Indonesia (Weak):** Typing.com with 32 grade 4 pupils raised the mean from 12.66 to 15.00 WPM (p = 0.001), with no control group, so ordinary practice, retesting or maturation could explain it (2024) — [Educatio, full](https://e-journal.hamzanwadi.ac.id/index.php/edc/article/download/24586/5494/171543)
- **Indonesia (Weak):** three-cycle classroom action research at a vocational school (2021) reports speed scores rising 61 to 85 to 115 (unit unclear) and accuracy 49% to 90% — [UNEJ, snippet](https://jurnal.unej.ac.id/index.php/JEUJ/article/download/23967/9690)
- **Indonesia (no outcome evidence):** a UII serious typing game paper claims in its abstract that games can support typing, but its closing section says evaluation with players was still to be done — [UII AUTOMATA, full](https://journal.uii.ac.id/AUTOMATA/article/download/21911/12041/61958)
- **Games in general, not typing (Moderate, heterogeneous):** a 2023 STEM meta-analysis reports g = 0.624 versus conventional instruction (86 studies) but only 0.301 for adding design elements to a base game; elements added for content learning helped more than those added for gaming experience — [IJSTEM 2023, abstract](https://doi.org/10.1186/s40594-023-00424-9). A 2022 one reports 0.667 (33 studies, N = 3,894, published 2010-2020) — [IJSTEM 2022, abstract](https://doi.org/10.1186/s40594-022-00344-0)

### Inferences
- Do not market the game as "proven to teach faster". Defensible wording: "latihan mengetik dalam bentuk game".
- [own calc] The Educatio gain is 18.5%, about 0.44 SD using the average of the two SDs; the paper rounds it to 20%.
- The game's likely advantage is more total practice on more days. Measure that: days played, keystrokes, and a neutral non-game typing test at day 0, 14 and 30.

### Gaps
- No randomised trial or meta-analysis isolating typing games was found, and nothing on 3D action typing games.
- Competitive features (leaderboards, PvP) were not covered in this scope.

## 4. Immediate punishment, time pressure, adaptive difficulty and flow

### Takeaway
Punishing errors is not clearly harmful to motor learning, but evidence for a benefit is unstable, and failure feedback can make learners tune out. Adaptive difficulty is sensible, but evidence that it improves learning over a well-chosen fixed level is mixed.

### Cited Findings

**Punishment versus reward (Mixed)**
- Galea et al. (2015): punishment sped up learning, reward improved retention — [Nature Neuroscience, snippet](https://pubmed.ncbi.nlm.nih.gov/25706473/)
- A pre-registered online replication on a key-press sequence task (N = 202, 2022 conference abstract) found no group difference in practice, same-day or next-day retention; both groups improved. This is the closest task to typing — [JEMS 2022, abstract](https://www.scapps.org/jems/index.php/1/article/view/2739)
- A 2023 study (n = 68) reportedly found punishment did not speed learning but increased its extent — [PMC10922623, snippet; page could not be opened](https://pmc.ncbi.nlm.nih.gov/articles/PMC10922623)

**Failure feedback (Moderate-Strong for verbal learning, Weak for transfer to typing)**
- Five studies (N = 1,674): people learned less from "wrong" than from "right" feedback even with equal information, attributed to ego threat. The effect vanished when watching others fail — [Eskreis-Winkler & Fishbach 2019, abstract](https://doi.org/10.1177/0956797619881133)
- Six pre-registered experiments (N = 1,306, 2024) reproduced it, but found no harm on a rule-based task when brief instruction followed the feedback — [PubMed 39235891, snippet](https://pubmed.ncbi.nlm.nih.gov/39235891/)

**Time pressure (Mixed)**
- Timed arithmetic practice raised stress. Forgetting of practised facts was similar, but only untimed practice brought gradual gains on unpractised facts — [York University paper (2023 per filename), snippet](https://www.yorku.ca/ncepeda/publications/JWRM2023.pdf)
- In a vocabulary game, time pressure raised cognitive load but did not significantly change anxiety or playfulness — [RECT 2020, snippet](https://doi.org/10.6137%2fRECT.202012_(124).0004)

**Adaptive difficulty and flow (Mixed)**
- In a study of 86 participants comparing difficulty-adjustment methods, learning gain did not differ significantly between methods; how people practised mattered more (2023) — [Schütt et al., full text partly read](https://arxiv.org/pdf/2311.01934)
- A systematic review of adaptivity in educational video games found only 10 relevant papers: promising, very early field (2021) — [Frontiers in Education, abstract](https://doi.org/10.3389/feduc.2020.611072)
- Of the primary game studies surfaced, one found adaptation helped (Sampayo-Vargas 2013) and one found no significant gain (Vanbecelaere 2020) — [as reviewed in a secondary source, snippet](https://par.nsf.gov/servlets/purl/10344116)
- AI-enabled adaptive systems, not games: 45 studies, medium-to-large effect on cognitive outcomes (2024) — [JECR meta-analysis, snippet](https://journals.sagepub.com/doi/10.1177/07356331241240459)
- The "85% rule" (optimal error 15.87%) is a mathematical result for gradient-descent learners on binary classification, not a tested rule for typing — [Wilson et al. 2019, snippet](https://pmc.ncbi.nlm.nih.gov/articles/PMC6831579)

### Inferences
- **Immediate counterattack on every typo is the least evidence-supported rule.** It hits beginners hardest: slow typists made 3.72% substitution errors versus 0.84% for fast ones (section 2 source), so they receive more punishment while having less spare attention. Several typos in one word can compound into a spiral.
- Softer version that keeps the tension: first typo in a word breaks the combo or staggers the hero; the counterattack comes on the second or third, or after a short telegraphed window that a correct key cancels. Beginner tier: feedback only, no damage.
- Always show the right key and finger immediately after an error. The 2024 result suggests that instruction after failure removes the harm.
- Frame errors as an event in the world ("musuh menangkis"), not a verdict on the player, and pair penalties with rewards for recovery and clean streaks.
- Avoid stacking penalties: a typo already costs time, accuracy-based damage and combo. Adding a hit makes one mistake count up to four times.
- Tempo that follows the player's speed can punish improvement: type faster, get attacked faster. Scale rewards visibly with tempo, use a rolling average, change slowly, lower faster than you raise, and include accuracy rather than WPM alone.
- Treat 90-95% first-press accuracy as a tunable target: below about 85-90%, slow the tempo or shorten words. These are design guesses, not findings.

### Gaps
- No study found testing punishment for typos inside a typing game. An A/B test (instant counterattack versus grace) with next-day retention as the outcome would answer it.
- Several entries here are abstract- or snippet-level only.

## 5. What practice content works?

### Takeaway
Practise real words built from a controlled, growing letter set. Skill transfers to new words that share the trained letters, much less to untrained letters. For Indonesian, "a" alone is about a fifth of all letters, and "an", "ka", "ng" dominate.

### Cited Findings
- Crump & Logan (2010): after practising words from a limited letter set, typists were fastest on trained words, then new words with trained letters, slowest on new words with untrained letters (Moderate; skilled typists, not beginners) — [Crump & Logan 2010, snippet](https://www.crumplab.com/publications/Crump/files/3903/Crump%20and%20Logan%20-%202010%20-%20Episodic%20contributions%20to%20sequential%20control%20Lear.pdf)
- Unfamiliar nonwords make skilled typists process letters one by one, pushing them "back on the learning curve" (Moderate) — [Yamaguchi & Logan 2014, snippet](https://core.ac.uk/download/227102095.pdf)
- Intervals are shorter for more frequent letters, bigrams and trigrams — [Behmer & Crump 2017, cited in a 2017 paper, snippet](https://link.springer.com/article/10.3758/s13414-017-1389-3)
- Amount of past typing predicted speed on meaningful text (beta .37) but not significantly on nonsense text (beta .16) — [Keith & Ericsson 2007, full](https://www.humanw.tu-darmstadt.de/media/orgpsy/keithericsson2007_preprint.pdf)
- Skilled typists type words faster than nonwords, while novices type both at the same pace, so real words matter more as skill grows — [reviewed in van den Bergh et al. 2015, full text partly read](https://pure.uva.nl/ws/files/29156171/23.25.PMS.pdf)

**Indonesian frequencies [own calc]** from the [FrequencyWords 2018 Indonesian 50k list, built from OpenSubtitles](https://raw.githubusercontent.com/hermitdave/FrequencyWords/master/content/2018/id/id_50k.txt): 53.96 million word tokens, weighted by frequency, ASCII letters only.

| Measure | Result |
|---|---|
| Letters (%) | a 20.9, n 9.2, i 8.1, e 7.0, k 7.0, u 6.6, t 5.1, m 4.5, r 4.1, s 3.7, d 3.6, g 3.4, l 3.0, h 2.8, b 2.6, p 2.6, y 2.0, o 1.4, j 0.9, c 0.6, w 0.4, f 0.2, v 0.1, z/x/q 0.03 or less |
| Top bigrams (% of within-word bigrams) | an 5.9, ka 3.5, ng 3.0, ak 3.0, da 2.2, er 2.1, ya 2.0, en 2.0, me 1.9, ta 1.8, la 1.7, ku 1.6, ah 1.6, ar 1.5, in 1.5 |
| Mean word length | 5.28 letters |
| QWERTY row load | home 45.5%, top 37.4%, bottom 17.1% |

- Caveat: subtitles are colloquial and translated; "aku" is the top word and "ku" is inflated. Formal text will differ.
- A published reference with Indonesian letter bigram and trigram counts exists: Quasthoff et al., Frequency Dictionary Indonesian (2015) — [table of contents, snippet](https://www.univerlag-leipzig.de/file/bookstore/document/Frequency_Dictionary_Indonesian_-_Inhaltsverzeichnis.pdf)

### Inferences
- Suggested unlock order by frequency and reach: a, n, i, k, u, then e, t, s, r, m, d, g, l, then h, b, p, y, o, then j, c, w. Put f, v, z, x, q in rare "elite" words. a, n, i, k, u covers about 52% of letters and already yields real words: "aku", "ini", "kiri" once r arrives, "ikan", "naik".
- Word length is a poor sole difficulty measure. Rate words by length plus rare letters and rare bigrams: "makanan" (7) is likely easier than "voltase" (7).
- "Longer words in later waves" is fine if the affixes are drilled first: me-, ber-, di-, -kan, -an, -nya, -ng. Long Indonesian words are mostly these chunks.
- Weak-key targeting: choose real words over-representing the player's slow or missed keys and bigrams. It follows from letter-specific transfer, but no trial of adaptive weak-key typing practice was found. Keep it a minority of words so runs do not turn into a parade of failures.
- Use sentences occasionally (boss or gate) to train spaces, capitals and punctuation, which single words never practise.

### Gaps
- No Indonesian typing study compared practice content, and no Indonesian keyboard-ergonomics study was found.

## 6. Ergonomics and accessibility

### Takeaway
Encourage a break at least hourly and keep runs short. Make tempo, motion, flashes, colour cues and text display adjustable. Official guidance is solid on motion and colour; evidence for special dyslexia fonts is not.

### Cited Findings
- **Breaks (official guidance, for workers):** no legal fixed interval; short and often is better, for example 5-10 minutes every hour rather than 20 minutes every 2 hours — [UK HSE](https://hse.gov.uk/msd/dse/work-routine.htm)
- **Colour, contrast, flashes, motion, spacing (formal standard):** WCAG 2.2 says colour must not be the only cue (1.4.1, A); text contrast at least 4.5:1, large text 3:1 (1.4.3, AA); non-text 3:1 (1.4.11, AA); no more than three flashes per second unless below thresholds (2.3.1, A); interaction-triggered motion can be disabled unless essential (2.3.3, AAA); layouts must survive letter spacing of 0.12 em and word spacing of 0.16 em (1.4.12, AA) — [W3C WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- **Difficulty:** ideally four or more presets, changeable any time without losing progress, separate control of individual mechanics, an ultra-low mode, respectful names, and pause at any time in single player — [Xbox Accessibility Guideline 108, archived copy dated 2026-12](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/108)
- **Camera:** avoid camera shake, bobbing and motion blur or let players turn them off — [Xbox Accessibility Guideline 117, snippet](https://learn.microsoft.com/da-dk/gaming/accessibility/xbox-accessibility-guidelines/117)
- **Dyslexia and typing (Weak-Moderate):** 12-13-year-old Slovenian students with dyslexia were significantly slower than peers in self-taught typing and touch typing, but their learning trends did not differ: they improve at a similar pace from a lower start (2024) — [Reading & Writing Quarterly, abstract](https://informahealthcare.com/doi/full/10.1080/10573569.2024.2304758)
- **Dyslexia and display (Mixed):** Zorzi et al. (2012) found that extra-large letter spacing (+2.5 pt on 14 pt) improved reading in dyslexic children — [PNAS, snippet](https://pubmed.ncbi.nlm.nih.gov/22665803/). Galliussi et al. (2020; 64 children with and 64 without dyslexia) found no benefit from "dyslexia-friendly" letterforms, and wider letter spacing slowed reading unless word spacing also grew — [Annals of Dyslexia, abstract](https://doi.org/10.1007/s11881-020-00194-x)

### Inferences
- Offer runs of about 5-10 minutes with natural stops and a gentle rest reminder at 30-45 minutes. The numbers are a cautious extrapolation; no evidence on session length for children's typing games was found.
- Typed and mistyped letters need shape as well as colour (underline, shake-free outline, strike or icon). Avoid relying on red versus green.
- Honour `prefers-reduced-motion`: turn off camera shake, flashes and heavy hit-stop, and keep the word prompt still on screen, not attached to a moving enemy.
- Provide an assist menu independent of story difficulty: enemy speed below the current 0.85x floor, typo penalty off, word length cap, font size, letter and word spacing. Rank assisted runs in a separate ladder rather than forbidding them.
- Do not sell a "dyslexia font" as an evidence-based feature. A clean sans-serif, large size and adjustable spacing are enough.

### Gaps
- The British Dyslexia Association style guide, Xbox photosensitivity guideline 118 and any Indonesian official guidance on children's screen or keyboard time were not opened.

## 7. Verdict on the current game rules (synthesis, inference)

### Takeaway
Keep the overwrite input and the rising difficulty. Change the typo punishment and the lower tempo limit first.

### Cited Findings
- All underlying findings are cited in sections 1-6; no new facts are introduced here. The key calibration source is [Dhakal et al. 2018](https://userinterfaces.aalto.fi/136Mkeystrokes/resources/chi-18-analysis.pdf).

### Inferences

| Rule today | Verdict | Suggested change | Evidence |
|---|---|---|---|
| Typo stays, next correct key overwrites | Keep | Show correct key and finger; log first-press errors per key | None direct |
| Typo triggers instant counterattack | Change | Grace or telegraph; tiered by skill; no damage for beginners | Mixed, indirect |
| Tempo 0.85x-1.7x around 40 WPM | Keep idea, widen the floor | Calibration run; floor down to about 0.3x for children; adapt on accuracy too | Strong for WPM figures; mixed for adaptivity |
| Longer words in later waves | Refine | Grade by letters, bigrams and affixes as well as length | Moderate, indirect |
| Damage from speed and accuracy | Keep | Weight accuracy more at low tiers, speed at high tiers; reward personal bests | Moderate, correlational |
| Rewards for long play (if any) | Avoid | Reward short daily returns | Moderate-Strong |

### Gaps
- Highest-value product experiments: (1) instant counterattack versus grace window, (2) word length grading versus letter/bigram grading, both judged by a neutral typing test days later, not by in-game score.
