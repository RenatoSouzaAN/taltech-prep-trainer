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
  "description": "Optional"
}
```

`type` must be `gre`. Other rules match the general content-pack docs in the README (`id`, `name`, `version`).

## Layout

```
├── manifest.json
└── gre_tests.json
```

## `gre_tests.json`

Any combination of `verbal`, `quant`, and `forms` is accepted (at least one must be non-empty).

```json
{
  "verbal": [ { "id": "v1", "type": "TC", "blanks": 1, "sentence": "… ___ …", "choices": [["a","b","c","d","e"]], "answers": [0], "explanation": "…" } ],
  "quant": [ { "id": "q1", "type": "QC", "prompt": "Quantity A: … | Quantity B: …", "options": ["Quantity A is greater","Quantity B is greater","The two quantities are equal","The relationship cannot be determined from the information given"], "answer": "Quantity A is greater", "solution": "…" } ],
  "forms": [ {
    "id": "form-a",
    "title": "My timed form",
    "awa": { "usePractice": true, "promptIndex": 0 },
    "sections": [
      { "id": "V1", "measure": "verbal", "minutes": 18, "items": ["v1"] },
      { "id": "Q1", "measure": "quant", "minutes": 21, "items": ["q1"] }
    ]
  } ]
}
```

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
| `NE` | Numeric entry; optional `"fraction": true` for numerator/denominator boxes; `accept` lists equivalent strings. |
| `DI` | Data Interpretation; include `table` / `dataTitle`, and `qtype` of `MC`, `MA`, or `NE`. |

### Timed forms

Section ids commonly used by the app: `AWA`, `V1`, `Q1`, `V2`, `Q2`. For section-level adaptivity on section 2, provide `itemsEasy`, `itemsHard`, and `adaptiveFrom` (e.g. `"V1"`).

Imported verbal/quant items are merged into the in-app banks by `id` (pack wins on conflict). Forms are merged the same way and appear under Simulados → GRE General.
