#!/usr/bin/env node
/** Render each LESSON_FIGS panel set to a PNG contact sheet for visual QA. */
const path = require('path');
const fs = require('fs');
const SRC = path.join(__dirname, '..', 'src');
const puppeteer = require(path.join(SRC, 'node_modules', 'puppeteer-core'));
const OUT = process.argv[2] || path.join('/opt/cursor/artifacts', 'lesson-figs-2.1.18');
fs.mkdirSync(OUT, { recursive: true });

const katexCSS = fs.readFileSync(path.join(SRC, 'katex', 'katex.bundle.css'), 'utf8');
const katexJS = fs.readFileSync(path.join(SRC, 'katex', 'katex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexCopy = fs.readFileSync(path.join(SRC, 'katex', 'copy-tex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexTag = `<style>${katexCSS}</style><script>${katexJS}</script><script>${katexCopy}</script>`;

let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace('/*__DATA__*/null', () => fs.readFileSync(path.join(SRC, 'data.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__FORMULAS__*/{}', () => fs.readFileSync(path.join(SRC, 'builtin_formulas.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__DICTIONARY__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_dictionary.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSONS__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_lessons.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSON_FIGS__*/', () => (fs.readFileSync(path.join(SRC, 'lesson_figs.js'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'lesson_figs_rules.js'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'lesson_figs_mpl.js'), 'utf8')).replace(/<\//g, '<\\/'))
  .replace('/*__VER__*/"dev"', '"2.1.18"')
  .split('<!--__KATEX__-->').join(katexTag);

// Standalone page that defines L/esc/fmtText BEFORE lesson_figs (+ rules + mpl)
const standAlone = `<!doctype html><html><head><meta charset="utf-8">
<style>
  html,body{margin:0;padding:16px;background:#0f172a;color:#e2e8f0;font-family:Segoe UI,system-ui,sans-serif}
  :root{--ink:#e2e8f0;--mut:#94a3b8;--card:#1e293b;--line:#334155;--acc:#38bdf8;--prompt:#111827}
  h1{font-size:16px;margin:0 0 10px;font-weight:650}
  .mdgraphs{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}
  .mdgraphs.cols-1{grid-template-columns:1fr;max-width:560px}
  .mdgraphs.cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}
  .mdgraphs.cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}
  .mdgraphs.mpl-wrap{grid-template-columns:1fr;max-width:920px}
  .mdgraph{margin:0;padding:10px;border:1px solid var(--line);border-radius:10px;background:var(--prompt);display:flex;flex-direction:column;gap:6px;overflow:hidden}
  .mdgraph-h{font-weight:650;font-size:13.5px;color:var(--ink)}
  .mdgraph svg{width:100%;height:auto;display:block;border-radius:6px;background:var(--card);border:1px solid var(--line)}
  .mdgraph.mpl-fig{padding:6px;background:transparent;border:1px solid var(--line)}
  .mdgraph.mpl-fig svg,.mpl-lesson-fig{background:transparent;border:none;border-radius:0;color:var(--ink)}
  .mdgraph-note{font-size:12.5px;color:var(--mut);margin:0}
  .wrap{max-width:1100px}
</style></head><body><div class="wrap" id="root"></div>
<script>
function L(pt,en){return en;}
function esc(s){return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function fmtText(s){return esc(s);}
${fs.readFileSync(path.join(SRC, 'lesson_figs.js'), 'utf8')}
${fs.readFileSync(path.join(SRC, 'lesson_figs_rules.js'), 'utf8')}
${fs.readFileSync(path.join(SRC, 'lesson_figs_mpl.js'), 'utf8')}
(async function(){
  const ids = Object.keys(LESSON_FIGS);
  window.__IDS = ids;
})();
</script></body></html>`;
(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--font-render-hinting=none']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1100, height: 900, deviceScaleFactor: 2 });
  await page.setContent(standAlone, { waitUntil: 'domcontentloaded' });
  const ids = await page.evaluate(() => Object.keys(LESSON_FIGS));
  const report = [];
  for (const id of ids) {
    await page.evaluate((id) => {
      document.getElementById('root').innerHTML = `<h1>${id}</h1><div class="sheet">${lessonFigsHTML(id)}</div>`;
    }, id);
    await page.waitForSelector('svg');
    // bbox check
    const check = await page.evaluate(() => {
      const issues = [];
      document.querySelectorAll('svg').forEach((svg, si) => {
        const vb = (svg.getAttribute('viewBox') || '0 0 0 0').split(/\s+/).map(Number);
        const [, , vw, vh] = vb;
        const pad = 0.5;
        svg.querySelectorAll('text').forEach((t, ti) => {
          let b;
          try { b = t.getBBox(); } catch (e) { issues.push(`svg${si}-text${ti}:nobbox`); return; }
          if (b.x < -pad || b.y < -pad || b.x + b.width > vw + pad || b.y + b.height > vh + pad) {
            issues.push(`svg${si}-text"${(t.textContent || '').slice(0, 40)}" clip x=${b.x.toFixed(1)} y=${b.y.toFixed(1)} w=${b.width.toFixed(1)} h=${b.height.toFixed(1)} vb=${vw}x${vh}`);
          }
        });
        const raw = svg.getAttribute('data-fig-check');
        if (raw) {
          const meta = JSON.parse(raw);
          const ang = (v, p1, p2) => {
            const a1 = Math.atan2(-(p1[1] - v[1]), p1[0] - v[0]);
            const a2 = Math.atan2(-(p2[1] - v[1]), p2[0] - v[0]);
            let d = Math.abs(a2 - a1) * 180 / Math.PI;
            if (d > 180) d = 360 - d;
            return d;
          };
          for (const a of (meta.angles || [])) {
            const got = ang(a.v, a.p1, a.p2);
            if (Math.abs(got - a.label) > 1.05) issues.push(`angle label=${a.label} got=${got.toFixed(2)}`);
          }
        }
      });
      return issues;
    });
    const file = path.join(OUT, `${id}.png`);
    const el = await page.$('#root');
    await el.screenshot({ path: file, type: 'png' });
    report.push({ id, file, issues: check });
    console.log(id, check.length ? 'ISSUES ' + check.join(' | ') : 'ok', '->', file);
  }
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  await browser.close();
  const bad = report.filter(r => r.issues.length);
  console.log(`\nDone ${report.length} sheets; ${bad.length} with issues`);
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
