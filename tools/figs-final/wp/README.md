# Word-problem lesson figures

Prepared from the built-in TreinoTalTech lesson `wp-translate` at 540693a (v2.1.21). No private ETS pack content is included.

Add each figure at the end of its existing example in `src/builtin_lessons.json`, using its own line `:::figs <id>`. Each language has its own version.

| Example | English | Portuguese |
|---|---|---|
| 1: taxi | `wp-taxi-en` | `wp-taxi-pt` |
| 2: splitting a cost | `wp-split-cost-en` | `wp-split-cost-pt` |
| 3: books on a shelf | `wp-books-en` | `wp-books-pt` |

Copy the SVGs into `tools/figs-final/svg/` and run `tools/figs-final/embed_js.py`. Preserve existing lesson text. generator: `make.py`, which imports the existing local figlib from `/workspace/tpt-read/tools/figs-final`.

All six figures passed the existing overlap and boundary checks and were visually reviewed in dark preview.
