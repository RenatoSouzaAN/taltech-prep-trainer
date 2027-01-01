# GRE content packs

TreinoTalTech can import GRE practice content as a `.zip` pack (Settings → Conteúdo (pacotes) → Import pack).

No official exam content is bundled or documented here. Packs you build yourself (or share privately) use the schema below.

## Manifest

```json
{
  "id": "my-gre-practice",
  "name": "My GRE practice",
  "version": "1.0",
  "type": "gre",
  "description": "Optional",
  "minAppVersion": "1.9.0"
}
```

`type` must be `gre`. Other rules match the general content-pack docs in the README (`id`, `name`, `version`). Optional `minAppVersion` is a semver string: the installed app must be **≥** that version (prereleases like `2.0.0-rc.1` compare correctly — they are greater than `1.9.0` and lower than `2.0.0`).

## Layout

```
├── manifest.json
├── gre_tests.json
└── img/                  # optional figures referenced by items
    └── chart1.png
```

The importer extracts the **whole** zip under `%APPDATA%\TreinoTalTech\conteudo\<id>\` (no extension filter on extract). Paths such as `img/*.png` are kept on disk and served by the app as data URLs (works in WebView2 on Windows).

## `gre_tests.json`

Any combination of `verbal`, `quant`, `forms`, `issuePrompts`, `lessons`, `vocab`, and `dictionary` is accepted (at least one of verbal/quant/forms/issuePrompts/lessons/vocab must be non-empty).

### `vocab` (optional — Sessão de hoje flashcards)

Used only by **Sessão de hoje** (light Verbal block). Merged by `id` across gre packs. If no imported pack provides `vocab`, the vocab step is hidden. The public app does **not** ship a large vocab bank for this feature.

| Field | Required | Notes |
|-------|----------|--------|
| `id` | yes | Stable id (merge key). |
| `word` | yes | Headword shown on the card front. |
| `definition` | yes | Shown after reveal. |
| `example` | recommended | Example sentence after reveal. |
| `pos` | no | Part of speech (e.g. `adj.`). |
| `synonyms` | no | String array. |

```json
"vocab": [
  { "id": "pack-abate", "word": "abate", "pos": "v.", "definition": "to become less intense", "example": "The storm finally began to abate.", "synonyms": ["subside", "ease"] }
]
```

```json
{
  "verbal": [ { "id": "v1", "type": "TC", "blanks": 1, "sentence": "… ___ …", "choices": [["a","b","c","d","e"]], "answers": [0], "explanation": "…", "image": "img/chart1.png" } ],
  "quant": [ {
    "id": "q1", "type": "QC",
    "topic": "quantitative-comparison-strategy",
    "prompt": "Quantity A: … | Quantity B: …",
    "options": ["Quantity A is greater","Quantity B is greater","The two quantities are equal","The relationship cannot be determined from the information given"],
    "answer": "Quantity A is greater",
    "solution": "…", "solutionEn": "…",
    "method": { "pt": ["Compare sem calcular…"], "en": ["Compare without full calculation…"] },
    "optionNotes": [
      { "pt": "…", "en": "…" },
      { "pt": "…", "en": "…" },
      { "pt": "…", "en": "…" },
      { "pt": "…", "en": "…" }
    ],
    "image": "img/chart1.png"
  } ],
  "lessons": [ {
    "topic": "exponents-roots",
    "order": 1,
    "title": { "pt": "Potências e raízes", "en": "Exponents & roots" },
    "body": { "pt": "## Ideia\n\nUse `a^m · a^n = a^(m+n)`.\n", "en": "## Idea\n\nUse `a^m · a^n = a^(m+n)`.\n" },
    "examples": [ {
      "problem": { "pt": "Simplifique `x^2 · x^3`.", "en": "Simplify `x^2 · x^3`." },
      "steps": { "pt": ["Some os expoentes.", "Obtenha `x^5`."], "en": ["Add the exponents.", "Get `x^5`."] },
      "answer": { "pt": "`x^5`", "en": "`x^5`" }
    } ]
  } ],
  "issuePrompts": [
    { "id": "iss-pack-1", "prompt": "…", "instructions": "Write a response in which you discuss the extent to which you agree or disagree…" }
  ],
  "forms": [ {
    "id": "form-a",
    "title": "My timed form",
    "awa": { "usePractice": true, "issuePromptId": "iss-pack-1" },
    "sections": [
      { "id": "V1", "measure": "verbal", "minutes": 18, "items": ["v1"] },
      { "id": "Q1", "measure": "quant", "minutes": 21, "items": ["q1"] }
    ]
  } ]
}
```

### Math & multi-step text (recommended for new packs)

The renderer is **pack-agnostic**: the same rules apply to every gre pack and to built-in items. Prefer this syntax for new content.

| Syntax | Meaning |
|--------|---------|
| `$...$` | Inline math (LaTeX span), e.g. `$n = 5q + r$`, `$16$`, `$x, y > 1$` — stays inside list items / Step lines |
| `$$...$$` | Display (block) math only, e.g. `$$\frac{2\cdot3\cdot4}{39y}$$` |
| `\$` | Literal dollar sign |
| `\n` in the JSON string | Line break |
| Line starting with `- ` / `* ` or `1. ` | Unordered / ordered list item |
| `#` / `##` / `###` at line start | Lesson headings (rendered as styled h3–h5) |
| GFM pipe table (`\| a \| b \|` + separator) | Rendered `<table>` in lessons and explanations; cells support `$...$` |

**Dollar safety (do not break prices):** a lone `$` is never math (`US$249`, `$5`). Properly paired `$...$` (closing `$` on the same string, **no space** after the opening `$`) is always math — including numeric `$16$` / `$5$`. Use `\$` for a literal dollar in any field (prompts, options, table cells, solutions, lessons). On any KaTeX parse error the app shows the raw text (never blanks the card).

**Numeric entry answers:** `accept` / `answer` may use `\$36` for currency. Scoring unescapes `\$` → `$`, strips `$...$` / `$$...$$` / leftover `$`, and lightly unwraps LaTeX before compare — so typing `36` or `$36` both match.

**Without `$` (existing packs still look good):** caret exponents become superscripts (`2^x`, `x^2`, `2^(d − 1)`); explanations also split into lines at ` • ` and at `Step N:` / `Passo N:`. Lines starting with `- ` or `1. ` become list items. Nothing else is guessed (no automatic fractions). Carets inside `` `code` `` stay literal.

#### How to write explanations

- One step per line (`\n` in JSON), or use `1. ` / `- ` list markers.
- Put every formula in `$...$` (or `$$...$$` for a centered block). Inline `$...$` may sit mid-sentence inside a list item (including commas like `$x, y > 1$`); the renderer keeps it inside that `<li>`.
- Keep `method` steps and `optionNotes` the same way — they use the same formatter.

```json
"solution": "Step 1: write $n = 5q + r$.\nStep 2: then $$\\frac{2\\cdot3\\cdot4}{39y}$$.\nStep 3: conclude $2^{d-1}$.",
"solutionEn": "Step 1: write $n = 5q + r$.\nStep 2: then $$\\frac{2\\cdot3\\cdot4}{39y}$$.\nStep 3: conclude $2^{d-1}$.",
"method": {
  "en": ["Compare $A$ and $B$ without expanding.", "Cancel the common factor $2^{d-1}$."]
}
```

### Optional item images

Verbal and Quant items (including QC and Data Interpretation) may include:

```json
"image": "img/xxx.png"
```

- Path is relative to the pack root (same root as `manifest.json` / `gre_tests.json`).
- Allowed extensions: `.png`, `.jpg` / `.jpeg`, `.gif`, `.webp`.
- No `..` segments; keep paths under the pack (e.g. `img/foo.png`).
- The figure is shown above the stem in normal practice, timed forms, and when revisiting the item in a section review. It scales to fit the content width.

### `issuePrompts` (AWA Issue pool)

Top-level array merged into the Issue prompt pool used by:

- Writing → GRE Issue practice
- Timed GRE forms’ AWA section

Each entry:

| Field | Notes |
|-------|--------|
| `id` | Required unique id (pack merge key). |
| `prompt` | Issue statement (also accepted as `statement`). |
| `instructions` | Task instructions (optional; a default Analyze an Issue instruction is used if omitted). |

Form `awa` fields:

| Field | Notes |
|-------|--------|
| `issuePromptId` | Optional. When set (e.g. `"issue-002"`), the AWA section uses the prompt with that `id` from the merged pool (pack + built-in). If the id is missing, the app falls back to `promptIndex` / the pool. |
| `promptIndex` | Optional 0-based index into the merged pool (used when `issuePromptId` is absent or not found). |
| `usePractice` | When not `false`, the built-in side of the pool is `practicePrompts` (default). |

In Settings → **GRE · Issue prompts**, you can prefer pack prompts when present (default: on). Pack prompts are marked in the Writing prompt list.

### Verbal item types

| `type` | Notes |
|--------|--------|
| `TC` | Text Completion. `choices` is an array of option lists (one per blank). `answers` are 0-based indices into each list. 1 blank → usually 5 options; 2–3 blanks → 3 options each. |
| `SE` | Sentence Equivalence. `options` (6 strings), `answers` (exactly two option strings). |
| `RC` | Reading Comprehension. `passage` as nested line arrays; `question`; `subtype`: `single` \| `multi` \| `select`; `options` for single/multi; `answers` as index or indices (`select` = sentence index in the flattened passage). |

### Quant item types

| `type` | Notes |
|--------|--------|
| `QC` | Quantitative Comparison with the four standard choices. |
| `MC` | Single-answer multiple choice. |
| `MA` | Multiple-answer; `answers` is an array of option strings. |
| `NE` | Numeric entry; optional `"fraction": true` for numerator/denominator boxes; `accept` lists equivalent strings. **Pack answers use no thousands separators** (write `"3600"`, not `"3,600"`). |
| `DI` | Data Interpretation; include `table` / `dataTitle`, and `qtype` of `MC`, `MA`, or `NE`. Optional `image` for a chart/figure in addition to or instead of `table`. |

### Optional Quant learning fields

Used by **GRE → Lessons / Quant Learn** (Lessons library + legacy Learn). The GRE top tab has in-tab sections Today · Lessons · Quant · Verbal · Vocab (no separate Vocab top tab). All optional; older packs keep working.

| Field | Notes |
|-------|--------|
| `topic` | Broad topic id (see list below). Unknown ids are tolerated. Items without `topic` and without `subtopic` are **never** used in Sessão de hoje learn/drill (they remain under Learn → Outros and Drill by type). |
| `subtopic` | Lesson id (v1.9+). Tags the question to a curriculum subject. |
| `requiredSubtopics` | Optional string array of lesson ids. When present and non-empty, **Sessão de hoje learn / Lessons practice / Drill** only serve the item after **every** listed subject is the current lesson or truly taught (`learnedSubjects[id]` with `date` and `n > 0`). Otherwise the pool uses `subtopic`, or (topic-only) waits until all subjects of that topic are taught. |
| `pplus` | Optional number (% correct band). Bands: easy ≥70, medium 50–69 (also if missing), hard <50. Practice/drill start with easy+medium; **hard unlocks** for a subject when mastery of the last 5 answers is ≥80%, and locks again if mastery drops below 60%. Within a band, higher `pplus` comes first. |
| `method` | `{ "pt": ["…"], "en": ["…"] }` — strategy steps (fallback when the subject has no `keyFormulas`). |
| `optionNotes` | Array aligned with `options`; each `{ "pt", "en" }`. Shown after submit. |
| `solution` / `solutionEn` | Full explanation after submit (pt / en). |

Suggested `topic` ids: `number-properties`, `fractions-percents-ratios`, `exponents-roots`, `algebra-equations`, `inequalities-absolute-value`, `functions-sequences`, `word-problems-rates-work`, `coordinate-geometry`, `lines-angles-triangles`, `polygons-quadrilaterals`, `circles`, `solids-3d`, `statistics-distributions`, `sets-counting-probability`, `data-interpretation`, `quantitative-comparison-strategy`.

**Sessão de hoje** (app v2.0.0-rc.2+): curriculum of subjects (lessons) in `order`. **Mon–Sat** take 4 untaught Quant subjects (+ 1 Verbal); **Sunday** takes 6 Quant (+ Verbal). Legacy Saturday review sessions (`kind: "sat"`) still load; starting a new session on that day rebuilds the normal plan. Each subject: lesson → practice (3–6 questions, or fewer if that is all the pack has) → next. Drill only from taught subjects (see `requiredSubtopics`). After every subject is taught, sessions enter a **review pass** (subjects/day sized from the configured GRE exam date in Settings — ~5 far out, ~8–9 near the date: short recap + 3 questions favoring harder/unseen), tracked via `learnedSubjects[id].passes`.

### `lessons` (v2 curriculum + Quant Learn)

Set `"lessonsSchema": 2` on `gre_tests.json` when using v2 fields. Lessons merge by **`id`** (fallback: `topic` for legacy packs). The app ships a built-in curriculum; for those subject ids the embedded `title` / `body` / `keyFormulas` / `requires` / `section` / `topic` / `order` win over pack text (so app updates refresh lesson content). Pack lessons with other ids are still added. Curriculum order follows `order` ascending.

| Field | Notes |
|-------|--------|
| `id` | Subject id (v2). Legacy lessons without `id` use `topic` as id. |
| `section` | `"quant"` (default) or `"verbal"`. |
| `topic` | Broad topic id (same as item `topic`). |
| `order` | Global curriculum sort key (number). |
| `title` / `body` | `{ "pt", "en" }`. Body is markdown (`#`/`##`/`###`, lists `- ` / `* ` / `1. `, `` `code` ``, `**bold**`, `$...$` / `$$...$$`). No raw HTML. |
| `keyFormulas` | Optional array of strings **or** `{ "pt", "en" }` (often with `$...$`). Localized like other fields. Used as hints in Sessão de hoje / Lessons library instead of per-item `method` when present. Also feeds the Formulas side tab when `formulaSnippets` is absent. |
| `formulaSnippets` | Optional array for the Formulas drawer: `{ "title": { "pt", "en" } \| string, "formula": "…$math$…", "note"?: { "pt", "en" } \| string }`. Newlines in `formula` show as separate lines. For the built-in curriculum subject IDs, the app prefers its embedded formula library over pack snippets (pack still used for unknown/custom subject IDs). |
| `requires` | Optional lesson ids that must be taught first. |
| `examples` | Optional worked examples (Learn manual mode): `problem`, `steps`, `answer`. |

### `dictionary` (optional — Dictionary side tab)

Top-level array merged across gre packs (by `word`, case-insensitive; first pack wins). The app also ships a built-in vocabulary dictionary; pack entries enrich or add words, and Verbal option words still attach `seenIn` links. When absent, the Dictionary tab still uses the built-in list plus pack `vocab` and Verbal option words/meanings.

| Field | Notes |
|-------|--------|
| `word` | Headword (merge key, case-insensitive). |
| `pos` | Part of speech (optional). |
| `meaning` | String or `{ "pt", "en" }`. |
| `example` | Example sentence (optional). |
| `synonyms` | String array (optional). |
| `seenIn` | Optional question ids shown as links. |

**Fallbacks:** questions with `topic` but no `subtopic` are mixed practice at the end of the **last** subject of that topic (and enter drill once all subjects of that topic are taught). Old topic-only lessons remain one subject each.

### Timed forms

Section ids commonly used by the app: `AWA`, `V1`, `Q1`, `V2`, `Q2`. For section-level adaptivity on section 2, provide `itemsEasy`, `itemsHard`, and `adaptiveFrom` (e.g. `"V1"`).

Imported verbal/quant items are merged into the in-app banks by `id` (pack wins on conflict). Forms and `issuePrompts` merge the same way. Lessons: built-in curriculum ids keep the embedded lesson; other pack lesson ids are appended. Forms appear under Simulados → GRE General.

Older packs without `image`, `issuePrompts`, `lessons`, `topic`, `subtopic`, `method`, or `optionNotes` keep working unchanged.
