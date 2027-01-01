#!/usr/bin/env node
/* Screenshots for 2.1.20b: figure viewer + Formulas selected subject. */
const puppeteer = require('puppeteer-core');
const fs = require('fs');
const path = require('path');

const SRC = path.join(__dirname, '..', 'src');
const OUT = '/opt/cursor/artifacts/lesson-fixes-2.1.20b';
fs.mkdirSync(OUT, { recursive: true });

const katexCSS = fs.readFileSync(path.join(SRC, 'katex', 'katex.bundle.css'), 'utf8');
const katexJS = fs.readFileSync(path.join(SRC, 'katex', 'katex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexCopyTexJS = fs.readFileSync(path.join(SRC, 'katex', 'copy-tex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexTag = '<style>' + katexCSS + '</style><script>' + katexJS + '</script><script>' + katexCopyTexJS + '</script>';
const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace('/*__DATA__*/null', () => fs.readFileSync(path.join(SRC, 'data.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__FORMULAS__*/{}', () => fs.readFileSync(path.join(SRC, 'builtin_formulas.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__DICTIONARY__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_dictionary.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSONS__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_lessons.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSON_FIGS__*/', () => (fs.readFileSync(path.join(SRC, 'lesson_figs.js'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'lesson_figs_rules.js'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'lesson_figs_mpl.js'), 'utf8')).replace(/<\//g, '<\\/'))
  .replace('/*__VER__*/"dev"', '"2.1.20"')
  .split('<!--__KATEX__-->').join(katexTag);

(async () => {
  const b = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--window-size=1280,900']
  });
  const p = await b.newPage();
  await p.setViewport({ width: 1280, height: 900 });
  let store = '';
  const stubs = {
    goLoadProgress: () => store,
    goSaveProgress: s => { store = s; return null; },
    goPackList: () => [],
    goJobPoll: () => ({ done: true }),
    goSttStatus: () => ({ ok: true }),
    goAiStatus: () => ({ keys: {}, defaults: {}, secure: true }),
    goRecInfo: () => ({ bytes: 0, files: 0 }),
    goDataInfo: () => ({ folder: '/tmp', file: 'progresso.json', size: 0, modified: '', exists: false })
  };
  for (const n of [
    'goBackupProgress', 'goCopyText', 'goDataFolder', 'goOpenDataFolder', 'goExportBackup',
    'goImportBackup', 'goBackupNamed', 'goEtsData', 'goGreData', 'goGreImage', 'goEtsAudio', 'goOpenURL',
    'goSetTitle', 'goSetDarkTitle', 'goSaveRecording', 'goDeleteRecording', 'goOpenRecFolder',
    'goPackPick', 'goPackImportStart', 'goPackRemove', 'goPackOpenFile', 'goPackOpenFolder',
    'goModelDownloadStart', 'goEvalStart', 'goAiSetKey', 'goAiRemoveKey', 'goAiTestStart', 'goAiGradeStart'
  ]) stubs[n] = () => null;
  for (const [n, fn] of Object.entries(stubs)) await p.exposeFunction(n, fn);
  await p.setRequestInterception(true);
  p.on('request', r => {
    if (r.url().includes('treinotaltech') || r.url() === 'about:blank') {
      return r.respond({ status: 200, contentType: 'text/html', body: html });
    }
    r.continue();
  });
  await p.goto('https://app.treinotaltech.example/', { waitUntil: 'domcontentloaded' });
  await p.waitForFunction('window.__ready===true', { timeout: 20000 });
  await p.keyboard.press('Escape');

  await p.evaluate(() => {
    P.settings.theme = 'dark';
    P.settings.language = 'en';
    applyTheme(); applyLang();
    TAB = 'quant'; GRE.sec = 'today';
    SIDE.tab = 'formulas';
    SIDE.formulaSubject = 'ge-triangle-area';
    SIDE.formulaMenu = false; SIDE.formulaQ = ''; SIDE.formulaHi = -1;
    P.settings.formulaSubjectSort = 'az';
    render();
  });
  await p.waitForSelector('#sidedrawer .side-figs .mdgraph svg', { timeout: 10000 });
  await p.evaluate(() => {
    const fig = document.querySelector('#sidedrawer .side-figs .mdgraph');
    openFigView(fig);
  });
  await p.waitForSelector('#figview-frame svg', { timeout: 5000 });
  await p.screenshot({ path: path.join(OUT, 'fig-viewer-triangle-area.png'), fullPage: false });

  await p.evaluate(() => {
    closeFigView();
    SIDE.formulaMenu = true; SIDE.formulaQ = ''; SIDE.formulaHi = -1;
    paintSidePanel();
  });
  await p.waitForSelector('#side-fsubj-list .side-fcombo-opt.on', { timeout: 5000 });
  await p.evaluate(() => {
    const on = document.querySelector('#side-fsubj-list .side-fcombo-opt.on');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
  });
  await p.screenshot({ path: path.join(OUT, 'formulas-subject-selected.png'), fullPage: false });

  // Crop-ish second shot focused on the list: also save a curriculum-mode variant
  await p.evaluate(() => {
    P.settings.formulaSubjectSort = 'curriculum';
    SIDE.formulaMenu = true; SIDE.formulaQ = ''; SIDE.formulaHi = -1;
    paintSidePanel();
    const on = document.querySelector('#side-fsubj-list .side-fcombo-opt.on');
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'center' });
  });
  await p.screenshot({ path: path.join(OUT, 'formulas-subject-selected-curriculum.png'), fullPage: false });

  console.log('Wrote screenshots to', OUT);
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
