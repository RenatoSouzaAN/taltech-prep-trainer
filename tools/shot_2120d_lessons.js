#!/usr/bin/env node
/* Screenshots for 2.1.20d: lesson sections + Fig 34 via real mdLite/KaTeX render. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const puppeteer = require(path.join(SRC, 'node_modules', 'puppeteer-core'));
const OUT = '/opt/cursor/artifacts/lesson-fixes-2.1.20d';
fs.mkdirSync(OUT, { recursive: true });

const katexCSS = fs.readFileSync(path.join(SRC, 'katex', 'katex.bundle.css'), 'utf8');
const katexJS = fs.readFileSync(path.join(SRC, 'katex', 'katex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexCopyTexJS = fs.readFileSync(path.join(SRC, 'katex', 'copy-tex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexTag = '<style>' + katexCSS + '</style><script>' + katexJS + '</script><script>' + katexCopyTexJS + '</script>';
const figsJS =
  fs.readFileSync(path.join(SRC, 'lesson_figs.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(SRC, 'lesson_figs_rules.js'), 'utf8') + '\n' +
  fs.readFileSync(path.join(SRC, 'lesson_figs_mpl.js'), 'utf8');

const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace('/*__DATA__*/null', () => fs.readFileSync(path.join(SRC, 'data.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__FORMULAS__*/{}', () => fs.readFileSync(path.join(SRC, 'builtin_formulas.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__DICTIONARY__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_dictionary.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSONS__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_lessons.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSON_FIGS__*/', () => figsJS.replace(/<\//g, '<\\/'))
  .replace('/*__VER__*/"dev"', '"2.1.20"')
  .split('<!--__KATEX__-->').join(katexTag);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  const b = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--font-render-hinting=none', '--window-size=1280,1600']
  });
  const p = await b.newPage();
  await p.setViewport({ width: 1180, height: 1400, deviceScaleFactor: 2 });

  await p.evaluateOnNewDocument(() => {
    window.goReady = true;
    window.goGetProgress = async () => JSON.stringify({
      app: 'TreinoTalTech', schemaVersion: 10, appVersion: '2.1.20',
      ultimaVersaoVista: '2.1.20',
      settings: { theme: 'dark', language: 'en', autoSpeak: false, gravar: false, preferPackIssue: true, greExamDate: '', formulaSubjectSort: 'az' },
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

  await p.setContent(html, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof mdLite === 'function' && typeof lessonFigsHTML === 'function');

  async function shotLessonSlice(outName, lessonId, startMark, endMark) {
    const ok = await p.evaluate((lessonId, startMark, endMark) => {
      document.documentElement.dataset.theme = 'dark';
      if (typeof applyTheme === 'function') {
        P.settings.theme = 'dark';
        applyTheme();
      }
      P.settings.language = 'en';
      const les = (BUILTIN_LESSONS || []).find(x => x.id === lessonId);
      if (!les) return { ok: false, why: 'no lesson' };
      const en = (les.body && les.body.en) || '';
      const a = en.indexOf(startMark);
      if (a < 0) return { ok: false, why: 'no start ' + startMark };
      let b = endMark ? en.indexOf(endMark, a + 1) : en.length;
      if (b < 0) b = en.length;
      const slice = en.slice(a, b);
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      root.innerHTML = `<div id="shot-card" class="card" style="max-width:860px;margin:20px auto;padding:20px">${mdLite(slice)}</div>`;
      return { ok: true, hasRawHash: slice.includes('###') && document.getElementById('shot-card').textContent.includes('###'), katex: !!document.querySelector('#shot-card .katex') };
    }, lessonId, startMark, endMark);
    if (!ok || !ok.ok) throw new Error('slice fail ' + outName + ' ' + JSON.stringify(ok));
    await sleep(200);
    await p.waitForSelector('#shot-card', { timeout: 5000 });
    // Prefer rendered katex or svg presence for figure sections
    await sleep(150);
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, outName + '.png') });
    console.log('wrote', outName, ok);
    return ok;
  }

  async function shotFormulasFactorial() {
    await p.evaluate(() => {
      document.documentElement.dataset.theme = 'dark';
      if (typeof applyTheme === 'function') {
        P.settings.theme = 'dark'; applyTheme();
      }
      P.settings.language = 'en';
      // Exact factorial definition: $n!... with worked 5! example (not LCM=120)
      let entry = null, subject = null;
      for (const [k, list] of Object.entries(BUILTIN_FORMULAS || {})) {
        if (!Array.isArray(list)) continue;
        for (const e of list) {
          const f = (e && e.formula) || '';
          if (f.includes('$n!') && f.includes('5!')) {
            entry = e; subject = k; break;
          }
        }
        if (entry) break;
      }
      const formula = (entry && entry.formula) || '';
      const note = (entry && entry.note && (entry.note.en || entry.note)) || '';
      const body = `### Factorial\n\n${formula}\n\n${note}`;
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      root.innerHTML = `<div id="shot-card" class="card" style="max-width:860px;margin:20px auto;padding:20px"><div class="mut">Formulas · ${subject || 'pr-counting'}</div>${mdLite(body)}</div>`;
      return { subject, formula, hasKatex: !!document.querySelector('#shot-card .katex') };
    });
    await sleep(250);
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, 'formulas-factorial.png') });
    console.log('wrote formulas-factorial');
  }

  async function shotFig34Question() {
    await p.evaluate(() => {
      document.documentElement.dataset.theme = 'dark';
      if (typeof applyTheme === 'function') {
        P.settings.theme = 'dark'; applyTheme();
      }
      P.settings.language = 'en';
      const q = (DATA.quant || []).find(x => x.id === 'q-geo-fig34-pythag-adapted');
      const prompt = (q && (q.promptEn || q.prompt)) || '';
      const sol = (q && (q.solutionEn || q.solution)) || '';
      const fig = (typeof lessonFigsHTML === 'function') ? lessonFigsHTML('ge-fig34') : '';
      const md = `## Adapted Figure 34\n\n${prompt}\n\n:::figs ge-fig34\n\n### Solution\n\n${sol}`;
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      // Prefer mdLite so :::figs is handled; fall back to injected fig
      let html = mdLite(md);
      if (!html.includes('svg') && fig) {
        html = mdLite(`## Adapted Figure 34\n\n${prompt}\n\n### Solution\n\n${sol}`) + fig;
      }
      root.innerHTML = `<div id="shot-card" class="card" style="max-width:860px;margin:20px auto;padding:20px">${html}</div>`;
      return { hasKatex: !!document.querySelector('#shot-card .katex'), hasSvg: !!document.querySelector('#shot-card svg') };
    });
    await sleep(300);
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, 'adapted-fig34-question.png') });
    console.log('wrote adapted-fig34-question');
  }

  // GRE-size example includes KNE steps + ge-kne figure
  await shotLessonSlice('gre-size-example', 'ge-triangle-area', '### GRE-size example', '## No fixed position');
  await shotLessonSlice('kne-steps', 'ge-triangle-area', '### GRE-size example', '## No fixed position');
  await shotLessonSlice('no-fixed-position', 'ge-triangle-area', '## No fixed position', '## A triangle inside a rectangle');
  await shotLessonSlice('rectangle-corners', 'ge-triangle-area', '## A triangle inside a rectangle', '## Another example');
  await shotFormulasFactorial();
  await shotFig34Question();

  // Sanity: none of the PNGs should be tiny broken placeholders; check rendered DOM text lacks raw ###
  const sanity = await p.evaluate(() => {
    const t = (document.getElementById('shot-card') || document.body).innerText || '';
    return { hasHashHeading: /###\s/.test(t), hasDollar: /\$[^$]+\$/.test(t), katex: !!document.querySelector('.katex') };
  });
  console.log('last-card sanity', sanity);
  console.log('Done →', OUT);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
