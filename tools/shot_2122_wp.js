#!/usr/bin/env node
/* Screenshots for 2.1.22: wp-translate figures EN/PT + click-to-zoom viewer. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const puppeteer = require(path.join(SRC, 'node_modules', 'puppeteer-core'));
const OUT = '/opt/cursor/artifacts/lesson-fixes-2.1.22';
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
  .replace('/*__VER__*/"dev"', '"2.1.22"')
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
      app: 'TreinoTalTech', schemaVersion: 10, appVersion: '2.1.22',
      ultimaVersaoVista: '2.1.22',
      settings: { theme: 'dark', language: 'en', autoSpeak: false, gravar: false, preferPackIssue: true, greExamDate: '', formulaSubjectSort: 'az' },
      sessoes: {}, learnedSubjects: {}, quantQStats: {}, verbalQStats: {}, vocabSRS: {}
    });
    window.goSaveProgress = async () => true;
    window.goSetTitle = () => {};
    window.goListPacks = async () => [];
    window.goUpdateCheckStart = async () => ({ id: 'noop' });
    window.goUpdateCheckPoll = async () => ({ done: true, result: { current: '2.1.22', latest: '2.1.22', newer: false } });
    window.goClipboardWrite = async () => true;
    window.goOpenFolder = async () => {};
    window.goPickFile = async () => null;
  });
  await p.setContent(html, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof mdLite === 'function' && typeof lessonFigsHTML === 'function' && typeof openFigView === 'function');

  const slices = [
    { out: 'wp-taxi-en', lang: 'en', start: '## Example 1: fixed plus variable', end: '## Example 2: splitting a cost', fig: 'wp-taxi-en' },
    { out: 'wp-split-cost-en', lang: 'en', start: '## Example 2: splitting a cost', end: '## Example 3 (GRE size): two categories', fig: 'wp-split-cost-en' },
    { out: 'wp-books-en', lang: 'en', start: '## Example 3 (GRE size): two categories', end: '## When to use numbers', fig: 'wp-books-en' },
    { out: 'wp-taxi-pt', lang: 'pt', start: '## Exemplo 1: fixo mais variável', end: '## Exemplo 2: dividir um custo', fig: 'wp-taxi-pt' },
    { out: 'wp-split-cost-pt', lang: 'pt', start: '## Exemplo 2: dividir um custo', end: '## Exemplo 3 (tamanho GRE): duas categorias', fig: 'wp-split-cost-pt' },
    { out: 'wp-books-pt', lang: 'pt', start: '## Exemplo 3 (tamanho GRE): duas categorias', end: '## Quando usar números', fig: 'wp-books-pt' }
  ];

  for (const s of slices) {
    const ok = await p.evaluate((lessonId, startMark, endMark, lang, figId) => {
      document.documentElement.dataset.theme = 'dark';
      if (typeof applyTheme === 'function') { P.settings.theme = 'dark'; applyTheme(); }
      P.settings.language = lang;
      const les = (BUILTIN_LESSONS || []).find(x => x.id === lessonId);
      if (!les) return { ok: false, why: 'no lesson' };
      const body = (les.body && les.body[lang]) || '';
      const a = body.indexOf(startMark);
      if (a < 0) return { ok: false, why: 'no start ' + startMark };
      let b = body.indexOf(endMark, a + 1);
      if (b < 0) b = body.length;
      const slice = body.slice(a, b);
      if (!slice.includes(':::figs ' + figId)) return { ok: false, why: 'missing fig mark ' + figId };
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      root.innerHTML = `<div id="shot-card" class="card" style="max-width:900px;margin:20px auto;padding:20px">${mdLite(slice)}</div>`;
      const svg = document.querySelector('#shot-card svg.mpl-lesson-fig, #shot-card .mpl-fig svg');
      return {
        ok: !!svg,
        textSample: (document.getElementById('shot-card').innerText || '').slice(0, 140),
        figCount: document.querySelectorAll('#shot-card svg').length
      };
    }, 'wp-translate', s.start, s.end, s.lang, s.fig);
    if (!ok || !ok.ok) throw new Error('slice fail ' + s.out + ' ' + JSON.stringify(ok));
    await sleep(220);
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, s.out + '.png') });
    console.log('wrote', s.out, ok);
  }

  // Click-to-zoom viewer on a word-problem figure (EN taxi)
  const viewerOk = await p.evaluate(() => {
    document.documentElement.dataset.theme = 'dark';
    if (typeof applyTheme === 'function') { P.settings.theme = 'dark'; applyTheme(); }
    P.settings.language = 'en';
    const les = (BUILTIN_LESSONS || []).find(x => x.id === 'wp-translate');
    const body = (les.body && les.body.en) || '';
    const a = body.indexOf('## Example 1: fixed plus variable');
    const b = body.indexOf('## Example 2: splitting a cost', a + 1);
    const slice = body.slice(a, b);
    const root = document.getElementById('main') || document.getElementById('app') || document.body;
    root.innerHTML = `<div id="shot-card" class="card" style="max-width:900px;margin:20px auto;padding:20px">${mdLite(slice)}</div>`;
    const fig = document.querySelector('#shot-card .mdgraph.mpl-fig, #shot-card figure.mdgraph');
    if (!fig) return { ok: false, why: 'no figure' };
    openFigView(fig);
    return {
      ok: !!(FIGVIEW && FIGVIEW.open),
      hasOverlay: !!document.querySelector('#figview, .figview, [data-figview]')
    };
  });
  if (!viewerOk || !viewerOk.ok) throw new Error('viewer fail ' + JSON.stringify(viewerOk));
  await sleep(300);
  // Prefer full-page / overlay shot
  const overlay = await p.$('#figview') || await p.$('.figview') || await p.$('#modal') || await p.$('body');
  await p.screenshot({ path: path.join(OUT, 'wp-fig-viewer.png'), fullPage: false });
  console.log('wrote wp-fig-viewer', viewerOk);

  console.log('Done →', OUT);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
