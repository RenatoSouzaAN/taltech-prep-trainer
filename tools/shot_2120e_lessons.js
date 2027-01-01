#!/usr/bin/env node
/* Screenshots for 2.1.20e: circles, linear, PT fractions, key lesson lines, GCF/LCM, real kne-steps. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const puppeteer = require(path.join(SRC, 'node_modules', 'puppeteer-core'));
const OUT = '/opt/cursor/artifacts/lesson-fixes-2.1.20e';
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

  async function shotLessonSlice(outName, lessonId, startMark, endMark, lang) {
    lang = lang || 'en';
    const ok = await p.evaluate((lessonId, startMark, endMark, lang) => {
      document.documentElement.dataset.theme = 'dark';
      if (typeof applyTheme === 'function') {
        P.settings.theme = 'dark';
        applyTheme();
      }
      P.settings.language = lang;
      const les = (BUILTIN_LESSONS || []).find(x => x.id === lessonId);
      if (!les) return { ok: false, why: 'no lesson' };
      const body = (les.body && les.body[lang]) || '';
      const a = body.indexOf(startMark);
      if (a < 0) return { ok: false, why: 'no start ' + startMark };
      let b = endMark ? body.indexOf(endMark, a + 1) : body.length;
      if (b < 0) b = body.length;
      const slice = body.slice(a, b);
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      root.innerHTML = `<div id="shot-card" class="card" style="max-width:860px;margin:20px auto;padding:20px">${mdLite(slice)}</div>`;
      return {
        ok: true,
        len: slice.length,
        katex: !!document.querySelector('#shot-card .katex'),
        svg: !!document.querySelector('#shot-card svg'),
        textSample: (document.getElementById('shot-card').innerText || '').slice(0, 120)
      };
    }, lessonId, startMark, endMark, lang);
    if (!ok || !ok.ok) throw new Error('slice fail ' + outName + ' ' + JSON.stringify(ok));
    await sleep(220);
    await p.waitForSelector('#shot-card', { timeout: 5000 });
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, outName + '.png') });
    console.log('wrote', outName, ok);
    return ok;
  }

  // Distinct kne-steps: only the numbered KNE solution steps + figure (not the GRE-size heading/problem clone)
  async function shotKneStepsOnly() {
    const ok = await p.evaluate(() => {
      document.documentElement.dataset.theme = 'dark';
      if (typeof applyTheme === 'function') {
        P.settings.theme = 'dark'; applyTheme();
      }
      P.settings.language = 'en';
      const les = (BUILTIN_LESSONS || []).find(x => x.id === 'ge-triangle-area');
      const en = (les && les.body && les.body.en) || '';
      const start = en.indexOf(':::figs ge-kne');
      const end = en.indexOf('## No fixed position', start);
      if (start < 0 || end < 0) return { ok: false, why: 'kne bounds' };
      const slice = '### KNE steps (shared height)\n\n' + en.slice(start, end);
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      root.innerHTML = `<div id="shot-card" class="card" style="max-width:860px;margin:20px auto;padding:20px">${mdLite(slice)}</div>`;
      return {
        ok: true,
        katex: !!document.querySelector('#shot-card .katex'),
        svg: !!document.querySelector('#shot-card svg'),
        hasKNE: /KNE/.test(document.getElementById('shot-card').innerText || ''),
        textSample: (document.getElementById('shot-card').innerText || '').slice(0, 160)
      };
    });
    if (!ok || !ok.ok) throw new Error('kne-steps fail ' + JSON.stringify(ok));
    await sleep(250);
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, 'kne-steps.png') });
    console.log('wrote kne-steps', ok);
  }

  // Circles (EN) — area 36π example
  await shotLessonSlice('ge-circles', 'ge-circles', '## Example 1', '## Ratios');
  // Linear equations
  await shotLessonSlice('al-linear-equations', 'al-linear-equations', '## What an equation is', '## Example 2');
  // PT fractions lesson (fr-basics)
  await shotLessonSlice('fr-basics-pt', 'fr-basics', '## O que é uma fração', '## Frações equivalentes', 'pt');
  // First lessons / cited line anchors
  await shotLessonSlice('line-12-ar-integers-order', 'ar-integers-order', '## Starting from zero', '## Signs');
  await shotLessonSlice('line-41-qc-format', 'qc-format', '## What this question type is', '## What "always" means');
  await shotLessonSlice('line-213-np-remainders', 'np-remainders-units', '## What a remainder is', '## Units digit');
  await shotLessonSlice('line-245-fr-basics-pt-frac', 'fr-basics', '## O que é uma fração', '## Exemplo 1', 'pt');
  await shotLessonSlice('line-377-fr-percent-change', 'fr-percent-change', '## Percent change', '## Multipliers');
  await shotLessonSlice('line-601-al-linear', 'al-linear-equations', '## What an equation is', '## Example 1');
  await shotLessonSlice('line-1401-ge-circles-words', 'ge-circles', '## The words', '## Formulas');
  await shotLessonSlice('line-1460-cg-slope', 'cg-lines-slope', '## Slope', '## Example');
  // GCF/LCM
  await shotLessonSlice('np-gcf-lcm', 'np-gcf-lcm', '## The two ideas', '## Prime method');
  // Full GRE-size section (problem + figure + steps)
  await shotLessonSlice('gre-size-example', 'ge-triangle-area', '### GRE-size example', '## No fixed position');
  // Distinct kne-steps crop
  await shotKneStepsOnly();

  // Real adapted fig34 question render
  await p.evaluate(() => {
    document.documentElement.dataset.theme = 'dark';
    if (typeof applyTheme === 'function') { P.settings.theme = 'dark'; applyTheme(); }
    P.settings.language = 'en';
    const q = (DATA.quant || []).find(x => x.id === 'q-geo-fig34-pythag-adapted');
    const prompt = (q && q.prompt) || '';
    const sol = (q && (q.solutionEn || q.solution)) || '';
    const md = `## Adapted Figure 34\n\n${prompt}\n\n:::figs ge-fig34\n\n### Solution\n\n${sol}`;
    const root = document.getElementById('main') || document.getElementById('app') || document.body;
    root.innerHTML = `<div id="shot-card" class="card" style="max-width:860px;margin:20px auto;padding:20px">${mdLite(md)}</div>`;
  });
  await sleep(300);
  {
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, 'adapted-fig34-question.png') });
    console.log('wrote adapted-fig34-question');
  }

  // Ensure kne-steps.png differs from gre-size-example.png
  const a = fs.readFileSync(path.join(OUT, 'gre-size-example.png'));
  const c = fs.readFileSync(path.join(OUT, 'kne-steps.png'));
  if (Buffer.compare(a, c) === 0) {
    throw new Error('kne-steps.png is identical to gre-size-example.png');
  }
  console.log('kne-steps differs from gre-size-example (bytes)', a.length, c.length);
  console.log('Done →', OUT);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
