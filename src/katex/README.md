# KaTeX (offline bundle)

Vendored [KaTeX](https://github.com/KaTeX/KaTeX) **v0.16.11** (MIT) for typesetting `$...$` / `$$...$$` in GRE stems, choices, and explanations.

- `katex.min.js` — runtime
- `copy-tex.min.js` — official contrib: copy selection pastes LaTeX (`$...$` / `$$...$$`) instead of broken visual text
- `katex.bundle.css` — min CSS with **woff2 fonts inlined as data-URIs** (no CDN, no extra font requests)
- `fonts/` + `katex.min.css` — source for regenerating the bundle

Regenerate the bundle after upgrading KaTeX:

```bash
# from repo root, with dist/fonts/*.woff2 present under src/katex/fonts/
python3 - <<'PY'
from pathlib import Path
import base64, re
root = Path('src/katex')
css = (root/'katex.min.css').read_text()
css = re.sub(r',url\(fonts/([^)]+)\.woff\) format\("woff"\)', '', css)
css = re.sub(r',url\(fonts/([^)]+)\.ttf\) format\("truetype"\)', '', css)
def repl(m):
    fp = root/'fonts'/Path(m.group(1)).name
    b64 = base64.b64encode(fp.read_bytes()).decode()
    return f'url(data:font/woff2;base64,{b64})'
(root/'katex.bundle.css').write_text(re.sub(r'url\(fonts/([^)]+)\)', repl, css))
PY
```

The app injects the bundle into `index.html` at startup (`<!--__KATEX__-->`); UI tests do the same.
