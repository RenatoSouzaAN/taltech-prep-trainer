# Changelog

All notable changes to TalTech Prep Trainer (TreinoTalTech) will be documented in this file.

## [2.1.22] - 2027-01-02

### Added
- Word-problem lesson `wp-translate`: three offline figures after each worked example (taxi, splitting a cost, books), EN/PT SVG ids `wp-taxi-*`, `wp-split-cost-*`, `wp-books-*` embedded via `tools/figs-final`.
- App version **2.1.22**. Schema remains **10**.
- PNG captures under `/opt/cursor/artifacts/lesson-fixes-2.1.22/`.

## [2.1.21] - 2027-01-01

### Changed
- Imported pack explanations, methods, and option notes: display-only split of math spans with 2+ top-level `=` into consecutive equalities (one per line, no so/é filler); leading `$= A = B$` after a prose label keeps the label on the first line; prompts/choices unchanged; clipboard still pastes the original chain.
- Daily learn/library pools honor `requiredSubtopics` (every listed subject must be the current lesson or already taught); Drill unchanged. `greFixQuantTags` retags similar-triangles solutions (e.g. `mr-3-ex9`) and keeps the Fig 34 mapping.
- App version **2.1.21**. Schema remains **10**.

### Added
- UI tests §91–92 for pack chain-split (EN/PT) + clipboard original and requiredSubtopics learn gating / retag.
- PNG captures under `/opt/cursor/artifacts/lesson-fixes-2.1.21/` (synthetic imported chain before/after, EN/PT).

## [2.1.20] - 2027-01-01

### Changed
- Built-in content rebased on the clean `18defaa` lessons/formulas/data (no `= so$` / `{. }` corruption); hand-fixed `$X$ is $Y$ is` / `é … é` spots by restoring single-equation `=` and splitting only true multi-`=` sentences; kept adapted Fig 34 EN/PT + `$NP = 50$`, quant q11 step list, and regenerated Windows `rsrc` **2.1.20**.
- `TestBuiltinNoChainedEqualities` restores `multiEqUnits` and fails on corruption markers (`= so$`, `= So$`, `= Então`, `{. }`, `0{.`, lowercase so/then/então after `. `), EN `que é` / ` é `, detectable EN glue in PT fields, `$X$ is $Y$ is`, math chains, and two `=` in one sentence/span.
- Isosceles-right-triangle area section: states the comparison question before Step 5, clarifies that a square of side $L$ has area $2R$ (not the compared square), adds `ge-tri-sq` figure.
- Shared-height lesson: `ge-sharedh` on the rule and `ge-kne` on the GRE-size example; similar-triangles markup uses △; SD figure uses a full-size Unicode radical.
- Triangle-area lesson: worked rectangle-minus-corners example with `ge-rect-corners`; no-fixed-position three-panel `ge-nofixed` plus QC (D) sentence.
- Drill gating: pack Geometry Figure 34 retagged to `ge-similar-triangles`; adapted Pythagoras companion gives $OP=10\sqrt{34}$ and asks for NO.
- App version **2.1.20**. Schema remains **10**. New figures: `ge-tri-sq`, `ge-sharedh`, `ge-kne`, `ge-fig34`, `ge-rect-corners` (A label unified), `ge-nofixed` redrawn off-centre (46 embedded SVGs).

### Fixed
- Session Correct n / progress bar could drop an answered item (e.g. 0/3 ~60% on question 5 of 5) or inflate from other answers today (e.g. Correct 1/5 on question 2 of 12 after a prior drill/session). Rounds keep `answeredIds` / `answeredOkIds`; daily sync still skips already-answered ids for resume/gaps but never imports them into this session’s Correct count.

### Added
- Full-window figure viewer for lesson and Formulas figures: scale-to-fit SVG, wheel/+− zoom, drag-pan when zoomed, Esc/close/backdrop dismiss, hover enlarge hint; theme colors kept.
- Formulas subject picker: selected row uses accent fill, left bar, and ✓ (distinct from hover); opens scrolled so the current subject is centered (A–Z and Curriculum).
- PNG lesson-UI captures under `/opt/cursor/artifacts/lesson-fixes-2.1.20/`, `lesson-fixes-2.1.20b/` (viewer + dropdown), `lesson-fixes-2.1.20d/`, and `lesson-fixes-2.1.20e/` (circles, linear, PT fractions, cited lesson lines, GCF/LCM, distinct kne-steps, adapted Fig 34).
- UI test §90 walks QC/MC/MA/NE/DI with Don't know/wrong/right, a stats-drop, and a prior-today carry-in case; asserts Correct n is session-only after each step.

## [2.1.19] - 2027-01-01

### Changed
- All 40 lesson/Formulas figures replaced with the reviewed final SVGs from `tools/figs-final/svg/` (embedded verbatim; XML/DOCTYPE stripped only; viewBox kept).
- Figure generator lives under `tools/figs-final/` (matplotlib); old `tools/figs/` pipeline removed.
- Foreground strokes/text already use `currentColor` in the shipped SVGs; the app sets `color: var(--ink)` on `.mpl-lesson-fig` so ink tracks light/dark theme. Accent colors (#5aa9ff, #ffb454, …) and muted grid `#3b4663` are unchanged.
- App version **2.1.19**. Schema remains **10**. Formulas A–Z/Curriculum picker unchanged.

### Added
- PNG lesson-UI captures under `/opt/cursor/artifacts/lesson-figs-2.1.19/` (dark for every id; light samples).

## [2.1.18] - 2027-01-01

### Changed
- Lesson/Formulas figures rebuilt with a matplotlib pipeline (`tools/figs/make_figs.py`, pinned in `requirements-figs.txt`): one function per figure, coordinates from stated values, static SVG (`svg.fonttype=none`, transparent background), foreground remapped to `currentColor` for light theme.
- Author scripts reused exactly for lines/angles (geo), golden rule (tri), types (iso), side vs angle (sideang), triangle inequality (ineq); added Reading-the-figure not-to-scale example (scale).
- Remaining subject and rule figures ported in the same style (circles, Pythagoras, special triangles, polygons, solids, coordinate plane, slope, regions, midpoint, number lines, Venn, boxplot, quartiles, normal, SD, ratio bar, etc.).
- Automated export QA: fail on text–text overlap, text sitting on stroked lines, or text outside the figure.
- Layout: at most two columns / one panel per row, fill lesson width, one title only, consistent heading/label sizes.
- App version **2.1.18**. Schema remains **10**.

### Fixed
- Circles: arc label clear of the heading; `d = 2r` off the radius; center clear of the diameter; larger figure.
- Golden-rule / types / side-angle: angle labels clear of wedges, ticks, and edges.
- Normal curve: `68%` above the peak, not on the curve.
- Pythagoras: larger drawing with less empty panel space.

### Added
- `:::figs ge-reading-figure` under Reading the figure / Como ler a figura.
- PNG contact sheets under `/opt/cursor/artifacts/lesson-figs-2.1.18/`.

### Notes since 2.1.15
- **2.1.15**: first inline offline SVG lesson figures + Formulas figure strip.
- **2.1.16**: exact rule-level figures beside stated facts; Formulas searchable A–Z/Curriculum subject picker; bbox/angle automated checks.
- **2.1.17**: readable stacked panels, Types with ticks, 4-panel inequality, full diameter, no chained Pythagoras equalities, normal 68%/95% bands.
- **2.1.18**: matplotlib pipeline replaces hand-written SVGs for all lesson/Formulas figures.

## [2.1.17] - 2027-01-01

### Fixed
- Geometry figure layout: golden-rule panels stacked one-per-row at readable size; no clipped wedges or overlapping captions.
- Removed duplicate in-SVG titles (card title only); consistent moderate label font sizes; drawings fill the panel.
- Triangle types/isosceles/opposite/side-angle match reference figures (exact angles, color-matched opposite sides, interior wedges only).
- Formulas/lesson Types panel: tall isosceles 40°/70°/70° with 2 ticks, equilateral 60°×3 with 3 ticks, right 30-60-90 with plain square; single card title.
- Triangle inequality: 4-panel worked example (t=3 gap, t=4 flat, t=10 real triangle, t=14 flat) placed after “Check the ends.”
- Circles: full diameter through the center as its own line (d = 2r), arc label beside the arc.
- Pythagoras and similar figures: no chained equalities (separate steps).
- Normal curve: shaded μ±σ (68%) and μ±2σ (95%) bands; dashed σ lines stop at the curve.

### Added
- PNG contact sheets under `/opt/cursor/artifacts/lesson-figs-2.1.17/`.

### Changed
- App version **2.1.17**. Schema remains **10**.
- Carries forward 2.1.16: rule-level figures beside stated facts; Formulas searchable A–Z/Curriculum subject picker.

## [2.1.16] - 2027-01-01

### Fixed
- All 19 lesson SVG figure sets redrawn with exact geometry (labelled angles via cos/sin, 3-4-5 Pythagoras, 2:3 ratio bars, boxplot five-number values, etc.).
- Removed duplicate panel titles inside SVGs and duplicate KaTeX captions ($m\\perp n$ / $m\\parallel n$); app font only.
- Eliminated clipped and overlapping labels (viewBox padding, labels beside strokes).

### Added
- Rule-level geometry figures beside each stated fact (golden-rule 50°/60°/70° three panels, triangle types, opposite side, Pythagoras legs, similar scale, polygon split/exterior, circle sector/inscribed, slope/distance/midpoint, etc.).
- Formulas subject picker: searchable combobox (accent/case-insensitive live filter, ↑↓ Enter Esc, “No matches”) with A–Z / Curriculum sort toggle remembered in `settings.formulaSubjectSort` (no schema bump).
- Automated UI checks: every SVG text bbox inside viewBox; labelled angles within 1° of computed geometry; Formulas ordering/filter tests.
- PNG contact-sheet artifacts for every illustrated lesson under `/opt/cursor/artifacts/lesson-figs-2.1.16/`.

### Changed
- Formulas drawer default sort is A–Z (math groups/subjects locale-aware; Verbal/reading last); Curriculum mode follows built-in teaching `order` like sessions.
- App version **2.1.16**. Schema remains **10**.

## [2.1.15] - 2027-01-01

### Added
- Inline offline SVG lesson figures via `:::figs <id>` (same pipeline as `:::quadgraphs`): Lines and angles (6 panels including transversal), triangle angles/types, Pythagoras, triangle area, similar triangles, quadrilaterals, polygon angle sum, circles, solids, coordinate distance, slope, inequalities and absolute value on a number line, Venn sets, boxplot, quartiles, normal curve / SD, ratio bar model.
- Formulas drawer shows the matching figure strip when the selected subject has one.
- EN/PT labels on every figure; theme-aware via CSS variables (light/dark).

### Changed
- App version **2.1.15**. Schema remains **10**.

## [2.1.14] - 2026-12-31

### Fixed
- Vocab flashcards: daily pick reserves ≥60% slots for unseen words (due fills the rest, most overdue first); Knew it on first sighting jumps to box 3 (7 days) so it differs from Didn't know (tomorrow); toast shows when the word returns; meaning stays visible after grading.
- Multi-select items (Quant MA, RC select-all, SE): GRE-style instruction line above the stem; square checkbox vs round radio markers; type pill “Select all that apply” (EN/PT) in drills, sessions, practice tests, and review.

### Changed
- App version **2.1.14**. Schema remains **10** (existing vocabSRS progress kept).

## [2.1.13] - 2026-12-31

### Fixed
- Built-in explanations (EN/PT): skipped derivations filled in — multiply/subtract both sides when rearranging equations; fraction conversions show LCM, multiplier (LCM/bottom), and converted fraction; whole-to-fraction via n=n/1.

### Changed
- App version **2.1.13**. Schema remains **10**.

## [2.1.12] - 2026-12-31

### Fixed
- Formulas subject `<select>` groups lessons by area once (first-appearance area order, teaching order inside) and closes `<optgroup>` tags; Lessons library uses the same grouping helper.

### Added
- `al-quadratics` Picture it / Visualize: three offline SVG parabola panels (Δ>0, Δ=0, Δ<0) via `:::quadgraphs` in lesson markdown.

### Changed
- App version **2.1.12**. Schema remains **10**.

## [2.1.11] - 2026-12-31

### Fixed
- Copying rendered KaTeX on Windows WebView2 no longer pastes MathML + TeX annotation + HTML three times glued together; each formula pastes once as `$TeX$` / `$$TeX$$` (capture-phase copy handler + Ctrl+C host-clipboard fallback).

### Changed
- App version **2.1.11**. Schema remains **10**.

## [2.1.10] - 2026-12-31

### Changed
- Built-in lessons: every worked example states what is asked; quadratic factoring shows the quadratic formula (and derives the pair rule when factoring); remainder checks show how quotient and remainder are found.
- Systems of equations: clearer “multiply first” motivation; product-system example solved with the quadratic formula.
- App version **2.1.10**. Schema remains **10**.

## [2.1.9] - 2026-12-29

### Changed
- Removed the built-in exam date; set your own in Settings.
- App version **2.1.9**. Schema remains **10**.

## [2.1.8] - 2026-12-29

### Changed
- Built-in Quant explanations rewritten step by step.
- App version **2.1.8**. Schema remains **10**.

### Fixed
- Fixed answer-line trimming with decimal answers.

## [2.1.7] - 2026-12-29

### Fixed
- Copying math now pastes the formula as text, e.g. `$x=(z-1)^2$`.

### Changed
- App version **2.1.7**. Schema remains **10**.

## [2.1.6] - 2026-12-29

### Changed
- Check yourself answers explained step by step in every lesson.
- Release notes now render formatting.
- App version **2.1.6**. Schema remains **10**.

## [2.1.5] - 2026-12-29

### Changed
- Lesson calculations expanded step by step across all lessons; two corrected numbers.
- App version **2.1.5**. Schema remains **10**.

## [2.1.4] - 2026-12-29

### Added
- Built-in curriculum lessons (`builtin_lessons.json`, 67 subjects) embedded in the app with step-by-step worked examples; shown with no pack and preferred over pack lessons that share the same `id` (progress still keyed by id).

### Changed
- App version **2.1.4**. Schema remains **10**.

## [2.1.3] - 2026-12-28

### Added
- Built-in Dictionary library (`builtin_dictionary.json`, 498 entries) embedded in the app and loaded first in the Dictionary drawer (EN/PT meanings, examples, synonyms) even with no pack.

### Fixed
- Pack `dictionary` arrays in `gre_tests.json` are merged by the Go pack API instead of being silently dropped.

### Changed
- App version **2.1.3**. Schema remains **10**.

## [2.1.2] - 2026-12-28

### Added
- Built-in Formulas library (`builtin_formulas.json`, 67 subjects / 241 snippets) embedded in the app and preferred in the Formulas drawer for known subject IDs; pack `formulaSnippets` / `keyFormulas` remain the fallback for other subjects.
- Multi-line `formula` strings render each case on its own line in the Formulas cards.

### Changed
- App version **2.1.2**. Schema remains **10**.

## [2.1.1] - 2026-12-28

### Fixed
- Formulas/Dictionary right-edge tabs: border-radius flipped so inward corners are rounded and the window-edge corners stay flat (accounts for `rotate(180deg)` on vertical tabs).
- Formulas subject `<select>` no longer closes immediately on click (`data-act` rebuild removed; drawer open animation no longer uses `transform`).

## [2.1.0] - 2026-12-28

### Fixed
- Quant multi-select grading no longer fails when pack answers are numbers and options are strings (or the reverse); selected sets compare as normalized strings.
- Numeric multi-select options sort ascending (2 before 19), not lexicographically.
- After multi-select answers, options show picked-and-correct, picked-and-wrong, and missed-correct states.
- Detectable false multi-select misses in today's session (`your` equals `answers` under normalization) are scrubbed from `progresso.json`.
- Option meanings glossary renders KaTeX and skips Quant items that already show Why correct/incorrect notes.
- GFM pipe tables render in lessons and explanations (with KaTeX in cells); KaTeX copy no longer duplicates MathML+HTML text.
- Drill honors `requiredSubtopics` (all must be truly taught with `n > 0`); topic-only items still wait until every subject in that topic is taught.
- Vocab flashcard header no longer shows a misleading whole-day today x/y counter.

### Added
- Right-edge Formulas and Dictionary side tabs (localized) with slide-over drawer across GRE views.
- Formulas: subject picker + `formulaSnippets` (fallback `keyFormulas`) with KaTeX.
- Dictionary: pack `dictionary` plus vocab/Verbal fallbacks; search, A–Z, missed/unseen filters; add to vocab review (`vocabDeckExtra` in `progresso.json`).
- Settings: GRE exam date; review-pass subjects/day scales to fit the date (~8–9 near the exam).

### Changed
- App version **2.1.0**. Schema remains **10**.

## [2.0.1] - 2026-12-27

### Fixed
- Confirming a single-answer Reading Comprehension question crashed with `want.includes is not a function` (answer stored as a number); the option list now normalizes it.

## [2.0.0] - 2026-12-26

- Same features as 2.0.0-rc.2, published as a regular release.
- In-app updater now accepts release zips with prerelease suffixes (e.g. `-rc.3`).

## [2.0.0-rc.2] - 2026-12-26

### Changed
- Saturday is a normal study day (4 Quant subjects + 1 Verbal); Sunday stays 6 Quant + Verbal. Legacy `kind: "sat"` sessions still load; **New session today** rebuilds the weekday plan.
- After all curriculum subjects are taught, daily sessions enter a review pass (~5 subjects/day): short recap + 3 harder/unseen questions, then drill/vocab. Tracks `learnedSubjects[id].passes` (Second pass x/67, then third…).
- Today hub/start shows the day agenda with part counts (e.g. "Saturday: 4 Quant subjects, 1 Verbal, drill 12, vocab 10").
- Verbal session header shows this part’s progress (e.g. week’s misses 1/2) instead of a misleading today x/y.
- Feedback: option glossary (correct first); remap (A)–(F) to on-screen 1–6; strip `(P+ = …)`; show the answer once.
- `learnedSubjects`: taught only after practice finishes; scrub stubs with `n: 0` and empty `date` on load. Miss flows no longer stamp Verbal subjects from item subtopics.

## [2.0.0-rc.1] - 2026-12-26

### Changed
- App version is **2.0.0-rc.1** (release candidate). Feature set matches the former 1.9.0-teste16 line (single GRE tab with Today · Lessons · Quant · Verbal · Vocab; miss review with explanations and Review lesson). Schema remains **10** — bumping the app version alone does not migrate `progresso.json`.
- Optional pack manifest field `minAppVersion` (semver). Packs declaring `minAppVersion: "1.9.0"` are accepted on `2.0.0-rc.1`. Semver treats `2.0.0-rc.1` as lower than `2.0.0` (update checks / comparisons).

## [1.9.0] - 2026-12-24

### Added
- **Today's session by subjects** (curriculum): each day takes the next untaught subjects in `order` (weekday 3, Sunday 6, configurable). Per subject: full lesson → 3–6 questions (or fewer if that is all the pack has) → mark taught → next lesson. Drill (10–15) only from taught subjects; Verbal: one subject/day + vocab SRS. Hints prefer `keyFormulas`. Schema 10 adds `learnedSubjects` (migration does not mark subjects taught — restart from basics).
- Lessons v2: `id`, `section`, `keyFormulas`, `requires`; questions may set `subtopic`. Legacy lessons (topic-only) keep working (`id = topic`). Topic-only questions (no `subtopic`) are mixed practice on the last subject of that topic. Easier-first uses higher `pplus` first; missing `pplus` sorts to the middle.
- **Adaptive difficulty** per subject from `pplus` bands (easy ≥70, medium 50–69 or missing, hard <50). Mastery = last 5 answers on that subject; hard unlocks at ≥80% (4/5) and locks again below 60%. Hub shows mastery (e.g. `3/5 · hard locked`).
- **Lessons library** (GRE tab): all Quant/Verbal subjects by area, taught/mastery pills, open anytime; practice uses adaptive difficulty; taught only after practice completes (not on open). Legacy Learn-by-topic remains for packs without lessonsSchema 2.
- Single **GRE** tab with sub-nav: Today · Lessons · Quant · Verbal · Vocab (standalone GRE Vocab top tab removed; vocab progress unchanged).
- Miss review: lesson titles (not raw ids), localized Learn/Drill/Verbal, collapsible explanations (method / solution / optionNotes / verbal explanation), **Review lesson** opens Lessons library.

### Fixed
- Today's session hub: **Open miss review** clears `Q.dailyShowHub` so `#qdailyrev` actually opens after Concluir / Sessão de hoje (same for skip-verbal → review and `qdaily-miss`).
- Lesson markdown: `#`/`##`/`###` headings and `- ` / `* ` bullets render (line-oriented mdLite); numbered lists as `<ol>`.
- Inline `$16$` / paired numeric `$...$` renders as KaTeX (lone `$5` / `US$249` stay plain; `\$` literal).
- `keyFormulas` items may be `{pt,en}` (localized); Verbal lesson header uses Verbal curriculum counter (not Quant subjectI).

## [1.8.5] - 2026-12-23

### Fixed
- Inline `$...$` math inside `- ` / numbered list items, paragraphs, and Step lines stays inline (no empty `<li>`, no `.katex-display`); math segments are protected before list/line splitting and restored after. Only `$$...$$` is display. Commas inside `$x, y > 1$` no longer break the item.

## [1.8.4] - 2026-12-23

### Fixed
- Today's session resume with gaps: `n`/`ok` count all answered-today ids in the queue (not only the prefix before the first gap); Next skips already-answered items; no duplicate “Session in progress” card while the question is on screen; preserves original `t0` when rebuilding.

## [1.8.3] - 2026-12-23

### Fixed
- Today's session: `quantDaily:*` sessions no longer dropped on schema 8→9 / app update (restore after gre pack merge; resilient revive). Hub no longer rewrites `part` to `hub` (Continue preserved). Resume skips ids already answered today via `quantQStats`/misses. Hub "Today x/y" counts real answers, not full `learnIds`/`drillIds` lengths.

## [1.8.2] - 2026-12-23

### Added
- Offline **KaTeX** typesetting for GRE stems, choices, tables, How to solve, why correct/incorrect, explanations, lessons (Markdown), miss review, and GRE result review. Pack-agnostic: `$...$` / `$$...$$`, `\$` literal dollar; `\n` line breaks; `- ` / `1. ` list lines. Safe `$` heuristic so `US$249` / `$5` stay plain text. Without `$`, caret exponents (`2^x`, `2^(d − 1)`) become superscripts and explanations split on ` • ` / `Step N:` / `Passo N:`. KaTeX errors fall back to raw text.
- Numeric-entry scoring normalizes `\$` / `$...$` / light LaTeX in `accept`/`answer` so `36` and `$36` both match `\$36`.
- Built-in Quant sample items converted to `$...$` where math appears (answer keys unchanged).

## [1.8.1] - 2026-12-23

### Added
- GRE Quant **Não sei** button (shortcut `0` / `N`) in Aprender and Treino: records a miss, shows the solution like a wrong answer, and does not count toward Correct x/y.
- **Sessão de hoje** light Verbal after Quant (skippable): ~10 Leitner vocab flashcards from an optional pack `vocab` array, plus 4 TC/SE or 1 RC on alternating weekdays; Saturday = due vocab + week's Verbal misses; Sunday optional. Vocab step is hidden when no pack provides `vocab`. Schema 9 adds `vocabSRS` and `verbalQStats`.

### Unchanged
- Schema 8 `progresso.json` files migrate to schema 9 with a `.bak` backup; optional `idk` flags remain additive.

## [1.8.0] - 2026-12-23

### Added
- GRE Quant **Sessão de hoje** (Today's session): one-button daily plan with Aprender (topic questions, guided) then Treino (mixed ~1:45/question soft timer), Saturday misses review, Sunday note; resume mid-session after close/reopen.
- Editable daily schedule (`QUANT_DAILY_PLAN`) by date/topic; from 2027-01-04 weekdays auto-pick weakest topics. Per-question stats and day state in `progresso.json` (schema 8).
- Quant Learn mode (topics, lessons, guided practice) and GRE result review / RC–DI split from the 1.7 line, packaged as 1.8.0.

### Unchanged
- TOEFL features remain compatible; schema 7 files migrate automatically with a `.bak` backup.

## [1.7.0] - 2026-03-17

### Added
- GRE General (shorter format since Sept 2023): timed section or full-test practice with Issue (30 min), Verbal 12/18 + 15/23, Quant 12/21 + 15/26, mark-for-review, free navigation within a section, and Verbal/Quant score estimates on the 130–170 scale clearly labeled as estimates (AWA self-score 0–6).
- Verbal drills: Text Completion (1–3 blanks), Sentence Equivalence, Reading Comprehension (single, multiple-answer, select-in-passage).
- Quant drills: multiple-answer MC, data interpretation sets, fraction numeric entry, on-screen calculator.
- Content packs of type `gre` (`gre_tests.json`); see docs/gre-content-packs.md. Built-in original starter items cover each type.
- Progress summary and export include Verbal GRE and saved GRE practices. Progress schema 7 (`greAtual`, `greResultados`).

### Fixed
- Rendering of pack stems tolerates a flat string (or other non-nested shapes) instead of throwing `forEach is not a function`.

### Unchanged
- TOEFL features and existing progress remain compatible; schema 6 files migrate automatically with a `.bak` backup.

## [1.6.1] - 2026-11-03

### Changed
- Wording cleanup: the "What's new" notes for earlier versions, the study-plan milestones and the Practice tests screens now use generic names ("Practice test 1", "Practice test 2"...) and "source material". When a content pack is imported, the screens show the title that comes with the pack.
- First release meant to be installed through the in-app updater (Settings > Updates). Progress, recordings and packs are not touched.

## [1.6.0] - 2026-11-03

### Added
- Content packs: Settings > Content (packs) > "Import pack (.zip)". A pack is a `.zip` with a `manifest.json` (`id`, `name`, `version`, `type`, optional `description`). Type `simulados` holds practice tests in the app format (`ets_tests.json`, `audio/<test id>/*.ogg`, optional `rubrics.json`); type `arquivos` holds your own files (PDF, audio, video, images, text), which open in their default Windows program. Packs live in `%APPDATA%\TreinoTalTech\conteudo\<id>\` and can be listed, opened and removed. See "Content packs" in the README.
- In-app updates: Settings > Updates checks the public releases, downloads, verifies the SHA-256 when published, replaces the program files and restarts. Optional daily check.
- The speech recognition model is downloaded on first use (Settings > Speaking recordings) instead of shipping in the zip.
- Review of finished practice tests: a "Review" button next to each section's best result and in the new attempts list opens an item-by-item, read-only review (your option vs the correct one in red/green, Complete the Words blanks, Build a Sentence sentences, essays with their score, Speaking recordings), with an "All items / Wrong only" filter, an attempt selector and, in Listening, the audio replay and transcript.

### Changed
- The app no longer ships with practice-test content. The Practice tests tab uses only imported packs and shows "No practice-test content installed. Import a content pack in Settings." when there are none.
- Settings > AI grading: saved key, model and API key are aligned in one label/value grid; the API key field matches the other inputs and sits on the same row as Save/Test/Remove.

### Fixed
- Speaking with no score now shows "done, not scored" instead of "- / -" in the best result and attempt lines.
- "Open packs folder", a pack's "Open folder", "Open recordings folder" and the data folder button now really open Explorer (the folder window was being started hidden); a failure to open now shows an in-app message.

### Unchanged
- Progress stays in `%APPDATA%\TreinoTalTech\progresso.json` (schema 6, no migration).

## [1.5.0]

### Added
- Speaking recording: practice tests (Listen and Repeat, Interview) record while the response timer runs; free Speaking practice records too, with re-record. Microphone check before Speaking.
- Offline transcription (whisper.cpp) with an automatic score: word-by-word comparison for Listen and Repeat, a fluency-based estimate with reasons for Interview. Every score can be changed.
- Optional AI grading (OpenAI or Gemini, with your own API key, encrypted by Windows) for essays and Speaking transcripts, using the official rubric.
- Recordings live in `%APPDATA%\TreinoTalTech\gravacoes`; Settings > Recordings shows the space used and turns recording on or off.

### Unchanged
- Progress schema 6 (automatic migration with a `.bak` backup).

## [1.4.0] to [1.4.3]

### Added
- Practice tests tab: full TOEFL iBT practice tests in the 2026 format with audio, official per-section timers and save-and-resume. Reading, Listening and Build a Sentence are scored automatically; results show raw scores per section with an answer review.
- Progress plan milestones linked to a practice test get a Start button and tick themselves when the test is complete.
- Listening sound check before each module with a saved app volume; in-app confirmation dialogs (end module, discard test) in PT and EN.

### Fixed
- Practice test item counter and time formats.

## [1.3.2] - 2026-11-02

### Changed
- With the interface in English, the app is now called TalTech Prep Trainer: in the top bar, the window title and Settings > About. In Portuguese it is still Treino TalTech.
- Switching the language updates the name and the native window title right away. The window opens with the title in the saved language.
- Window title now reads "TalTech Prep Trainer v1.3.2 | GRE + TOEFL" (no em dash). Em dashes were also removed from other interface text.
- Windows version resource updated: FileDescription and ProductName are TalTech Prep Trainer, FileVersion and ProductVersion are 1.3.2.0.
- Added a `make winres` target to regenerate the Windows resources.

### Unchanged
- The executable is still `TreinoTalTech.exe` and progress stays in `%APPDATA%\TreinoTalTech\progresso.json` (schema 4, no migration).

## [1.3.1] - 2026-10-30

Initial public release.

### Features

#### GRE Preparation
- Vocabulary practice with 60 words across 4 sets
- Definition quizzes with IPA pronunciation and audio support
- Text completion and sentence equivalence exercises
- Review mistakes mode with per-set performance tracking
- Quantitative reasoning practice (QC, MC, NE questions)
- Issue essay writing with official ETS prompts (30-minute timer)

#### TOEFL Preparation
- Writing tasks: Email responses (7 minutes), academic discussion (10 minutes), sentence building
- Speaking practice: Listen and repeat, interview questions
- Scoring rubrics for self-evaluation

#### General
- Bilingual UI (Portuguese and English)
- Light, dark, and system theme support
- Progress tracking and performance analytics
- Session persistence across tabs and app restarts
- Export, import, and reset progress functionality
- Automatic schema migrations with backup creation
- DPI-aware window sizing for high-resolution displays

### Technical
- Built with Go 1.27.3 and go-webview2
- Single executable with embedded HTML/CSS/JS UI
- Progress stored locally in `%APPDATA%\TreinoTalTech\progresso.json`
- Pure Go implementation, no cgo required
- Cross-compiled from Linux for Windows (GOOS=windows GOARCH=amd64)

### Content
- 60 curated GRE vocabulary words with definitions and example sentences
- Original text completion and sentence equivalence practice items
- GRE quantitative reasoning questions
- Official ETS Issue essay prompts from the published pool
- Original TOEFL writing and speaking practice tasks
