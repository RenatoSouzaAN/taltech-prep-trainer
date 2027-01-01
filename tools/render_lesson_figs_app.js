#!/usr/bin/env node
/**
 * Render each LESSON_FIGS id from the real app UI (mdLite / Formulas strip),
 * dark theme for every id + a few light-theme samples.
 *
 * Usage: node tools/render_lesson_figs_app.js [outDir]
 */
const path = require('path');
const fs = require('fs');
const SRC = path.join(__dirname, '..', 'src');
const puppeteer = require(path.join(SRC, 'node_modules', 'puppeteer-core'));
const OUT = process.argv[2] || path.join('/opt/cursor/artifacts', 'lesson-figs-2.1.20');
fs.mkdirSync(OUT, { recursive: true });

const katexCSS = fs.readFileSync(path.join(SRC, 'katex', 'katex.bundle.css'), 'utf8');
const katexJS = fs.readFileSync(path.join(SRC, 'katex', 'katex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexCopy = fs.readFileSync(path.join(SRC, 'katex', 'copy-tex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexTag = `<style>${katexCSS}</style><script>${katexJS}</script><script>${katexCopy}</script>`;

const figsJS =
  fs.readFileSync(path.join(SRC, 'lesson_figs.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(SRC, 'lesson_figs_rules.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(SRC, 'lesson_figs_mpl.js'), 'utf8');

let html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace('/*__DATA__*/null', () => fs.readFileSync(path.join(SRC, 'data.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__FORMULAS__*/{}', () => fs.readFileSync(path.join(SRC, 'builtin_formulas.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__DICTIONARY__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_dictionary.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSONS__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_lessons.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSON_FIGS__*/', () => figsJS.replace(/<\//g, '<\\/'))
  .replace('/*__VER__*/"dev"', '"2.1.20"')
  .split('<!--__KATEX__-->').join(katexTag);

const LIGHT_SAMPLES = ['ge-circles', 'ge-triangle-golden', 'st-normal', 'ge-pythagorean', 'ge-angles-lines'];

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--font-render-hinting=none', '--window-size=1280,1600']
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1180, height: 1400, deviceScaleFactor: 2 });

  // Stub Go bridges used at boot
  await page.evaluateOnNewDocument(() => {
    window.goReady = true;
    window.goGetProgress = async () => JSON.stringify({
      app: 'TreinoTalTech', schemaVersion: 10, appVersion: '2.1.20',
      ultimaVersaoVista: '2.1.20', settings: { theme: 'dark', language: 'en', autoSpeak: false, gravar: false, preferPackIssue: true, greExamDate: '', formulaSubjectSort: 'az' },
      sessoes: {}, learnedSubjects: {}, quantQStats: {}, verbalQStats: {}, vocabSRS: {}
    });
    window.goSaveProgress = async () => true;
    window.goSetTitle = () => {};
    window.goListPacks = async () => [];
    window.goUpdateCheckStart = async () => ({ id: 'noop' });
    window.goUpdateCheckPoll = async () => ({ done: true, result: { current: '2.1.20', latest: '2.1.20', newer: false } });
    window.goClipboardWrite = async () => true;
    window.goOpenFolder = async () => {};
    window.goPickFile = async () => null;
  });

  await page.setContent(html, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => typeof lessonFigsHTML === 'function' && typeof FIG_MPL === 'object');

  const ids = await page.evaluate(() => Object.keys(FIG_MPL || {}).sort());
  const report = { ids: ids.length, dark: [], light: [], fontIssues: [], unplaced: [] };

  // Map id -> lesson body slice for lesson-section screenshots when marker exists
  const placements = await page.evaluate(() => {
    const out = {};
    for (const les of (BUILTIN_LESSONS || [])) {
      const en = (les.body && les.body.en) || '';
      const re = /:::figs\s+([a-z0-9-]+)/g;
      let m;
      while ((m = re.exec(en))) {
        out[m[1]] = out[m[1]] || { lessonId: les.id, marker: true };
      }
    }
    // subject Formulas strip
    for (const id of Object.keys(FIG_MPL || {})) {
      if (!out[id] && (BUILTIN_LESSONS || []).some(x => x.id === id)) {
        out[id] = { lessonId: id, formulas: true };
      }
    }
    return out;
  });

  async function shot(id, theme) {
    await page.evaluate(async (id, theme, placement) => {
      document.documentElement.dataset.theme = theme === 'light' ? 'light' : 'dark';
      if (typeof applyTheme === 'function') {
        P.settings.theme = theme === 'light' ? 'light' : 'dark';
        applyTheme();
      } else {
        document.documentElement.classList.toggle('light', theme === 'light');
      }
      P.settings.language = 'en';
      const host = document.getElementById('app') || document.body;
      // Prefer rendering the lesson section that contains the marker (actual app mdLite path)
      let html = '';
      if (placement && placement.marker && placement.lessonId) {
        const les = (BUILTIN_LESSONS || []).find(x => x.id === placement.lessonId);
        const en = (les && les.body && les.body.en) || '';
        const idx = en.indexOf(':::figs ' + id);
        if (idx >= 0) {
          const start = en.lastIndexOf('\n## ', idx);
          const from = start >= 0 ? start + 1 : Math.max(0, idx - 200);
          let end = en.indexOf('\n## ', idx + 1);
          if (end < 0) end = Math.min(en.length, idx + 800);
          html = `<div class="card lesson-fig-shot" style="max-width:820px;margin:16px auto;padding:16px">${mdLite(en.slice(from, end))}</div>`;
        }
      }
      if (!html && placement && placement.formulas) {
        SIDE.tab = 'formulas'; SIDE.formulaSubject = placement.lessonId || id;
        html = `<div class="card lesson-fig-shot" style="max-width:820px;margin:16px auto;padding:16px"><div class="mut">Formulas · ${placement.lessonId || id}</div>${sideFormulasBody()}</div>`;
      }
      if (!html) {
        html = `<div class="card lesson-fig-shot" style="max-width:820px;margin:16px auto;padding:16px"><h3 style="margin:0 0 10px">${id}</h3>${lessonFigsHTML(id)}</div>`;
      }
      // Clear main UI noise and show only the shot card
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      root.innerHTML = html;
    }, id, theme, placements[id] || null);

    await page.waitForSelector('.mpl-fig svg, [data-lessonfigs] svg, svg.mpl-lesson-fig', { timeout: 5000 }).catch(() => {});

    const metrics = await page.evaluate(() => {
      const svg = document.querySelector('.mpl-fig svg, [data-lessonfigs] svg, svg.mpl-lesson-fig');
      if (!svg) return { ok: false };
      const r = svg.getBoundingClientRect();
      // Estimate rendered text size from first text element bbox scaled by display width / viewBox
      const vb = (svg.getAttribute('viewBox') || '0 0 720 400').trim().split(/\s+/).map(Number);
      const vw = vb[2] || 720;
      const scale = r.width / vw;
      let maxText = 0;
      svg.querySelectorAll('text').forEach(t => {
        const fs = parseFloat(t.getAttribute('font-size') || t.style.fontSize || '11');
        if (fs > maxText) maxText = fs;
      });
      // matplotlib often uses style font-size on tspans
      svg.querySelectorAll('[style*="font-size"]').forEach(el => {
        const m = /font-size:\s*([0-9.]+)/.exec(el.getAttribute('style') || '');
        if (m) maxText = Math.max(maxText, parseFloat(m[1]));
      });
      return { ok: true, width: r.width, height: r.height, scale, maxTextPt: maxText, approxPx: maxText * scale };
    });

    const el = await page.$('.lesson-fig-shot') || await page.$('.mpl-fig') || await page.$('svg');
    const suffix = theme === 'light' ? '-light' : '';
    const file = path.join(OUT, `${id}${suffix}.png`);
    if (el) await el.screenshot({ path: file });
    return { file, metrics };
  }

  for (const id of ids) {
    const { file, metrics } = await shot(id, 'dark');
    report.dark.push(id);
    if (!placements[id]) report.unplaced.push(id);
    if (metrics && metrics.ok && metrics.approxPx > 0 && metrics.approxPx < 11.5) {
      report.fontIssues.push(`${id}:~${metrics.approxPx.toFixed(1)}px @ ${metrics.width.toFixed(0)}px wide`);
    }
    console.log('dark', id, metrics);
  }

  for (const id of LIGHT_SAMPLES) {
    if (!ids.includes(id)) continue;
    const { metrics } = await shot(id, 'light');
    report.light.push(id);
    console.log('light', id, metrics);
  }

  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
  console.log('\nDone', report.dark.length, 'dark,', report.light.length, 'light →', OUT);
  if (report.fontIssues.length) console.log('fontIssues', report.fontIssues);
  if (report.unplaced.length) console.log('unplaced', report.unplaced);
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
