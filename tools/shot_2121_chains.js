#!/usr/bin/env node
/* Screenshots for 2.1.21: synthetic imported chain before/after, EN and PT. */
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const puppeteer = require(path.join(SRC, 'node_modules', 'puppeteer-core'));
const OUT = '/opt/cursor/artifacts/lesson-fixes-2.1.21';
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
  .replace('/*__VER__*/"dev"', '"2.1.21"')
  .split('<!--__KATEX__-->').join(katexTag);

function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

(async () => {
  const b = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--font-render-hinting=none', '--window-size=1280,1400']
  });
  const p = await b.newPage();
  await p.setViewport({ width: 1100, height: 900, deviceScaleFactor: 2 });
  await p.evaluateOnNewDocument(() => {
    window.goReady = true;
    window.goGetProgress = async () => JSON.stringify({
      app: 'TreinoTalTech', schemaVersion: 10, appVersion: '2.1.21',
      ultimaVersaoVista: '2.1.21',
      settings: { theme: 'dark', language: 'en', autoSpeak: false, gravar: false, preferPackIssue: true, greExamDate: '', formulaSubjectSort: 'az' },
      sessoes: {}, learnedSubjects: {}, quantQStats: {}, verbalQStats: {}, vocabSRS: {}
    });
    window.goSaveProgress = async () => true;
    window.goSetTitle = () => {};
    window.goListPacks = async () => [];
    window.goUpdateCheckStart = async () => ({ id: 'noop' });
    window.goUpdateCheckPoll = async () => ({ done: true, result: { current: '2.1.21', latest: '2.1.21', newer: false } });
    window.goClipboardWrite = async () => true;
    window.goOpenFolder = async () => {};
    window.goPickFile = async () => null;
  });
  await p.setContent(html, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof fmtText === 'function' && typeof fmtExplainText === 'function' && typeof greFixQuantTags === 'function');

  const probe = await p.evaluate(() => {
    const en = '1. Diff of squares: $y^{2} = 9^{2} - 3^{2} = 72$.\n2. Nested: $\\frac{a\\cdot b}{c} = 12\\cdot 0{,}75 = 9$.\n3. Slope: slope $= \\frac{6-0}{6-0} = 1$.';
    const pt = '1. Diferença de quadrados: $y^{2} = 9^{2} - 3^{2} = 72$.\n2. Aninhado: $\\frac{a\\cdot b}{c} = 12\\cdot 0{,}75 = 9$.\n3. Inclinação: inclinação $= \\frac{6-0}{6-0} = 1$.';
    const pack = { id: 'syn-import-chain', fromPack: true };
    const beforeEn = fmtText(en); // no split (as prompt/choice path)
    const afterEn = fmtExplainText(en, pack);
    const beforePt = fmtText(pt);
    const afterPt = fmtExplainText(pt, pack);
    const mr = greFixQuantTags({
      id: 'mr-3-ex9', type: 'NE', topic: 'lines-angles-triangles', subtopic: 'ge-triangle-area',
      prompt: 'Find NO.', answer: '30',
      solutionEn: 'The triangles are similar. Corresponding legs: $\\frac{NO}{NP}=\\frac{24}{40}$.',
      solution: 'Os triângulos são semelhantes. Lados correspondentes.'
    });
    return {
      beforeEn, afterEn, beforePt, afterPt,
      afterHasChain: /eq-chain/.test(afterEn) && /eq-chain/.test(afterPt),
      beforeNoChain: !/eq-chain/.test(beforeEn) && !/eq-chain/.test(beforePt),
      noFiller: !/que é|= so| so \$/i.test(afterEn + afterPt),
      retag: { id: mr.id, subtopic: mr.subtopic, requiredSubtopics: mr.requiredSubtopics, _retag: mr._retag }
    };
  });
  if (!probe.afterHasChain || !probe.beforeNoChain || !probe.noFiller) {
    console.error('probe fail', probe);
    process.exit(1);
  }
  console.log('retag', JSON.stringify(probe.retag));

  async function shot(name, title, htmlBody) {
    await p.evaluate((title, htmlBody) => {
      document.documentElement.dataset.theme = 'dark';
      if (typeof applyTheme === 'function') { P.settings.theme = 'dark'; applyTheme(); }
      const root = document.getElementById('main') || document.getElementById('app') || document.body;
      root.innerHTML = `<div id="shot-card" class="card" style="max-width:820px;margin:20px auto;padding:20px">
        <div class="mut">${title}</div>
        <div class="fmt-sol" style="margin-top:12px">${htmlBody}</div>
      </div>`;
    }, title, htmlBody);
    await sleep(250);
    const el = await p.$('#shot-card');
    await el.screenshot({ path: path.join(OUT, name + '.png') });
    console.log('wrote', name);
  }

  await shot('chain-en-before', 'Imported explanation · EN · before (raw fmtText / no split)', probe.beforeEn);
  await shot('chain-en-after', 'Imported explanation · EN · after (fmtExplainText display split)', probe.afterEn);
  await shot('chain-pt-before', 'Explicação importada · PT · antes (fmtText / sem split)', probe.beforePt);
  await shot('chain-pt-after', 'Explicação importada · PT · depois (fmtExplainText split na tela)', probe.afterPt);

  fs.writeFileSync(path.join(OUT, 'retag.json'), JSON.stringify(probe.retag, null, 2));
  console.log('Done →', OUT);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
