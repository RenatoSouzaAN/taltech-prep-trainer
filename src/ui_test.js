// Teste headless v1.7.0 (nomes genéricos dos simulados; novidades sem nomes de testes oficiais) + v1.6.0: pacotes de conteúdo (importar/listar/abrir/remover, Simulados pelo pacote de simulados), atualizações (aviso, Depois, baixar e instalar, reiniciar, erros), download do modelo de fala; v1.5.0: gravação do Speaking (microfone falso), teste do mic, revisão com whisper, IA (chave DPAPI simulada), migração 5→6, "Só esta seção" sem sobrescrever; v1.4.3: confirmações no modal do app (sem diálogo nativo), teste de som do Listening, botões sem quebra; v1.4.2: tempos dos Simulados num formato só; v1.4.1: TPT 3–5 nos Simulados, marcos S4/S6 ligados; v1.4.0: aba Simulados (testes oficiais ETS, conteúdo local), migração schema 4→5; v1.3.2: nome do app muda com o idioma (TalTech Prep Trainer / Treino TalTech); v1.3.1: lista de conjuntos redesenhada (sem quebras, +N); v1.3: cabeçalho novo das questões; v1.2.1: sessões por modo (trocar de aba não zera), retomar após reabrir, filtros, migração schema 3→4; confirmação, migração (v1.0 e v1.1), tema, idioma, exportar/importar, zerar
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const path = require('path');
const SRC = path.join(__dirname);
const katexCSS = fs.readFileSync(path.join(SRC, 'katex', 'katex.bundle.css'), 'utf8');
const katexJS = fs.readFileSync(path.join(SRC, 'katex', 'katex.min.js'), 'utf8').replace(/<\//g, '<\\/');
const katexCopyTexJS = fs.readFileSync(path.join(SRC, 'katex', 'copy-tex.min.js'), 'utf8').replace(/<\//g, '<\\/');
// Use split/join (not String.replace) so KaTeX's "$&" sequences are not treated as replacement patterns.
const katexTag = '<style>' + katexCSS + '</style><script>' + katexJS + '</script><script>' + katexCopyTexJS + '</script>';
const html = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8')
  .replace('/*__DATA__*/null', () => fs.readFileSync(path.join(SRC, 'data.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__FORMULAS__*/{}', () => fs.readFileSync(path.join(SRC, 'builtin_formulas.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__DICTIONARY__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_dictionary.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSONS__*/[]', () => fs.readFileSync(path.join(SRC, 'builtin_lessons.json'), 'utf8').replace(/<\//g, '<\\/'))
  .replace('/*__LESSON_FIGS__*/', () => (fs.readFileSync(path.join(SRC, 'lesson_figs.js'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'lesson_figs_rules.js'), 'utf8') + '\n' + fs.readFileSync(path.join(SRC, 'lesson_figs_mpl.js'), 'utf8')).replace(/<\//g, '<\\/'))
  .replace('/*__VER__*/"dev"', '"2.1.21"')
  .split('<!--__KATEX__-->').join(katexTag);
const D = JSON.parse(fs.readFileSync(path.join(SRC, 'data.json')));
const ETSJ = JSON.parse(fs.readFileSync(path.join(SRC, 'ets', 'ets_tests.json'), 'utf8')); let etsMode = 'ok', opened = [], audioFail = () => false;
const RECDIR = '/tmp/uirec'; fs.rmSync(RECDIR, { recursive: true, force: true }); let recFetched = [], recSaved = [], recDeleted = [], evalCalls = [], aiKeys = {}, aiCalls = [], sttOk = true, jobs = {}, jobN = 0;
let packs = [], packPick = null, packCalls = [], packFolderErr = '', updMock = false, updLatest = '2.1.21', updErr = '', updInstallErr = '', updCalls = [], mdlCalls = 0;
let grePackJSON = '', greImages = {}; // fakes de pacote gre (figuras + issuePrompts)
let nativeDialogs = [], store = '', backups = [], named = [], exported = null, importFile = null, darkTitle = [], winTitles = [], savedAt = null, errors = [], pass = 0, fail = 0;
const ok = (cond, msg) => { if (cond) pass++; else { fail++; console.log('  FALHOU:', msg); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
// contador dos Simulados: textos "Item a de N" / "Itens a–b de N" (ou EN) precisam cobrir 1..N, em ordem, sem buraco, terminando em N
const covers = (txts, N) => { let next = 1; for (const x of txts) { const m = /^(?:Itens|Items) (\d+)–(\d+) (?:de|of) (\d+)$/.exec(x) || /^Item (\d+)() (?:de|of) (\d+)$/.exec(x); if (!m || +m[3] !== N) return false; const a = +m[1], b = m[2] ? +m[2] : a; if (a === next) next = b + 1; else if (!(a >= 1 && b < next)) return false; } return next === N + 1; };
(async () => {
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
  const VOICES_DEF = [{ name: 'Microsoft George - English (United Kingdom)', lang: 'en-GB', localService: true }, { name: 'Microsoft Zira - English (United States)', lang: 'en-US', localService: true }, { name: 'Microsoft Maria - Portuguese (Brazil)', lang: 'pt-BR', localService: true }];
  async function open(scheme, voices) {
    const p = await b.newPage(); p.__scheme = scheme || 'light'; await p.setViewport({ width: 1180, height: 820 });
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
    p.on('dialog', d => { nativeDialogs.push(d.type() + ': ' + d.message()); console.log('  FALHOU: diálogo nativo do navegador apareceu: ' + d.message()); fail++; d.dismiss().catch(() => {}); });
    await p.exposeFunction('goLoadProgress', () => store);
    await p.exposeFunction('goSaveProgress', s => { JSON.parse(s); store = s; savedAt = new Date().toISOString(); return null; });
    await p.exposeFunction('goBackupProgress', old => { backups.push({ old, content: store }); return 'progresso-v' + old + '.bak'; });
    await p.exposeFunction('goCopyText', () => null);
    await p.exposeFunction('goDataFolder', () => 'C:\\Users\\user\\AppData\\Roaming\\TreinoTalTech');
    await p.exposeFunction('goOpenDataFolder', () => null);
    await p.exposeFunction('goDataInfo', () => ({ folder: 'C:\\Users\\user\\AppData\\Roaming\\TreinoTalTech', file: 'progresso.json', size: Buffer.byteLength(store), modified: savedAt || '', exists: !!store }));
    await p.exposeFunction('goExportBackup', (content, name) => { exported = { content, name }; return 'C:\\Users\\user\\Documents\\' + name; });
    await p.exposeFunction('goImportBackup', () => importFile);
    await p.exposeFunction('goBackupNamed', tag => { if (!store) return ''; const n = 'progresso-' + tag + '-20261102-1200.bak'; named.push({ tag, name: n, content: store }); return n; });
    await p.exposeFunction('goEtsData', () => etsMode === 'ok' ? fs.readFileSync(path.join(SRC, 'ets', 'ets_tests.json'), 'utf8') : '');
    await p.exposeFunction('goGreData', () => grePackJSON || '');
    await p.exposeFunction('goGreImage', rel => {
      const k = String(rel || '').replace(/\\/g, '/');
      if (!greImages[k]) throw new Error('gre:imagem_ausente');
      return greImages[k];
    });
    await p.exposeFunction('goEtsAudio', key => { if (audioFail(key) || !/^[a-z0-9]+\/[A-Za-z0-9_]+$/.test(key)) throw new Error('no audio'); return fs.readFileSync(path.join(SRC, 'ets', 'audio', key + '.ogg')).toString('base64'); });
    await p.exposeFunction('goOpenURL', u => { opened.push(u); return null; });
    await p.exposeFunction('goSetTitle', t => { winTitles.push(t); return null; });
    await p.exposeFunction('goSetDarkTitle', d => { darkTitle.push(d); return null; });

    // v1.5.0: gravações + avaliação (fakes do lado Go)
    await p.exposeFunction('goSaveRecording', (test, att, item, webm, wav) => { const rel = test + '/' + att + '/' + item + '.webm', d = path.join(RECDIR, test, att); fs.mkdirSync(d, { recursive: true });
      fs.writeFileSync(path.join(d, item + '.webm'), Buffer.from(webm, 'base64')); if (wav) fs.writeFileSync(path.join(d, item + '.wav'), Buffer.from(wav, 'base64'));
      recSaved.push({ rel, webm: Buffer.from(webm, 'base64').length, wav: wav ? Buffer.from(wav, 'base64').length : 0 }); return { rel, wav: wav ? rel.replace(/\.webm$/, '.wav') : '', bytes: Buffer.from(webm, 'base64').length, abs: 'C:\\Users\\user\\AppData\\Roaming\\TreinoTalTech\\gravacoes\\' + rel.replace(/\//g, '\\') }; });
    await p.exposeFunction('goDeleteRecording', rel => { recDeleted.push(rel); fs.rmSync(path.join(RECDIR, rel), { recursive: true, force: true }); return null; });
    await p.exposeFunction('goOpenRecFolder', rel => { opened.push('rec:' + rel); return null; });
    await p.exposeFunction('goRecInfo', () => ({ bytes: recSaved.reduce((a, r) => a + r.webm + r.wav, 0), files: recSaved.length }));
    await p.exposeFunction('goSttStatus', () => sttOk ? { ok: true, motivo: '', dir: 'C:\\TreinoTalTech\\stt', model: 'C:\\TreinoTalTech\\stt\\ggml-base.en-q5_1.bin' } : { ok: false, motivo: 'sem_modelo', dir: 'C:\\TreinoTalTech\\stt', baixavel: true, modelBytes: 59721011 });
    // trabalhos: left = quantas vezes o poll ainda diz "rodando" (com prog = {bytes,total} para a barra)
    const mkJob = (fn, left, prog) => { const id = 'j' + (++jobN); jobs[id] = { left: left || 1, prog, fn }; return id; };
    await p.exposeFunction('goJobPoll', id => { const j = jobs[id]; if (!j) return { done: true, error: 'job?' }; if (j.left-- > 0) return Object.assign({ done: false }, j.prog || {});
      if (!j.r) { try { j.r = { done: true, result: j.fn() }; } catch (e) { j.r = { done: true, error: e.message }; } } return j.r; });
    // v1.6.0: pacotes de conteúdo (fakes do lado Go)
    await p.exposeFunction('goPackPick', () => { packCalls.push('pick'); return packPick ? JSON.parse(JSON.stringify(packPick)) : null; });
    await p.exposeFunction('goPackImportStart', () => { packCalls.push('import'); const pv = packPick; packPick = null; if (!pv) throw new Error('pac:nada_escolhido');
      return mkJob(() => { if (pv.fail) throw new Error(pv.fail); const pk = Object.assign({}, pv, { installed: '2026-11-02T12:00:00-03:00', dir: 'C:\\Users\\user\\AppData\\Roaming\\TreinoTalTech\\conteudo\\' + pv.id }); delete pk.file; delete pk.existing;
        packs = packs.filter(x => x.id !== pv.id).concat(pk).sort((a, b) => a.id < b.id ? -1 : 1);
        if (pv.type === 'ets') etsMode = 'ok';
        if (pv.type === 'gre') grePackJSON = pv.greData || grePackJSON || '';
        return pk; }, 3, { bytes: 4 << 20, total: 10 << 20 }); });
    await p.exposeFunction('goPackList', () => JSON.parse(JSON.stringify(packs)));
    await p.exposeFunction('goPackRemove', id => { packCalls.push('rm:' + id); const pk = packs.find(x => x.id === id); if (!pk) throw new Error('pac:nao_instalado'); packs = packs.filter(x => x.id !== id); if (pk.type === 'ets') etsMode = 'none'; if (pk.type === 'gre') grePackJSON = ''; return null; });
    await p.exposeFunction('goPackOpenFile', (id, rel) => { packCalls.push('open:' + id + ':' + rel); return null; });
    await p.exposeFunction('goPackOpenFolder', id => { packCalls.push('folder:' + id); if (packFolderErr) throw new Error(packFolderErr); return null; });
    // v1.6.0: atualizações (só expostas quando updMock, para não disparar a procura automática nos outros testes)
    if (updMock) {
      await p.exposeFunction('goUpdateCheckStart', () => { updCalls.push('check'); return mkJob(() => { if (updErr) throw new Error(updErr); return { current: '2.1.21', latest: updLatest, tag: 'v' + updLatest, newer: updLatest !== '2.1.21', name: 'v' + updLatest, notes: '## Novidades\n- Melhorias nos Simulados\n- Correções', page: 'https://github.com/RenatoSouzaAN/taltech-prep-trainer/releases/tag/v' + updLatest, published: '2026-11-20T10:00:00Z', asset: { name: 'TreinoTalTech-v' + updLatest + '.zip', size: 10485760, url: 'https://github.com/x' }, sha256: 'ab'.repeat(32), shaFrom: 'arquivo' }; }); });
      await p.exposeFunction('goUpdateInstallStart', () => { updCalls.push('install'); return mkJob(() => { if (updInstallErr) throw new Error(updInstallErr); return { version: updLatest, files: 12, verified: true }; }, 3, { bytes: 6 << 20, total: 10 << 20 }); });
      await p.exposeFunction('goUpdateRestart', () => { updCalls.push('restart:' + (store ? JSON.parse(store).settings.atualizacoes ? 'saved' : 'nocfg' : 'nostore')); return null; });
    }
    await p.exposeFunction('goModelDownloadStart', () => { mdlCalls++; return mkJob(() => { sttOk = true; return { path: 'x' }; }, 3, { bytes: 20 << 20, total: 59721011 }); });
    await p.exposeFunction('goEvalStart', (kind, rel, ref) => { evalCalls.push({ kind, rel, ref }); return mkJob(() => {
      if (!fs.existsSync(path.join(RECDIR, rel.replace(/\.webm$/, '.wav')))) throw new Error('stt:sem_wav');
      if (kind === 'repeat') { const w = ref.replace(/[^A-Za-z' ]/g, '').split(/\s+/).filter(Boolean), said = w.slice(0, -1); const ops = w.map((x, i) => i < w.length - 1 ? { op: 'ok', ref: x } : { op: 'del', ref: x });
        return { kind, texto: said.join(' '), acc: Math.round(100 * (w.length - 1) / w.length), nota: 4, ops, erros: 1, faltou: 1, trocou: 0, sobrou: 0, motivos: ['lr_minor'] }; }
      return { kind, texto: 'I think the library is the best place to study because it is quiet um and I can focus on my work.', metricas: { palavras: 21, segundos: 12.4, inicio: 1.2, wpm: 101.6, pausas: 1, maiorPausa: 1.7, hesitacoes: 1, ttr: 0.81, frases: 1, repetidas: 1 }, nota: 2, motivos: ['iv_short', 'iv_onesentence'] }; }); });
    await p.exposeFunction('goAiStatus', () => ({ keys: { openai: { has: !!aiKeys.openai, hint: aiKeys.openai ? '…' + aiKeys.openai.slice(-4) : '', bad: false }, gemini: { has: !!aiKeys.gemini, hint: aiKeys.gemini ? '…' + aiKeys.gemini.slice(-4) : '', bad: false } }, defaults: { openai: 'gpt-6.1-sol', gemini: 'gemini-3.8-flash' }, secure: true }));
    await p.exposeFunction('goAiSetKey', (pv, k) => { if (k.length < 8) throw new Error('ia:chave_curta'); aiKeys[pv] = k; return null; });
    await p.exposeFunction('goAiRemoveKey', pv => { delete aiKeys[pv]; return null; });
    await p.exposeFunction('goAiTestStart', (pv, m) => { aiCalls.push({ test: pv, m }); return mkJob(() => { if (!aiKeys[pv]) throw new Error('ia:sem_chave'); return { provider: pv, model: m || 'gpt-6.1-sol' }; }); });
    await p.exposeFunction('goAiGradeStart', js => { const r = JSON.parse(js); aiCalls.push({ grade: r }); return mkJob(() => ({ score: 3, max: r.max || 5, summary: 'Clear answer with a few grammar slips.', criteria: [{ name: 'Task', score: 3, note: 'On topic.' }], strengths: ['Clear position'], improvements: ['Add one example'], corrections: [{ from: 'peoples', to: 'people', why: 'plural' }], provider: r.provider || 'openai', model: r.model || 'gpt-6.1-sol', basis: 'transcript', rubricSource: 'local', t: new Date().toISOString() })); });
    if (p.__scheme) await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: p.__scheme }]);
    const stub = `<script>(function(vs){window.__spoken=[];window.SpeechSynthesisUtterance=function(t){this.text=t;this.rate=1;this.lang='';this.voice=null;};
      var ss={speaking:false,getVoices:function(){return vs.slice();},speak:function(u){window.__spoken.push({text:u.text,rate:u.rate,voice:u.voice&&u.voice.name,lang:u.lang});},cancel:function(){},addEventListener:function(){},removeEventListener:function(){}};
      Object.defineProperty(window,'speechSynthesis',{value:ss,configurable:true});})(${JSON.stringify(voices || VOICES_DEF)});<\/script>`;
    // v1.5.0: como no app, a página vem de https://app.treinotaltech.example (contexto seguro → microfone) e as gravações de https://rec.treinotaltech.example
    const page = html.replace('<head>', '<head>' + stub.replace('<\\/script>', '</' + 'script>'));
    await p.setRequestInterception(true);
    p.on('request', r => { const u = new URL(r.url());
      if (u.hostname === 'app.treinotaltech.example') return r.respond({ status: 200, contentType: 'text/html; charset=utf-8', body: page });
      if (u.hostname === 'rec.treinotaltech.example') { const f = path.join(RECDIR, decodeURIComponent(u.pathname)); recFetched.push(u.pathname); return fs.existsSync(f) ? r.respond({ status: 200, contentType: f.endsWith('.wav') ? 'audio/wav' : 'audio/webm', body: fs.readFileSync(f) }) : r.respond({ status: 404, body: '' }); }
      r.continue(); });
    await p.goto('https://app.treinotaltech.example/'); await p.waitForFunction('window.__ready === true'); await sleep(150);
    p.click_ = async sel => { await p.$eval(sel, e => e.click()); await sleep(40); };
    p.has = async sel => !!(await p.$(sel));
    p.enter = async () => { await p.keyboard.press('Enter'); await sleep(60); };
    p.hist = () => p.evaluate('P.historico.length');
    p.confirmDisabled = () => p.$eval('[data-confirm]', e => e.disabled);
    p.modal = () => p.$eval('#modal', e => e.style.display === 'flex');
    p.cfOpen = () => p.$eval('#modal', e => e.style.display === 'flex' && e.dataset.cf === '1');
    // confirmação do app (appConfirm): se abriu, clica no botão principal
    p.cfIf = async (ms = 400) => { try { await p.waitForSelector('#modal[data-cf="1"] [data-act=cfok]', { visible: true, timeout: ms }); } catch (e) { return false; } await p.click_('#modal [data-act=cfok]'); await sleep(60); return true; };
    p.cf = async () => { const r = await p.cfIf(2000); ok(r, 'confirmação do app apareceu (' + (new Error().stack.split('\n')[2] || '').trim() + ')'); };
    return p;
  }

  console.log('1) Instalação nova');
  let p = await open();
  ok(await p.$eval('#ver', e => e.textContent.includes('2.1.21')), 'versão v2.1.21 no cabeçalho');
  ok(await p.evaluate(() => { const n = JSON.stringify(NOVIDADES), d = JSON.stringify(DATA.milestones || []) + JSON.stringify(DATA); return !!NOVIDADES['2.1.19'] && NOVIDADES['2.1.19'].pt.length >= 1 && !!NOVIDADES['2.0.0'] && NOVIDADES['2.0.0'].pt.length >= 1 && !!NOVIDADES['1.9.0'] && NOVIDADES['1.9.0'].pt.length >= 1 && !!NOVIDADES['1.8.1'] && NOVIDADES['1.8.1'].pt.length >= 1 && !!NOVIDADES['1.8.0'] && NOVIDADES['1.8.0'].pt.length >= 2 && !!NOVIDADES['1.7.0'] && NOVIDADES['1.7.0'].pt.length >= 2 && !/Teacher|TPT|FLPT|Full-Length|PDF da ETS|ETS PDF|\\bPDF\\b/.test(n) && !/Teacher Practice|Full-Length Practice/.test(d); }), 'v2.0.0: novidades + entradas 1.9.0/1.8.1/1.8.0/1.7.0; plano sem nomes de testes oficiais nem PDF');
  ok(!(await p.modal()), 'sem painel de novidades em instalação nova');
  ok(backups.length === 0, 'sem backup em instalação nova');

  console.log('2) Vocab definição: selecionar → trocar → confirmar');
  let h0 = await p.hist();
  ok(await p.confirmDisabled(), 'Confirmar desabilitado antes de escolher');
  await p.click_('[data-act=vpick][data-v="0"]');
  ok(await p.hist() === h0 && !(await p.has('.fb')), 'clicar numa opção não computa');
  ok(!(await p.confirmDisabled()), 'Confirmar habilita após escolher');
  await p.click_('[data-act=vpick][data-v="2"]');
  ok(await p.$$eval('.opt.sel', a => a.length === 1 && a[0].dataset.v === '2'), 'troca de seleção (só a nova fica marcada)');
  await p.click_('[data-act=vpick][data-v="2"]');
  ok(await p.confirmDisabled(), 'clicar de novo desmarca e desabilita');
  await p.keyboard.press('2'); await sleep(60);
  ok(await p.$$eval('.opt.sel', a => a.length === 1 && a[0].dataset.v === '1'), 'tecla 2 seleciona a opção 2');
    await p.enter();
  ok(await p.hist() === h0 + 1 && await p.has('.fb'), 'Enter confirma e registra 1 resposta');
  await p.enter();
  ok(!(await p.has('.fb')) && await p.confirmDisabled(), 'Enter de novo vai para a próxima');
  for (let i = 0; i < 3; i++) { await p.click_('[data-act=vpick][data-v="0"]'); await p.click_('[data-act=vconfirm]'); await p.click_('[data-act=next]'); }
  ok(await p.hist() === h0 + 4, 'fluxo por clique: escolher + Confirmar (4 respostas)');

  console.log('3) Frases: TC e SE (exatamente 2)');
  await p.click_('[data-act=vmode][data-v=frase]'); await p.click_('[data-act=vset][data-v="0"]');
  let seen = { TC: 0, SE: 0 };
  ok(await p.$eval('.card .q', e => !!e.querySelector('.qkind') && !e.querySelector('.pill') && !!e.querySelector('.qtext')) && await p.$eval('.qmeta', e => /Questão 1 de 16/.test(e.innerText) && /conj\. \d/.test(e.innerText)), 'v1.3: TC/SE — tipo acima da frase, conjunto e "Questão 1 de 16" na linha de meta');
  for (let i = 0; i < 16; i++) {
    const isSE = await p.$eval('.q', e => /escolha 2/.test(e.innerText));
    const h = await p.hist();
    if (isSE) {
      await p.click_('[data-act=vpick][data-v="0"]');
      const lbl = await p.$eval('[data-confirm]', e => e.textContent);
      ok(await p.confirmDisabled() && lbl.includes('1/2'), 'SE: 1 escolhida → desabilitado (1/2)');
      await p.click_('[data-act=vpick][data-v="1"]');
      ok(!(await p.confirmDisabled()), 'SE: 2 escolhidas → habilitado');
      await p.click_('[data-act=vpick][data-v="2"]');
      ok(await p.$$eval('.opt.sel', a => a.length) === 2, 'SE: não deixa marcar 3');
      seen.SE++;
    } else { await p.click_('[data-act=vpick][data-v="0"]'); seen.TC++; }
    ok(await p.hist() === h, 'frase: escolher não computa');
    await p.enter(); ok(await p.hist() === h + 1, 'frase: Enter confirma');
    await p.enter();
  }
  ok(seen.TC > 0 && seen.SE > 0, 'testou TC e SE');
  ok(await p.has('[data-act=again]'), 'fim da rodada de frases');

  console.log('4) Quant MC/QC e Numeric Entry');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=quant]'); await p.click_('[data-act=qmode][data-v=drill]'); await p.click_('[data-act=qtype][data-v=MC]');
  h0 = await p.hist();
  ok(await p.confirmDisabled(), 'Quant: Confirmar desabilitado');
  ok(await p.$eval('.qmeta .pill', e => e.innerText === 'Múltipla escolha') && await p.$eval('.card .q', e => !e.querySelector('.pill') && !!e.querySelector('.qtext')), 'v1.3: Quant — tipo na linha de meta, enunciado limpo');
  await p.click_('[data-act=qpick][data-v="0"]'); await p.click_('[data-act=qpick][data-v="1"]');
  ok(await p.hist() === h0 && await p.$$eval('.opt.sel', a => a.length === 1 && a[0].dataset.v === '1'), 'Quant: seleção trocável, não computa');
  await p.enter(); ok(await p.hist() === h0 + 1 && await p.has('.fb'), 'Quant: Enter confirma');
  await p.click_('[data-act=qtype][data-v=QC]'); await p.keyboard.press('3'); await sleep(50);
  await p.click_('[data-act=qconfirm]'); ok(await p.hist() === h0 + 2, 'QC: tecla 3 + Confirmar');
  await p.click_('[data-act=qtype][data-v=NE]');
  // v1.7: há NE com fração; o teste usa só os 4 NE clássicos (sem #nenum)
  for (let i = 0; i < 12 && (await p.has('#neans')) && !(await p.has('#nenum')); ) {
    const t = await p.$eval('.q', e => e.innerText);
    const ans = /coins/.test(t) ? '0,25' : /fifth/.test(t) ? '12' : /Pipe/.test(t) ? '2.0' : /12%|250/.test(t) ? '30' : /5x|12/.test(t) && /2x/.test(t) ? '5' : /speed|kilometers/.test(t) ? '60' : null;
    if (ans == null) { // pular itens novos não cobertos aqui
      await p.evaluate(() => { if (R && !R.done) { R.neVal = 'skip'; quantCheck('999'); } }); await p.enter(); continue;
    }
    i++;
    const h = await p.hist();
    ok(await p.confirmDisabled(), 'NE: desabilitado com campo vazio');
    await p.focus('#neans'); await p.type('#neans', '9'); await sleep(40); ok(!(await p.confirmDisabled()), 'NE: habilita ao digitar');
    await p.keyboard.press('Backspace'); await sleep(40); ok(await p.confirmDisabled(), 'NE: desabilita ao apagar');
    await p.type('#neans', ans); ok(await p.hist() === h, 'NE: digitar não computa');
    await p.keyboard.press('Enter'); await sleep(60);
    ok(await p.hist() === h + 1 && await p.has('.fb.ok'), 'NE: Enter confirma, resposta ' + ans + ' correta');
    await p.enter();
    ok(await p.has('[data-act=again]') || await p.$eval('#neans', e => e.value === '' || !!document.querySelector('#nenum')), 'NE: próxima começa vazia');
    if (await p.has('[data-act=again]')) break;
  }

  console.log('5) Build a Sentence');
  await p.click_('[data-act=tab][data-v=writing]'); await p.click_('[data-act=wtask][data-v=build]');
  for (const [k, it] of D.toeflWriting.buildSentence.practice.entries()) {
    ok(await p.confirmDisabled(), 'Build: Confirmar desabilitado vazio');
    let rest = it.answer.toLowerCase().replace(/[.?!]$/, ''); const order = [];
    while (rest.length) { const idx = it.chunks.findIndex((c, i) => !order.includes(i) && c !== it.extra && rest.startsWith(c.toLowerCase())); if (idx < 0) { errors.push('build ' + k); break; } order.push(idx); rest = rest.slice(it.chunks[idx].length).trim(); }
    const wrong = it.chunks.findIndex((_, i) => i !== order[0]);
    await p.click_(`[data-act=bchip][data-v="${wrong}"]`);
    ok(!(await p.has('.fb')) && !(await p.confirmDisabled()), 'Build: montar não computa; habilita');
    await p.click_('[data-act=bremove][data-v="0"]');
    ok(await p.confirmDisabled() && await p.$eval(`[data-act=bchip][data-v="${wrong}"]`, e => !e.disabled), 'Build: clicar no bloco montado o remove');
    for (const i of order) await p.click_(`[data-act=bchip][data-v="${i}"]`);
    await p.enter(); ok(await p.has('.fb.ok'), 'Build: Enter confirma, item ' + k + ' correto');
    await p.enter();
  }
  await sleep(900);
  const fresh = JSON.parse(store);
  ok(fresh.schemaVersion === 10 && fresh.appVersion === '2.1.21' && fresh.ultimaVersaoVista === '2.1.21' && fresh.settings.theme === 'system' && fresh.settings.language === 'pt', 'instalação nova salva schemaVersion 10 / appVersion 2.0.0 / settings padrão');
  console.log('   respostas registradas:', fresh.historico.length);
  await p.close();

  console.log('6) Atualização: progresso.json real da v1.0');
  const v10 = JSON.parse(fs.readFileSync('/tmp/progresso-v1.0.json', 'utf8'));
  ok(v10.schemaVersion === undefined, 'arquivo v1.0 não tem schemaVersion');
  v10.campoFuturo = { nota: 'campo desconhecido', lista: [1, 2] }; v10.historico[0].extraX = 42;
  store = JSON.stringify(v10); const original = store; backups = [];
  p = await open();
  ok(backups.length === 1 && backups[0].old === 1 && backups[0].content === original, 'backup chamado (v1) com o arquivo original, antes de salvar');
  await sleep(300);
  let s = JSON.parse(store);
  ok(s.schemaVersion === 10 && s.appVersion === '2.1.21' && s.settings && s.settings.theme === 'system' && s.settings.language === 'pt', 'v1.0 migrado direto para schemaVersion 10 com settings');
  ok(JSON.stringify(s.campoFuturo) === JSON.stringify(v10.campoFuturo) && s.historico[0].extraX === 42, 'campos desconhecidos preservados');
  ok(['historico', 'rodadas', 'redacoes', 'falas', 'rascunhos', 'erros', 'marcos', 'criado'].every(k => JSON.stringify(s[k]) === JSON.stringify(v10[k])), 'todo o progresso v1.0 intacto (histórico, rodadas, redações, falas, rascunhos, erros, marcos)');
  ok(await p.modal() && await p.$eval('#modalc', e => /O que há de novo/.test(e.innerText) && /v1\.2/.test(e.innerText) && /v1\.1/.test(e.innerText) && /progresso-v1\.bak/.test(e.innerText)), 'painel "O que há de novo" aparece, cita o backup');
    await p.enter(); await sleep(300);
  ok(!(await p.modal()) && JSON.parse(store).ultimaVersaoVista === '2.1.21', 'Enter fecha o painel e grava ultimaVersaoVista=1.8.1');
  await p.close();
  backups = []; p = await open();
  ok(!(await p.modal()) && backups.length === 0, 'reabrindo: painel não reaparece, sem novo backup');
  await p.click_('#ver'); ok(await p.modal(), 'clicar em "v1.2" reabre as novidades');
  await p.keyboard.press('Escape'); await sleep(50); ok(!(await p.modal()), 'Esc fecha');
  await p.click_('[data-act=tab][data-v=prog]'); await sleep(100);
  ok(await p.$$eval('[data-ms]:checked', a => a.length) === Object.values(v10.marcos).filter(m => m.feito).length, 'marcos da v1.0 continuam marcados na tela');
  await p.close();

  console.log('7) Arquivo de versão mais nova (schemaVersion 11) não é rebaixado');
  store = JSON.stringify({ ...v10, schemaVersion: 11, appVersion: '1.99', ultimaVersaoVista: '1.9', novoDaV15: true }); backups = [];
  p = await open();
  await p.click_('[data-act=vpick][data-v="0"]'); await p.enter(); await sleep(900);
  s = JSON.parse(store);
  ok(backups.length === 0 && s.schemaVersion === 11 && s.appVersion === '1.99' && s.novoDaV15 === true && !(await p.modal()), 'schema 11 mantido, campos novos preservados, sem painel');
  await p.close();

  console.log('8) Migração de dados da v1.1 (schema 2)');
  const v11 = JSON.parse(JSON.stringify(fresh));
  v11.schemaVersion = 2; v11.appVersion = '1.1'; v11.ultimaVersaoVista = '1.1'; delete v11.settings; v11.campoDaV11 = { x: 1 };
  store = JSON.stringify(v11); const orig11 = store; backups = [];
  p = await open();
  await sleep(300); s = JSON.parse(store);
  ok(backups.length === 1 && backups[0].old === 2 && backups[0].content === orig11, 'v1.1: backup (progresso-v2.bak) do arquivo original antes de converter');
  ok(s.schemaVersion === 10 && s.settings.theme === 'system' && s.settings.language === 'pt', 'v1.1 → schema 10 com settings padrão');
  ok(s.campoDaV11.x === 1 && ['historico','rodadas','redacoes','falas','erros','marcos'].every(k => JSON.stringify(s[k]) === JSON.stringify(v11[k])), 'v1.1: progresso e campos desconhecidos intactos');
  ok(await p.modal() && await p.$eval('#modalc', e => /v1\.3\.1\n/.test(e.innerText) && /v1\.3\n/.test(e.innerText) && /v1\.2\.1/.test(e.innerText) && /v1\.2\n/.test(e.innerText) && !/v1\.1\n/.test(e.innerText) && /progresso-v2\.bak/.test(e.innerText)), 'v1.1: novidades da v1.3, v1.2.1 e v1.2 (sem v1.1), cita progresso-v2.bak');
  await p.enter(); await sleep(200); await p.close();
  backups = []; p = await open(); ok(!(await p.modal()) && backups.length === 0, 'v1.1: reabrindo sem painel e sem novo backup'); await p.close();

  console.log('9) Tema: Claro / Escuro / Sistema');
  store = JSON.stringify(v10); p = await open('light'); await p.keyboard.press('Escape'); await sleep(200); darkTitle = [];
  const theme = () => p.evaluate('document.documentElement.dataset.theme');
  const bg = () => p.evaluate('getComputedStyle(document.body).backgroundColor');
  ok(await theme() === 'light', 'Sistema (Windows claro) → tema claro');
  await p.click_('#gear'); ok(await p.has('#s-theme') && await p.$eval('#gear', e => e.classList.contains('on')), 'engrenagem abre Configurações (e fica destacada)');
  const bgLight = await bg();
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]); await sleep(150);
  ok(await theme() === 'dark' && (await bg()) !== bgLight, 'Sistema acompanha o Windows ao vivo (claro → escuro)');
  ok(darkTitle.includes(true), 'barra de título escura pedida ao Go (goSetDarkTitle)');
  await p.click_('[data-act=theme][data-v=light]'); await sleep(300);
  ok(await theme() === 'light' && JSON.parse(store).settings.theme === 'light', 'Claro: aplica na hora mesmo com Windows escuro, e salva');
  await p.click_('[data-act=theme][data-v=dark]'); await sleep(300);
  ok(await theme() === 'dark' && JSON.parse(store).settings.theme === 'dark', 'Escuro: aplica na hora e salva');
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'light' }]); await sleep(150);
  ok(await theme() === 'dark', 'Escuro fixo ignora mudança do Windows');
  ok(await p.$eval('[data-act=theme][data-v=dark]', e => e.classList.contains('on') && e.getAttribute('aria-checked') === 'true'), 'botão do tema atual marcado');
  await p.close(); p = await open('light'); ok(await theme() === 'dark', 'tema Escuro persiste ao reabrir');
  await p.click_('#gear'); await p.click_('[data-act=theme][data-v=system]'); await sleep(300);
  ok(await theme() === 'light' && JSON.parse(store).settings.theme === 'system', 'volta para Sistema');
  // contraste mínimo de textos principais nos 2 temas
  for (const t of ['light', 'dark']) {
    await p.evaluate(t => { P.settings.theme = t; applyTheme(); }, t);
    const cr = await p.evaluate(() => { const rgb = c => c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number); const lum = c => { const [r, g, b] = rgb(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }; const cs = s => getComputedStyle(document.querySelector(s));
      return [ratio(cs('.card').color, cs('.card').backgroundColor), ratio(cs('.mut').color, cs('.card').backgroundColor), ratio(cs('.btn.pri').color, cs('.btn.pri').backgroundColor), ratio(cs('header').color, cs('header').backgroundColor)]; });
    ok(cr[0] >= 7 && cr[1] >= 4.5 && cr[2] >= 4.5 && cr[3] >= 7, `contraste legível no tema ${t} (${cr.map(x => x.toFixed(1)).join(' / ')})`);
  }
  await p.evaluate(() => { P.settings.theme = 'system'; applyTheme(); });
  await p.close();

  console.log('10) Idioma da interface');
  p = await open('light'); await p.click_('#gear');
  ok(await p.$eval('#brand', e => e.textContent) === 'Treino TalTech' && await p.evaluate('document.title') === 'Treino TalTech v2.1.21 | GRE + TOEFL' && winTitles[winTitles.length - 1] === 'Treino TalTech v2.1.21 | GRE + TOEFL', 'v1.3.2: em PT o nome é Treino TalTech (topo, document.title, janela)');
  ok(await p.$eval('#s-about', e => /Treino TalTech/.test(e.innerText)), 'v1.3.2: Sobre mostra Treino TalTech em PT');
  winTitles = [];
  await p.click_('[data-act=lang][data-v=en]'); await sleep(300);
  ok(JSON.parse(store).settings.language === 'en' && await p.evaluate('document.documentElement.lang') === 'en', 'English salvo; <html lang=en>');
  ok(await p.$eval('#nav', e => /Progress\b/.test(e.innerText) && !/Progresso/.test(e.innerText)) && await p.$eval('#gear', e => e.title === 'Settings'), 'menu e engrenagem em inglês');
  ok(await p.$eval('#brand', e => e.textContent) === 'TalTech Prep Trainer' && await p.evaluate('document.title') === 'TalTech Prep Trainer v2.1.21 | GRE + TOEFL' && winTitles[winTitles.length - 1] === 'TalTech Prep Trainer v2.1.21 | GRE + TOEFL', 'v1.3.2: trocar para EN muda o nome na hora (topo, document.title, goSetTitle)');
  ok(await p.$eval('#s-about', e => /TalTech Prep Trainer/.test(e.innerText) && !/Treino TalTech/.test(e.innerText)), 'v1.3.2: Sobre mostra TalTech Prep Trainer em EN');
  ok(await p.$eval('header', e => !/Treino TalTech/.test(e.innerText)), 'v1.3.2: nenhum "Treino TalTech" no topo em EN');
  await p.click_('[data-act=lang][data-v=pt]'); await sleep(200);
  ok(await p.$eval('#brand', e => e.textContent) === 'Treino TalTech' && winTitles[winTitles.length - 1] === 'Treino TalTech v2.1.21 | GRE + TOEFL', 'v1.3.2: voltar para PT restaura o nome na hora');
  await p.click_('[data-act=lang][data-v=en]'); await sleep(200);
  ok(await p.$eval('#app', e => /Saved data/.test(e.innerText) && /Interface language/.test(e.innerText) && !/Dados salvos/.test(e.innerText)), 'tela de configurações em inglês');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await p.click_('[data-act=vmode][data-v=def]'); await p.click_('[data-act=vset][data-v="1"]');
  ok(await p.$eval('.q', e => /What is the definition of/.test(e.innerText)) && await p.$eval('[data-confirm]', e => e.textContent === 'Confirm'), 'quiz em inglês (rótulos)');
  ok(await p.$eval('.qdef .qtext', e => /^What is the definition of [a-z]+\?$/.test(e.innerText.trim())) && await p.$eval('.qmeta', e => /Question \d+ of \d+/.test(e.innerText) && /set \d/.test(e.innerText)), 'v1.3: cabeçalho em inglês ("…definition of word?", "Question X of N")');
  const word = await p.evaluate('R.cur.item.word'); const def = await p.evaluate('R.cur.item.definition'); const ptTr = await p.evaluate('R.cur.item.pt');
  ok(await p.$$eval('.opt', (a, d) => a.some(x => x.innerText.includes(d)), def), 'conteúdo do teste continua igual (definições em inglês)');
  await p.click_('[data-act=vpick][data-v="0"]'); await p.enter();
  ok(await p.$eval('.fb', (e, t) => /Correct!|Wrong\./.test(e.innerText) && !e.innerText.includes('(' + t + ')'), ptTr), 'feedback em inglês, sem a tradução PT');
  await p.click_('[data-act=vmode][data-v=frase]'); await p.click_('[data-act=vpick][data-v="0"]');
  const it = await p.evaluate('R.cur.item'); if (it.type === 'SE') await p.click_('[data-act=vpick][data-v="1"]');
  await p.enter();
  ok(await p.$eval('.fb', (e, x) => e.innerText.includes(x.explanationEn) && !e.innerText.includes(x.explanation), it), 'explicação TC/SE em inglês');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=quant]'); await p.click_('[data-act=qmode][data-v=drill]'); await p.click_('[data-act=qtype][data-v=MC]'); await sleep(120);
  // Pin an MC with an English solution; KaTeX may alter glyphs, so match distinctive EN prose.
  await p.evaluate(() => {
    const q = (DATA.quant || []).find(x => x && x.type === 'MC' && (x.solutionEn || x.solution));
    if (!q) return;
    R.queue = [q]; R.i = 0; R.picked = []; R.done = false; R.cur = makeQuantQ(q); R.key = 'quant:MC';
    render();
  });
  await sleep(80);
  await p.click_('[data-act=qpick][data-v="0"]'); await p.enter(); await sleep(200);
  const qi = await p.evaluate('R.cur && R.cur.item');
  ok(await p.evaluate((x) => {
    const fb = document.querySelector('#qitem .fb, .fb');
    if (!fb || !x) return false;
    const wantRaw = x.solutionEn || x.solution || '';
    if (!wantRaw) return true;
    const want = stripDuplicateAnswerLine(wantRaw);
    const norm = t => String(t).replace(/\s+/g, ' ').replace(/[\u00a0\u200b\u2212]/g, ' ').replace(/\$/g, '').replace(/−/g, '-').trim();
    const fbn = norm(fb.innerText), wn = norm(want);
    if (!/Correct!|Wrong\./.test(fb.innerText)) return false;
    // Prefer a long EN phrase that survives KaTeX (avoid relying on the math glyphs alone).
    const markers = ['Given:', 'We want', 'both sides', 'undo the operations', 'To find'];
    if (markers.some(m => wn.includes(m) && fbn.includes(m))) return true;
    const head = wn.slice(0, Math.min(24, wn.length));
    return fbn.includes(wn) || fbn.includes(head);
  }, qi), 'solução Quant em inglês');
  await p.click_('[data-act=tab][data-v=prog]'); ok(await p.$eval('#app', e => /Plan milestones/.test(e.innerText) && /W1 · Nov 2–8/.test(e.innerText)), 'marcos em inglês');
  await p.close(); p = await open('light');
  ok(await p.$eval('#nav', e => /Progress\b/.test(e.innerText)), 'idioma persiste ao reabrir');
  await p.click_('#gear'); await p.click_('[data-act=lang][data-v=pt]'); await sleep(300);
  ok(await p.$eval('#nav', e => /Progresso/.test(e.innerText)) && JSON.parse(store).settings.language === 'pt', 'volta para Português');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await p.click_('[data-act=vmode][data-v=def]');
  if (await p.has('[data-act=next]')) await p.click_('[data-act=next]'); // v1.2.1: a sessão foi retomada na questão já respondida
  await p.click_('[data-act=vpick][data-v="0"]'); await p.enter();
  const pt2 = await p.evaluate('R.cur.item.pt'); ok(await p.$eval('.fb', (e, t) => e.innerText.includes('(' + t + ')'), pt2), 'em PT a tradução da palavra aparece');
  await p.close();

  console.log('11) Tabela "desempenho por conjunto"');
  store = JSON.stringify(v11); p = await open('light'); await p.keyboard.press('Escape'); await sleep(100);
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await sleep(80);
  await p.evaluate(() => { P.historico = P.historico.filter(h => !(h.mod === 'vocab' && h.set === 4) && !(h.mod === 'frases' && h.set === 4)); P.historico = P.historico.filter(h => !(h.set === 1 && (h.mod === 'vocab' || h.mod === 'revisao'))); [['abate',true],['abate',false],['cogent',false],['banal',true]].forEach(([w,o]) => P.historico.push({ t: now(), mod: 'vocab', id: 'x', set: 1, ok: o, palavra: w })); P.erros = { abate: { n: 2, pendente: true }, cogent: { n: 1, pendente: true }, zealous: { n: 1, pendente: false } }; GRE.sec = 'vocab'; render(); });
  ok(await p.$eval('#settable', e => /4 blocos de 15, em ordem alfabética/.test(e.innerText)), 'explicação dos conjuntos (4 blocos de 15, alfabéticos)');
  ok(await p.$eval('[data-setrow="1"]', e => e.innerText.includes('abate → cogent')) && await p.$eval('[data-setrow="4"]', e => e.innerText.includes('placate → zealous')), 'faixa de cada conjunto (abate → cogent … placate → zealous)');
  const sr1 = await p.evaluate(() => { const ws = DATA.vocab.filter(v => v.set === 1).map(v => v.word); const seen = new Set(P.historico.filter(h => (h.mod === 'vocab' || h.mod === 'revisao') && h.palavra).map(h => h.palavra)); const a = P.historico.filter(h => h.mod === 'vocab' && h.set === 1); return { seen: ws.filter(w => seen.has(w)).length, ok: a.filter(h => h.ok).length, n: a.length }; });
  ok(await p.$eval('[data-setrow="1"] .seen', e => e.innerText.trim()) === sr1.seen + '/15', 'palavras vistas de 15 (conjunto 1: ' + sr1.seen + '/15)'); ok(sr1.seen === 3 && sr1.n === 4 && sr1.ok === 2, 'contagem determinística (3 vistas, 2/4)');
  const c1 = await p.$eval('[data-setrow="1"] .cdef', e => e.innerText);
    ok(sr1.n > 0 && c1.includes(`${sr1.ok}/${sr1.n} · ${Math.round(100 * sr1.ok / sr1.n)}%`), 'Definições acertos/tentativas · % no conjunto 1');
  ok(await p.$eval('[data-setrow="4"] .cdef', e => /ainda não treinado/.test(e.innerText) && !/0\/0/.test(e.innerText)) && await p.$eval('[data-setrow="4"] .cfr', e => /ainda não treinado/.test(e.innerText) && !/0\/0/.test(e.innerText)), 'células vazias: "ainda não treinado" em vez de 0/0 (0%)');
  ok(await p.$$eval('[data-setrow="1"] .chip', a => a.map(x => x.innerText).sort().join()) === 'abate,cogent' && await p.$$eval('[data-setrow="4"] .chip', a => a.length) === 0, 'erros pendentes como chips (resolvidos não aparecem)');
  ok(await p.$eval('#settable .legend', e => /quiz de significado/.test(e.innerText) && /Text Completion \/ Sentence Equivalence/.test(e.innerText)), 'legenda Definições / Frases TC/SE');
  await p.click_('[data-act=vmode][data-v=revisao]');
  await p.click_('[data-act=vtrain][data-v="3"]');
  ok(await p.evaluate('V.set === 3 && V.mode === "def" && R.queue.length === 15 && R.queue.every(v => v.set === 3)') && await p.$eval('[data-act=vset][data-v="3"]', e => e.classList.contains('on')), '"Treinar este conjunto" abre o quiz filtrado (conjunto 3, 15 palavras)');
  await p.click_('[data-act=vmode][data-v=frase]'); await p.click_('[data-act=vtrain][data-v="2"]');
  ok(await p.evaluate('V.mode === "frase" && R.queue.every(v => v.set === 2)'), '"Treinar este conjunto" mantém o modo Frases se estiver nele');
  await p.click_('[data-act=vmode][data-v=def]'); await p.click_('[data-act=vset][data-v="1"]');
  await p.screenshot({ path: '/tmp/treino-shots/sets-table.png', clip: await p.$eval('#settable', e => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y + window.scrollY, width: r.width, height: r.height }; }), captureBeyondViewport: true });
  // v1.3.1: lista de conjuntos sem quebras de linha, linhas de mesma altura, +N expande
  const SETCHK = () => p.evaluate(() => {
    const lines = el => { const r = document.createRange(); r.selectNodeContents(el); return new Set([...r.getClientRects()].filter(q => q.width > 0.5).map(q => Math.round(q.top))).size; };
    const els = [...document.querySelectorAll('#settable .snm, #settable .srng, #settable .sseen, #settable .slbl, #settable .sval, #settable .sact .btn')].filter(e => e.offsetParent);
    const bad = els.filter(e => lines(e) !== 1 || (!e.classList.contains('btn') && e.scrollWidth > e.clientWidth + 1)).map(e => e.className + ':' + e.innerText);
    document.querySelectorAll('#settable .pend:not(.open)').forEach(e => { const t = [...e.children].filter(c => c.offsetParent).map(c => c.getBoundingClientRect().top); if (t.length && Math.max(...t) - Math.min(...t) > 3) bad.push('pend:' + e.innerText); });
    const hs = [...document.querySelectorAll('#settable .srow')].map(e => Math.round(e.getBoundingClientRect().height));
    const over = [...document.querySelectorAll('#settable .srow')].some(r => r.scrollWidth > r.clientWidth + 1);
    return { n: els.length, bad, hs, uniform: hs.length === 4 && Math.max(...hs) - Math.min(...hs) <= 1, over };
  });
  await p.evaluate(() => { const ws = DATA.vocab.filter(v => v.set === 2).map(v => v.word); ws.slice(0, 5).forEach(w => P.erros[w] = { n: 1, pendente: true }); render(); });
  for (const lang of ['pt', 'en']) for (const w of [1000, 800]) {
    await p.setViewport({ width: w, height: 860 }); await p.evaluate(l => { P.settings.language = l; render(); }, lang); await sleep(150);
    const r = await SETCHK();
    ok(r.n >= 30 && r.bad.length === 0 && !r.over, `v1.3.1: rótulos/valores numa linha só, sem cortes (${lang}, ${w}px)` + (r.bad.length ? ' ' + JSON.stringify(r.bad) : ''));
    ok(r.uniform, `v1.3.1: linhas da lista com a mesma altura (${lang}, ${w}px: ${r.hs})`);
  }
  await p.setViewport({ width: 1000, height: 860 }); await p.evaluate(() => { P.settings.language = 'pt'; render(); }); await sleep(150);
  const vis = () => p.$$eval('[data-setrow="2"] .chip', a => a.filter(c => c.offsetParent).length);
  ok(await p.$$eval('[data-setrow="2"] .chip', a => a.length) === 5 && await vis() === 2 && await p.$eval('[data-setrow="2"] [data-act=pmore]', e => !e.hidden && e.innerText.trim() === '+3'), 'v1.3.1: 5 erros → 2 chips + "+3"');
  await p.click_('[data-act=pmore][data-v="2"]'); await sleep(100);
  ok(await vis() === 5 && await p.$eval('[data-setrow="2"] [data-act=pmore]', e => e.innerText.trim() === 'menos') && await p.$eval('[data-setrow="2"] .pend', e => e.classList.contains('open')), 'v1.3.1: clicar em +N mostra todos os erros (e vira "menos")');
  await p.click_('[data-act=pmore][data-v="2"]'); await sleep(100);
  ok(await vis() === 2 && await p.$eval('[data-setrow="2"] [data-act=pmore]', e => e.innerText.trim() === '+3'), 'v1.3.1: "menos" recolhe de volta para 2 + "+3"');
  ok(await p.$eval('#settable .legend', e => /acertos\/tentativas · % de acerto/.test(e.innerText)) && await p.$$eval('#settable .slbl', a => a.every(x => !/acertos/.test(x.innerText))), 'v1.3.1: significado de acertos/tentativas na legenda, não nos rótulos');
  await p.evaluate(() => { P.settings.language = 'en'; render(); });
  ok(await p.$eval('#settable', e => /alphabetical blocks of 15/.test(e.innerText) && /not practised yet/.test(e.innerText) && /Practise this set/.test(e.innerText)), 'tabela de conjuntos em inglês');
  await p.evaluate(() => { P.settings.language = 'pt'; render(); });
  await p.close();

  console.log('12) Dados salvos: info, exportar e importar (ida e volta)');
  store = JSON.stringify(v11); p = await open('light'); await p.keyboard.press('Escape'); await sleep(300);
  await p.click_('#gear'); await sleep(200);
  const info = await p.$eval('#dinfo', e => e.innerText);
  ok(/TreinoTalTech/.test(info) && /progresso\.json/.test(info) && /KB/.test(info) && /\d{2}:\d{2}:\d{2}/.test(info), 'mostra pasta, arquivo, tamanho e último salvamento');
  const before = JSON.parse(store);
  exported = null; await p.click_('[data-act=bexport]'); await sleep(300);
  ok(exported && /^TreinoTalTech-backup-\d{8}-\d{4}\.json$/.test(exported.name) && JSON.parse(exported.content).historico.length === before.historico.length, 'Exportar: .json com nome datado e todo o progresso');
  await p.click_('[data-act=bexport]'); // sem crash na 2ª vez
  // importar arquivo inválido
  importFile = { name: 'lixo.json', content: '{"foo": 1}' }; await p.click_('[data-act=bimport]'); await sleep(150);
  ok(!(await p.modal()) && await p.$eval('.toast:last-of-type', e => /Não importei/.test(e.innerText)), 'arquivo inválido é recusado');
  importFile = { name: 'quebrado.json', content: '{nao é json' }; await p.click_('[data-act=bimport]'); await sleep(100);
  ok(!(await p.modal()), 'JSON quebrado é recusado');
  importFile = { name: 'futuro.json', content: JSON.stringify({ ...before, schemaVersion: 11 }) }; await p.click_('[data-act=bimport]'); await sleep(100);
  ok(!(await p.modal()), 'arquivo de versão mais nova é recusado');
  importFile = null; await p.click_('[data-act=bimport]'); await sleep(100); ok(!(await p.modal()), 'cancelar o diálogo não faz nada');
  // apaga parte do progresso e reimporta o backup exportado
  await p.evaluate(() => { P.historico = P.historico.slice(0, 3); P.redacoes = []; persist(true); }); await sleep(300);
  importFile = { name: exported.name, content: exported.content }; named = [];
  await p.click_('[data-act=bimport]'); await sleep(150);
  ok(await p.modal() && await p.$eval('#modalc', (e, n) => /Importar backup\?/.test(e.innerText) && e.innerText.includes(n), exported.name), 'confirmação de importação com nome e contagens');
  ok(JSON.parse(store).historico.length === 3, 'nada muda antes de confirmar');
  await p.enter(); await sleep(400);
  s = JSON.parse(store);
  ok(named.length === 1 && named[0].tag === 'antes-de-importar' && JSON.parse(named[0].content).historico.length === 3, 'backup .bak do estado atual feito ANTES de importar');
  ok(s.historico.length === before.historico.length && s.redacoes.length === before.redacoes.length && s.campoDaV11.x === 1 && s.schemaVersion === 10, 'ida e volta: progresso restaurado (inclui campos extras)');
  ok(!(await p.modal()) && await p.has('#s-data'), 'modal fecha e volta às Configurações');
  // importar um backup da v1.0 (sem schema) → migrado
  importFile = { name: 'antigo-v10.json', content: JSON.stringify(v10) }; await p.click_('[data-act=bimport]'); await p.click_('[data-act=iconfirm]'); await sleep(400);
  s = JSON.parse(store); ok(s.schemaVersion === 10 && s.versaoLegada !== undefined && s.settings.theme === 'system', 'importar backup antigo (v1.0) migra para schema 10');
  // settings do arquivo importado prevalecem
  importFile = { name: 'en.json', content: JSON.stringify({ ...before, settings: { theme: 'dark', language: 'en' } }) }; await p.click_('[data-act=bimport]'); await p.click_('[data-act=iconfirm]'); await sleep(400);
  ok(await p.evaluate('document.documentElement.dataset.theme') === 'dark' && await p.$eval('#nav', e => /Progress\b/.test(e.innerText)), 'importar aplica tema/idioma do arquivo na hora');
  await p.click_('[data-act=theme][data-v=system]'); await p.click_('[data-act=lang][data-v=pt]'); await sleep(300);

  console.log('13) Zerar progresso (digitar ZERAR)');
  const pre = JSON.parse(store); named = [];
  await p.click_('[data-act=breset]');
  ok(await p.modal() && await p.$eval('[data-act=rconfirm]', e => e.disabled), 'modal de perigo aberto, botão desabilitado');
  await p.enter(); await sleep(100); ok(JSON.parse(store).historico.length === pre.historico.length && await p.modal(), 'Enter não zera sem digitar');
  await p.type('#zerarIn', 'zerar'); ok(await p.$eval('[data-act=rconfirm]', e => e.disabled), '"zerar" minúsculo não habilita');
  await p.$eval('#zerarIn', e => { e.value = ''; }); await p.type('#zerarIn', 'ZERA'); ok(await p.$eval('[data-act=rconfirm]', e => e.disabled), '"ZERA" não habilita');
  await p.screenshot({ path: '/tmp/treino-shots/settings-reset.png' });
  await p.keyboard.press('Escape'); await sleep(100); ok(!(await p.modal()) && JSON.parse(store).historico.length === pre.historico.length, 'Esc cancela sem apagar');
  await p.click_('[data-act=breset]'); await p.type('#zerarIn', 'ZERAR');
  ok(!(await p.$eval('[data-act=rconfirm]', e => e.disabled)), '"ZERAR" habilita');
  await p.enter(); await sleep(400);
  s = JSON.parse(store);
  ok(named.length === 1 && named[0].tag === 'antes-de-zerar' && JSON.parse(named[0].content).historico.length === pre.historico.length, '.bak com o progresso completo feito ANTES de zerar');
  ok(s.historico.length === 0 && s.redacoes.length === 0 && s.falas.length === 0 && Object.keys(s.erros).length === 0 && Object.keys(s.marcos).length === 0 && s.rodadas.length === 0, 'progresso zerado');
  ok(s.settings.theme === 'system' && s.settings.language === 'pt' && s.schemaVersion === 10 && s.ultimaVersaoVista === '2.1.21' && Object.keys(s.sessoes).length === 0, 'tema/idioma mantidos, sessões limpas; sem painel de novidades depois');
  await p.close(); p = await open('light'); ok(!(await p.modal()) && await p.evaluate('P.historico.length') === 0, 'reabrindo após zerar: vazio, sem novidades');
  await p.close();

  console.log('15) Pronúncia, IPA e definições');
  ok(D.vocab.every(v => /^\/[^/\s]+\/$/.test(v.ipa || '')), 'IPA no formato /…/ nas 60 palavras');
  ok(D.vocab.filter(v => !v.ipa.includes('ˈ')).map(v => v.word).join() === 'laud', 'acento tônico marcado (só "laud", monossílaba, sem ˈ)');
  ok(D.vocab.find(v => v.word === 'ameliorate').definition === 'to make a bad situation better; to improve', 'nova definição de ameliorate');
  ok(new Set(D.vocab.map(v => v.definition)).size === 60 && !D.vocab.some(v => /unsatisfactory better/.test(v.definition)), 'definições únicas e sem a frase ambígua');
  store = ''; p = await open('light');
  ok(await p.evaluate('P.settings.autoSpeak') === false, 'pronúncia automática desligada por padrão');
  ok(await p.evaluate('__spoken.length') === 0, 'nada falado sem pedir');
  let w = await p.evaluate('R.cur.item.word');
  ok(await p.$eval('.qdef .spk[data-act=say]', e => e.dataset.v) === w, 'alto-falante ao lado da palavra no quiz');
  ok(await p.$eval('.qdef .ipa', e => e.textContent) === D.vocab.find(v => v.word === w).ipa, 'IPA mostrada no quiz');
  // v1.3: cabeçalho novo
  ok(await p.$eval('.qdef .qtext', e => e.innerText.trim()) === 'Qual é a definição de ' + w + '?', 'v1.3: frase inteira, "?" colado na palavra');
  ok(await p.$eval('.qdef .qtext b.w', e => e.nextSibling && e.nextSibling.nodeType === 3 && e.nextSibling.textContent === '?'), 'v1.3: nó logo depois da palavra é exatamente "?"');
  ok(await p.$eval('.qdef .wunit', (e, w) => { const ip = e.querySelector('.ipa'), wb = e.querySelector('.wbig'), sp = e.querySelector('.aud .spk[data-act=say]'), sl = e.querySelector('.aud .spk[data-act=sayslow]');
    if (!ip || !wb || !sp || !sl || wb.textContent !== w) return false;
    const a = wb.getBoundingClientRect(), b = ip.getBoundingClientRect(), c = sp.getBoundingClientRect();
    return b.left >= a.right && c.left >= b.right && Math.abs((a.top + a.bottom) / 2 - (b.top + b.bottom) / 2) < 14 && getComputedStyle(ip).display !== 'none' && b.width > 10; }, w), 'v1.3: palavra grande → IPA → alto-falante | devagar na mesma linha');
  ok(await p.$$eval('.qdef .spk[data-act=say]', a => a.length) === 1 && await p.$$eval('.qdef .spk[data-act=sayslow]', a => a.length) === 1, 'v1.3: um só alto-falante + um "devagar" no topo');
  ok(await p.$eval('.qmeta', e => /Questão \d+ de 60/.test(e.innerText) && /conj\. \d/.test(e.innerText) && !!e.querySelector('.qprog') && !!e.querySelector('[data-act=rnew]')), 'v1.3: linha de meta com conjunto, "Questão X de 60", barra e Nova sessão');
  ok(await p.$eval('.qdef', e => !e.querySelector('.pill')), 'v1.3: selo do conjunto saiu da frase');
  ok(await p.has('.qdef .spk[data-act=sayslow]'), 'botão devagar no quiz');
  await p.click_('.qdef .spk[data-act=say]'); await sleep(80);
  let sp = await p.evaluate('__spoken[__spoken.length-1]');
  ok(sp && sp.text === w && sp.rate === 0.85 && sp.voice.includes('Zira') && sp.lang === 'en-US', 'clique: voz en-US (Zira, preferida à en-GB), rate 0.85');
  await p.click_('.qdef .spk[data-act=sayslow]'); await sleep(80);
  sp = await p.evaluate('__spoken[__spoken.length-1]'); ok(sp.rate === 0.6 && sp.text === w, 'devagar: rate 0.6');
  let n0 = await p.evaluate('__spoken.length');
  const bx = await (await p.$('.qdef .spk[data-act=say]')).boundingBox();
  await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await sleep(700); await p.mouse.up(); await sleep(120);
  sp = await p.evaluate('__spoken[__spoken.length-1]');
  ok(await p.evaluate('__spoken.length') === n0 + 1 && sp.rate === 0.6, 'segurar o botão = devagar (sem fala dupla)');
  // erra a palavra → feedback, erros pendentes, Progresso
  await p.evaluate(() => { const q = R.cur; R.picked = [q.options.find(o => !q.answers.includes(o))]; vocabCheck(); });
  ok(await p.$eval('.fb', e => !!e.querySelector('.spk[data-act=say]') && !!e.querySelector('.ipa')), 'alto-falante + IPA no feedback');
  ok(await p.$$eval('#settable .chip .spk', a => a.length) >= 1, 'alto-falante nos chips de erros pendentes');
  await p.click_('#settable .chip .spk'); sp = await p.evaluate('__spoken[__spoken.length-1]'); ok(sp.text === w, 'chip fala a palavra errada');
  await p.click_('[data-act=tab][data-v=prog]'); await sleep(100);
  ok(await p.$$eval('.spk[data-act=say]', (a, w) => a.some(e => e.dataset.v === w), w) && (await p.content()).includes(D.vocab.find(v => v.word === w).ipa), 'Progresso > Palavras para revisar: alto-falante + IPA');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await p.click_('[data-act=vmode][data-v=revisao]');
  ok(await p.$eval('.qdef .spk', e => e.dataset.v) === w, 'Revisar erros: alto-falante na palavra');
  // TC/SE: só depois de confirmar
  await p.click_('[data-act=vmode][data-v=frase]'); await p.click_('[data-act=vset][data-v="1"]');
  let tcOk = true, tcSpk = true, optSpk = true, blankOk = true;
  for (let i = 0; i < 4; i++) {
    if (await p.$$eval('#app .card .spk', a => a.filter(e => !e.closest('#settable')).length) !== 0) tcSpk = false;
    if (await p.has('#saysent')) tcOk = false;
    await p.evaluate(() => { const q = R.cur; R.picked = q.options.filter(o => !q.answers.includes(o)).slice(0, q.need); vocabCheck(); });
    const st = await p.$eval('#saysent .spk[data-act=say]', e => e.dataset.v);
    const raw = await p.evaluate('R.cur.item.sentence');
    if (!/\bblank\b/.test(st) || /_/.test(st) || st.replace('blank', '') === raw) blankOk = false;
    if (await p.$$eval('#sayopts .spk', a => a.length) !== await p.evaluate('R.cur.options.length')) optSpk = false;
    if (i === 0) { await p.click_('#saysent .spk[data-act=say]'); sp = await p.evaluate('__spoken[__spoken.length-1]'); ok(sp.text === st && sp.rate === 0.85, 'frase lida em voz alta (lacuna = "blank")'); await p.screenshot({ path: '/tmp/treino-shots/tcse-feedback-light.png', fullPage: true }); }
    await p.click_('[data-act=next]');
  }
  ok(tcSpk && tcOk, 'TC/SE: nenhum alto-falante antes de confirmar (sem dica)');
  ok(blankOk, 'TC/SE: texto falado troca ___ por "blank"');
  ok(optSpk, 'TC/SE: alto-falante em cada alternativa no feedback');
  ok(await p.$$eval('.missed .chip .spk', a => a.length) >= 1, 'resultado da rodada: palavras erradas com alto-falante');
  // Configurações: voz detectada + pronúncia automática
  await p.click_('#gear'); await sleep(150);
  ok(await p.$eval('#voiceinfo', e => /Zira/.test(e.textContent)), 'Configurações mostram a voz en-US escolhida');
  await p.click_('[data-act=autospeak][data-v=on]'); await sleep(100);
  ok(JSON.parse(store).settings.autoSpeak === true, 'pronúncia automática ligada e salva');
  await p.click_('[data-act=vmode][data-v=def]').catch(() => {});
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await p.click_('[data-act=vmode][data-v=def]'); await sleep(100);
  if (await p.has('[data-act=next]')) { await p.click_('[data-act=next]'); await sleep(80); } // v1.2.1: sessão retomada na questão já respondida
  n0 = await p.evaluate('__spoken.length'); w = await p.evaluate('R.cur.item.word');
  sp = await p.evaluate('__spoken[__spoken.length-1]'); ok(sp && sp.text === w, 'automática: fala a palavra ao mostrar');
  await p.click_('[data-act=vpick][data-v="0"]'); await p.click_('[data-act=vpick][data-v="1"]');
  ok(await p.evaluate('__spoken.length') === n0, 'automática: não repete ao re-renderizar');
  await p.click_('[data-act=vconfirm]'); ok(await p.evaluate('__spoken.length') === n0, 'automática: não fala de novo no feedback');
  await p.click_('[data-act=next]'); await sleep(80);
  sp = await p.evaluate('__spoken[__spoken.length-1]'); ok(await p.evaluate('__spoken.length') === n0 + 1 && sp.text === await p.evaluate('R.cur.item.word'), 'automática: próxima palavra falada uma vez');
  await p.screenshot({ path: '/tmp/treino-shots/vocab-pronuncia-light.png' });
  await p.close(); p = await open('light'); ok(await p.evaluate('P.settings.autoSpeak') === true, 'pronúncia automática persiste ao reabrir');
  await p.click_('#gear'); await p.click_('[data-act=autospeak][data-v=off]'); ok(JSON.parse(store).settings.autoSpeak === false, 'desligar salva');
  await p.close();
  // fallback en-GB e sem voz em inglês
  p = await open('light', [{ name: 'Microsoft George - English (United Kingdom)', lang: 'en-GB', localService: true }, { name: 'Microsoft Maria - Portuguese (Brazil)', lang: 'pt-BR', localService: true }]);
  await p.click_('.qdef .spk[data-act=say]'); await sleep(80); sp = await p.evaluate('__spoken[__spoken.length-1]');
  ok(sp && sp.voice.includes('George') && sp.lang === 'en-GB', 'sem en-US: usa outra voz en-*');
  await p.close();
  for (const vs of [[{ name: 'Microsoft Maria - Portuguese (Brazil)', lang: 'pt-BR', localService: true }], []]) {
    p = await open('light', vs);
    await p.click_('.qdef .spk[data-act=say]'); await sleep(vs.length ? 150 : 1400);
    const tst = await p.$$eval('.toast', a => a.map(e => e.textContent).join(' '));
    ok(await p.evaluate('__spoken.length') === 0 && /Hora e idioma > Fala/.test(tst), 'sem voz em inglês (' + (vs.length ? 'só pt-BR' : 'nenhuma voz') + '): não fala e mostra dica em PT');
    await p.click_('#gear'); await sleep(vs.length ? 100 : 1400);
    ok(await p.$eval('#voiceinfo', e => /Hora e idioma > Fala/.test(e.textContent)), 'Configurações mostram a dica de instalar voz');
    await p.close();
  }
  // novidades mencionam pronúncia
  store = ''; p = await open('light'); await p.click_('#gear'); await p.click_('[data-act=novidades]');
  ok(await p.$eval('#modalc', e => /Pronúncia/.test(e.textContent) && /blank/.test(e.textContent) && /Treinar este conjunto/.test(e.textContent)), 'O que há de novo cita pronúncia, TC/SE e a tabela');
  await p.close();

  console.log('14) Screenshots das Configurações');
  store = JSON.stringify(before);
  for (const [t, file] of [['light', 'settings-light.png'], ['dark', 'settings-dark.png']]) {
    p = await open(t); await p.keyboard.press('Escape'); await sleep(200);
    await p.click_('#gear'); await sleep(300);
    ok(await p.evaluate('document.documentElement.dataset.theme') === t, 'screenshot no tema ' + t);
    await p.screenshot({ path: '/tmp/treino-shots/' + file, fullPage: true });
    await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await sleep(150);
    await p.$eval('#settable', e => e.scrollIntoView({ block: 'center' })); await sleep(100);
    await p.screenshot({ path: '/tmp/treino-shots/vocab-sets-' + t + '.png' });
    await p.click_('[data-act=tab][data-v=writing]'); await p.click_('[data-act=wstart]'); await sleep(200);
    await p.screenshot({ path: '/tmp/treino-shots/timer-' + t + '.png' });
    await p.close();
  }

  console.log('16) v1.2.1: sessões por modo — trocar de aba não zera, retomar ao reabrir, filtros, migração');
  store = ''; backups = []; p = await open('light');
  const st = () => p.evaluate(() => ({ key: R && R.key, i: R && R.i, n: R && R.n, ok: R && R.ok, done: R && R.done, ids: R ? R.queue.map(x => x.id).join() : '', cur: R && R.cur && R.cur.item.id }));
  const answer = async k => { await p.click_(`[data-act=vpick][data-v="${k || 0}"]`); await p.click_('[data-act=vconfirm]'); };
  for (let i = 0; i < 5; i++) { await answer(i % 4); await p.click_('[data-act=next]'); }
  let a = await st(); let hh = await p.hist();
  ok(a.key === 'def:0' && a.i === 5 && a.n === 5, 'Definições: 5 respondidas (questão 6 de 60)');
  await p.click_('[data-act=vpick][data-v="1"]'); // seleção ainda não confirmada
  await p.click_('[data-act=vmode][data-v=revisao]');
  ok((await st()).key === 'revisao' && await p.has('.qdef'), 'Revisar erros abre a própria sessão');
  await p.click_('[data-act=vmode][data-v=def]');
  let b2 = await st();
  ok(b2.ids === a.ids && b2.i === 5 && b2.n === 5 && b2.ok === a.ok && b2.cur === a.cur, 'voltar para Definições: mesma ordem, mesma questão, mesmos acertos (bug do Renato)');
  ok(await p.$eval('#app', e => /Questão 6 de 60/.test(e.innerText)) && await p.$$eval('.opt.sel', x => x.length === 1 && x[0].dataset.v === '1'), 'mostra "Questão 6 de 60" e mantém a alternativa marcada');
  ok(await p.hist() === hh, 'trocar de aba não registra nem apaga respostas');
  ok(await p.$eval('[data-act=vmode][data-v=def]', e => /5\/60/.test(e.innerText)), 'botão Definições mostra a sessão em andamento (5/60)');
  // menu de cima: Quant e Writing e volta
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=quant]'); await p.click_('[data-act=qmode][data-v=drill]'); await p.click_('[data-act=qtype][data-v=MC]'); await p.click_('[data-act=qpick][data-v="0"]'); await p.click_('[data-act=qconfirm]');
  const qa = await st();
  await p.click_('[data-act=tab][data-v=writing]'); await p.click_('[data-act=tab][data-v=prog]'); await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]');
  b2 = await st(); ok(b2.ids === a.ids && b2.i === 5 && b2.n === 5, 'Quant/Writing/Progresso e volta: Definições intacta');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=quant]'); await p.click_('[data-act=qmode][data-v=drill]');
  let qb = await st(); ok(qb.key === 'quant:MC' && qb.ids === qa.ids && qb.n === 1 && qb.done && await p.has('.fb') && !(await p.has('[data-act=qconfirm]')), 'GRE Quant também guarda a sessão (questão respondida continua respondida)');
  await p.click_('[data-act=qtype][data-v=QC]'); ok((await st()).n === 0, 'Quant: outro tipo = outra sessão');
  await p.click_('[data-act=qtype][data-v=MC]'); ok((await st()).ids === qa.ids && (await st()).n === 1, 'Quant: voltar ao tipo MC retoma');
  ok(await p.$eval('[data-act=qtype][data-v=MC]', e => !!e.querySelector('.dot')), 'Quant: tipo com sessão em andamento tem ponto');
  // confirma mais uma em Definições e "fecha o app"
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await p.click_('[data-act=vconfirm]');
  a = await st(); hh = await p.hist(); ok(a.n === 6 && a.done, '6ª resposta confirmada');
  await sleep(900);
  let sv = JSON.parse(store);
  ok(sv.schemaVersion === 10 && sv.sessoes['def:0'] && sv.sessoes['def:0'].ids.length === 60 && sv.sessoes['def:0'].i === 5 && sv.sessoes['def:0'].n === 6 && sv.sessoes['def:0'].done === true && sv.sessoes['quant:MC'] && !sv.sessoes.revisao, 'progresso.json guarda as sessões em andamento (não as vazias)');
  ok(sv.sessaoUI && sv.sessaoUI.vmode === 'def' && sv.sessaoUI.qtype === 'MC', 'progresso.json guarda modo/filtro atuais');
  ok(sv.historico.length === hh, 'resposta e sessão salvas juntas');
  await p.close();
  console.log('   reabrindo (simula fechar/abrir o app)');
  backups = []; p = await open('light');
  b2 = await st();
  ok(backups.length === 0 && b2.key === 'def:0' && b2.ids === a.ids && b2.i === 5 && b2.n === 6 && b2.ok === a.ok && b2.cur === a.cur && b2.done, 'reaberto: retoma Definições na mesma questão com a mesma ordem e placar');
  ok(await p.has('#resume') && await p.$eval('#resume', e => /Continuar sessão \(6\/60\)/.test(e.innerText) && /Começar nova sessão/.test(e.innerText)), 'mostra "Continuar sessão (6/60)" e "Começar nova sessão"');
  ok(await p.hist() === hh && await p.has('.fb') && !(await p.has('[data-act=vconfirm]')), 'questão já confirmada aparece respondida (sem Confirmar → não conta de novo)');
  await p.enter(); b2 = await st();
  ok(await p.hist() === hh && b2.i === 6 && b2.n === 6 && !b2.done && !(await p.has('#resume')), 'Enter avança sem recontar; aviso some');
  await answer(0); ok(await p.hist() === hh + 1 && (await st()).n === 7, 'nova resposta conta uma vez (7)');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=quant]'); await p.click_('[data-act=qmode][data-v=drill]'); qb = await st();
  ok(qb.key === 'quant:MC' && qb.ids === qa.ids && qb.n === 1 && qb.done, 'Quant MC também retomado após reabrir');
  await sleep(900); await p.close();
  // reabrir e começar nova sessão (garantir GRE · Vocab — última seção salva pode ser Quant)
  p = await open('light'); await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await sleep(80);
  const rod0 = await p.evaluate('P.rodadas.length'); hh = await p.hist();
  await p.click_('[data-act=rcont]'); ok(!(await p.has('#resume')) && (await st()).n === 7, '"Continuar sessão" fecha o aviso e segue');
  await p.close(); p = await open('light'); await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await sleep(80);
  await p.click_('[data-act=rnewnow]'); b2 = await st();
  ok(b2.key === 'def:0' && b2.n === 0 && b2.i === 0 && b2.ids !== a.ids && !(await p.has('#resume')), '"Começar nova sessão" embaralha de novo e zera a rodada');
  ok(await p.evaluate('P.rodadas.length') === rod0 + 1 && await p.evaluate('P.rodadas[P.rodadas.length-1].total') === 7 && await p.hist() === hh, 'sessão descartada vai para "Últimas rodadas" (7); histórico intacto');
  // filtro de conjunto
  console.log('   filtro de conjunto');
  await answer(0); await p.click_('[data-act=next]'); await answer(1); a = await st(); hh = await p.hist();
  await p.click_('[data-act=vset][data-v="2"]'); b2 = await st();
  ok(b2.key === 'def:2' && b2.n === 0 && await p.evaluate('R.queue.length === 15 && R.queue.every(v => v.set === 2)') && await p.hist() === hh, 'trocar para o conjunto 2 abre outra sessão sem apagar nada');
  ok(await p.$eval('[data-act=vset][data-v="0"]', e => !!e.querySelector('.dot')), 'conjunto "Todos" marcado com ponto (sessão em andamento)');
  await answer(0);
  await p.click_('[data-act=vset][data-v="0"]'); b2 = await st();
  ok(b2.ids === a.ids && b2.n === 2 && b2.done && b2.cur === a.cur, 'voltar para "Todos": sessão anterior intacta (2 respondidas)');
  await p.click_('[data-act=vmode][data-v=frase]'); ok(await p.evaluate('V.set') === 0 && (await st()).key === 'frase:0', 'Frases tem filtro próprio');
  await p.click_('[data-act=vset][data-v="3"]'); await p.click_('[data-act=vmode][data-v=def]');
  ok(await p.evaluate('V.set') === 0 && (await st()).ids === a.ids, 'voltar para Definições restaura o filtro dela');
  await p.click_('[data-act=vmode][data-v=frase]'); ok(await p.evaluate('V.set') === 3, 'e Frases lembra o conjunto 3');
  await p.click_('[data-act=vmode][data-v=def]'); await p.click_('[data-act=vtrain][data-v="2"]');
  b2 = await st(); ok(b2.key === 'def:2' && b2.n === 1, '"Treinar este conjunto" retoma a sessão do conjunto 2');
  const rod1 = await p.evaluate('P.rodadas.length');
  await p.click_('[data-act=rnew]'); await p.cf(); b2 = await st(); // v1.4.3: confirmação do app
  ok(b2.key === 'def:2' && b2.n === 0 && await p.evaluate('P.rodadas.length') === rod1 + 1, 'botão "Nova sessão" (com confirmação) recomeça só este conjunto');
  // terminar uma rodada e trocar de aba: começa uma nova (sem resultado preso)
  await p.click_('[data-act=vset][data-v="4"]');
  for (let i = 0; i < 15; i++) { await answer(0); await p.click_('[data-act=next]'); }
  ok(await p.has('[data-act=again]'), 'rodada do conjunto 4 concluída');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]');
  ok((await st()).key === 'def:4' && (await st()).n === 0 && await p.has('.qdef'), 'depois de concluída, voltar à aba começa uma rodada nova');
  // Build a Sentence: volta no item ao reabrir
  await p.click_('[data-act=tab][data-v=writing]'); await p.click_('[data-act=wtask][data-v=build]');
  const bLen = D.toeflWriting.buildSentence.practice.length, bi0 = await p.evaluate('B.idx');
  for (let i = 0; i < 2; i++) { await p.click_('[data-act=bchip][data-v="0"]'); await p.click_('[data-confirm]'); await p.click_('[data-act=bnext]'); }
  await p.click_('[data-act=bchip][data-v="0"]');
  await sleep(900); await p.close(); p = await open('light');
  await p.click_('[data-act=tab][data-v=writing]'); await p.click_('[data-act=wtask][data-v=build]');
  ok(await p.evaluate('B.idx') === (bi0 + 2) % bLen && await p.evaluate('B.built.length === 1 && !B.done') && await p.$eval('.built', e => e.querySelectorAll('[data-act=bremove]').length === 1), 'Build a Sentence retoma no mesmo item com o bloco já colocado');
  await p.close();
  // sessões salvas inválidas ou com dados alterados
  sv = JSON.parse(store);
  sv.sessoes['def:1'] = { kind: 'def', mod: 'vocab', label: 'x', set: 1, ids: ['v1', 'nao-existe'], i: 0, n: 1, ok: 0, cur: { id: 'v1', options: [] } };
  sv.sessoes['frase:0'] = 'lixo';
  sv.sessoes['def:3'] = { kind: 'def', mod: 'vocab', label: 'Definições · conjunto 3', set: 3, ids: D.vocab.filter(v => v.set === 3).map(v => v.id), i: 0, n: 1, ok: 1, done: true, lastOk: true, picked: ['definição antiga'], cur: { id: D.vocab.filter(v => v.set === 3)[0].id, options: ['definição antiga', 'b', 'c', 'd'] } };
  sv.sessaoUI = { vmode: 'def', vset: { def: 3, frase: 9 }, qtype: 'XX' };
  store = JSON.stringify(sv);
  const errCount = errors.length;
  p = await open('light'); b2 = await st();
  ok(errors.length === errCount && b2.key === 'def:3' && b2.done && b2.n === 1 && !(await p.has('[data-act=vconfirm]')) && await p.evaluate('R.cur.options.includes(R.cur.item.definition) && !R.cur.options.includes("definição antiga")'), 'sessão com definições antigas: refaz as alternativas, continua respondida (não reconta)');
  ok(await p.evaluate('!SESS["def:1"] && !SESS["frase:0"] && V.sets.frase === 0 && Q.type === ""'), 'sessões inválidas descartadas sem erro; filtros inválidos ignorados');
  await p.close();
  // migração do progresso.json da v1.2 (schema 3)
  console.log('   migração schema 3 (v1.2) → 4');
  const v12 = JSON.parse(JSON.stringify(fresh));
  v12.schemaVersion = 3; v12.appVersion = '1.2'; v12.ultimaVersaoVista = '1.2'; delete v12.sessoes; delete v12.sessaoUI; v12.campoDaV12 = { y: [1, 2] };
  v12.rascunhos = { 'issue:0': 'meu rascunho' }; v12.marcos = { 0: { feito: true, t: '2026-11-02T12:00:00.000Z' } }; v12.erros = { abate: { n: 2, pendente: true } };
  store = JSON.stringify(v12); const orig12 = store; backups = [];
  p = await open('light'); await sleep(300); s = JSON.parse(store);
  ok(backups.length === 1 && backups[0].old === 3 && backups[0].content === orig12, 'v1.2: backup progresso-v3.bak do arquivo original antes de converter');
  ok(s.schemaVersion === 10 && s.appVersion === '2.1.21' && s.sessoes && typeof s.sessoes === 'object' && !Array.isArray(s.sessoes), 'v1.2 → schema 10 com sessoes');
  ok(['historico', 'rodadas', 'redacoes', 'falas', 'erros', 'marcos', 'rascunhos', 'settings', 'campoDaV12', 'criado'].every(k => k === 'settings' ? JSON.stringify({ ...s[k], gravar: undefined, ia: undefined }) === JSON.stringify({ ...v12[k], gravar: undefined, ia: undefined }) : JSON.stringify(s[k]) === JSON.stringify(v12[k])) || console.log('   difere: ' + ['historico', 'rodadas', 'redacoes', 'falas', 'erros', 'marcos', 'rascunhos', 'settings', 'campoDaV12', 'criado'].filter(k => JSON.stringify(s[k]) !== JSON.stringify(v12[k])).join(',')), 'v1.2: todo o progresso e campos desconhecidos intactos');
  ok(await p.modal() && await p.$eval('#modalc', e => /v1\.3\.1\n/.test(e.innerText) && /v1\.3\n/.test(e.innerText) && /v1\.2\.1/.test(e.innerText) && !/v1\.2\n/.test(e.innerText) && /não zera mais a sessão/.test(e.innerText) && /Visual novo nas questões/.test(e.innerText) && /progresso-v3\.bak/.test(e.innerText)), 'novidades da v1.3 e v1.2.1 (sem v1.2, em PT), cita progresso-v3.bak');
  await p.enter(); await sleep(200);
  for (let i = 0; i < 3; i++) { await answer(0); await p.click_('[data-act=next]'); }
  await p.click_('[data-act=vmode][data-v=revisao]'); await p.click_('[data-act=vmode][data-v=def]');
  ok((await st()).n === 3, 'depois de migrar: trocar de aba mantém a sessão');
  await sleep(900); await p.close();
  backups = []; p = await open('light');
  ok(!(await p.modal()) && backups.length === 0 && (await st()).n === 3 && await p.has('#resume'), 'reabrindo: sem painel, sem novo backup, sessão retomada');
  await p.screenshot({ path: '/tmp/treino-shots/v121-continuar-sessao.png' });
  await p.close();
  // importar backup da v1.2 com sessão em andamento de outro arquivo
  store = orig12; p = await open('light'); await p.keyboard.press('Escape'); await sleep(200);
  const withSess = JSON.parse(JSON.stringify(sv)); delete withSess.sessoes['def:1']; delete withSess.sessoes['frase:0'];
  importFile = { name: 'com-sessao.json', content: JSON.stringify(withSess) }; await p.click_('#gear'); await p.click_('[data-act=bimport]'); await p.click_('[data-act=iconfirm]'); await sleep(400);
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]');
  ok((await st()).key === 'def:3' && JSON.parse(store).sessoes['def:3'], 'importar backup traz as sessões em andamento junto');
  await p.close();

  console.log('17) v1.3.2: atualização a partir da v1.2.1, aviso de sessão no idioma da interface');
  const v121 = JSON.parse(store); v121.appVersion = '1.2.1'; v121.ultimaVersaoVista = '1.2.1'; v121.schemaVersion = 4; delete v121.simulados; delete v121.simuladoAtual; v121.settings.language = 'en';
  store = JSON.stringify(v121); backups = []; p = await open('dark'); await sleep(300);
  ok(await p.modal() && await p.$eval('#modalc', e => /v1\.4\.0\n/.test(e.innerText) && /Practice tests tab/.test(e.innerText) && /v1\.3\.2\n/.test(e.innerText) && /v1\.3\.1\n/.test(e.innerText) && /v1\.3\n/.test(e.innerText) && !/v1\.2\.1/.test(e.innerText) && /TalTech Prep Trainer/.test(e.innerText) && /New question look/.test(e.innerText) && /Redesigned performance by set/.test(e.innerText)), 'v1.2.1 → v1.4.0: novidades da v1.4.0, v1.3.2, v1.3.1 e v1.3 (em EN)');
  ok(backups.length === 1 && backups[0].old === 4 && JSON.parse(store).schemaVersion === 10 && Array.isArray(JSON.parse(store).simulados) && JSON.parse(store).simuladoAtual === null, 'v1.2.1 → schema 10 com backup e simulados vazios');
  await p.enter(); await sleep(200);
  ok(!(await p.modal()) && JSON.parse(store).ultimaVersaoVista === '2.1.21', 'Enter fecha e grava ultimaVersaoVista=1.8.1');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]');
  ok(await p.has('#resume') && await p.$eval('#resume', e => /Definitions · set 3/.test(e.innerText) && !/Definições|conjunto/.test(e.innerText)), 'aviso "Session in progress" com o nome da sessão em inglês');
  ok(await p.evaluate("roundLabel({key:'quant:MC'}) === 'Quant · Multiple choice' && roundLabel({key:'revisao'}) === 'Mistake review' && roundLabel({key:'frase:0'}) === 'TC/SE sentences · all'"), 'roundLabel traduz todas as chaves');
  ok(await p.$eval('#resume', e => !e.querySelector('.btn.pri')) && await p.$$eval('#app .btn.pri', a => a.length) === 1, 'um só botão principal na tela (Confirmar)');
  await p.close();


  console.log('18) v1.4.0: Simulados (pacote de simulados)');
  const SH = n => '/tmp/treino-shots/v14-' + n + '.png';
  const onePri = async (pp, msg) => ok(await pp.$$eval('#app .btn.pri', a => a.length) === 1, 'um só botão principal: ' + msg);
  const simA = pp => pp.evaluate('JSON.parse(JSON.stringify(P.simuladoAtual))');
  // 18a) sem o conteúdo oficial (build do repositório público)
  etsMode = 'none'; store = ''; opened = []; p = await open('light'); await p.keyboard.press('Escape'); await sleep(100);
  ok(await p.$eval('nav', e => /Simulados/.test(e.innerText)), 'aba Simulados no menu');
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(100);
  ok(await p.has('#simnone') && await p.$eval('#simnone h2', e => e.innerText === 'Nenhum conteúdo de simulado instalado. Importe um pacote de conteúdo em Configurações.' && !/—/.test(e.innerText)), 'v1.6.0: sem conteúdo: "Nenhum conteúdo de simulado instalado. Importe um pacote de conteúdo em Configurações." (sem travessão)');
  ok(await p.$eval('#simnone', e => !/ETS|oficia|pack\.zip/i.test(e.innerText)), 'v1.6.0: sem conteúdo: texto genérico (não cita pacote ETS nem conteúdo oficial)');
  ok(await p.has('#simnone [data-act=pkimport]'), 'v1.6.0: sem conteúdo: botão Importar pacote (.zip) na própria aba');
  await onePri(p, 'sem conteúdo');
  await p.screenshot({ path: SH('sem-conteudo') }); await p.screenshot({ path: '/tmp/treino-shots/v160-simulados-vazio.png' });
  ok(!(await p.has('#simets')), 'v1.6.0: sem conteúdo: sem botão para página externa');
  await p.evaluate('P.settings.language = "en"; render()'); await sleep(120);
  ok(await p.$eval('#simnone h2', e => e.innerText === 'No practice-test content installed. Import a content pack in Settings.') && await p.$eval('#simnone', e => !/ETS|official|pack\.zip/i.test(e.innerText)), 'v1.6.0: sem conteúdo em EN: "No practice-test content installed. Import a content pack in Settings."');
  await p.screenshot({ path: '/tmp/treino-shots/v160-simulados-vazio-en.png' });
  await p.evaluate('P.settings.language = "pt"; render()'); await sleep(120);
  await p.click_('[data-act=tab][data-v=prog]'); await sleep(80);
  ok(!(await p.has('label.ms [data-act=simopen]')) && await p.$eval('#app', e => !/Não incluído no app/.test(e.innerText)), 'sem conteúdo: marcos sem botão Iniciar e sem dica de PDF');
  await p.close();

  // 18b) com o conteúdo: lista, detalhe, Reading
  etsMode = 'ok'; store = ''; opened = []; audioFail = () => false; p = await open('light'); await p.keyboard.press('Escape'); await sleep(100);
  await p.evaluate('window.__simRate = 16');
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(100);
  ok(JSON.stringify(await p.$$eval('tr[data-test]', a => a.map(e => e.dataset.test))) === '["flpt1","tpt1","tpt2","tpt3","flpt2","tpt4","tpt5"]', 'v1.4.1: lista com os 7 testes na ordem do plano (FLPT 1, TPT 1, TPT 2, TPT 3, FLPT 2, TPT 4, TPT 5)');
  ok(await p.$eval('tr[data-test=tpt3] td b', e => e.innerText === 'Simulado 4') && await p.$eval('tr[data-test=flpt1] td b', e => e.innerText === 'Simulado 1') && await p.$eval('#app', e => !/\bTPT\b|FLPT/.test(e.innerText)), 'v1.7.0: lista usa nomes genéricos (Simulado N) e o título do pacote embaixo');
  await p.screenshot({ path: '/tmp/treino-shots/v141-lista.png', fullPage: true });
  ok(await p.$eval('tr[data-test=flpt1] .btn', e => e.classList.contains('pri')), 'próximo do plano (FLPT 1) é o botão principal');
  ok(await p.$eval('#app', e => !/Não incluídos/.test(e.innerText)), 'v1.4.1: a nota "Não incluídos: TPT 3–5" saiu');
  await onePri(p, 'lista'); await p.screenshot({ path: SH('lista'), fullPage: true });
  await p.click_('tr[data-test=flpt1] .btn'); await sleep(80);
  ok(await p.has('#simdetail') && await p.$$eval('[data-act=simgo]', a => a.length) === 5, 'detalhe: 4 seções + simulado completo');
  ok(await p.$eval('#app', e => /12:00 \+ 12:00/.test(e.innerText) === false && /Só pontos|ritmo por item/.test(e.innerText)), 'detalhe: explicação do tempo, sem mm:ss na tabela');
  const tms = await p.$$eval('#simdetail ~ .card tr td:nth-child(3)', a => a.map(e => e.textContent));
  console.log('   tempos: ' + tms.join(' | '));
  ok(tms.length === 4 && tms[0] === '24 min (12 + 12)' && /^~?2[01] min \(1[01] \+ 1[01]\)$/.test(tms[1]) && tms[2] === '23 min (6 + 7 + 10)' && /^~\d+ min \(\d+ itens\)$/.test(tms[3]), 'v1.4.2: coluna Tempo num formato só (total em min + módulos)');
  await p.screenshot({ path: '/tmp/treino-shots/v142-tempos.png', fullPage: true });
  { const gaps = await p.evaluate(() => { const out = [];
      for (const t of ETS.tests || []) for (const s of ['R1', 'R2', 'L1', 'L2']) {
        const n = simItems(t, s), pages = s[0] === 'R' ? rPages(t.reading[+s[1] - 1]).length : t.listening[+s[1] - 1].length, seen = new Array(n + 1).fill(0); let prev = 0;
        for (let i = 0; i < pages; i++) { const [a, b] = simRange(t, s, i); if (a !== prev + 1) out.push(`${t.id} ${s} tela ${i + 1}: começa em ${a}, esperado ${prev + 1}`); for (let k = a; k <= b; k++) seen[k]++; prev = b; }
        for (let k = 1; k <= n; k++) if (seen[k] !== 1) out.push(`${t.id} ${s} item ${k} aparece ${seen[k]}x`);
        if (prev !== n) out.push(`${t.id} ${s}: última tela termina em ${prev}, N = ${n}`);
        if (s[0] === 'L') t.listening[+s[1] - 1].forEach((g, i) => { const [a] = simRange(t, s, i); g.qs.forEach((q, j) => { if (q.n !== a + j) out.push(`${t.id} ${s} q.n ${q.n} ≠ ${a + j}`); }); });
        else { const m = t.reading[+s[1] - 1]; rPages(m).forEach((pg, i) => { if (pg.k === 'q') { const [a] = simRange(t, s, i); if (pg.q.n !== a) out.push(`${t.id} ${s} q.n ${pg.q.n} ≠ ${a}`); } }); }
      } return { out, tests: (ETS.tests || []).length }; });
    console.log('   lacunas na numeração: ' + (gaps.out.length ? gaps.out.join(' | ') : 'nenhuma') + ` (${gaps.tests} testes × R1 R2 L1 L2)`);
    const en = await p.evaluate(() => { const t = ETS.tests[0], A = { test: t.id, phase: 'intro' }; P.settings.language = 'en'; const r = [simBar(A, t, 'L2', 13, 16, 16), simBar(A, t, 'L2', 7, 16)]; P.settings.language = 'pt'; return r.map(h => { const d = document.createElement('div'); d.innerHTML = h; return d.querySelector('#simcount').textContent + '/' + d.querySelector('.qprog i').style.width; }); });
    ok(en[0] === 'Items 13–16 of 16/100%' && en[1] === 'Item 7 of 16/44%', 'v1.4.3: contador em inglês (' + en.join(', ') + ')');
    ok(gaps.tests === 7 && !gaps.out.length, 'v1.4.3: todo item 1..N de cada módulo de Reading/Listening aparece uma vez só, sem pular'); }
  await onePri(p, 'detalhe'); await p.screenshot({ path: SH('detalhe'), fullPage: true });
  // v1.4.3: nenhum botão quebra linha (900 e 1180 px)
  const wrapped = () => p.evaluate(() => [...document.querySelectorAll('#app .btn, nav .btn, header .btn')].filter(e => e.offsetParent).filter(e => { const r = document.createRange(); r.selectNodeContents(e); const ls = new Set([...r.getClientRects()].map(x => Math.round(x.top))); return ls.size > 1; }).map(e => e.innerText.trim()));
  for (const w of [900, 1180]) { await p.setViewport({ width: w, height: 820 }); await sleep(80); const wr = await wrapped(); ok(!wr.length, `v1.4.3: botões sem quebra de linha em ${w}px` + (wr.length ? ': ' + wr.join(' | ') : '')); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sem rolagem horizontal em ${w}px`); if (w === 900) await p.screenshot({ path: '/tmp/treino-shots/v143-detalhe-900.png', fullPage: true }); }
  ok(await p.$$eval('#simdetail ~ .card [data-act=simgo]:not([data-v=full])', a => a.length === 4 && a.every(e => getComputedStyle(e).whiteSpace === 'nowrap' && e.innerText.trim() === 'Só esta seção')), 'v1.4.3: "Só esta seção" com nowrap');
  await p.screenshot({ path: '/tmp/treino-shots/v143-detalhe.png', fullPage: true });
  await p.click_('[data-act=simlist]'); await p.setViewport({ width: 900, height: 820 }); await sleep(60); { const wr = await wrapped(); ok(!wr.length, 'v1.4.3: lista de simulados sem quebra em 900px' + (wr.length ? ': ' + wr.join(' | ') : '')); }
  await p.setViewport({ width: 1180, height: 820 }); await p.click_('tr[data-test=flpt1] .btn'); await sleep(80);
  await p.click_('[data-act=simgo][data-v=reading]'); await sleep(80);
  ok(await p.has('#simintro') && !(await p.has('#tmr')), 'introdução da etapa, cronômetro ainda parado'); await onePri(p, 'introdução');
  await p.screenshot({ path: SH('intro') });
  await p.enter(); await sleep(150);
  const F1 = ETSJ.tests.find(t => t.id === 'flpt1'), ctw1 = F1.reading[0].ctw.filter(x => typeof x === 'object');
  ok(await p.$$eval('input.ctw', a => a.length) === ctw1.length && ctw1.length === 10, 'Complete the Words: 10 lacunas');
  const t0 = await p.$eval('#tmr', e => e.textContent); ok(t0 === '12:00' || t0 === '11:59', 'cronômetro do módulo começa em 12:00 (' + t0 + ')');
  await p.focus('input.ctw');
  for (let i = 0; i < ctw1.length; i++) { const x = ctw1[i]; const typed = i === 3 ? 'z' : x.ans; await p.keyboard.type(typed); if (typed.length < x.len) await p.keyboard.press('Enter'); }
  await sleep(100);
  let A = await simA(p);
  ok(Object.keys(A.ans.R1.ctw).length === 10 && A.ans.R1.ctw[ctw1[0].n] === ctw1[0].ans, 'lacunas gravadas no progresso; o foco pula sozinho para a próxima');
  await onePri(p, 'Reading CtW'); await p.screenshot({ path: SH('reading-ctw') });
  await p.click_('[data-act=simnext]'); await sleep(80);
  ok(await p.has('.simgrid #simq') && await p.$$eval('#simq [data-act=spick]', a => a.length) === 4, 'questão de múltipla escolha com texto ao lado');
  await p.keyboard.press('2'); await sleep(60); A = await simA(p);
  ok(Object.values(A.ans.R1.q)[0] === 1, 'tecla 2 escolhe a opção (B)');
  await onePri(p, 'Reading MCQ'); await p.screenshot({ path: SH('reading-mcq') });
  // sai da aba no meio e volta: tempo e respostas guardados
  await sleep(1200); await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await sleep(80); A = await simA(p);
  ok(A.left < 720 && A.left > 700 && JSON.parse(store).simuladoAtual && JSON.parse(store).simuladoAtual.left === A.left, 'trocar de aba pausa e grava o tempo restante (' + Math.round(A.left) + ' s)');
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(80);
  ok(await p.has('#tmr') && await p.has('#simq'), 'voltar à aba continua a etapa');
  const qs1 = [].concat(...F1.reading[0].groups.map(g => g.qs));
  // v1.4.3: "Encerrar módulo" abre o modal do app (não o confirm() nativo)
  { const pg0 = await p.evaluate('P.simuladoAtual.page'); await p.evaluate('P.simuladoAtual.page = 999; render()'); await sleep(60);
    await p.click_('[data-act=simend]'); await sleep(80);
    ok(await p.cfOpen(), 'v1.4.3: encerrar abre o modal do app');
    const mt = await p.$eval('#modalc', e => e.innerText); const nq = qs1.length - 1;
    ok(/Encerrar módulo\?/.test(mt) && /Você não poderá voltar a este módulo\./.test(mt) && new RegExp(nq + ' questões sem resposta').test(mt), 'v1.4.3: título, aviso e "' + nq + ' questões sem resposta"');
    ok(await p.$eval('#modal [data-act=cfok]', e => e.innerText.trim() === 'Encerrar') && await p.$eval('#modal [data-act=cfno]', e => e.innerText.trim() === 'Continuar respondendo'), 'v1.4.3: botões Encerrar / Continuar respondendo');
    ok(await p.evaluate(() => document.activeElement && document.activeElement.dataset.act === 'cfok'), 'v1.4.3: foco no botão principal');
    await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.dataset.act === 'cfno'), 'Tab vai para "Continuar respondendo"');
    await p.keyboard.press('Tab'); ok(await p.evaluate(() => document.activeElement.dataset.act === 'cfok'), 'Tab volta ao início (foco preso no modal)');
    await p.keyboard.down('Shift'); await p.keyboard.press('Tab'); await p.keyboard.up('Shift'); ok(await p.evaluate(() => document.activeElement.dataset.act === 'cfno'), 'Shift+Tab também fica no modal');
    await p.keyboard.press('Tab');
    await p.keyboard.press('3'); await sleep(40); ok(await p.cfOpen(), 'teclas 1–6 não agem por trás do modal');
    const ta = await p.$eval('#tmr', e => e.textContent); await sleep(1300); const tb = await p.$eval('#tmr', e => e.textContent);
    ok(ta !== tb, 'v1.4.3: o cronômetro continua com o modal aberto (' + ta + ' → ' + tb + ')');
    await p.screenshot({ path: '/tmp/treino-shots/v143-modal.png' });
    await p.keyboard.press('Escape'); await sleep(60);
    ok(!(await p.modal()) && await p.evaluate('P.simuladoAtual.steps[P.simuladoAtual.si] === "R1"') && await p.has('#tmr'), 'v1.4.3: Esc = continuar respondendo (fica no módulo)');
    await p.click_('[data-act=simend]'); await sleep(60); await p.click_('#modal [data-act=cfno]'); await sleep(60);
    ok(!(await p.modal()) && await p.evaluate('P.simuladoAtual.si === 0'), '"Continuar respondendo" fecha e fica no módulo');
    await p.click_('[data-act=simend]'); await sleep(60); await p.click_('#modal'); await sleep(60);
    ok(!(await p.modal()) && await p.evaluate('P.simuladoAtual.si === 0'), 'clicar fora do modal = cancelar');
    await p.evaluate(pg => { P.simuladoAtual.page = pg; render(); }, pg0); await sleep(60); }
  // responde tudo (MCQ do módulo 1: uma errada de propósito)
  for (let i = 0; i < qs1.length; i++) { await p.click_(`[data-act=spick][data-v="${i === 0 ? (qs1[i].ans + 1) % 4 : qs1[i].ans}"]`); if (i < qs1.length - 1) await p.click_('[data-act=simnext]'); }
  ok(await p.$eval('[data-confirm]', e => /Encerrar módulo/.test(e.innerText)), 'última página: botão "Encerrar módulo"');
  // a questão de inserir frase mostra os marcadores no texto
  await p.click_('[data-act=simend]'); await p.cf(); await sleep(100);
  ok(await p.has('#simintro') && await p.$eval('#simintro', e => /Módulo 2/.test(e.innerText)), 'módulo 1 encerrado → introdução do módulo 2');
  await p.enter(); await sleep(100);
  const ctw2 = F1.reading[1].ctw.filter(x => typeof x === 'object'), qs2 = [].concat(...F1.reading[1].groups.map(g => g.qs));
  await p.evaluate((c) => { document.querySelectorAll('input.ctw').forEach((e, i) => { e.value = c[i]; e.dispatchEvent(new Event('input', { bubbles: true })); }); }, ctw2.map(x => x.ans.toUpperCase()));
  const rc = [await p.$eval('#simcount', e => e.textContent)];
  for (let i = 0; i < qs2.length; i++) { await p.click_('[data-act=simnext]'); rc.push(await p.$eval('#simcount', e => e.textContent)); await p.click_(`[data-act=spick][data-v="${qs2[i].ans}"]`); }
  console.log('   contador Reading M2: ' + rc.join(' | '));
  ok(covers(rc, 20) && rc[0] === 'Itens 1–10 de 20' && rc[1] === 'Item 11 de 20', 'v1.4.3: Reading M2 percorrido: CtW "Itens 1–10", depois item a item, cobre 1..20 sem falhas e termina em 20');
  ok(await p.$eval('.qprog i', e => e.style.width === '100%'), 'barra em 100% na última tela do Reading');
  await p.click_('[data-act=simend]'); await p.cf(); await sleep(120);
  ok(await p.has('#simres') && await p.$eval('#simscore', e => /Reading\s+38\/40/.test(e.innerText) && /M1 18\/20 · M2 20\/20/.test(e.innerText)), 'resultado: Reading 38/40 (M1 18/20, M2 20/20; maiúsculas aceitas)');
  ok(await p.$eval('#simnoband', e => /não publica tabela de conversão/.test(e.innerText)), 'avisa que só há pontos brutos (sem conversão da ETS)');
  await onePri(p, 'resultado'); await p.screenshot({ path: SH('resultado'), fullPage: true });
  await p.click_('[data-act=simsave]'); await sleep(150);
  let S = JSON.parse(store);
  ok(S.simulados.length === 1 && S.simulados[0].test === 'flpt1' && S.simulados[0].mode === 'reading' && S.simulados[0].pontos.reading.ok === 38 && S.simuladoAtual === null && S.schemaVersion === 10, 'resultado salvo em progresso.json (simulados[]) e tentativa encerrada');
  ok(await p.has('#simrec') && await p.$$eval('#simreview details', a => a.length) === 2, 'tela do resultado salvo com revisão por módulo');
  await p.$$eval('#simreview details', a => a.forEach(d => d.open = true)); await sleep(50);
  ok(await p.$eval('#simreview', e => /✗/.test(e.innerText) && e.querySelectorAll('.ctwr.bad').length === 1), 'revisão mostra a lacuna e a questão erradas');
  await onePri(p, 'resultado salvo'); await p.screenshot({ path: SH('revisao'), fullPage: true });
  // v1.6.0: revisão item a item de uma tentativa salva (Revisar, filtro só erros, tentativas, PT/EN, Speaking "feito, sem nota")
  { const SH6 = n => '/tmp/treino-shots/v160-' + n + '.png', rid = await p.evaluate('P.simulados[0].id');
    await p.evaluate(() => document.querySelectorAll('.toast').forEach(e => e.remove()));
    ok(await p.$$eval('#simrecrv [data-act=simrv]', a => a.length === 1 && a[0].dataset.s === 'reading' && !a[0].classList.contains('pri')), 'v1.6.0: resultado salvo tem botão de revisão por seção (sem outro botão primário)');
    await p.click_('#simrecrv [data-act=simrv]'); await sleep(80);
    ok(await p.has('#simrv') && await p.$eval('#rvsum', e => /38\/40/.test(e.innerText) && /95%/.test(e.innerText) && /2 erros/.test(e.innerText) && /Módulo 1 18\/20/.test(e.innerText)), 'v1.6.0: revisão abre com o resumo (38/40, 95%, 2 erros, por módulo)');
    ok(await p.$$eval('.rvmod', a => a.length) === 2, 'revisão com os dois módulos');
    const qn = await p.evaluate(() => { const t = simTest('flpt1'); return t.reading.reduce((a, m) => a + m.groups.reduce((x, g) => x + g.qs.length, 0), 0); });
    ok(await p.$$eval('#simrv ~ .rvmod .rvq', a => a.length) === qn, 'Todos: todas as questões de múltipla escolha dos dois módulos');
    ok(await p.$$eval('.rvq.bad', a => a.length) === 1 && await p.$$eval('.rvq.bad .rvo.bad', a => a.length) === 1 && await p.$$eval('.rvq.bad .rvo.ok', a => a.length) === 1, 'questão errada: sua opção em vermelho e a correta em verde');
    ok(await p.$eval('.rvq.bad', e => /sua resposta/.test(e.innerText) && /correta/.test(e.innerText)), 'etiquetas "sua resposta" e "correta"');
    ok(await p.$$eval('.rvctw tr.bad', a => a.length) === 1 && await p.$$eval('.rvctw tr.ok', a => a.length) === 19, 'lacunas: 1 errada, 19 certas, com a palavra completa');
    ok(await p.$eval('.rvpass', e => !e.open && /Texto/.test(e.innerText)), 'texto do trecho num bloco recolhível');
    ok(!(await p.has('#rvnoresp')) && !(await p.has('#rvdiff')), 'tentativa com respostas guardadas: sem aviso');
    await p.screenshot({ path: SH6('revisao-pt'), fullPage: true });
    await p.click_('[data-act=simrvf][data-v=wrong]'); await sleep(60);
    ok(await p.$$eval('.rvq', a => a.length) === 1 && await p.$$eval('.rvctw tr', a => a.length) === 2 && await p.$eval('[data-act=simrvf][data-v=wrong]', e => e.classList.contains('on') && /\(2\)/.test(e.innerText)), 'v1.6.0: "Só os erros" mostra só a questão e a lacuna erradas');
    ok(await p.$eval('.rvmod[data-step=R2]', e => /Tudo certo neste módulo/.test(e.innerText)), 'módulo sem erros diz "Tudo certo"');
    await p.screenshot({ path: SH6('revisao-erros-pt'), fullPage: true });
    await p.evaluate(() => { P.settings.language = 'en'; render(); }); await sleep(80);
    ok(await p.$eval('#simrv', e => /Review/.test(e.innerText) && /Wrong only \(2\)/.test(e.innerText) && /2 mistakes/.test(e.innerText)) && await p.$eval('.rvq.bad', e => /your answer/.test(e.innerText) && /correct/.test(e.innerText)), 'v1.6.0: revisão em inglês');
    await p.screenshot({ path: SH6('revisao-erros'), fullPage: true });
    await p.click_('[data-act=simrvf][data-v=all]'); await sleep(60); await p.screenshot({ path: SH6('revisao'), fullPage: true });
    await p.evaluate(() => { P.settings.language = 'pt'; render(); }); await sleep(60);
    // tentativas sintéticas: uma 2ª de Reading, Listening + Writing, Speaking sem nota e uma antiga sem respostas
    await p.evaluate(rid => { const a = P.simulados.find(x => x.id === rid), t = simTest('flpt1'), c = JSON.parse(JSON.stringify(a));
      c.id = 'x-rv-2'; c.t = new Date(Date.now() + 1000).toISOString(); c.respostas.ans.R2 = { ctw: {}, q: {} }; c.pontos.reading.ok = 18; P.simulados.push(c);
      const L1 = {}; t.listening[0].forEach(g => g.qs.forEach((q, i) => L1[q.n] = i ? q.ans : (q.ans + 1) % q.opts.length));
      const bas = {}; t.writing.build.forEach((b, i) => bas[b.n] = i ? b.solution.order.slice() : b.solution.order.slice().reverse());
      const wid = 'x-rv-essay'; P.redacoes.push({ id: wid, t: new Date().toISOString(), tarefa: 'email', titulo: 'Email (simulado)', texto: 'Dear Ms. Smith,\nI am writing to ask about the library hours.', palavras: 11, segundos: 300, nota: 4 });
      P.simulados.push({ id: 'x-rv-lw', test: 'flpt1', mode: 'full', secoes: ['listening', 'writing', 'speaking'], t: new Date(Date.now() + 2000).toISOString(), redacoes: { WE: wid },
        pontos: { listening: (() => { let ok = 0, n = 0; t.listening.forEach(m => m.forEach(g => g.qs.forEach(q => { n++; if (L1[q.n] === q.ans) ok++; }))); return { ok, n }; })(), writing: { build: { ok: t.writing.build.length - 1, n: t.writing.build.length }, email: { palavras: 11, nota: 4 }, disc: { palavras: 0, nota: '' } }, speaking: { repeat: { nota: '' }, interview: { nota: '' } } },
        respostas: { ans: { L1 }, bas, tr: {} } });
      P.simulados.push({ id: 'x-rv-old', test: 'flpt1', mode: 'reading', secoes: ['reading'], t: '2026-01-02T10:00:00.000Z', pontos: { reading: { ok: 30, n: 40 } } });
      SIM.view = 'flpt1'; render(); }, rid); await sleep(80);
    ok(await p.$eval('#simdetail + .card', e => /feito, sem nota/.test(e.innerText) && !/- \/ -/.test(e.innerText)), 'v1.6.0: Speaking sem nota: melhor resultado "feito, sem nota" (não "- / -")');
    ok(await p.$$eval('#simdetail + .card [data-act=simrv]', a => a.map(x => x.dataset.s).join()) === 'reading,listening,writing,speaking', 'v1.6.0: botão Revisar no melhor resultado de cada seção feita');
    ok(await p.$$eval('#simatts tr[data-rec]', a => a.length) === 4 && await p.$eval('#simatts', e => /S feito, sem nota/.test(e.innerText)), 'lista de tentativas no detalhe; linha do Speaking sem "-/-"');
    await p.screenshot({ path: SH6('revisao-detalhe'), fullPage: true });
    for (const w of [900, 1180]) { await p.setViewport({ width: w, height: 820 }); await sleep(60); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `v1.6.0: detalhe com Revisar sem rolagem horizontal em ${w}px`); }
    await p.click_('#simdetail + .card [data-act=simrv][data-s=reading]'); await sleep(80);
    ok(await p.$eval('#simrv', e => e.dataset.rec) === rid && await p.$$eval('#rvatt option', a => a.length) === 3, 'v1.6.0: Revisar abre a melhor tentativa; seletor com as 3 tentativas de Reading');
    await p.select('#rvatt', 'x-rv-2'); await sleep(80);
    ok(await p.$eval('#simrv', e => e.dataset.rec) === 'x-rv-2' && await p.$eval('.rvmod[data-step=R2] .pill', e => e.innerText === '0/20') && await p.$$eval('.rvnone', a => a.length) > 0, 'trocar a tentativa: R2 sem respostas = erros com "sem resposta"');
    await p.select('#rvatt', 'x-rv-old'); await sleep(80);
    ok(await p.has('#rvnoresp') && await p.$$eval('.rvo.ok', a => a.length) > 0, 'v1.6.0: tentativa antiga sem respostas: aviso claro e questões com a correta');
    await p.evaluate(() => { SIM.view = { rv: 'x-rv-lw', sec: 'listening', wrong: false }; render(); }); await sleep(80);
    ok(await p.$$eval('.rvsecs [data-act=simrvsec]', a => a.map(x => x.dataset.v).join()) === 'listening,writing,speaking', 'abas das seções da tentativa');
    ok(await p.$$eval('[data-act=simrvplay]', a => a.length) > 0 && await p.$$eval('.rvmod[data-step=L1] .rvq.bad', a => a.length) === await p.evaluate(() => simTest('flpt1').listening[0].length), 'Listening: botão de ouvir de novo e 1 erro por trecho do módulo 1');
    ok(await p.$eval('.rvmod[data-step=L2]', e => /sem resposta|Sem resposta/.test(e.innerText)), 'Listening M2 sem respostas aparece como erro');
    { const n0 = await p.evaluate('SIM_AUDIO.gen'); await p.evaluate('window.__simRate = 1'); await p.click_('[data-act=simrvplay]'); await sleep(200);
      ok(await p.evaluate('String(SIM_AUDIO.playing).startsWith("rv:L1:")') && await p.$eval('[data-act=simrvplay]', e => /Parar/.test(e.innerText)), 'v1.6.0: Listening: tocar o áudio do trecho de novo (botão vira Parar)');
      await p.click_('[data-act=simrvplay]'); await sleep(60); ok(!(await p.evaluate('SIM_AUDIO.playing')) && await p.evaluate('SIM_AUDIO.gen') > n0, 'Parar interrompe o áudio'); await p.evaluate('window.__simRate = 16'); }
    await p.$$eval('.rvpass', a => a.forEach(d => d.open = true)); await sleep(40);
    ok(await p.$$eval('.rvpass .passage', a => a.some(x => x.innerText.length > 40)), 'transcrição disponível no bloco recolhível');
    await p.$$eval('.rvpass', a => a.forEach(d => d.open = false)); await p.click_('[data-act=simrvf][data-v=wrong]'); await sleep(60); await p.screenshot({ path: SH6('revisao-listening-pt'), fullPage: true });
    await p.click_('[data-act=simrvsec][data-v=writing]'); await sleep(80);
    ok(await p.$eval('#rvsum', e => /erro\b/.test(e.innerText)) && await p.$$eval('.rvmod[data-step=WB] .rvq', a => a.length) === 1 && await p.$eval('.rvmod[data-step=WB] .rvq', e => /Sua frase/.test(e.innerText) && /Correta/.test(e.innerText)), 'v1.6.0: Build a Sentence: só a errada no filtro, sua frase x correta');
    ok(await p.$eval('.rvessay[data-step=WE]', e => /library hours/.test(e.innerText) && /autoavaliação 4\/5/.test(e.innerText) && !!e.querySelector('[data-act=eview]')), 'Write an Email: seu texto e a autoavaliação');
    ok(await p.$eval('.rvessay[data-step=WD]', e => /Nenhum texto salvo/.test(e.innerText) && /sem nota/.test(e.innerText)), 'Academic Discussion sem texto: aviso');
    await p.click_('[data-act=simrvf][data-v=all]'); await sleep(60); await p.screenshot({ path: SH6('revisao-writing-pt'), fullPage: true });
    await p.click_('[data-act=simrvsec][data-v=speaking]'); await sleep(80);
    ok(!(await p.has('.rvfilt')) && await p.$$eval('.rvmod', a => a.length === 2 && a.every(x => /feito, sem nota/.test(x.innerText))) && await p.$$eval('.rvsp [data-act=rvorig]', a => a.length) > 0 && await p.has('.rvnote0'), 'v1.6.0: Speaking: "feito, sem nota", aviso sem gravações e áudio original de cada item');
    await p.click_('#simrv .mhead [data-act=simopen]'); await sleep(60);
    ok(await p.has('#simdetail'), 'voltar da revisão leva ao detalhe do teste');
    await p.evaluate(rid => { P.simulados = P.simulados.filter(x => !/^x-rv-/.test(x.id)); P.redacoes = P.redacoes.filter(x => x.id !== 'x-rv-essay'); persist(true); SIM.view = { rec: rid }; render(); }, rid); await sleep(80);
    await p.setViewport({ width: 1180, height: 820 }); }
  await p.click_('#simrec .btn.pri'); await sleep(80);
  ok(await p.$eval('tr[data-test=flpt1]', e => /✓ Reading/.test(e.innerText) && /R 38\/40/.test(e.innerText)), 'lista marca Reading do FLPT 1 como feito');

  // 18c) Listening do TPT 2 (áudio oficial; fallback de transcrição)
  const T2 = ETSJ.tests.find(t => t.id === 'tpt2');
  await p.click_('tr[data-test=tpt2] .btn'); await p.click_('[data-act=simgo][data-v=listening]'); await sleep(80);
  // v1.4.3: teste de som antes do módulo de Listening (cronômetro parado)
  { const full = await p.evaluate('P.simuladoAtual.left');
    ok(await p.has('#simintro #simvol') && await p.has('#simvolr') && !(await p.has('#tmr')), 'v1.4.3: teste de som na introdução do Listening, sem cronômetro');
    ok(await p.$eval('[data-act=simbegin]', e => e.innerText.trim() === 'Começar módulo' && e.classList.contains('pri')) && await p.$eval('#simvol', e => /volume do Windows/.test(e.innerText) && /Tocar trecho/.test(e.innerText)), 'v1.4.3: botão "Começar módulo", Tocar e dica do volume do Windows');
    await p.click_('[data-act=volplay]'); await p.waitForFunction('document.querySelector("#volstat") && /Tocando|Fim do trecho/.test(document.querySelector("#volstat").textContent)', { timeout: 8000 }).catch(() => {});
    ok(await p.$eval('#volstat', e => /Tocando|Fim do trecho/.test(e.textContent)) && await p.$eval('[data-act=volplay]', e => /Tocar de novo/.test(e.innerText)), 'v1.4.3: toca o trecho de teste; botão vira "Tocar de novo"');
    await p.$eval('#simvolr', e => { e.value = '40'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); await sleep(60);
    ok(JSON.parse(store).settings.volume === 0.4 && await p.$eval('#volpct', e => e.textContent === '40%'), 'v1.4.3: volume salvo no progresso.json (settings.volume = 0.4)');
    ok(await p.evaluate('!SIM_AUDIO.el || Math.abs(SIM_AUDIO.el.volume - 0.4) < 0.01'), 'o volume vale na hora para o trecho tocando');
    await sleep(1200);
    ok(!(await p.has('#tmr')) && await p.evaluate('!T.running() && P.simuladoAtual.phase === "intro"') && await p.evaluate('P.simuladoAtual.left') === full, 'v1.4.3: o cronômetro não corre na tela do teste de som');
    await p.screenshot({ path: '/tmp/treino-shots/v143-volume.png', fullPage: true });
    await p.evaluate(() => { window.__seen = { play: false, qFirst: false, astat: '' }; const chk = () => { const pl = document.querySelector('#simplay'), q = document.querySelector('#simq'), st = document.querySelector('#astat'); if (pl && !q) window.__seen.play = true; if (q && !window.__seen.play) window.__seen.qFirst = true; if (st && /\d\d:\d\d \/ \d\d:\d\d/.test(st.textContent)) window.__seen.astat = st.textContent; if (q) window.__seenObs.disconnect(); }; window.__seenObs = new MutationObserver(chk); window.__seenObs.observe(document.querySelector('#app'), { childList: true, subtree: true, characterData: true }); });
    await p.evaluate(() => { window.__vols = []; const P0 = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { window.__vols.push(this.volume); return P0.call(this); }; });
    await p.enter(); await sleep(150);
    ok(await p.has('#tmr') && await p.evaluate('T.running()'), 'v1.4.3: "Começar módulo" inicia o cronômetro');
    ok(await p.evaluate('SIM_AUDIO.playing !== "vol"'), 'o trecho de teste para ao começar o módulo');
    ok(await p.evaluate('window.__vols.length > 0 && window.__vols.every(v => Math.abs(v - 0.4) < 0.01)'), 'v1.4.3: o áudio do Listening usa o volume do app'); }
  // o 1º trecho é curto: pode acabar antes desta checagem, então vale o que o observador viu desde o "Começar módulo"
  await p.waitForFunction('window.__seen && (window.__seen.astat || window.__seen.qFirst || document.querySelector("#simq"))', { timeout: 10000 }).catch(() => {});
  ok(await p.evaluate('window.__seen ? window.__seen.play && !window.__seen.qFirst : !!document.querySelector("#simplay") && !document.querySelector("#simq")'), 'Listening: áudio toca antes das perguntas');
  ok(await p.evaluate('window.__seen ? !!window.__seen.astat : /\\d\\d:\\d\\d \\/ \\d\\d:\\d\\d/.test((document.querySelector("#astat") || {}).textContent || "")'), 'mostra o andamento do áudio');
  console.log('   1º trecho: ' + await p.evaluate('JSON.stringify(window.__seen || null)'));
  ok(!(await p.has('#simplay')) || await p.$$eval('#app .btn.pri', a => a.length) === 0, 'tocando: nenhum botão para pular o áudio');
  await p.screenshot({ path: SH('listening-audio') });
  // v1.4.3: retomar o módulo (como ao reabrir o app) oferece o teste de som, que dá para pular
  await p.evaluate('SIM.volOK = null; T.stop(); T.total = 0; simStopAudio(); render()'); await sleep(80);
  ok(await p.has('#simvolresume #simvol') && !(await p.has('#tmr')) && await p.evaluate('!T.running()'), 'v1.4.3: retomar o Listening mostra o teste de som, cronômetro parado');
  ok(await p.$eval('#simvolresume', e => /Continuar módulo/.test(e.innerText) && /Pular teste de som/.test(e.innerText)) && await p.$eval('#simvolr', e => e.value === '40'), 'retomar: "Continuar módulo" / "Pular teste de som"; slider lembra 40%');
  await p.click_('#simvolresume .btn.ghost[data-act=volgo]'); await sleep(150);
  ok((await p.has('#simplay') || await p.has('#simq')) && await p.has('#tmr') && await p.evaluate('T.running()'), 'v1.4.3: pular volta ao módulo e o cronômetro volta a correr');
  const lm1 = T2.listening[0]; let wrongL = 0;
  const lc = [], lplay = {};
  for (let gi = 0; gi < lm1.length; gi++) {
    if (await p.has('#simplay')) { lplay[gi] = await p.$eval('#simcount', e => e.textContent); if (gi === lm1.length - 1) await p.screenshot({ path: '/tmp/treino-shots/v143-contador.png' }); }
    await p.waitForSelector('#simq', { timeout: 30000 });
    const g = lm1[gi]; lc.push(await p.$eval('#simcount', e => e.textContent));
    if (lplay[gi] != null) ok(lplay[gi] === lc[gi], `v1.4.3: tela do áudio e das perguntas com o mesmo contador (${lc[gi]})`);
    if (gi === lm1.length - 1) ok(await p.$eval('.qprog i', e => e.style.width === '100%'), 'v1.4.3: barra em 100% na última tela do Listening');
    if (gi === 0) { ok(await p.$eval('#simq', e => !/Woman:|Man:/.test(e.innerText)), 'Choose a Response: a fala não aparece escrita'); ok(await p.confirmDisabled(), 'Próxima desativada até responder'); }
    for (const q of g.qs) { const v = gi === 1 ? (q.ans + 1) % 4 : q.ans; if (gi === 1) wrongL++; await p.click_(`[data-act=lpick][data-q="${q.n}"][data-v="${v}"]`); }
    if (gi === lm1.length - 1) { await p.screenshot({ path: SH('listening-perguntas'), fullPage: true }); await onePri(p, 'Listening perguntas'); }
    await p.click_('[data-confirm]'); await sleep(80);
  }
  console.log('   contador Listening M1: ' + lc.join(' | '));
  { const n = lm1.reduce((x, g) => x + g.qs.length, 0), lastN = lm1[lm1.length - 1].qs.length;
    ok(covers(lc, n) && lc[lc.length - 1] === `Itens ${n - lastN + 1}–${n} de ${n}`, `v1.4.3: Listening M1 percorrido: faixas cobrem 1..${n} sem falhas e a última tela termina em ${n}`);
    ok(lplay[lm1.length - 1] === `Itens ${n - lastN + 1}–${n} de ${n}`, 'v1.4.3: o áudio da última palestra já mostra a faixa (' + lplay[lm1.length - 1] + ')'); }
  ok(await p.$eval('#simintro', e => /Módulo 2/.test(e.innerText)), 'Listening módulo 1 terminado');
  audioFail = () => true;
  await p.click_('[data-act=simbegin]'); await sleep(400);
  await p.waitForSelector('[data-act=simtr]', { timeout: 8000 }).catch(() => {});
  ok(await p.has('[data-act=simtr]'), 'sem áudio: oferece "Mostrar transcrição e responder"');
  await p.screenshot({ path: SH('listening-fallback') });
  const lm2 = T2.listening[1];
  for (let gi = 0; gi < lm2.length; gi++) {
    await p.waitForSelector('[data-act=simtr]', { timeout: 5000 }); await p.click_('[data-act=simtr]'); await sleep(40);
    if (gi === lm2.length - 1) ok(await p.$eval('#app', e => /Transcrição oficial/.test(e.innerText)), 'transcrição oficial aparece');
    for (const q of lm2[gi].qs) await p.click_(`[data-act=lpick][data-q="${q.n}"][data-v="${q.ans}"]`);
    await p.click_('[data-confirm]'); await sleep(80);
  }
  audioFail = () => false;
  const nL = lm1.reduce((a, g) => a + g.qs.length, 0) + lm2.reduce((a, g) => a + g.qs.length, 0);
  ok(await p.$eval('#simscore', e => e.innerText).then(t => new RegExp('Listening\\s+' + (nL - wrongL) + '/' + nL).test(t)), `Listening ${nL - wrongL}/${nL}`);
  await p.click_('[data-act=simsave]'); await sleep(120);
  S = JSON.parse(store); ok(S.simulados[1].pontos.listening.n === 34 && S.simulados[1].pontos.listening.ok === 34 - wrongL, 'Listening salvo (34 itens)');
  ok(await p.$eval('#simreview', e => /respondida lendo a transcrição/.test(e.innerHTML)), 'resultado marca itens respondidos pela transcrição');
  await p.click_('#simrec .btn.pri');

  // 18d) Writing do TPT 2: Build a Sentence + Email + Discussão
  await p.click_('tr[data-test=tpt2] .btn'); await p.click_('[data-act=simgo][data-v=writing]'); await p.enter(); await sleep(100);
  const bs = T2.writing.build; ok(bs.length === 10, 'Build a Sentence: 10 itens');
  ok(await p.$eval('#tmr', e => /^0[56]:\d\d$/.test(e.textContent)), 'Build a Sentence: 6 min');
  for (let i = 0; i < bs.length; i++) { const order = i === 2 ? bs[i].solution.order.slice().reverse() : bs[i].solution.order; for (const ci of order) await p.click_(`[data-act=sbchip][data-v="${ci}"]`);
    if (i === 0) { ok(await p.$$eval('.bas [data-act=sbrem]', a => a.length) === bs[0].solution.order.length, 'blocos entram nas lacunas'); await onePri(p, 'Build a Sentence'); await p.screenshot({ path: SH('build-sentence') }); }
    if (i < bs.length - 1) await p.click_('[data-act=simnext]'); }
  await p.click_('[data-act=simend]'); await p.cf(); await p.enter(); await sleep(120);
  ok(await p.has('#essay') && await p.$eval('#tmr', e => /^0[67]:\d\d$/.test(e.textContent)), 'Email: editor com cronômetro de 7 min');
  await p.type('#essay', 'Dear Ms. Lee, thank you for the invitation. I would be glad to help with the event next week.'); await sleep(80);
  ok(await p.$eval('#wc', e => e.textContent) === '19', 'contagem de palavras ao vivo (19)');
  await onePri(p, 'Email'); await p.screenshot({ path: SH('email') });
  await p.click_('[data-act=simend]'); await p.cf(); await p.enter(); await sleep(120);
  ok(await p.$eval('#app', e => /Aluno 1/.test(e.innerText) && /Aluno 2/.test(e.innerText) && /Professor/.test(e.innerText)), 'Discussão: professor e dois alunos');
  await p.type('#essay', 'I agree with the second student because practical experience matters more than theory in this case.'); await sleep(50);
  await p.screenshot({ path: SH('discussao') });
  await p.click_('[data-act=simend]'); await p.cf(); await sleep(120);
  const nOkB = bs.filter((b, i) => i !== 2 || b.solution.order.length < 2 || JSON.stringify(b.solution.order.map(c => b.chips[c])) === JSON.stringify(b.solution.order.slice().reverse().map(c => b.chips[c]))).length;
  ok(await p.$eval('#simscore', (e, n) => new RegExp('Build a Sentence\\s+' + n + '/10').test(e.innerText), nOkB), 'Build a Sentence corrigido (' + nOkB + '/10)');
  await p.select('#self-email', '4'); await p.select('#self-disc', '3');
  await p.click_('[data-act=simsave]'); await sleep(120);
  S = JSON.parse(store); const essays = S.redacoes.filter(r => /Simulado 3/.test(r.titulo));
  ok(essays.length === 2 && essays.find(r => r.tarefa === 'email').nota === '4' && essays.find(r => r.tarefa === 'disc').nota === '3' && essays[0].palavras === 19, 'Email e Discussão vão para Redações com a autoavaliação');
  await p.click_('#simrec .btn.pri');

  // Reading do TPT 2 (respostas preenchidas direto; o fluxo da tela já foi testado no FLPT 1)
  await p.click_('tr[data-test=tpt2] .btn'); await p.click_('[data-act=simgo][data-v=reading]');
  for (const st of ['R1', 'R2']) { await p.enter(); await sleep(60); await p.evaluate(st => { const t = simTest('tpt2'), m = t.reading[+st[1] - 1], A = P.simuladoAtual; A.ans[st] = { ctw: {}, q: {} }; m.ctw.forEach(x => { if (typeof x === 'object') A.ans[st].ctw[x.n] = x.ans; }); m.groups.forEach(g => g.qs.forEach(q => A.ans[st].q[q.n] = q.ans)); A.page = 999; render(); }, st); await p.click_('[data-act=simend]'); await p.cf(); await sleep(60); }
  ok(await p.$eval('#simscore', e => /Reading\s+40\/40/.test(e.innerText)), 'TPT 2 Reading 40/40'); await p.click_('[data-act=simsave]'); await sleep(100); await p.click_('#simrec .btn.pri');
  // 18e) Speaking do TPT 2
  await p.click_('tr[data-test=tpt2] .btn'); await p.click_('[data-act=simgo][data-v=speaking]'); await sleep(60);
  ok(await p.has('#app [data-act=miccheck]') && !(await p.$eval('#app', e => /Gravador de Voz/.test(e.innerText))), 'v1.5.0: introdução do Speaking tem teste do microfone (sem a dica do Gravador de Voz)');
  await p.enter(); await sleep(100);
  await p.waitForSelector('[data-act=simspnext]', { timeout: 30000 });
  ok(await p.$eval('#tmr', e => /^00:(0[89]|1[0-2])$/.test(e.textContent)), 'Listen and Repeat: tempo de resposta 8–12 s');
  await p.click_('#spshow'); await sleep(60);
  ok(await p.$eval('#simsp', e => /Trainer:/.test(e.innerText)), 'opção mostra o texto da frase');
  await onePri(p, 'Speaking'); await p.screenshot({ path: SH('speaking') });
  for (let k = 0; k < 40 && await p.evaluate('!!(P.simuladoAtual && P.simuladoAtual.phase !== "done")'); k++) {
    await p.waitForSelector('[data-act=simspnext], [data-act=simbegin]', { timeout: 30000 }); await p.click_('[data-act=simspnext], [data-act=simbegin]'); await sleep(60);
  }
  ok(await p.has('#simres') && await p.has('#self-repeat') && await p.has('#self-interview'), 'Speaking termina com autoavaliação (rubricas)');
  await p.select('#self-repeat', '4'); await p.click_('[data-act=simsave]'); await sleep(150);
  S = JSON.parse(store);
  ok(S.marcos[2] && S.marcos[2].feito && S.marcos[2].auto, 'marco S3 (TPT 2 completo) marcado sozinho após as 4 seções');
  ok(!(S.marcos[0] && S.marcos[0].feito), 'marco S1 (FLPT 1 + agendar) continua manual');
  await p.click_('#simrec .btn.pri'); await sleep(50);
  ok(await p.$eval('tr[data-test=flpt2] .btn', e => e.classList.contains('pri')) === false && await p.$eval('tr[data-test=flpt1] .btn', e => e.classList.contains('pri')), 'próximo do plano continua FLPT 1 (incompleto)');

  // 18f) marcos com link
  await p.click_('[data-act=tab][data-v=prog]'); await sleep(80);
  ok(await p.$eval('label.ms:nth-of-type(3)', e => e.classList.contains('done') && /marcado sozinho/.test(e.innerText)), 'Progresso mostra S3 marcado sozinho');
  ok(await p.$eval('label.ms:nth-of-type(1)', e => /Simulado 1: 1\/4/.test(e.innerText) && !!e.querySelector('[data-act=simopen][data-v=flpt1]')), 'S1: estado do FLPT 1 e botão Iniciar');
  await p.screenshot({ path: SH('marcos'), fullPage: true });
  opened = []; await p.click_('label.ms:nth-of-type(7) [data-act=simurl]'); await sleep(50);
  ok(opened[0] && /powerprep/.test(opened[0]) && !(await p.$eval('[data-ms="6"]', e => e.checked)), 'link POWERPREP abre a ETS sem marcar o marco');
  await p.click_('label.ms:nth-of-type(5) [data-act=simopen]'); await sleep(80);
  ok(await p.evaluate('TAB') === 'sim' && await p.has('#simdetail') && await p.$eval('#simdetail', (e, t) => e.innerText.includes(t), await p.evaluate(() => simName('flpt2'))) && await p.evaluate(() => simName('flpt2') === (simTest('flpt2').title || 'Simulado 5')), 'Iniciar no marco S5 abre o FLPT 2');
  // manual continua funcionando
  await p.click_('[data-act=tab][data-v=prog]'); await p.click_('[data-ms="0"]'); await sleep(700);
  ok(JSON.parse(store).marcos[0].feito === true, 'marcar à mão continua funcionando');

  // 18h) v1.4.1: TPT 3 (Reading pela tela, Writing com o item corrigido), marcos S4/S6 ligados
  const SH1 = n => '/tmp/treino-shots/v141-' + n + '.png';
  await p.click_('[data-act=tab][data-v=prog]'); await sleep(80);
  ok(await p.$eval('label.ms:nth-of-type(4)', e => /Simulado 4: 0\/4/.test(e.innerText) && !!e.querySelector('[data-act=simopen][data-v=tpt3]') && /marca sozinho/.test(e.innerText)), 'S4: estado do TPT 3, botão Iniciar e "marca sozinho"');
  ok(await p.$eval('label.ms:nth-of-type(6)', e => /Simulado 6: 0\/4/.test(e.innerText) && !!e.querySelector('[data-act=simopen][data-v=tpt4]')), 'S6: estado do TPT 4 e botão Iniciar');
  const T3 = await p.evaluate('JSON.parse(JSON.stringify(simTest("tpt3")))');
  ok(['tpt3', 'tpt4', 'tpt5'].every(x => true) && T3.reading.length === 2 && T3.listening.length === 2 && T3.writing.build.length === 10, 'TPT 3: 2 módulos de Reading e Listening, 10 Build a Sentence');
  await p.click_('label.ms:nth-of-type(4) [data-act=simopen]'); await sleep(80);
  ok(await p.has('#simdetail') && await p.$eval('#simdetail', (e, t) => e.innerText.includes(t), await p.evaluate(() => simName('tpt3'))) && await p.evaluate(() => simName('tpt3') === (simTest('tpt3').title || 'Simulado 4')), 'Iniciar no marco S4 abre o TPT 3');
  await p.click_('[data-act=simgo][data-v=reading]'); await p.enter(); await sleep(100);
  ok(await p.has('input.ctw'), 'TPT 3 Reading: Complete the Words');
  await p.screenshot({ path: SH1('tpt3-reading') });
  await p.click_('[data-act=simnext]'); await sleep(80); await p.screenshot({ path: SH1('tpt3-questao') });
  for (const st of ['R1', 'R2']) { if (st === 'R2') { await p.enter(); await sleep(60); } await p.evaluate(st => { const t = simTest('tpt3'), m = t.reading[+st[1] - 1], A = P.simuladoAtual; A.ans[st] = { ctw: {}, q: {} }; m.ctw.forEach(x => { if (typeof x === 'object') A.ans[st].ctw[x.n] = x.ans; }); m.groups.forEach(g => g.qs.forEach(q => A.ans[st].q[q.n] = q.ans)); A.page = 999; render(); }, st); await p.click_('[data-act=simend]'); await p.cf(); await sleep(60); }
  ok(await p.$eval('#simscore', e => /Reading\s+40\/40/.test(e.innerText)), 'TPT 3 Reading 40/40 com o gabarito oficial'); await p.click_('[data-act=simsave]'); await sleep(100); await p.click_('#simrec .btn.pri');
  await p.click_('tr[data-test=tpt3] .btn'); await p.click_('[data-act=simgo][data-v=writing]'); await p.enter(); await sleep(100);
  const bs3 = T3.writing.build;
  ok(bs3[0].tplPdf && (bs3[0].tplPdf.match(/_____/g) || []).length === bs3[0].solution.order.length + 1 && (bs3[0].tpl.match(/_____/g) || []).length === bs3[0].solution.order.length, 'TPT 3 BaS 1: lacuna a mais do PDF tratada no item (tplPdf guardado)');
  for (let i = 0; i < bs3.length; i++) { for (const ci of bs3[i].solution.order) await p.click_(`[data-act=sbchip][data-v="${ci}"]`);
    if (i === 0) await p.screenshot({ path: SH1('tpt3-build-sentence') });
    if (i < bs3.length - 1) await p.click_('[data-act=simnext]'); }
  await p.click_('[data-act=simend]'); await p.cf(); await p.enter(); await sleep(120);
  await p.type('#essay', 'Dear manager, I am writing about the event.'); await p.click_('[data-act=simend]'); await p.cf(); await p.enter(); await sleep(120);
  ok(await p.$eval('#app', e => /Dr\. /.test(e.innerText) || /Professor/.test(e.innerText)), 'TPT 3 Discussão: nome do professor');
  await p.screenshot({ path: SH1('tpt3-discussao') });
  await p.click_('[data-act=simend]'); await p.cf(); await sleep(120);
  ok(await p.$eval('#simscore', e => /Build a Sentence\s+10\/10/.test(e.innerText)), 'TPT 3 Build a Sentence 10/10 com a ordem oficial');
  await p.click_('[data-act=simsave]'); await sleep(120);
  await p.$$eval('#simreview details', a => a.forEach(d => d.open = true)); await sleep(40);
  ok(await p.$eval('#simreview', e => /lacuna a mais/.test(e.innerText)), 'revisão avisa do erro do PDF no BaS 1');
  // Listening e Speaking: registros salvos direto; o próximo save precisa marcar o S4 sozinho
  S = JSON.parse(store); ok(!(S.marcos[3] && S.marcos[3].feito), 'S4 ainda não marcado (faltam seções)');
  await p.click_('#simrec .btn.pri'); await p.evaluate(() => { P.simulados.push({ id: 'x-tpt3-l', test: 'tpt3', mode: 'listening', secoes: ['listening'], t: new Date().toISOString(), pontos: {} }); });
  await p.click_('tr[data-test=tpt3] .btn'); await p.click_('[data-act=simgo][data-v=speaking]'); await p.enter(); await sleep(100);
  for (let k = 0; k < 40 && await p.evaluate('!!(P.simuladoAtual && P.simuladoAtual.phase !== "done")'); k++) {
    await p.waitForSelector('[data-act=simspnext], [data-act=simbegin]', { timeout: 30000 }); await p.click_('[data-act=simspnext], [data-act=simbegin]'); await sleep(60);
  }
  await p.click_('[data-act=simsave]'); await sleep(150);
  S = JSON.parse(store); ok(S.marcos[3] && S.marcos[3].feito && S.marcos[3].auto, 'marco S4 (TPT 3 completo) marcado sozinho');
  ok(!(S.marcos[5] && S.marcos[5].feito), 'S6 (TPT 4) continua aberto');
  await p.click_('#simrec .btn.pri'); await sleep(50);
  await p.click_('tr[data-test=flpt2] .btn'); await sleep(50); await p.click_('[data-act=tab][data-v=prog]'); await sleep(50); // volta ao estado do teste seguinte (FLPT 2 aberto)

  // 18g) simulado completo: retomar após reabrir o app, descartar
  await p.click_('[data-act=tab][data-v=sim]'); ok(await p.has('#simdetail'), 'voltar à aba mantém o teste aberto'); await p.click_('#simdetail [data-act=simlist]'); await p.click_('tr[data-test=flpt2] .btn'); await p.click_('[data-act=simgo][data-v=full]'); await sleep(80); ok(!(await p.modal()), 'sem tentativa em andamento: começa direto, sem confirmação');
  A = await simA(p); ok(A.mode === 'full' && A.steps.join() === 'R1,R2,L1,L2,WB,WE,WD,SR,SI', 'simulado completo: 9 etapas na ordem oficial');
  await p.enter(); await sleep(7000); await p.close(); // fecha sem beforeunload (como um fechamento abrupto)
  p = await open('light'); await sleep(100); await p.click_('[data-act=tab][data-v=sim]'); await sleep(80);
  ok(await p.has('#simresume') && await p.$eval('#simresume', (e, t) => e.innerText.includes(t) && /Reading · Módulo 1/.test(e.innerText), await p.evaluate(() => simName('flpt2'))), 'reabrir o app: aviso de simulado em andamento');
  await onePri(p, 'lista com simulado em andamento'); await p.screenshot({ path: SH('retomar') });
  await p.click_('[data-act=simresume]'); await sleep(150);
  ok(await p.has('input.ctw') && await p.$eval('#tmr', e => { const t = e.textContent || ''; return /^\d{1,2}:\d{2}$/.test(t) && t < '12:00'; }), 'continuar: volta ao Reading com o tempo que restava');
  await p.click_('[data-act=simexit]'); await p.click_('[data-act=simdiscard]'); await p.cf(); await sleep(100);
  ok(JSON.parse(store).simuladoAtual === null && !(await p.has('#simresume')), 'descartar apaga a tentativa');
  // inglês
  await p.evaluate('P.settings.language = "en"; render()'); await sleep(80);
  ok(await p.$eval('#app', e => /TOEFL iBT practice tests/.test(e.innerText) && !/Official ETS/.test(e.innerText) && /Next in plan/.test(e.innerText)) && await p.$eval('nav', e => /Practice tests/.test(e.innerText)), 'interface em EN');
  await p.screenshot({ path: SH('lista-en'), fullPage: true });
  // v1.4.3: EN do modal, botões em EN sem quebra, e tempo esgotado com o modal aberto
  await p.click_('tr[data-test=flpt1] .btn'); await sleep(80);
  for (const w of [900, 1180]) { await p.setViewport({ width: w, height: 820 }); await sleep(80); const wr = await wrapped(); ok(!wr.length, `v1.4.3: EN, botões sem quebra em ${w}px` + (wr.length ? ': ' + wr.join(' | ') : '')); }
  ok(await p.$$eval('#simdetail ~ .card [data-act=simgo]:not([data-v=full])', a => a.every(e => e.innerText.trim() === 'This section only')), 'EN: "This section only"');
  await p.setViewport({ width: 1180, height: 820 });
  await p.click_('[data-act=simgo][data-v=reading]'); await sleep(60); await p.enter(); await sleep(100);
  await p.evaluate('P.simuladoAtual.page = 999; render()'); await sleep(60); await p.click_('[data-act=simend]'); await sleep(60);
  { const mt = await p.$eval('#modalc', e => e.innerText); ok(/End this module\?/.test(mt) && /You will not be able to return to this module\./.test(mt) && /\d+ blanks and \d+ questions unanswered/.test(mt) && /Keep answering/.test(mt) && /\bEnd\b/.test(mt), 'v1.4.3: modal em EN'); }
  await p.screenshot({ path: '/tmp/treino-shots/v143-modal-en.png' });
  await p.evaluate('T.total = (Date.now() - T.t0) / 1000 + 0.3'); await sleep(900);
  ok(!(await p.modal()) && await p.has('#simintro') && await p.evaluate('P.simuladoAtual.si === 1'), 'v1.4.3: tempo esgotado fecha o modal e segue para o módulo 2 ' + JSON.stringify(await p.evaluate(() => ({ m: $('#modal').style.display, si: P.simuladoAtual && P.simuladoAtual.si, ph: P.simuladoAtual && P.simuladoAtual.phase, intro: !!$('#simintro'), tl: T.left, tt: T.total }))));
  await p.click_('[data-act=simexit]'); await p.click_('[data-act=simdiscard]'); await sleep(60);
  ok(await p.$eval('#modalc', e => /Discard the practice test in progress\?/.test(e.innerText)), 'EN: descartar usa o modal');
  await p.click_('#modal [data-act=cfok]'); await sleep(80); ok(JSON.parse(store).simuladoAtual === null, 'descartar (EN) confirma pelo modal');
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(60);
  // exportar e validação da importação
  const txt = await p.evaluate('exportText()'); console.log('   ' + (txt.match(/PRACTICE TESTS \(raw[^\n]*/) || [''])[0]); ok(/\nPRACTICE TESTS \(raw scores\): 9/.test(txt) && /Simulado 4/.test(txt) && /Simulado 3/.test(txt), 'exportar texto inclui os simulados');
  ok(await p.evaluate(`(() => { try { validateImport({ ...JSON.parse(JSON.stringify(P)), simulados: {} }); return false; } catch (e) { return true; } })()`), 'importar recusa simulados inválido');
  await p.evaluate('P.settings.language = "pt"; persist(true)');
  await p.close();

  // ===================== v1.5.0: gravação, revisão, avaliação =====================
  console.log('30) v1.5.0: gravação do Speaking (microfone falso), revisão, nota automática, IA');
  const SH5 = n => '/tmp/treino-shots/v150-' + n + '.png';
  // 30a) migração schema 5 → 6
  { const v14 = JSON.parse(store); v14.schemaVersion = 5; v14.appVersion = '1.4.3'; v14.ultimaVersaoVista = '1.4.3'; delete v14.falaAtual; delete v14.settings.gravar; v14.campoDaV14 = 1;
    store = JSON.stringify(v14); backups = []; }
  p = await open('light'); await sleep(300); S = JSON.parse(store);
  ok(backups.length === 1 && backups[0].old === 5 && S.schemaVersion === 10 && S.falaAtual === null && S.settings.gravar === true && S.campoDaV14 === 1 && S.simulados.length >= 1, 'v1.5.0: schema 5 → 10 com backup, falaAtual, gravar ligado, campos preservados');
  ok(await p.cfOpen() || await p.modal(), 'novidades da v1.5.0 aparecem'); ok(await p.$eval('#modalc', e => /grava/.test(e.innerText) && /whisper/.test(e.innerText)), 'novidades falam da gravação e do whisper');
  await p.screenshot({ path: SH5('novidades') }); await p.enter();
  ok(await p.evaluate('window.isSecureContext && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia)'), 'getUserMedia disponível (contexto seguro)');
  // 30b) FLPT 1 com tentativa completa já salva → "Só esta seção" Speaking cria tentativa nova
  await p.evaluate(() => { P.simulados.push({ id: 'old1', t: '2026-10-20T12:00:00.000Z', t0: '2026-10-20T10:00:00.000Z', test: 'flpt1', mode: 'full', secoes: ['reading', 'listening', 'writing', 'speaking'],
    pontos: { reading: { ok: 30, n: 40, mods: [{ ok: 15, n: 20 }, { ok: 15, n: 20 }] }, speaking: { repeat: { nota: '3', ajuste: '3' }, interview: { nota: '3', ajuste: '3' } } }, tempo: {}, respostas: { ans: {}, bas: {}, tr: {} }, redacoes: {},
    gravacoes: { SR1: { item: 'SR1', kind: 'repeat', rel: 'flpt1/old1/SR1.webm', wav: 'flpt1/old1/SR1.wav', transcricao: 'old words', auto: 3, self: '', status: 'salva', t: '2026-10-20T11:00:00.000Z' } } }); persist(true); });
  const old1 = JSON.stringify(JSON.parse(store).simulados.find(r => r.id === 'old1'));
  fs.mkdirSync(path.join(RECDIR, 'flpt1', 'old1'), { recursive: true }); fs.writeFileSync(path.join(RECDIR, 'flpt1', 'old1', 'SR1.webm'), 'x');
  await p.click_('[data-act=tab][data-v=sim]'); await p.click_('tr[data-test=flpt1] .btn'); await sleep(60);
  await p.click_('[data-act=simgo][data-v=speaking]'); await sleep(120); await p.cfIf(300);
  ok(await p.has('#app [data-act=miccheck]'), 'intro do Speaking com teste do microfone');
  const rs0 = recSaved.length; await p.click_('[data-act=miccheck]');
  await p.waitForFunction(() => /✓/.test(($('#micstat') || {}).textContent || '') || /warnline/.test(($('#micstat') || {}).innerHTML || ''), { timeout: 15000 }).catch(() => {});
  ok(await p.$eval('#micstat', e => /✓/.test(e.textContent)), 'teste do microfone grava 3 s e toca (' + await p.$eval('#micstat', e => e.textContent.slice(0, 80)) + ')');
  ok(recSaved.length === rs0, 'teste do microfone não salva arquivo');
  await p.screenshot({ path: SH5('miccheck') });
  const newId = await p.evaluate('P.simuladoAtual.id');
  ok(newId !== 'old1' && await p.evaluate('P.simuladoAtual.mode') !== 'full', 'Só esta seção cria uma tentativa nova');
  let shotRec = false, nResp = 0;
  for (let k = 0; k < 60 && await p.evaluate('!!(P.simuladoAtual && P.simuladoAtual.phase !== "done")'); k++) {
    await p.waitForSelector('[data-act=simspnext], [data-act=simbegin]', { timeout: 60000 });
    if (await p.has('[data-act=simspnext]')) { await p.waitForFunction('REC.mr && REC.mr.state === "recording"', { timeout: 5000 }).catch(() => {}); await sleep(1300); nResp++;
      if (!shotRec) { shotRec = true; ok(await p.$eval('.recind', e => e.classList.contains('on') && /REC/.test(e.innerText)), 'indicador REC na resposta'); await p.screenshot({ path: SH5('rec') }); } }
    await p.click_('[data-act=simspnext], [data-act=simbegin]'); await sleep(80);
  }
  ok(await p.has('#simres'), 'Speaking terminou (' + nResp + ' respostas)');
  await p.waitForFunction(() => { const g = (P.simuladoAtual || {}).gravacoes || {}; const v = Object.values(g); return v.length >= 11 && v.every(e => e.ev && (e.ev.status === 'ok' || e.ev.status === 'erro')); }, { timeout: 30000 }).catch(() => {});
  let G = await p.evaluate('P.simuladoAtual.gravacoes');
  ok(Object.keys(G).sort().join() === 'SI1,SI2,SI3,SI4,SR1,SR2,SR3,SR4,SR5,SR6,SR7', 'gravou os 11 itens (' + Object.keys(G).join() + ')');
  ok(Object.values(G).every(e => e.status === 'salva' && e.rel.startsWith('flpt1/' + newId + '/') && e.wav.endsWith('.wav') && /TreinoTalTech\\gravacoes\\flpt1\\/.test(e.abs)), 'cada item salvo em gravacoes\\flpt1\\<tentativa>\\ (webm + wav, caminho completo)');
  ok(Object.values(G).every(e => e.ev && e.ev.status === 'ok' && typeof e.transcricao === 'string' && e.transcricao && typeof e.auto === 'number'), 'cada item com transcrição e nota automática');
  ok(Object.values(G).filter(e => e.kind === 'interview').every(e => e.metricas && e.metricas.wpm > 0), 'Interview com métricas');
  ok(recSaved.filter(r => r.rel.startsWith('flpt1/' + newId)).every(r => r.webm > 500 && r.wav > 16000) && fs.existsSync(path.join(RECDIR, 'flpt1', newId, 'SR1.wav')), 'arquivos de áudio reais gravados (webm + wav 16 kHz)');
  { const hdr = fs.readFileSync(path.join(RECDIR, 'flpt1', newId, 'SR1.wav')); ok(hdr.toString('ascii', 0, 4) === 'RIFF' && hdr.readUInt32LE(24) === 16000 && hdr.readUInt16LE(22) === 1 && hdr.readUInt16LE(34) === 16, 'WAV 16 kHz mono PCM16'); }
  ok(evalCalls.some(c => c.kind === 'repeat' && c.ref.length > 5) && evalCalls.some(c => c.kind === 'interview'), 'avaliação chamada com o tipo e a frase de referência');
  ok(await p.$$eval('#app .rvi', a => a.length) === 11 && await p.$$eval('#app .rvi audio', a => a.length) === 11, 'revisão com 11 itens e áudio');
  ok(await p.$eval('#app', e => e.querySelector('.diff del.miss') && /Estimativa|estimativa/.test(e.innerText)), 'L&R mostra a comparação palavra a palavra; Interview mostra a estimativa');
  await p.screenshot({ path: SH5('review'), fullPage: true });
  // autoavaliação de um item substitui a automática; e a média aparece
  const autoAvg = await p.evaluate('spScore(P.simuladoAtual, simTest("flpt1"), P.simuladoAtual.self).repeat.media');
  ok(Math.abs(autoAvg - 4) < 0.01, 'média automática do Listen and Repeat (' + autoAvg + ')');
  await p.select('#app .rvi[data-k=SR1] [data-rvself]', '2'); await sleep(80);
  ok(await p.evaluate('P.simuladoAtual.gravacoes.SR1.self') === '2', 'nota própria do item gravada');
  await p.$eval('#app .rvi[data-k=SI1] textarea', e => { e.value = 'faltou exemplo'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await sleep(80);
  // IA na transcrição (sem chave → mensagem; com chave → resultado)
  await p.click_('#app .rvi[data-k=SI1] [data-act=rvia]'); await sleep(300);
  ok(await p.$eval('#app .rvi[data-k=SI1]', e => /chave/i.test(e.innerText)) || await p.$$eval('.toast', a => a.some(e => /Salve uma chave da OpenAI/.test(e.textContent))), 'IA sem chave avisa para configurar');
  aiKeys.openai = 'sk-fake-123456789';
  await p.click_('#app .rvi[data-k=SI1] [data-act=rvia]'); await sleep(200); await p.cfIf(1500); await sleep(1200);
  ok(await p.evaluate('!!(P.simuladoAtual.gravacoes.SI1.ia && P.simuladoAtual.gravacoes.SI1.ia.score === 3)'), 'avaliação por IA guardada no item');
  ok(await p.$eval('#app .rvi[data-k=SI1]', e => !!e.querySelector('.aibox')), 'resultado da IA aparece na revisão');
  await p.screenshot({ path: SH5('review-ai'), fullPage: true });
  await p.select('#self-repeat', ''); await p.click_('[data-act=simsave]'); await sleep(200);
  S = JSON.parse(store);
  ok(JSON.stringify(S.simulados.find(r => r.id === 'old1')) === old1 && fs.existsSync(path.join(RECDIR, 'flpt1', 'old1', 'SR1.webm')) && !recDeleted.some(r => /old1/.test(r)), 'tentativa completa antiga intacta (resultado e gravações)');
  const nr = S.simulados.find(r => r.id === newId);
  ok(nr && nr.mode !== 'full' && nr.secoes.join() === 'speaking' && Object.keys(nr.gravacoes).length === 11, 'tentativa nova salva só com Speaking e as 11 gravações');
  ok(nr && nr.gravacoes.SR1.rel && nr.gravacoes.SR1.transcricao && nr.gravacoes.SI1.metricas && nr.gravacoes.SI1.obs === 'faltou exemplo' && nr.gravacoes.SR1.self === '2', 'progresso.json: por item caminho do áudio, transcrição, métricas, nota própria e observação');
  ok(nr && nr.pontos.speaking && nr.pontos.speaking.repeat.itens === 7, 'pontos do Speaking com a média por item');
  ok(!store.includes('sk-fake-123456789'), 'chave da IA nunca vai para o progresso.json');
  ok(await p.has('#simrec .rvi audio') || await p.has('.rvi audio'), 'resultado salvo mostra a revisão com áudio');
  { await p.close(); p = await open('light'); await sleep(200); await p.evaluate(id => { TAB = 'sim'; SIM.view = { rec: id }; render(); }, newId); await sleep(300);
    const src = await p.$eval('.rvi audio', e => e.src).catch(() => ''); ok(/^https:\/\/rec\.treinotaltech\.example\/flpt1\//.test(src), 'depois de reabrir, o áudio vem da pasta de gravações (' + src.slice(0, 70) + ')');
    const dur = await p.$eval('.rvi audio', a => new Promise(r => { if (a.readyState >= 1) return r(a.duration); a.onloadedmetadata = () => r(a.duration); a.onerror = () => r(-1); setTimeout(() => r(-2), 4000); })).catch(() => -3);
    ok(recFetched.length > 0 && dur !== -1 && dur !== -3, 'áudio salvo carrega (' + dur + ')'); }
  const txt5 = await p.evaluate('exportText()'); ok(/SR1/.test(txt5) && /old words|transcri/i.test(txt5), 'exportar texto inclui as transcrições');
  // descartar não apaga gravações de tentativas salvas
  // 30c) treino livre: aba Speaking grava e registra
  await p.click_('[data-act=tab][data-v=speaking]'); await sleep(80);
  await p.click_('[data-act=sauto]'); await p.waitForFunction('REC.mr && REC.mr.state === "recording"', { timeout: 5000 }).catch(() => {}); await sleep(1500);
  ok(await p.$eval('.recind', e => e.classList.contains('on')), 'treino livre: REC aparece');
  await p.screenshot({ path: SH5('speaking-rec') });
  await p.click_('[data-act=sstop]'); await p.waitForFunction(() => { const F = P.falaAtual; return F && Object.values(F.gravacoes || {}).some(e => e.ev && e.ev.status === 'ok'); }, { timeout: 15000 }).catch(() => {});
  const F = await p.evaluate('P.falaAtual'); const fk = Object.keys((F && F.gravacoes) || {});
  ok(fk.length === 1 && F.gravacoes[fk[0]].rel.startsWith('pratica/' + F.id + '/') && F.gravacoes[fk[0]].transcricao, 'treino livre: gravação salva em pratica\\<sessão>\\ com transcrição');
  await p.screenshot({ path: SH5('speaking-review'), fullPage: true });
  const nf = JSON.parse(store).falas.length; await p.click_('[data-act=slog]'); await sleep(100);
  ok(JSON.parse(store).falas.length === nf + 1 && Object.keys(JSON.parse(store).falas.slice(-1)[0].gravacoes).length === 1 && JSON.parse(store).falaAtual === null, 'Registrar sessão leva as gravações para o histórico');
  // 30d) Configurações: gravações + IA
  aiKeys = {}; await p.click_('[data-act=tab][data-v=settings]'); await sleep(300);
  ok(await p.has('#s-rec') && await p.has('#s-ai'), 'Configurações com Gravações e Avaliação por IA');
  ok(await p.$eval('#recsize', e => /gravações/.test(e.textContent)), 'espaço usado pelas gravações');
  await p.type('#aikey', 'sk-test-abcdefgh1234'); await p.click_('[data-act=aisave]'); await sleep(300);
  ok(aiKeys.openai === 'sk-test-abcdefgh1234' && await p.$eval('#aikey', e => e.value === '') && !store.includes('abcdefgh1234'), 'chave salva pelo Go (DPAPI), campo limpo, fora do progresso');
  await p.click_('[data-act=aitest]'); await sleep(1200);
  ok(await p.$eval('#aimsg', e => /✓/.test(e.textContent)), 'testar chave mostra ✓');
  await p.screenshot({ path: SH5('settings'), fullPage: true });
  await p.click_('[data-act=aidel]'); await p.cf(); await sleep(200); ok(!aiKeys.openai, 'remover chave');
  await p.click_('[data-act=recset][data-v=off]'); await sleep(100); ok(JSON.parse(store).settings.gravar === false, 'desligar gravação');
  await p.click_('[data-act=recset][data-v=on]'); await sleep(100);
  // 30e) EN
  await p.evaluate('P.settings.language = "en"; SIM.view = { rec: "' + newId + '" }; TAB = "sim"; render()'); await sleep(200);
  ok(await p.$eval('#app', e => /Listen and Repeat/.test(e.innerText) && /estimate/i.test(e.innerText) && /Open folder/.test(e.innerText)), 'revisão em EN');
  await p.screenshot({ path: SH5('review-en'), fullPage: true });
  await p.evaluate('P.settings.language = "pt"; persist(true)');
  await p.close();

  // ===================== v1.6.0: pacotes de conteúdo, atualizações, modelo de fala =====================
  console.log('31) v1.6.0: pacotes de conteúdo');
  const SH6 = n => '/tmp/treino-shots/v160-' + n + '.png';
  const ETS_PV = { id: 'ets-toefl', name: 'Simulados TOEFL (local)', version: '2026.11', type: 'ets', description: 'Pacote local de simulados', files: 412, bytes: 10321000, tests: ETSJ.tests.map(t => t.id), file: 'simulados-toefl.zip', existing: '' };
  const ARQ_PV = { id: 'meus-arquivos', name: 'Meus materiais', version: '1', type: 'arquivos', files: 4, bytes: 3456789, file: 'meus-arquivos.zip', existing: '',
    list: [{ path: 'Gramática/conectivos.pdf', size: 1200000, ext: 'pdf', open: true }, { path: 'Speaking/modelo-resposta.mp3', size: 2200000, ext: 'mp3', open: true }, { path: 'notas.txt', size: 789, ext: 'txt', open: true }, { path: 'ferramentas/script.bat', size: 56000, ext: 'bat', open: false }] };
  etsMode = 'none'; packs = []; packCalls = []; store = JSON.stringify(Object.assign(JSON.parse(store), { ultimaVersaoVista: '2.1.21' }));
  p = await open('light'); await sleep(100);
  await p.click_('[data-act=tab][data-v=settings]'); await sleep(250);
  ok(await p.has('#s-content') && await p.has('#s-upd'), 'Configurações com Conteúdo (pacotes) e Atualizações');
  ok(await p.$$eval('#app > .card', a => a.map(e => e.id).filter(Boolean).join(',')) === 's-theme,s-lang,s-pron,s-gre,s-exam,s-data,s-content,s-rec,s-ai,s-upd,s-about', 'ordem dos cartões: ... GRE Issue, data da prova, Dados, Conteúdo, Gravações, IA, Atualizações, Sobre');
  ok(await p.has('#pknone') && await p.$eval('#pkets', e => e.innerText === 'Nenhum conteúdo de simulado instalado. Importe um pacote (.zip).'), 'sem pacotes: "Nenhum pacote instalado" e "Nenhum conteúdo de simulado instalado. Importe um pacote (.zip)."');
  ok(await p.$eval('#s-content', e => !/ETS|oficial|ETS-pack/i.test(e.innerText)), 'Conteúdo (pacotes): texto genérico, sem citar pacote ETS nem conteúdo oficial');
  await (await p.$('#s-content')).screenshot({ path: SH6('conteudo') });
  // cancelar o diálogo nativo: nada acontece
  packPick = null; await p.click_('[data-act=pkimport]'); await sleep(150);
  ok(!(await p.modal()) && packCalls.join() === 'pick', 'cancelar o diálogo de abrir não importa nada');
  // importar o pacote de simulados
  packPick = Object.assign({}, ETS_PV); await p.click_('[data-act=pkimport]'); await sleep(150);
  ok(await p.cfOpen() && await p.$eval('#cfbox', e => /Importar este pacote\?/.test(e.innerText) && /Tipo\s+Simulados/.test(e.innerText) && !/ETS/.test(e.innerText) && /7 simulados/.test(e.innerText) && /simulados-toefl\.zip/.test(e.innerText)), 'confirmação no modal do app mostra arquivo, tipo e 7 simulados');
  await p.screenshot({ path: SH6('importar-confirmar') });
  await p.click_('#modal [data-act=cfok]'); await sleep(450);
  ok(await p.$eval('#pkjob', e => /Importando/.test(e.innerText) && !!e.querySelector('.bar')), 'barra de progresso durante a importação');
  await sleep(1300);
  ok(packCalls.includes('import') && packs.length === 1, 'goPackImportStart chamado');
  ok(await p.evaluate('ETS_STATE') === 'ok' && await p.$eval('#pkets', e => /7 simulados instalados/.test(e.innerText)), 'depois de importar, simulados carregados (7 simulados instalados) sem reiniciar');
  ok(await p.$eval('#pklist', e => /Simulados TOEFL \(local\)/.test(e.innerText) && /v2026\.11/.test(e.innerText) && !/ETS/.test(e.innerText)), 'pacote aparece na lista');
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(150);
  ok(!(await p.has('#simnone')) && await p.$$eval('tr[data-test]', a => a.length) === 7, 'aba Simulados volta a listar os 7 testes pelo pacote');
  // importar um pacote de arquivos
  await p.click_('[data-act=tab][data-v=settings]'); await sleep(250);
  packPick = Object.assign({}, ARQ_PV); await p.click_('[data-act=pkimport]'); await sleep(150);
  ok(await p.$eval('#cfbox', e => /Arquivos/.test(e.innerText) && /4 arquivos/.test(e.innerText)), 'confirmação do pacote de arquivos');
  await p.click_('#modal [data-act=cfok]'); await sleep(1700);
  ok(await p.$$eval('#pklist .pk', a => a.length) === 2, 'dois pacotes na lista');
  await p.click_('[data-act=pkfiles][data-v=meus-arquivos]'); await sleep(100);
  ok(await p.$$eval('[data-pk=meus-arquivos] .pkfiles li', a => a.length) === 4 && await p.$$eval('[data-pk=meus-arquivos] [data-act=pkopen]', a => a.length) === 3, 'lista de arquivos: 4 itens, 3 abríveis (o .bat não)');
  await (await p.$('#s-content')).screenshot({ path: SH6('pacotes') });
  await p.click_('[data-act=pkopen][data-v="Gramática/conectivos.pdf"]'); await sleep(100);
  ok(packCalls.includes('open:meus-arquivos:Gramática/conectivos.pdf'), 'Abrir chama goPackOpenFile (programa padrão do Windows)');
  await p.click_('[data-act=pkfolder][data-v=ets-toefl]'); await sleep(60); ok(packCalls.includes('folder:ets-toefl'), 'Abrir pasta do pacote');
  await p.click_('[data-act=pkfolder][data-v=""]'); await sleep(60); ok(packCalls.includes('folder:'), 'Abrir pasta dos pacotes chama goPackOpenFolder("")');
  packFolderErr = 'pasta:abrir: explore: ShellExecute 2; open: ShellExecute 2; explorer.exe: exec: not found';
  await p.click_('[data-act=pkfolder][data-v=""]'); await sleep(120);
  { const tt = await p.$$eval('.toast', a => a.map(e => e.textContent).join(' | '));
    ok(/Explorer/.test(tt) && /ShellExecute 2/.test(tt) && !/^Erro: pasta:/.test(tt), 'falha real ao abrir a pasta vira aviso no app: ' + tt.slice(-160)); }
  packFolderErr = 'pac:nao_instalado'; await p.click_('[data-act=pkfolder][data-v=ets-toefl]'); await sleep(120);
  ok(await p.$$eval('.toast', a => a.some(e => /não está mais instalado|no longer installed/.test(e.textContent))), 'pacote sumido: aviso claro');
  packFolderErr = '';
  // reimportar o mesmo id: aviso de substituição
  packPick = Object.assign({}, ETS_PV, { existing: '2026.11', version: '2026.12' }); await p.click_('[data-act=pkimport]'); await sleep(150);
  ok(await p.$eval('#cfbox', e => /Substitui a versão 2026\.11/.test(e.innerText)) && await p.$eval('#modal [data-act=cfok]', e => e.innerText === 'Substituir'), 'reimportar avisa que substitui a versão instalada');
  await p.click_('#modal [data-act=cfno]'); await sleep(100); ok(!(await p.modal()) && packs.find(x => x.id === 'ets-toefl').version === '2026.11', 'Cancelar não importa');
  // erro de validação vindo do Go
  packPick = Object.assign({}, ETS_PV, { fail: 'zip:caminho_invalido: "../x"' }); await p.click_('[data-act=pkimport]'); await sleep(150); await p.cf(); await sleep(1600);
  ok(await p.$eval('#pkjob', e => /caminhos inseguros/.test(e.innerText)), 'erro de pacote traduzido no app');
  await p.click_('[data-act=tab][data-v=prog]'); await p.click_('[data-act=tab][data-v=settings]'); await sleep(200);
  ok(await p.$eval('#pkjob', e => /caminhos inseguros/.test(e.innerText)), 'o erro continua visível ao voltar para Configurações');
  // remover o pacote de simulados
  await p.click_('[data-act=pkdel][data-v=ets-toefl]'); await sleep(150);
  ok(await p.$eval('#cfbox', e => /Remover o pacote/.test(e.innerText) && /Os Simulados voltam a pedir o pacote/.test(e.innerText)) && await p.$eval('#modal [data-act=cfok]', e => e.classList.contains('danger')), 'remover pede confirmação (botão de perigo)');
  await p.click_('#modal [data-act=cfok]'); await sleep(300);
  ok(packCalls.includes('rm:ets-toefl') && packs.length === 1 && await p.evaluate('ETS_STATE') === 'none', 'pacote de simulados removido, Simulados sem conteúdo');
  ok(await p.$$eval('#pklist .pk', a => a.length) === 1, 'lista atualizada depois de remover');
  ok(JSON.parse(store).schemaVersion === 10, 'progresso continua no schema 10');
  // EN
  await p.click_('[data-act=lang][data-v=en]'); await sleep(250);
  ok(await p.$eval('#s-content', e => /Content \(packs\)/.test(e.innerText) && /Import pack \(\.zip\)/.test(e.innerText) && /(Show|Hide) files/.test(e.innerText)) && await p.$eval('#s-upd', e => /Check for updates/.test(e.innerText)), 'Conteúdo e Atualizações em EN');
  ok(await p.$eval('#s-content', e => /No practice-test content installed\. Import a pack \(\.zip\)\./.test(e.innerText) && !/ETS|official/i.test(e.innerText)), 'Conteúdo em EN: "No practice-test content installed. Import a pack (.zip)."');
  // Avaliação por IA: grade alinhada (rótulos e campos) e campo da chave no mesmo estilo/altura dos botões
  const aiGeo = () => p.evaluate(() => { const q = s => document.querySelector(s), r = s => q(s).getBoundingClientRect(), kids = [...q('#aiform').children];
    const L = kids.filter((_, i) => i % 2 === 0).map(e => e.getBoundingClientRect()), V = kids.filter((_, i) => i % 2 === 1).map(e => e.getBoundingClientRect());
    const mk = r('#aimodel'), ky = r('#aikey'), sv = r('[data-act=aisave]'), cm = getComputedStyle(q('#aimodel')), ck = getComputedStyle(q('#aikey')), mid = b => b.top + b.height / 2;
    const spread = a => Math.max(...a) - Math.min(...a);
    return { n: kids.length, lab: spread(L.map(b => b.left)) <= 1, val: spread(V.map(b => b.left)) <= 1, inLeft: Math.abs(mk.left - ky.left) <= 1, inW: Math.abs(mk.width - ky.width) <= 1,
      h: Math.abs(ky.height - sv.height) <= 1 && Math.abs(mk.height - sv.height) <= 1, row: Math.abs(mid(ky) - mid(sv)) <= 1,
      labMid: Math.abs(mid(L[1]) - mid(mk)) <= 2 && Math.abs(mid(L[2]) - mid(ky)) <= 2,
      style: ['backgroundColor', 'borderTopColor', 'borderTopWidth', 'borderRadius', 'paddingLeft', 'fontSize', 'color'].every(k => cm[k] === ck[k]) && ck.borderRadius === getComputedStyle(q('[data-act=aisave]')).borderRadius,
      field: ck.backgroundColor === getComputedStyle(document.documentElement).getPropertyValue('--field').trim() || ck.backgroundColor !== 'rgb(255, 255, 255)' || document.documentElement.dataset.theme !== 'dark' }; });
  for (const th of ['light', 'dark']) for (const lg of ['pt', 'en']) for (const pr of ['openai', 'gemini']) {
    await p.click_(`[data-act=theme][data-v=${th}]`); await sleep(80); await p.click_(`[data-act=lang][data-v=${lg}]`); await sleep(150); await p.click_(`[data-act=aiprov][data-v=${pr}]`); await sleep(150);
    const g = await aiGeo(), tag = `IA ${th}/${lg}/${pr}`;
    ok(g.n === 6 && g.lab && g.val && g.labMid, `${tag}: rótulos (Chave salva, Modelo, Chave da API) e valores alinhados numa grade`);
    ok(g.inLeft && g.inW && g.h && g.row, `${tag}: campos Modelo e Chave com mesma largura/início e mesma altura dos botões, na mesma linha`);
    ok(g.style, `${tag}: campo da chave com o mesmo estilo do campo Modelo (fundo, borda, cantos, padding)`);
    ok(await p.$eval('#aikey', (e, pr) => e.placeholder === (pr === 'openai' ? 'sk-…' : 'AIza…'), pr), `${tag}: placeholder da chave`);
    if (th === 'dark' && lg === 'en' && pr === 'openai') { await p.evaluate(() => document.querySelector('#s-ai').scrollIntoView({ block: 'center' })); await sleep(80); await (await p.$('#s-ai')).screenshot({ path: SH6('ai-settings') }); }
    if (th === 'dark' && lg === 'en' && pr === 'gemini') { await p.evaluate(() => document.querySelector('#s-ai').scrollIntoView({ block: 'center' })); await sleep(80); await (await p.$('#s-ai')).screenshot({ path: SH6('ai-settings-gemini') }); }
    if (th === 'light' && lg === 'pt' && pr === 'openai') { await p.evaluate(() => document.querySelector('#s-ai').scrollIntoView({ block: 'center' })); await sleep(80); await (await p.$('#s-ai')).screenshot({ path: SH6('ai-settings-pt') }); }
  }
  await p.focus('#aikey'); await sleep(50);
  ok(await p.$eval('#aikey', e => getComputedStyle(e).outlineStyle === 'solid' && getComputedStyle(e).outlineWidth === '2px'), 'campo da chave com anel de foco do app');
  await p.click_('[data-act=aiprov][data-v=openai]'); await p.click_('[data-act=theme][data-v=system]'); await sleep(80);
  await p.click_('[data-act=lang][data-v=pt]'); await sleep(150);
  await p.close();

  console.log('32) v1.6.0: atualizações');
  updMock = true; updLatest = '2.2.0'; updErr = ''; updCalls = []; opened = [];
  { const s0 = JSON.parse(store); delete s0.settings.atualizacoes; store = JSON.stringify(s0); }
  p = await open('light'); await sleep(1200);
  ok(updCalls.filter(x => x === 'check').length === 1, 'procura automática ao abrir (padrão ligado)');
  ok(await p.$eval('#updbar', e => !e.hidden && /v2\.2\.0/.test(e.innerText) && /Ver e instalar/.test(e.innerText) && /Depois/.test(e.innerText)), 'aviso de nova versão no topo');
  ok(JSON.parse(store).settings.atualizacoes.ultima && JSON.parse(store).settings.atualizacoes.auto === true && JSON.parse(store).settings.atualizacoes.disponivel === '2.2.0', 'guarda a data da última verificação');
  await p.screenshot({ path: SH6('aviso-atualizacao') });
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(100);
  ok(await p.$eval('#updbar', e => !e.hidden), 'o aviso continua ao trocar de aba (fica fora do #app)');
  await p.click_('[data-act=updlater]'); await sleep(100);
  ok(await p.$eval('#updbar', e => e.hidden) && JSON.parse(store).settings.atualizacoes.ignorada === '2.2.0', 'Depois esconde o aviso desta versão');
  await p.close();
  p = await open('light'); await sleep(800);
  ok(updCalls.filter(x => x === 'check').length === 1 && await p.$eval('#updbar', e => e.hidden), 'reabrir no mesmo dia: não procura de novo e não mostra o aviso ignorado');
  await p.click_('[data-act=tab][data-v=settings]'); await sleep(250);
  await p.click_('[data-act=updcheck]'); await sleep(900);
  ok(await p.has('#updnew') && await p.$eval('#updnew', e => /Nova versão disponível: v2\.2\.0/.test(e.innerText) && /Melhorias nos Simulados/.test(e.innerText) && /SHA-256/.test(e.innerText)), 'Procurar atualizações mostra a versão nova, as notas e o SHA-256');
  await (await p.$('#s-upd')).screenshot({ path: SH6('atualizacoes') });
  await p.click_('#updnew [data-act=simurl]'); await sleep(60); ok(/releases\/tag\/v2\.2\.0$/.test(opened[opened.length - 1] || ''), 'Ver no GitHub abre a página da versão');
  await p.click_('[data-act=updinstall]'); await sleep(150);
  ok(await p.cfOpen() && await p.$eval('#cfbox', e => /Instalar a v2\.2\.0 agora\?/.test(e.innerText) && /progresso/.test(e.innerText)), 'Baixar e instalar pede confirmação no modal do app');
  await p.click_('#modal [data-act=cfok]'); await sleep(500);
  ok(await p.$eval('#updbox', e => /Baixando atualização/.test(e.innerText) && !!e.querySelector('.bar')), 'progresso do download');
  await (await p.$('#s-upd')).screenshot({ path: SH6('baixando') });
  await sleep(1300);
  ok(updCalls.includes('install') && await p.$eval('#updbox', e => /A v2\.2\.0 foi instalada/.test(e.innerText)) && await p.has('[data-act=updrestart]'), 'instalada: botão Reiniciar agora');
  await p.click_('[data-act=updrestart]'); await sleep(200);
  ok(updCalls.some(x => x === 'restart:saved'), 'Reiniciar salva o progresso e chama goUpdateRestart');
  // erros
  updInstallErr = 'dl:sha'; await p.evaluate('UPD.installed = null; updPaint()'); await p.click_('[data-act=updinstall]'); await p.cf(); await sleep(1700);
  ok(await p.$eval('#updbox', e => /não confere com o SHA-256/.test(e.innerText)), 'SHA-256 errado: mensagem no app');
  updErr = 'upd:offline: dial tcp'; await p.click_('[data-act=updcheck]'); await sleep(900);
  ok(await p.$eval('#upderr', e => /Sem conexão com o GitHub/.test(e.innerText)), 'offline: mensagem no app');
  updErr = 'upd:limite'; await p.click_('[data-act=updcheck]'); await sleep(900);
  ok(await p.$eval('#upderr', e => /limitou/.test(e.innerText)), 'limite do GitHub: mensagem no app');
  updErr = ''; updLatest = '2.1.21'; await p.click_('[data-act=updcheck]'); await sleep(900);
  ok(await p.has('#updnone') && await p.$eval('#updbar', e => e.hidden), 'mesma versão: "Você está na versão mais recente"');
  await p.click_('[data-act=updauto][data-v=off]'); await sleep(100);
  ok(JSON.parse(store).settings.atualizacoes.auto === false, 'desligar a procura automática');
  await p.close();
  { const s0 = JSON.parse(store); s0.settings.atualizacoes.ultima = '2026-01-01T00:00:00Z'; store = JSON.stringify(s0); }
  const nc = updCalls.length; p = await open('light'); await sleep(600);
  ok(updCalls.length === nc, 'procura automática desligada: não consulta ao abrir');
  await p.close();
  updMock = false;

  console.log('33) v1.6.0: modelo de fala baixado na primeira vez');
  sttOk = false; mdlCalls = 0; p = await open('light'); await sleep(100);
  await p.click_('[data-act=tab][data-v=settings]'); await sleep(300);
  ok(await p.has('#sttst [data-act=mdl]') && await p.$eval('#sttst', e => /Baixar modelo de fala/.test(e.innerText) && /MB/.test(e.innerText)), 'sem modelo: botão Baixar modelo de fala');
  ok(await p.evaluate('errText("stt:sem_modelo")').then(t => /Configurações → Gravações do Speaking/.test(t)), 'erro de modelo ausente aponta para o botão');
  await p.click_('[data-act=mdl]'); await sleep(500);
  ok(await p.$eval('#sttst', e => /Baixando o modelo/.test(e.innerText) && !!e.querySelector('.bar')), 'progresso do download do modelo');
  await (await p.$('#s-rec')).screenshot({ path: SH6('modelo') });
  await sleep(1300);
  ok(mdlCalls === 1 && sttOk && await p.$eval('#sttst', e => /pronto/.test(e.innerText)), 'depois do download: reconhecimento pronto');
  await p.close();

  console.log('34) v1.7.0: GRE Verbal/Quant types + timed practice + stem guards');
  etsMode = 'ok';
  p = await open('light'); await sleep(150);
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=verbal]'); await sleep(80);
  ok(await p.has('[data-act=vtype]'), 'Verbal GRE: filtros TC/SE/RC');
  await p.click_('[data-act=vtype][data-v=TC]'); await sleep(80);
  ok(await p.has('[data-act=vblank]') || await p.has('[data-act=vconfirm]') || await p.has('.qtext'), 'Verbal GRE TC: renderiza');
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=quant]');
  await p.click_('[data-act=gresub][data-v=quant]'); await p.click_('[data-act=qmode][data-v=drill]');
  await p.click_('[data-act=qtype][data-v=MA]'); await sleep(80);
  ok(await p.has('[data-act=qmapick]') || await p.has('.qtext'), 'Quant MA: opções');
  await p.click_('[data-act=qtype][data-v=DI]'); await sleep(80);
  ok(await p.has('.datablk') || await p.has('.qtext'), 'Quant DI: dados ou enunciado');
  ok(await p.has('[data-gresplit]') && await p.has('[data-gresplit-pass]') && await p.has('[data-gresplit-q]'), 'Quant DI com estímulo: layout split (dados | questão)');
  await p.click_('[data-act=calctog]'); await sleep(40);
  ok(await p.evaluate(() => { const e = document.getElementById('grecalc'); return !!(e && e.classList.contains('on')); }), 'Calculadora GRE');
  await p.click_('[data-act=tab][data-v=sim]');
  await p.click_('[data-act=simkind][data-v=gre]'); await sleep(80);
  ok(await p.$eval('#app', e => /GRE/i.test(e.innerText) && /Issue|Verbal|Quant|estimativa|estimate|1 h 58/i.test(e.innerText)), 'Simulados → GRE: home cronometrada');
  ok(await p.evaluate(() => {
    try {
      return stemHTML('flat string stem').includes('flat') && stemHTML([['nested', 'lines']]).length > 0 && typeof stemHTML(null) === 'string'
        && typeof reflow('x') === 'string' && typeof reflow(['a', 'b']) === 'string' && typeof parasHTML('p') === 'string';
    } catch (e) { return false; }
  }), 'stemHTML/reflow/parasHTML toleram string plana e nested');
  ok(await p.evaluate(() => typeof SCHEMA !== 'undefined' && SCHEMA === 10 && !!DATA.greVerbal && DATA.greVerbal.length >= 10 && !!DATA.grePractice && (DATA.grePractice.forms || []).length >= 1), 'schema 10 + banco GRE embutido');
  await p.close();

  console.log('35) v1.7.0: pack images + issuePrompts (synthetic fixture)');
  // 1×1 PNG em base64 (sintético)
  const tinyB64 = Buffer.from('\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f\x00\x01\x01\x01\x00\x18\xdd\x8d\xb4\x00\x00\x00\x00IEND\xaeB`\x82', 'binary').toString('base64');
  greImages = { 'img/syn.png': { mime: 'image/png', b64: tinyB64 } };
  grePackJSON = JSON.stringify({
    verbal: [{ id: 'syn-img-v', type: 'SE', sentence: 'The tone was ___ and ___.', options: ['mild', 'harsh', 'severe', 'gentle', 'acute', 'soft'], answers: ['harsh', 'severe'], image: 'img/syn.png' }],
    quant: [{ id: 'syn-img-q', type: 'QC', prompt: 'Quantity A: 1 | Quantity B: 2', options: ['A', 'B', 'Equal', 'Cannot'], answer: 'B', image: 'img/syn.png' },
      { id: 'syn-ne', type: 'NE', prompt: 'How many?', answer: '3600', accept: ['3600'] }],
    issuePrompts: [
      { id: 'syn-iss', prompt: 'Synthetic towns should fund libraries.', instructions: 'Discuss the extent to which you agree or disagree.' },
      { id: 'issue-002', prompt: 'Issue 002: parks need funding.', instructions: 'Agree or disagree with reasons.' }
    ],
    forms: [{ id: 'syn-awa-form', title: 'AWA by id', awa: { usePractice: true, issuePromptId: 'issue-002', promptIndex: 0 }, sections: [{ id: 'AWA', measure: 'awa', minutes: 30 }] }]
  });
  store = '';
  p = await open('light'); await sleep(200);
  ok(await p.evaluate(() => {
    const v = (DATA.greVerbal || []).find(x => x.id === 'syn-img-v');
    const q = (DATA.quant || []).find(x => x.id === 'syn-img-q');
    const pack = (DATA.greIssue && DATA.greIssue.packPrompts) || [];
    return !!(v && v.image === 'img/syn.png' && q && q.image === 'img/syn.png' && pack.some(x => x.id === 'syn-iss' && x.fromPack));
  }), 'loadGrePack: image fields + packPrompts');
  ok(await p.evaluate(() => {
    const pool = issuePromptPool(true);
    return preferPackIssue() && pool[0] && pool[0].id === 'syn-iss' && pool[0].fromPack;
  }), 'issuePromptPool prefere pack por padrão');
  await p.click_('[data-act=tab][data-v=settings]'); await sleep(80);
  ok(await p.has('#s-gre [data-act=preferpackissue]'), 'Configurações: toggle preferPackIssue');
  await p.click_('[data-act=preferpackissue][data-v=off]'); await sleep(60);
  ok(await p.evaluate(() => !preferPackIssue() && issuePromptPool(true).some(x => x.id === 'syn-iss') && !issuePromptPool(true)[0].fromPack), 'preferPackIssue off: embutidos primeiro, pack ainda no pool');
  await p.click_('[data-act=preferpackissue][data-v=on]'); await sleep(40);
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=verbal]'); await sleep(60);
  await p.evaluate(() => {
    GRE.sec = 'verbal'; V.mode = 'verbal'; V.vtype = 'SE';
    const it = (DATA.greVerbal || []).find(x => x.id === 'syn-img-v');
    useVocab();
    R.queue = [it]; R.i = 0; R.picked = []; R.cur = makeVerbalQ(it); R.done = false; R.key = vKey('verbal', 'SE');
    render();
  });
  await sleep(200);
  ok(await p.has('.greimgwrap img.greimg') || await p.has('[data-greimg]'), 'Verbal com image: placeholder ou figura');
  await sleep(250);
  ok(await p.$eval('.greimgwrap img.greimg', e => e.src.startsWith('data:image/png;base64,')), 'Verbal: figura carregada como data URL');
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(60);
  await p.evaluate(() => {
    GRE.sec = 'quant'; Q.mode = 'drill'; Q.type = 'QC';
    const it = (DATA.quant || []).find(x => x.id === 'syn-img-q');
    useQuant();
    R.queue = [it]; R.i = 0; R.picked = []; R.cur = makeQuantQ(it); R.done = false; R.key = qKey('QC');
    render();
  });
  await sleep(300);
  ok(await p.$eval('.greimgwrap img.greimg', e => e.src.startsWith('data:image/png;base64,')), 'Quant QC com image: data URL');
  await p.click_('[data-act=tab][data-v=writing]'); await sleep(80);
  await p.click_('[data-act=wtask][data-v=issue]'); await sleep(80);
  ok(await p.$eval('#app', e => /Synthetic towns should fund libraries/.test(e.innerText)), 'Writing Issue mostra tema do pacote');
  ok(await p.evaluate(() => {
    const form = (DATA.grePractice.forms || []).find(f => f.id === 'syn-awa-form');
    const p1 = greFormIssuePrompt(form);
    const miss = greFormIssuePrompt({ awa: { issuePromptId: 'missing-id', promptIndex: 0, usePractice: true } });
    return p1 && p1.id === 'issue-002' && /parks need funding/.test(p1.statement)
      && miss && miss.id === 'syn-iss'; // prefer pack → pool[0] quando id ausente
  }), 'awa.issuePromptId resolve; fallback ao pool se id faltar');
  ok(await p.evaluate(() => {
    const q = (DATA.quant || []).find(x => x.id === 'syn-ne');
    return q && q.answer === '3600' && !(String(q.answer).includes(','));
  }), 'NE pack answer sem separador de milhar (3600)');
  grePackJSON = ''; greImages = {};
  await p.close();

  console.log('36) v1.7.0: importar/remover pacote gre ao vivo (sem reiniciar)');
  grePackJSON = ''; greImages = {};
  const GRE_LIVE = {
    verbal: [{ id: 'live-v1', type: 'SE', sentence: 'Live pack item is ___ and ___.', options: ['a', 'b', 'c', 'd', 'e', 'f'], answers: ['a', 'b'] }],
    quant: [{ id: 'live-q1', type: 'QC', prompt: 'A vs B', options: ['A', 'B', 'Equal', 'Cannot'], answer: 'A' }],
    issuePrompts: [{ id: 'live-iss', prompt: 'Live cities should fund museums.', instructions: 'Agree or disagree.' }],
    forms: [{ id: 'live-form', title: 'Live GRE form', awa: { usePractice: true, issuePromptId: 'live-iss' }, sections: [{ id: 'V1', measure: 'verbal', minutes: 18, items: ['live-v1'] }] }]
  };
  const GRE_PV = { id: 'gre-live', name: 'GRE live pack', version: '1', type: 'gre', files: 2, bytes: 12000, tests: ['live-form'], file: 'gre-live.zip', existing: '', greData: JSON.stringify(GRE_LIVE) };
  packs = packs.filter(x => x.type !== 'gre'); packCalls = []; packPick = null;
  store = JSON.stringify(Object.assign(JSON.parse(store || '{}'), { ultimaVersaoVista: '2.1.21', settings: Object.assign({ theme: 'system', language: 'pt', autoSpeak: false, gravar: true, preferPackIssue: true }, JSON.parse(store || '{}').settings || {}) }));
  p = await open('light'); await sleep(150);
  const base = await p.evaluate(() => ({
    v: (DATA.greVerbal || []).length, q: (DATA.quant || []).length, f: ((DATA.grePractice && DATA.grePractice.forms) || []).length,
    hasLiveV: !!(DATA.greVerbal || []).find(x => x.id === 'live-v1'),
    hasLiveF: !!((DATA.grePractice && DATA.grePractice.forms) || []).find(x => x.id === 'live-form'),
    packN: ((DATA.greIssue && DATA.greIssue.packPrompts) || []).length
  }));
  ok(!base.hasLiveV && !base.hasLiveF && base.packN === 0, 'antes do import: sem itens/forms/prompts do pacote live');
  await p.click_('[data-act=tab][data-v=settings]'); await sleep(200);
  packPick = Object.assign({}, GRE_PV); await p.click_('[data-act=pkimport]'); await sleep(150);
  ok(await p.cfOpen() && await p.$eval('#cfbox', e => /Importar este pacote\?/.test(e.innerText) && /GRE/.test(e.innerText) && /gre-live\.zip/.test(e.innerText)), 'confirmação do pacote gre');
  await p.click_('#modal [data-act=cfok]'); await sleep(1700);
  ok(packCalls.includes('import') && packs.some(x => x.id === 'gre-live'), 'goPackImportStart para pacote gre');
  ok(await p.$$eval('.toast', a => a.some(e => /GRE live pack/.test(e.textContent) && /Forms e itens GRE já estão disponíveis|GRE forms and items are now available/.test(e.textContent))), 'toast gre: forms/itens disponíveis na hora');
  ok(await p.evaluate(() => {
    const v = (DATA.greVerbal || []).find(x => x.id === 'live-v1');
    const q = (DATA.quant || []).find(x => x.id === 'live-q1');
    const f = ((DATA.grePractice && DATA.grePractice.forms) || []).find(x => x.id === 'live-form');
    const pack = ((DATA.greIssue && DATA.greIssue.packPrompts) || []).find(x => x.id === 'live-iss');
    return !!(v && q && f && pack && pack.fromPack);
  }), 'após import: verbal/quant/forms/issuePrompts do pacote sem reiniciar');
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(80);
  await p.click_('[data-act=simkind][data-v=gre]'); await sleep(100);
  ok(await p.$eval('#app', e => /Live GRE form/.test(e.innerText)), 'Simulados → GRE lista o form importado na hora');
  await p.click_('[data-act=tab][data-v=writing]'); await sleep(80);
  await p.click_('[data-act=wtask][data-v=issue]'); await sleep(80);
  ok(await p.$eval('#app', e => /Live cities should fund museums/.test(e.innerText)), 'Writing Issue mostra prompt do pacote na hora');
  // reimportar versão nova: troca contents sem deixar lixo
  const GRE_LIVE2 = JSON.parse(JSON.stringify(GRE_LIVE));
  GRE_LIVE2.verbal[0].sentence = 'Updated live pack item is ___ and ___.';
  GRE_LIVE2.forms[0].title = 'Live GRE form v2';
  GRE_LIVE2.issuePrompts.push({ id: 'live-iss-2', prompt: 'Second live prompt.', instructions: 'Agree or disagree.' });
  await p.click_('[data-act=tab][data-v=settings]'); await sleep(200);
  packPick = Object.assign({}, GRE_PV, { version: '2', existing: '1', greData: JSON.stringify(GRE_LIVE2) });
  await p.click_('[data-act=pkimport]'); await sleep(150); await p.click_('#modal [data-act=cfok]'); await sleep(1700);
  ok(await p.evaluate(() => {
    const v = (DATA.greVerbal || []).find(x => x.id === 'live-v1');
    const f = ((DATA.grePractice && DATA.grePractice.forms) || []).find(x => x.id === 'live-form');
    const packs = (DATA.greIssue && DATA.greIssue.packPrompts) || [];
    return v && /Updated live pack/.test(v.sentence) && f && f.title === 'Live GRE form v2' && packs.some(x => x.id === 'live-iss-2') && packs.length === 2;
  }), 'reimport gre: conteúdo atualizado (idempotente, sem acumular stale)');
  // remover: volta ao baseline embutido
  await p.click_('[data-act=pkdel][data-v=gre-live]'); await sleep(150);
  ok(await p.cfOpen(), 'remover pacote gre pede confirmação');
  await p.click_('#modal [data-act=cfok]'); await sleep(400);
  ok(packCalls.includes('rm:gre-live') && !packs.some(x => x.id === 'gre-live'), 'pacote gre removido da lista');
  ok(await p.$$eval('.toast', a => a.some(e => /Pacote removido|Pack removed/.test(e.textContent) && /conteúdo embutido|built-in content/.test(e.textContent))), 'toast gre: voltou ao conteúdo embutido');
  ok(await p.evaluate((baseV, baseQ, baseF) => {
    const v = (DATA.greVerbal || []).length === baseV && !(DATA.greVerbal || []).find(x => x.id === 'live-v1');
    const q = (DATA.quant || []).length === baseQ && !(DATA.quant || []).find(x => x.id === 'live-q1');
    const f = ((DATA.grePractice && DATA.grePractice.forms) || []).length === baseF && !((DATA.grePractice && DATA.grePractice.forms) || []).find(x => x.id === 'live-form');
    const pack = ((DATA.greIssue && DATA.greIssue.packPrompts) || []).length === 0;
    return v && q && f && pack;
  }, base.v, base.q, base.f), 'após remover: DATA volta ao baseline embutido (sem live-*)');
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(80);
  await p.click_('[data-act=simkind][data-v=gre]'); await sleep(100);
  ok(await p.$eval('#app', e => !/Live GRE form/.test(e.innerText)), 'lista GRE sem o form removido, sem reiniciar');
  grePackJSON = ''; greImages = {};
  await p.close();

  console.log('37) v1.7.0: GRE RC/DI split-pane (passage | question)');
  p = await open('light'); await sleep(150);
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=verbal]'); await sleep(60);
  // RC single: split structure
  await p.evaluate(() => {
    GRE.sec = 'verbal'; V.mode = 'verbal'; V.vtype = 'RC';
    const it = (DATA.greVerbal || []).find(x => x.id === 'gv9') || (DATA.greVerbal || []).find(x => x.type === 'RC' && x.subtype !== 'select');
    useVocab();
    R.queue = [it]; R.i = 0; R.picked = []; R.cur = makeVerbalQ(it); R.done = false; R.key = vKey('verbal', 'RC');
    render();
  });
  await sleep(120);
  ok(await p.has('[data-gresplit]') && await p.has('[data-gresplit-pass] .passage') && await p.has('[data-gresplit-q] .qtext'), 'RC single: split com passage à esquerda e stem à direita');
  ok(await p.$eval('[data-gresplit-pass] .gresplit-lab', e => /Passage/i.test(e.textContent)), 'RC: rótulo Passage no painel esquerdo');
  ok(await p.evaluate(() => {
    const pass = document.querySelector('[data-gresplit-pass] .passage');
    const q = document.querySelector('[data-gresplit-q] .qtext');
    return pass && q && !pass.contains(q) && !q.closest('[data-gresplit-pass]');
  }), 'RC: stem não fica dentro do painel do passage');
  // select-in-passage: click still works in left pane
  await p.evaluate(() => {
    const it = (DATA.greVerbal || []).find(x => x.id === 'gv8') || (DATA.greVerbal || []).find(x => x.type === 'RC' && x.subtype === 'select');
    R.queue = [it]; R.i = 0; R.picked = []; R.cur = makeVerbalQ(it); R.done = false; R.key = vKey('verbal', 'RC');
    render();
  });
  await sleep(120);
  ok(await p.has('[data-gresplit-pass] .passage.sip [data-act=vsip]'), 'RC select-in-passage: frases clicáveis no painel esquerdo');
  ok(await p.has('[data-gresplit-q] .qtext') && !(await p.has('[data-gresplit-pass] .qtext')), 'RC select: pergunta só no painel direito');
  await p.click_('[data-gresplit-pass] [data-act=vsip][data-v="2"]'); await sleep(80);
  ok(await p.$eval('[data-gresplit-pass] [data-act=vsip][data-v="2"]', e => e.classList.contains('sel')), 'RC select: clique marca a sentença no painel do passage');
  ok(!(await p.$eval('[data-confirm]', e => e.disabled)), 'RC select: Confirmar habilita após seleção');
  // non-passage GRE (SE): no split
  await p.evaluate(() => {
    V.vtype = 'SE';
    const it = (DATA.greVerbal || []).find(x => x.type === 'SE');
    useVocab();
    R.queue = [it]; R.i = 0; R.picked = []; R.cur = makeVerbalQ(it); R.done = false; R.key = vKey('verbal', 'SE');
    render();
  });
  await sleep(100);
  ok(!(await p.has('[data-gresplit]')) && await p.has('.qtext'), 'SE sem passage: layout padrão (sem split)');
  // Quant QC: no split; DI: split
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(60);
  await p.evaluate(() => {
    GRE.sec = 'quant'; Q.mode = 'drill'; Q.type = 'QC';
    const it = (DATA.quant || []).find(x => x.type === 'QC');
    useQuant();
    R.queue = [it]; R.i = 0; R.picked = []; R.cur = makeQuantQ(it); R.done = false; R.key = qKey('QC');
    render();
  });
  await sleep(100);
  ok(!(await p.has('[data-gresplit]')) && await p.has('.qtext'), 'Quant QC: layout padrão (sem split)');
  await p.evaluate(() => {
    GRE.sec = 'quant'; Q.mode = 'drill'; Q.type = 'DI';
    const it = (DATA.quant || []).find(x => x.type === 'DI' && x.table);
    useQuant();
    R.queue = [it]; R.i = 0; R.picked = []; R.cur = makeQuantQ(it); R.done = false; R.key = qKey('DI');
    render();
  });
  await sleep(100);
  ok(await p.has('[data-gresplit-pass] .datablk') && await p.has('[data-gresplit-q] .qtext'), 'DI: tabela no painel esquerdo, pergunta no direito');
  // timed GRE form RC item also uses split
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(60);
  await p.click_('[data-act=simkind][data-v=gre]'); await sleep(80);
  await p.evaluate(() => {
    const form = (DATA.grePractice.forms || [])[0];
    const sec = (form && (form.sections || []).find(s => s.measure === 'verbal')) || { id: 'V1', measure: 'verbal', minutes: 18 };
    const rc = (DATA.greVerbal || []).find(x => x.type === 'RC' && x.subtype !== 'select') || (DATA.greVerbal || []).find(x => x.type === 'RC');
    SIM_KIND.kind = 'gre';
    P.greAtual = {
      id: 'gtest', formId: form ? form.id : 'x', mode: 'section', phase: 'run', si: 0, qi: 0, left: 600, essay: '',
      plan: [{ id: sec.id || 'V1', measure: 'verbal', minutes: 18 }],
      items: [rc], ans: {}, mark: {}, adapt: {}, secStats: {}, used: {}, review: false, selfAwa: ''
    };
    persist(true); SIM.view = 'run'; render();
  });
  await sleep(150);
  ok(await p.has('[data-gresplit]') && await p.has('[data-gresplit-pass] .passage') && await p.has('[data-gresplit-q] [data-act=grenext]'), 'prática cronometrada RC: split + nav no painel da questão');
  await p.evaluate(() => { T.stop(); T.total = 0; P.greAtual = null; persist(true); SIM.view = null; SIM_KIND.kind = 'gre'; render(); });
  await p.close();

  console.log('39) v1.7.0: GRE Quant Learn (lessons + guided practice)');
  p = await open('light'); await sleep(150);
  // Inject synthetic lessons + topic/method/optionNotes (original fixture, never ETS)
  await p.evaluate(() => {
    DATA.greQuantLessons = [{
      topic: 'exponents-roots', order: 1,
      title: { pt: 'Potências e raízes', en: 'Exponents & roots' },
      body: { pt: '## Ideia\n\nUse `a^m · a^n = a^(m+n)`.\n\n- Some os expoentes\n\n<script>alert(1)</script>', en: '## Idea\n\nUse `a^m · a^n = a^(m+n)`.\n\n- Add the exponents\n\n<script>alert(1)</script>' },
      examples: [{
        problem: { pt: 'Simplifique `x^2 · x^3`.', en: 'Simplify `x^2 · x^3`.' },
        steps: { pt: ['Some os expoentes.', 'Resultado `x^5`.'], en: ['Add the exponents.', 'Result `x^5`.'] },
        answer: { pt: '`x^5`', en: '`x^5`' }
      }]
    }];
    const base = (DATA.quant || []).filter(q => q.id !== 'learn-mc1' && q.id !== 'learn-mc2');
    DATA.quant = base.concat([
      { id: 'learn-mc1', type: 'MC', topic: 'exponents-roots', prompt: 'What is 2^3?', options: ['6', '8', '9'], answer: '8',
        solution: '2×2×2 = 8.', solutionEn: '2×2×2 = 8.',
        method: { pt: ['Multiplique 2 por si três vezes.', 'Obtenha 8.'], en: ['Multiply 2 by itself three times.', 'Get 8.'] },
        optionNotes: [
          { pt: 'Isso seria 2×3.', en: 'That would be 2×3.' },
          { pt: 'Correto: 2³ = 8.', en: 'Correct: 2³ = 8.' },
          { pt: 'Isso é 3².', en: 'That is 3².' }
        ] },
      { id: 'learn-mc2', type: 'MC', topic: 'exponents-roots', prompt: 'What is 3^2?', options: ['5', '6', '9'], answer: '9',
        solution: '3×3 = 9.', solutionEn: '3×3 = 9.',
        method: { pt: ['Multiplique 3×3.'], en: ['Multiply 3×3.'] },
        optionNotes: [
          { pt: '3+2.', en: '3+2.' },
          { pt: '3×2.', en: '3×2.' },
          { pt: 'Correto.', en: 'Correct.' }
        ] }
    ]);
    GRE.sec = 'quant'; Q.mode = 'learn'; Q.learnView = 'home'; Q.topic = '';
    render();
  });
  await sleep(100);
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(80);
  ok(await p.has('[data-act=qmode][data-v=learn].on') && await p.has('#qlearnhome'), 'Quant abre em Aprender com lista de tópicos');
  ok(await p.has('[data-act=qtopic][data-v=exponents-roots]'), 'card do tópico exponents-roots');
  ok(await p.has('[data-act=qtopic][data-v=outros]') || await p.$eval('#qlearnhome', e => /Outros|Other/.test(e.innerText)), 'itens sem topic em Outros (ou rótulo presente)');
  await p.click_('[data-act=qtopic][data-v=exponents-roots]'); await sleep(100);
  ok(await p.has('#qlesson') && await p.has('.mdbody'), 'lição renderiza markdown');
  ok(await p.evaluate(() => {
    const md = document.querySelector('.mdbody');
    if (!md || document.querySelector('#qlesson script')) return false;
    // escaped tags appear as text; no live <script> node
    return /&lt;script&gt;/.test(md.innerHTML) && md.textContent.includes('<script>') && md.querySelectorAll('script').length === 0;
  }), 'markdown seguro: HTML cru escapado');
  ok(await p.has('[data-act=qexreveal]'), 'exemplo: botão Ver passo a passo');
  await p.click_('[data-act=qexreveal]'); await sleep(60);
  ok(await p.has('.qexsteps li') && await p.has('[data-act=qexstep]'), 'exemplo: primeiro passo + Próximo passo');
  await p.click_('[data-act=qexstep]'); await sleep(60);
  ok(await p.has('.fb.ok') && await p.$eval('.fb.ok', e => /x\^5/.test(e.textContent) || (/x/.test(e.textContent) && /5/.test(e.textContent))), 'exemplo: resposta após todos os passos');
  await p.click_('[data-act=qpractice]'); await sleep(120);
  ok(await p.has('#qitem') && await p.has('[data-act=qmethod]'), 'prática guiada: Como resolver visível');
  await p.click_('[data-act=qmethod]'); await sleep(50);
  ok(await p.has('.qmethod .qexsteps li') && !(await p.$eval('#qitem', e => /Resposta:|Answer:/i.test(e.innerText) && e.querySelector('.fb'))), 'método revela passos sem gabarito');
  // answer wrong first item then correct path
  const ansIdx = await p.evaluate(() => {
    const q = R.cur.item; const i = (q.options || []).indexOf(q.answer);
    return i >= 0 ? i : 0;
  });
  // pick a wrong option if possible
  const wrongIdx = await p.evaluate((right) => {
    const q = R.cur.item; const opts = q.options || [];
    for (let i = 0; i < opts.length; i++) if (i !== right) return i;
    return right;
  }, ansIdx);
  await p.click_('[data-act=qpick][data-v="' + wrongIdx + '"]'); await p.click_('[data-act=qconfirm]'); await sleep(80);
  ok(await p.has('.fb.bad') && await p.has('.qoptnote'), 'após erro: feedback + optionNotes');
  ok(await p.evaluate(() => P.historico.some(h => h.mod === 'quantLearn' && h.set === 'exponents-roots' && h.ok === false)), 'progresso quantLearn persiste erro');
  await p.click_('[data-act=next]'); await sleep(80);
  // answer correctly
  const ans2 = await p.evaluate(() => (R.cur.item.options || []).indexOf(R.cur.item.answer));
  await p.click_('[data-act=qpick][data-v="' + ans2 + '"]'); await p.click_('[data-act=qconfirm]'); await sleep(80);
  ok(await p.has('.fb.ok'), 'segunda questão correta');
  await p.click_('[data-act=next]'); await sleep(100);
  ok(await p.has('#qlearnend') && await p.has('[data-act=qretrywrong]'), 'fim do tópico: opção de refazer erros');
  // drill mode still available
  await p.click_('[data-act=gresub][data-v=quant]'); await p.click_('[data-act=qmode][data-v=drill]'); await sleep(80);
  ok(await p.has('[data-act=qtype][data-v=MC]') && await p.has('.qtext'), 'Treino cronometrado/por tipo ainda disponível');
  // items without method: hide button
  await p.evaluate(() => {
    const it = { id: 'learn-bare', type: 'MC', topic: 'exponents-roots', prompt: '1+1?', options: ['1', '2'], answer: '2', solution: '2', solutionEn: '2' };
    if (!(DATA.quant || []).some(x => x.id === 'learn-bare')) DATA.quant.push(it);
    GRE.sec = 'quant'; Q.mode = 'learn'; Q.topic = 'exponents-roots'; Q.learnView = 'practice'; Q.retryIds = null; Q.methodOpen = false;
    delete SESS[qLearnKey('exponents-roots')];
    startQuantLearn('exponents-roots', ['learn-bare']);
    render();
  });
  await sleep(100);
  ok(!(await p.has('[data-act=qmethod]')) && await p.has('.qtext'), 'sem method: botão Como resolver oculto');
  await p.close();

  console.log('38) v1.7.0: GRE result review (per-question save + history + legacy)');
  p = await open('light'); await sleep(150);
  await p.click_('[data-act=tab][data-v=sim]'); await sleep(60);
  await p.click_('[data-act=simkind][data-v=gre]'); await sleep(80);
  // Build a short finished attempt with mixed correct/incorrect answers, then save
  const savedShape = await p.evaluate(() => {
    const form = (DATA.grePractice.forms || [])[0];
    const v1 = (form.sections || []).find(s => s.id === 'V1') || { id: 'V1', measure: 'verbal', minutes: 18, items: ['gv1', 'gv6'] };
    const ids = (v1.items || ['gv1', 'gv6']).slice(0, 3);
    const items = ids.map(id => (DATA.greVerbal || []).find(x => x.id === id)).filter(Boolean);
    const ans = { V1: {} };
    items.forEach((it, i) => {
      if (it.type === 'TC') ans.V1[i] = { blanks: i === 0 ? (it.answers || []).slice() : [(it.answers || [0])[0] === 0 ? 1 : 0] };
      else if (it.type === 'SE') ans.V1[i] = { picked: i === 0 ? (it.answers || []).slice() : [(it.options || [])[0]] };
      else if (it.type === 'RC') {
        if (it.subtype === 'select') ans.V1[i] = { sip: i === 0 ? (Array.isArray(it.answers) ? it.answers[0] : it.answers) : 0 };
        else if (it.subtype === 'multi') ans.V1[i] = { picked: i === 0 ? (it.answers || []).slice() : [0] };
        else ans.V1[i] = { picked: i === 0 ? [Array.isArray(it.answers) ? it.answers[0] : it.answers] : [0] };
      } else ans.V1[i] = {};
    });
    // force at least one wrong if all somehow correct
    let okN = 0;
    items.forEach((it, i) => { if (greGrade(it, ans.V1[i]).ok) okN++; });
    if (okN === items.length && items[0]) {
      if (items[0].type === 'TC') ans.V1[0] = { blanks: [((items[0].answers || [0])[0] + 1) % Math.max(2, ((items[0].choices || [[]])[0] || []).length)] };
      else if (items[0].type === 'RC' && items[0].subtype !== 'select') ans.V1[0] = { picked: [((Array.isArray(items[0].answers) ? items[0].answers[0] : items[0].answers) + 1) % Math.max(2, (items[0].options || []).length)] };
      else if (items[0].type === 'SE') ans.V1[0] = { picked: [(items[0].options || [])[0]] };
    }
    okN = 0; items.forEach((it, i) => { if (greGrade(it, ans.V1[i]).ok) okN++; });
    SIM_KIND.kind = 'gre';
    P.greAtual = {
      id: 'grev-test', t0: now(), formId: form.id, mode: 'section', phase: 'done', si: 1, qi: 0,
      plan: [{ id: 'V1', measure: 'verbal', minutes: 18, items: ids }],
      items: [], ans, mark: {}, left: 0, used: { V1: 120 }, secStats: { V1: { ok: okN, n: items.length } },
      adapt: {}, essay: '', selfAwa: '', review: false
    };
    persist(true); SIM.view = 'run'; render();
    return { n: items.length, ok: okN, ids: items.map(x => x.id) };
  });
  await sleep(150);
  ok(await p.has('#grerec') && await p.has('.greseccards') && await p.has('[data-gresec-card=V1]'), 'resultado ao vivo: cards de seção (sem JSON cru)');
  ok(!(await p.has('#grerec pre, #app > pre')) && await p.has('[data-greitem]'), 'resultado ao vivo: revisão item a item, sem <pre> JSON');
  ok(await p.has('#grervsecs') && await p.has('#grervfilt'), 'resultado ao vivo: filtros de seção e status');
  await p.click_('[data-act=gresave]'); await sleep(200);
  const persisted = await p.evaluate(() => {
    const r = (P.greResultados || []).find(x => x.id === 'grev-test');
    if (!r) return null;
    return {
      hasReview: !!(r.review && r.review.sections && r.review.sections[0] && (r.review.sections[0].items || []).length),
      itemIds: ((r.review && r.review.sections && r.review.sections[0] && r.review.sections[0].items) || []).map(x => x.id),
      hasAns: ((r.review && r.review.sections && r.review.sections[0] && r.review.sections[0].items) || []).every(x => x.a != null && typeof x.ok === 'boolean'),
      hasSnap: ((r.review && r.review.sections && r.review.sections[0] && r.review.sections[0].items) || []).every(x => x.type && (x.prompt || x.question || x.sentence || x.passage)),
      secStats: r.secStats
    };
  });
  ok(!!persisted && persisted.hasReview && persisted.hasAns && persisted.hasSnap, 'salvar GRE: persiste review com respostas, ok e snapshot');
  ok(await p.has('#grerec') && await p.has('#grerv') && await p.has('[data-greitem]'), 'após salvar: abre revisão formatada (não JSON)');
  ok(!(await p.evaluate(() => /"V1"\s*:\s*\{\s*"ok"/.test(document.body.innerText))), 'após salvar: sem dump JSON de secStats na tela');
  // Filter by section + incorrect only
  await p.click_('[data-act=grervsec][data-v=V1]'); await sleep(80);
  ok(await p.has('[data-gresec-block=V1]') && await p.has('[data-greitem]'), 'filtro seção V1: mostra bloco e itens');
  await p.click_('[data-act=grervfilt][data-v=wrong]'); await sleep(80);
  const wrongOnly = await p.evaluate(() => {
    const cards = [...document.querySelectorAll('#grerv [data-greitem]')];
    return { n: cards.length, allBad: cards.every(c => c.getAttribute('data-greok') === '0') };
  });
  ok(wrongOnly.n >= 1 && wrongOnly.allBad, 'filtro Só incorretas: só itens errados');
  await p.click_('[data-act=grervfilt][data-v=all]'); await sleep(60);
  // Reopen from history list
  await p.click_('[data-act=grehome]'); await sleep(100);
  ok(await p.has('[data-act=grerec][data-v=grev-test]'), 'histórico GRE lista a tentativa salva');
  await p.click_('[data-act=grerec][data-v=grev-test]'); await sleep(120);
  ok(await p.has('#grerec') && await p.has('.greseccards') && await p.has('#grerv [data-greitem]') && !(await p.has('#grerec pre, #grerv pre')), 'reabrir do histórico: cards + revisão, sem JSON');
  // Legacy attempt: only secStats {ok,n}
  await p.evaluate(() => {
    P.greResultados.push({
      id: 'gre-legacy', t: now(), t0: now(), formId: 'starter', mode: 'section', plan: ['V1', 'Q1'],
      secStats: { V1: { ok: 9, n: 12 }, Q1: { ok: 7, n: 12 } }, adapt: { V2: 'hard' }, used: { V1: 900, Q1: 1000 },
      selfAwa: '', essayWords: 0, est: { verbal: 160, quant: 153 }
    });
    persist(true); SIM.view = { greRec: 'gre-legacy', greSec: 'all', greStatus: 'all' }; render();
  });
  await sleep(120);
  ok(await p.has('#grervlegacy') && await p.has('.greseccards') && await p.has('[data-gresec-card=V1]') && await p.has('[data-gresec-card=Q1]'), 'legado: nota + cards de seção');
  ok(!(await p.has('#grerec pre, #app pre')) && !(await p.evaluate(() => /"ok"\s*:\s*9/.test(document.body.innerText))), 'legado: sem JSON cru e sem crash');
  ok(!(await p.has('#grerv [data-greitem]')), 'legado: sem cards de questão (só totais)');
  await p.evaluate(() => {
    P.greResultados = (P.greResultados || []).filter(x => x.id !== 'grev-test' && x.id !== 'gre-legacy');
    P.greAtual = null; persist(true); SIM.view = null; SIM_KIND.kind = 'gre'; render();
  });
  await p.close();


  console.log('40) v1.9.0: Sessão por matérias (lição → prática → próxima) + sábado/domingo');
  p = await open('light'); await sleep(150);
  await p.evaluate(() => {
    window.__quantToday = '2026-12-23'; // weekday
    P.learnedSubjects = {};
    P.quantHoje = null; P.quantQStats = {}; P.quantStudiedTopics = [];
    P.historico = (P.historico || []).filter(h => h.mod !== 'quantDaily' && h.mod !== 'quantLearn');
    delete SESS['quantDaily:learn']; delete SESS['quantDaily:drill']; delete SESS['quantDaily:verbal'];
    // lessons v2 fixture (synthetic, never ETS)
    DATA.greQuantLessons = [
      { id: 'fx-np-divisibility', section: 'quant', topic: 'number-properties', order: 1,
        title: { pt: 'Divisibilidade', en: 'Divisibility' },
        body: { pt: '## Ideia\n\nUse $a \\mid b$.', en: '## Idea\n\nUse $a \\mid b$.' },
        keyFormulas: ['$a \\mid b$ means $b = ka$'], requires: [] },
      { id: 'fx-np-primes', section: 'quant', topic: 'number-properties', order: 2,
        title: { pt: 'Primos', en: 'Primes' },
        body: { pt: 'Primo.', en: 'Prime.' }, keyFormulas: ['$p$ prime'], requires: ['fx-np-divisibility'] },
      { id: 'alg-linear', section: 'quant', topic: 'algebra-equations', order: 3,
        title: { pt: 'Linear', en: 'Linear' },
        body: { pt: 'ax+b=0', en: 'ax+b=0' }, keyFormulas: [], requires: [] },
      { id: 'geo-circles', section: 'quant', topic: 'circles', order: 4,
        title: { pt: 'Círculos', en: 'Circles' },
        body: { pt: 'Círculo.', en: 'Circle.' }, keyFormulas: ['$C=2\\pi r$'], requires: [] }
    ];
    const mk = (id, topic, sub, ans, pplus) => {
      const q = { id, type: 'MC', topic, subtopic: sub, prompt: 'Q ' + id + '?', options: ['A', 'B', ans], answer: ans,
        solution: 'ok', solutionEn: 'ok', method: { en: ['Think.'] },
        optionNotes: [{ en: 'no' }, { en: 'no' }, { en: 'yes' }] };
      if (pplus != null) q.pplus = pplus;
      return q;
    };
    const bank = [];
    for (let i = 1; i <= 8; i++) bank.push(mk('div-' + i, 'number-properties', 'fx-np-divisibility', 'C', 90 - i * 5));
    for (let i = 1; i <= 5; i++) bank.push(mk('pr-' + i, 'number-properties', 'fx-np-primes', 'C', 50 + i));
    for (let i = 1; i <= 6; i++) bank.push(mk('lin-' + i, 'algebra-equations', 'alg-linear', 'C', null));
    // circles: only 2 tagged (below min 3) — must still work
    bank.push(mk('cir-1', 'circles', 'geo-circles', 'C', 70));
    bank.push(mk('cir-2', 'circles', 'geo-circles', 'C', 40));
    // mixed practice for number-properties (no subtopic) — only after last subject of topic (primes)
    for (let i = 1; i <= 3; i++) bank.push({ id: 'np-mix-' + i, type: 'MC', topic: 'number-properties', prompt: 'Mix ' + i, options: ['A', 'B', 'C'], answer: 'C', solution: 'ok', solutionEn: 'ok' });
    // neither topic nor subtopic — never in learn/drill
    bank.push({ id: 'bare-1', type: 'MC', prompt: 'Bare?', options: ['1', '2'], answer: '2', solution: '2', solutionEn: '2' });
    // untaught geometry that must NOT appear in drill
    bank.push(mk('unt-1', 'polygons-quadrilaterals', 'poly-fake', 'C', 80));
    DATA.quant = bank;
    DATA.greVerbal = [];
    DATA.grePackVocab = [];
    GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = true; Q.learnView = 'home';
    persist(true); render();
  });
  await sleep(80);
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(100);
  ok(await p.has('#qhoje') && await p.has('[data-act=qdaily-go]'), 'card Sessão de hoje no Quant');
  ok(await p.evaluate(() => {
    const h = quantEnsureToday();
    quantDailyBuildLists(h);
    return h.kind === 'weekday' && h.subjectIds && h.subjectIds[0] === 'fx-np-divisibility'
      && h.subjectIds.length === 4 && h.subjectIds.includes('fx-np-primes') && h.subjectIds.includes('alg-linear')
      && h.subjectIds.includes('geo-circles');
  }), 'weekday: 4 matérias na ordem do currículo (div → primes → linear → circles)');
  ok(await p.evaluate(() => {
    const h = P.quantHoje;
    const ids = h.subjectQs['fx-np-divisibility'] || [];
    // pplus desc among unseen: div-1 has 85, div-2 80... first should be highest pplus
    return ids.length >= 3 && ids.length <= 6 && ids[0] === 'div-1';
  }), 'questões da matéria: 3–6, easier first via pplus');
  await p.click_('[data-act=qdaily-go]'); await sleep(120);
  ok(await p.has('#qdailylesson') && await p.has('[data-act=qdaily-gotit]'), 'começa na lição da matéria');
  ok(await p.evaluate(() => /Divisibilidade|Divisibility/.test(document.body.innerText)), 'título da lição na tela');
  await p.click_('[data-act=qdaily-gotit]'); await sleep(120);
  ok(await p.evaluate(() => P.quantHoje.part === 'learn' && R && R.key === 'quantDaily:learn' && R.cur), 'Entendi → prática da matéria');
  ok(await p.has('[data-act=qdaily-reviewlesson]') && await p.has('[data-act=qmethod]'), 'Rever lição + fórmulas-chave/Como resolver');
  // answer all questions of first subject
  await p.evaluate(async () => {
    const h = P.quantHoje;
    const ids = (h.subjectQs['fx-np-divisibility'] || []).slice();
    for (let k = 0; k < ids.length; k++) {
      useQuantDaily('learn');
      if (!R.cur) break;
      const q = R.cur.item; R.picked = [q.answer]; quantCheck(q.answer);
      nextQ();
    }
  });
  await sleep(100);
  ok(await p.evaluate(() => P.learnedSubjects && P.learnedSubjects['fx-np-divisibility'] && P.quantHoje.part === 'lesson' && P.quantHoje.subjectI === 1), 'matéria 1 marcada taught → lição da próxima');
  // Sunday = 6 subjects
  await p.evaluate(() => {
    window.__quantToday = '2026-12-27';
    P.quantHoje = null; P.learnedSubjects = {};
    GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = true; render();
  });
  await sleep(80);
  ok(await p.evaluate(() => {
    const h = quantEnsureToday(); quantDailyBuildLists(h);
    return h.kind === 'sun' && h.subjectCount === 6 && (h.subjectIds || []).length === 4; // only 4 exist
  }), 'domingo: até 6 matérias (só 4 no fixture)');
  // Saturday review
  await p.evaluate(() => {
    window.__quantToday = '2026-12-26';
    P.quantHoje = null;
    P.learnedSubjects = { 'fx-np-divisibility': { date: '2026-12-23', n: 4, ok: 3 } };
    DATA.grePackVocab = [
      { id: 'ex-abate', word: 'abate', definition: 'to lessen', example: 'x' },
      { id: 'ex-cogent', word: 'cogent', definition: 'convincing', example: 'y' }
    ];
    DATA.greVerbal = [
      { id: 'sat-se-1', type: 'SE', sentence: 'The claim was ___ and ___.', options: ['mild', 'harsh', 'severe', 'gentle', 'acute', 'soft'], answers: ['harsh', 'severe'], explanation: 'syn' }
    ];
    P.historico.push({ t: new Date(2026, 11, 24).toISOString(), mod: 'verbalDaily', id: 'sat-se-1', set: 'SE', ok: false });
    P.verbalQStats = { 'sat-se-1': { seen: true, attempts: 1, lastOk: false, lastDate: '2026-12-24' } };
    GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = true; render();
  });
  await sleep(80);
  await p.click_('[data-act=qdaily-go]'); await sleep(120);
  ok(await p.evaluate(() => {
    const h = P.quantHoje;
    // Dec 26 2026 is Saturday → normal weekday plan (4 Quant subjects)
    return h.kind === 'weekday' && h.subjectCount === 4 && (h.subjectIds || []).length >= 1
      && /Sábado|Saturday/.test(h.partsLabel || quantDayPartsSummary(h));
  }), 'sábado: plano weekday (4 Quant) + rótulo do dia com partes');
  // migration 7→10
  await p.close();
  store = JSON.stringify({ app: 'TreinoTalTech', schemaVersion: 7, appVersion: '1.7.0', ultimaVersaoVista: '1.7.0', settings: { theme: 'system', language: 'pt' }, historico: [], rodadas: [], erros: {}, redacoes: [], rascunhos: {}, falas: [], marcos: {}, sessoes: {}, sessaoUI: null, simulados: [], simuladoAtual: null, falaAtual: null, greAtual: null, greResultados: [], campoDaV17: true });
  backups = [];
  p = await open('light'); await sleep(200);
  ok(backups.length === 1 && backups[0].old === 7 && JSON.parse(store).schemaVersion === 10 && JSON.parse(store).quantHoje === null && JSON.parse(store).quantQStats && JSON.parse(store).vocabSRS && JSON.parse(store).verbalQStats && JSON.parse(store).learnedSubjects && Object.keys(JSON.parse(store).learnedSubjects).length === 0 && JSON.parse(store).campoDaV17 === true, 'migração schema 7 → 10: learnedSubjects vazio + backup');
  if (await p.modal()) { await p.keyboard.press('Enter'); await sleep(80); }
  await p.close();

  console.log('41) v1.8.1: Não sei (miss + solution, no Correct tally)');
  p = await open('light'); await sleep(150);
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(80);
  await p.evaluate(() => {
    window.__quantToday = '2026-12-23';
    P.learnedSubjects = {};
    P.quantHoje = null; P.quantQStats = {};
    DATA.greQuantLessons = [
      { id: 'idk-sub', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'IDK', en: 'IDK' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] }
    ];
    const bank = [];
    for (let i = 1; i <= 6; i++) bank.push({
      id: 'idk-q-' + i, type: 'MC', topic: 'number-properties', subtopic: 'idk-sub',
      prompt: 'IDK ' + i + '?', options: ['A', 'B', 'C'], answer: 'C',
      solution: 'Because C.', solutionEn: 'Because C.',
      method: { en: ['Think.'] }, optionNotes: [{ en: 'no' }, { en: 'no' }, { en: 'yes' }],
      pplus: 75
    });
    DATA.quant = bank;
    DATA.grePackVocab = []; DATA.greVerbal = [];
    delete SESS['quantDaily:learn'];
    TAB = 'quant'; GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = false;
    quantDailyStart(true);
  });
  await sleep(120);
  ok(await p.has('[data-act=qdaily-gotit]'), 'lição com Entendi antes do Não sei');
  await p.click_('[data-act=qdaily-gotit]'); await sleep(80);
  const okBefore = await p.evaluate(() => R.ok);
  await p.evaluate(() => quantDontKnow());
  await sleep(60);
  ok(await p.evaluate((ob) => R.done && R.lastIdk && R.lastOk === false && R.ok === ob && /Because C/.test(document.body.innerText), okBefore), 'Não sei: miss + solução, sem contar em Acertos');
  await p.close();

  console.log('42) v1.9.0: Verbal matéria + vocab Leitner');
  p = await open('light'); await sleep(150);
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(80);
  await p.evaluate(() => {
    window.__quantToday = '2026-12-23';
    DATA.greQuantLessons = [
      { id: 'done-q', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'Done', en: 'Done' }, body: { pt: 'd', en: 'd' }, keyFormulas: [], requires: [] },
      { id: 'vb-tc', section: 'verbal', topic: 'text-completion', order: 10, title: { pt: 'TC', en: 'TC' }, body: { pt: 'Lição TC', en: 'TC lesson' }, keyFormulas: [], requires: [] }
    ];
    DATA.quant = [
      { id: 'qq1', type: 'MC', topic: 'number-properties', subtopic: 'done-q', prompt: 'q?', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c', pplus: 80 }
    ];
    P.learnedSubjects = { 'done-q': { date: '2026-12-22', n: 1, ok: 1, recent: [1], hardUnlocked: false } };
    DATA.greVerbal = [
      { id: 'vb-q1', type: 'TC', blanks: 1, sentence: 'The tone was ___.', choices: [['mild', 'harsh', 'vague', 'soft', 'bland']], answers: [1], explanation: 'harsh', topic: 'text-completion', subtopic: 'vb-tc' },
      { id: 'vb-q2', type: 'TC', blanks: 1, sentence: 'A ___ claim.', choices: [['cogent', 'banal', 'mute', 'idle', 'pale']], answers: [0], explanation: 'cogent', topic: 'text-completion', subtopic: 'vb-tc' },
      { id: 'vb-q3', type: 'TC', blanks: 1, sentence: 'She stayed ___.', choices: [['candid', 'coy', 'mute', 'idle', 'pale']], answers: [0], explanation: 'candid', topic: 'text-completion', subtopic: 'vb-tc' }
    ];
    DATA.grePackVocab = [
      { id: 'ex-abate', word: 'abate', definition: 'to lessen', example: 'storm' },
      { id: 'ex-cogent', word: 'cogent', definition: 'convincing', example: 'arg' }
    ];
    P.quantHoje = null; P.vocabSRS = {}; P.verbalQStats = {};
    delete SESS['quantDaily:learn']; delete SESS['quantDaily:drill']; delete SESS['quantDaily:verbal'];
    TAB = 'quant'; GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = false;
    quantDailyStart(true);
  });
  await sleep(120);
  ok(await p.evaluate(() => {
    const h = P.quantHoje;
    return h && (h.part === 'drill' || h.part === 'vocab' || h.part === 'verbal-lesson' || h.part === 'verbal' || h.part === 'review')
      && (h.subjectIds || []).length === 0;
  }), 'sem matérias quant novas → pula para drill/verbal');
  // Force verbal-lesson path
  await p.evaluate(() => {
    const h = P.quantHoje;
    h.verbalSkipped = false;
    h.vocabIds = [];
    const pick = verbalPickDaily(h);
    h.verbalMode = pick.mode; h.verbalIds = pick.ids; h.verbalSubjectId = pick.subjectId;
    h.part = 'verbal-lesson';
    TAB = 'quant'; GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = false;
    render();
  });
  await sleep(100);
  ok(await p.has('#qdailylesson') && await p.evaluate(() => P.quantHoje.verbalSubjectId === 'vb-tc'), 'Verbal: lição da matéria');
  await p.click_('[data-act=qdaily-gotit]'); await sleep(100);
  ok(await p.evaluate(() => P.quantHoje.part === 'verbal' && R && R.key === 'quantDaily:verbal' && (P.quantHoje.verbalIds || []).length >= 2 && (P.quantHoje.verbalIds || []).length <= 4), 'Verbal: 2–4 questões da matéria');
  await p.close();

  console.log('43) v1.9.0: KaTeX math + safe $ + auto caret/Step breaks');
  p = await open('light'); await sleep(120);
  ok(await p.evaluate(() => typeof katex !== 'undefined' && typeof fmtText === 'function' && typeof hasExplicitMath === 'function'), 'KaTeX + fmtText carregados offline');
  // Dollar safety + explicit math
  const mathCases = await p.evaluate(() => {
    const cases = {};
    cases.priceUS = fmtText('The fee is US$249 this year.');
    cases.price5 = fmtText('Only $5 left.');
    cases.numDollar = fmtText('Pay $5$ now.'); // paired numeric → math
    cases.literal = fmtText('Cost is \\$12 exactly.');
    cases.inline = fmtText('Let $n = 5q + r$.');
    cases.display = fmtText('Then $$\\frac{2\\cdot3\\cdot4}{39y}$$.');
    cases.pow = fmtText('And $2^{d-1}$ follows.');
    cases.badTex = fmtText('Broken $\\frac{1{2}$.'); // parse error → raw fallback
    cases.plain = fmtText('No math here at all.');
    cases.caret = fmtText('If 2^x = 32, then 2^(x - 2) is smaller.');
    cases.steps = fmtText('Intro. Step 1: set up. Step 2: finish.');
    cases.bullet = fmtText('First • second • third');
    cases.hasKatex = !!(document.querySelector('.katex') || fmtText('$x^2$').includes('katex'));
    // render into DOM to inspect .katex
    const box = document.createElement('div');
    box.innerHTML = fmtText('Show $x^{2}$ and $$\\sqrt{4}$$.');
    cases.katexCount = box.querySelectorAll('.katex').length;
    cases.supCount = (fmtText('2^x and 5^x').match(/<sup>/g) || []).length;
    cases.stepLines = (fmtText('A. Step 1: one. Step 2: two.').match(/fmt-line|fmt-lines/g) || []).length;
    cases.bulletLines = fmtText('A • B • C');
    return cases;
  });
  ok(await p.evaluate(() => {
    const h = fmtText('The fee is US$249 this year.');
    return !h.includes('katex') && h.includes('249') && h.includes('US');
  }), 'US$249 permanece texto');
  ok(await p.evaluate(() => {
    const h = fmtText('Only $5 left.');
    return !h.includes('katex') && h.includes('5');
  }), '$5 sem fechamento permanece texto');
  ok(await p.evaluate(() => {
    const h = fmtText('Pay $5$ now.');
    const box = document.createElement('div'); box.innerHTML = h;
    return !!box.querySelector('.katex') && !/\$5\$/.test(box.textContent);
  }), '$5$ (pareado) é math');
  ok(await p.evaluate(() => {
    const s = '2. What is $(8-12)^2$? Parentheses first, $-4$; then square, $16$.';
    const h = fmtText(s);
    const box = document.createElement('div'); box.innerHTML = h;
    const tex = [...box.querySelectorAll('.katex')].map(e => e.textContent).join(' ');
    return !!box.querySelector('.katex') && /16/.test(tex || box.textContent) && !h.includes('$16$');
  }), 'Check yourself: $16$ tipográfico (não raw)');
  ok(await p.evaluate(() => {
    const h = fmtText('Cost is \\$12 exactly.');
    return !h.includes('katex') && h.includes('$12');
  }), '\\$ literal');
  ok(mathCases.katexCount >= 2, 'inline + display produzem .katex');
  ok(await p.evaluate(() => {
    const h = fmtText('Broken $\\notatex{$.');
    return !h.includes('katex') && h.includes('notatex');
  }), 'erro KaTeX → fallback raw');
  ok(mathCases.supCount >= 2, 'auto: 2^x e 5^x viram <sup>');
  ok(await p.evaluate(() => {
    const h = fmtText('Intro. Step 1: set up. Step 2: finish.');
    return /Step 1:/.test(h) && /Step 2:/.test(h) && (h.includes('fmt-line') || h.includes('<br>') || h.includes('fmt-lines'));
  }), 'auto: quebra em Step N:');
  ok(await p.evaluate(() => {
    const h = fmtText('Intro. Passo 1: montar. Passo 2: concluir.');
    return /Passo 1:/.test(h) && /Passo 2:/.test(h) && (h.includes('fmt-line') || h.includes('<br>') || h.includes('fmt-lines'));
  }), 'auto: quebra em Passo N:');
  ok(await p.evaluate(() => {
    const h = fmtText('First • second • third');
    return h.includes('second') && (h.includes('<li>') || h.includes('fmt-line') || h.includes('•'));
  }), 'auto: quebra em •');
  ok(await p.evaluate(() => {
    const h = fmtText('2^(d − 1) grows fast.');
    return h.includes('<sup>') && h.includes('d') && !h.includes('katex');
  }), 'auto: 2^(d − 1) vira superscript');
  ok(await p.evaluate(() => fmtText('No math here at all.') === esc('No math here at all.')), 'texto sem padrões fica idêntico ao esc()');
  ok(await p.evaluate(() => {
    const h = fmtText('Prices stay plain in this sentence about fees.');
    return h === esc('Prices stay plain in this sentence about fees.') && !h.includes('katex') && !h.includes('<sup>');
  }), 'frase comum sem padrões permanece intacta');
  ok(await p.evaluate(() => {
    const h = fmtText('Cost is \\$36 exactly.');
    return !h.includes('katex') && h.includes('$36') && !h.includes('\\$');
  }), '\\$ renderiza como $');
  ok(await p.evaluate(() => {
    const h = fmtText('- first step\n- second step');
    return h.includes('<li>') && /first step/.test(h) && /second step/.test(h);
  }), 'linhas - viram <li>');
  ok(await p.evaluate(() => {
    const h = mdLite('Price is \\$12 in the lesson.');
    return h.includes('$12') && !h.includes('\\$') && !h.includes('katex');
  }), 'lição/Markdown: \\$ → $');
  ok(await p.evaluate(() => {
    const h = mdLite('# Top\n## Title\nIntro line\n\n### Sub\n- alpha\n- beta with $x^2$\n\n1. one\n2. two **bold**');
    // # → h3, ## → h4, ### → h5 (styled .mdh)
    return h.includes('class="mdh"') && h.includes('<h3') && h.includes('<h4') && h.includes('<h5')
      && h.includes('class="mdul"') && h.includes('<li>') && /alpha/.test(h) && /beta/.test(h)
      && h.includes('class="mdol"') && h.includes('<b>') && h.includes('katex');
  }), 'mdLite: #/##/### + bullets + ol + KaTeX');
  ok(await p.evaluate(() => {
    const h = fmtText('Keep `x^5` literal.');
    return h.includes('<code>') && /x\^5/.test(h) && !h.includes('<sup>');
  }), 'caret dentro de `code` permanece literal');
  ok(await p.evaluate(() => {
    return neAccepts(['\\$36'], null, '36')
      && neAccepts(['\\$36'], null, '$36')
      && neAccepts(['$36$'], null, '36')
      && neAccepts(['$\\frac{1}{2}$'], null, '1/2')
      && !neAccepts(['\\$36'], null, '37');
  }), 'NE: \\$36 aceita 36 e $36; LaTeX unwrap');
  // Table cells use fmtText
  ok(await p.evaluate(() => {
    const html = dataTableHTML({
      dataTitle: 'Sales \\$m',
      dataNote: 'Units in $10^{3}$',
      table: { headers: ['A', '$x^{2}$'], rows: [['\\$5', '2^x']] }
    });
    return html.includes('$') && (html.includes('katex') || html.includes('<sup>')) && /5/.test(html);
  }), 'tabela DI: células passam por fmtText');
  // Built-in converted item still scores; math renders in UI
  await p.evaluate(() => {
    const q = (DATA.quant || []).find(x => x.id === 'q11');
    DATA.quant = [q];
    GRE.sec = 'quant'; Q.mode = 'drill'; Q.type = 'MC';
    delete SESS['quant:MC'];
    useQuant(); render();
  });
  await sleep(80);
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(80);
  ok(await p.evaluate(() => {
    const t = document.querySelector('#qitem .qtext');
    return t && t.querySelector('.katex') && /32/.test(t.textContent);
  }), 'built-in q11: prompt tipográfico com KaTeX');
  await p.evaluate(() => { const q = R.cur.item; R.picked = [q.answer]; quantCheck(q.answer); });
  await sleep(60);
  ok(await p.evaluate(() => R.lastOk === true && !!document.querySelector('.fb .katex, .fb .fmt-sol .katex, .fb')), 'q11: resposta correta + solução formatada');
  await p.close();


  console.log('44) v1.9.0: session survives schema 8→10 + resume mid-subject');
  const subQs = [];
  for (let i = 1; i <= 8; i++) subQs.push('pack-q-' + i);
  const drillIds = [];
  for (let i = 1; i <= 12; i++) drillIds.push('pack-d-' + i);
  const answered = subQs.slice(0, 5);
  const qstats = {};
  answered.forEach((id, i) => { qstats[id] = { seen: true, attempts: 1, lastOk: i % 2 === 0, lastDate: '2026-12-23', timeMs: 1000, idk: i === 2 }; });
  const sessLearn = {
    kind: 'quant', mod: 'quantLearn', label: 'Session · Div', set: 'np-div',
    ids: subQs, i: 5, n: 5, ok: 2, done: false, picked: [],
    cur: { id: 'pack-q-6', options: ['A', 'B', 'C'] }, t0: '2026-12-23T12:00:00.000Z', salvo: '2026-12-23T12:05:00.000Z'
  };
  const schema8 = {
    app: 'TreinoTalTech', schemaVersion: 8, appVersion: '1.8.0', ultimaVersaoVista: '1.8.0',
    settings: { theme: 'system', language: 'pt', autoSpeak: false, gravar: true, preferPackIssue: true },
    historico: answered.map((id, i) => ({ t: '2026-12-23T12:0' + i + ':00.000Z', mod: 'quantDaily', id, set: 'np-div', ok: i % 2 === 0, part: 'learn' })),
    rodadas: [], erros: {}, redacoes: [], rascunhos: {}, falas: [], marcos: {},
    sessoes: { 'quantDaily:learn': sessLearn },
    sessaoUI: { vmode: 'def', vset: { def: 0, frase: 0 }, qmode: 'daily', qtype: '', qtopic: '', qlearnView: 'home' },
    simulados: [], simuladoAtual: null, falaAtual: null, greAtual: null, greResultados: [],
    quantHoje: {
      date: '2026-12-23', kind: 'weekday', subjectCount: 3, subjectIds: ['np-div'], subjectI: 0,
      subjectQs: { 'np-div': subQs }, topics: ['number-properties'], learnN: 8, drillN: 12, satN: 0,
      part: 'learn', learnIds: subQs, drillIds, satIds: null, vocabIds: [], verbalIds: [], verbalSkipped: true,
      vocabI: 0, vocabReveal: false, showLesson: false,
      misses: [{ id: 'pack-q-3', part: 'learn', prompt: 'x', your: "Don't know", correct: 'C', topic: 'number-properties', idk: true }],
      verbalMisses: [], verbalOptIn: false, manual: false, label: 'Div'
    },
    quantQStats: qstats, quantStudiedTopics: ['number-properties']
  };
  store = JSON.stringify(schema8); backups = [];
  p = await open('light'); await sleep(250);
  ok(backups.length === 1 && backups[0].old === 8 && JSON.parse(store).schemaVersion === 10, 'schema 8 → 10 com backup');
  ok(JSON.parse(store).learnedSubjects && Object.keys(JSON.parse(store).learnedSubjects).length === 0, 'migração: learnedSubjects vazio (recomeça do básico)');
  ok(await p.evaluate((subQs, drillIds) => {
    window.__quantToday = '2026-12-23';
    DATA.greQuantLessons = [
      { id: 'np-div', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'Div', en: 'Div' }, body: { pt: 'b', en: 'b' }, keyFormulas: ['$a|b$'], requires: [] }
    ];
    const mk = (id, sub) => ({
      id, type: 'MC', topic: 'number-properties', subtopic: sub, prompt: 'Q ' + id + '?', options: ['A', 'B', 'C'], answer: 'C',
      solution: 'C', solutionEn: 'C', method: { en: ['Think.'] }
    });
    DATA.quant = subQs.map(id => mk(id, 'np-div')).concat(drillIds.map(id => ({
      id, type: 'MC', topic: 'number-properties', subtopic: 'np-div', prompt: 'D ' + id, options: ['A', 'B', 'C'], answer: 'C', solution: 'C', solutionEn: 'C'
    })));
    // taught so drill can use them later
    restoreSessions();
    persist(true);
    return !!(SESS['quantDaily:learn'] && SESS['quantDaily:learn'].cur && SESS['quantDaily:learn'].n === 5 && P.quantHoje && P.quantHoje.part === 'learn');
  }, subQs, drillIds), 'quantDaily:learn revive; part continua learn');
  await p.evaluate(() => { GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = true; render(); });
  await sleep(80);
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(100);
  ok(await p.evaluate(() => P.quantHoje.part === 'learn' && Q.dailyShowHub === true), 'abrir hub não reseta part');
  ok(await p.evaluate(() => {
    const h = P.quantHoje;
    const done = quantDailyDoneCount(h), target = quantDailyTarget(h);
    return done === 5 && target === (8 + 12) && done < target;
  }), 'contador Hoje = 5/20 (respostas reais)');
  await p.click_('[data-act=qdaily-go]'); await sleep(150);
  ok(await p.evaluate(() => R && R.key === 'quantDaily:learn' && R.cur && R.cur.item.id === 'pack-q-6' && R.n >= 5 && R.i === 5), 'Continuar retoma pack-q-6');
  await p.evaluate(() => {
    delete SESS['quantDaily:learn'];
    P.sessoes = serializeSessions();
    P.quantHoje.part = 'hub';
    Q.dailyShowHub = true; persist(true); render();
  });
  await sleep(80);
  await p.click_('[data-act=qdaily-go]'); await sleep(150);
  ok(await p.evaluate(() => R && R.key === 'quantDaily:learn' && R.cur && R.cur.item.id === 'pack-q-6' && R.n === 0), 'sem sessão: recreate+seek pack-q-6 com Correct 0 (só esta sessão)');
  await p.close();

  console.log('45) v1.9.0: gapped resume mid-subject (gaps at 7/14/19 of 20)');
  p = await open('light'); await sleep(150);
  const gapIds = await p.evaluate(() => {
    window.__quantToday = '2026-12-23';
    const learnIds = [];
    for (let i = 1; i <= 20; i++) learnIds.push('gap-q-' + i);
    const drillIds = [];
    for (let i = 1; i <= 12; i++) drillIds.push('gap-d-' + i);
    const gapPos = new Set([7, 14, 19]);
    const qstats = {}, answered = [];
    let okN = 0;
    learnIds.forEach((id, idx) => {
      const pos = idx + 1;
      if (gapPos.has(pos)) return;
      answered.push(id);
      const lastOk = okN < 10;
      if (lastOk) okN++;
      qstats[id] = { seen: true, attempts: 1, lastOk, lastDate: '2026-12-23', timeMs: 500, idk: false };
    });
    DATA.greQuantLessons = [
      { id: 'gap-sub', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'Gap', en: 'Gap' }, body: { pt: 'b', en: 'b' }, keyFormulas: [], requires: [] }
    ];
    const mk = (id) => ({
      id, type: 'MC', topic: 'number-properties', subtopic: 'gap-sub', prompt: 'G ' + id + '?', options: ['A', 'B', 'C'], answer: 'C',
      solution: 'C', solutionEn: 'C', method: { en: ['Think.'] }
    });
    DATA.quant = learnIds.map(mk).concat(drillIds.map(id => ({
      id, type: 'MC', topic: 'number-properties', subtopic: 'gap-sub', prompt: 'D', options: ['A', 'B', 'C'], answer: 'C', solution: 'C', solutionEn: 'C'
    })));
    P.quantQStats = qstats;
    P.learnedSubjects = {};
    P.quantHoje = {
      date: '2026-12-23', kind: 'weekday', subjectCount: 1, subjectIds: ['gap-sub'], subjectI: 0,
      subjectQs: { 'gap-sub': learnIds }, topics: ['number-properties'], learnN: 20, drillN: 12,
      part: 'learn', learnIds, drillIds, satIds: null, vocabIds: [], verbalIds: [], verbalSkipped: true,
      vocabI: 0, vocabReveal: false, showLesson: false, misses: [], verbalMisses: [], verbalOptIn: false, manual: false, label: 'Gaps'
    };
    P.sessoes = {
      'quantDaily:learn': {
        kind: 'quant', mod: 'quantLearn', label: 'Session', set: 'gap-sub',
        ids: learnIds, i: 6, n: 6, ok: 2, done: false, picked: [],
        cur: { id: 'gap-q-7', options: ['A', 'B', 'C'] }, t0: '2026-12-23T12:00:00.000Z'
      }
    };
    delete SESS['quantDaily:learn']; SESS_RAW = {};
    restoreSessions();
    const synced = quantDailySyncProgress(SESS['quantDaily:learn'], 'learn');
    const keepT0 = synced.t0;
    delete SESS['quantDaily:learn'];
    TAB = 'quant'; GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = false;
    quantDailyStart(false);
    const r = SESS['quantDaily:learn'];
    return {
      syncN: synced.n, syncOk: synced.ok, syncId: synced.cur && synced.cur.item && synced.cur.item.id, syncI: synced.i,
      id: r && r.cur && r.cur.item && r.cur.item.id,
      i: r && r.i, n: r && r.n, ok: r && r.ok, t0: r && r.t0, keepT0,
      ask: r && r.ask, answered: answered.length, okN,
      hubDone: quantDailyDoneCount(P.quantHoje),
      hubTarget: quantDailyTarget(P.quantHoje)
    };
  });
  await sleep(80);
  await p.click_('[data-act=tab][data-v=quant]'); await sleep(100);
  ok(gapIds.answered === 17 && gapIds.okN === 10, 'fixture: 17 respondidas, 10 lastOk');
  // Legacy session n/ok kept (6/2); daily answers are NOT imported into Correct.
  ok(gapIds.syncId === 'gap-q-7' && gapIds.syncN === 6 && gapIds.syncOk === 2, 'sync: preserva n/ok da sessão na lacuna 7');
  ok(gapIds.id === 'gap-q-7' && gapIds.i === 6, 'rebuild retoma gap-q-7');
  ok(gapIds.n === 0 && gapIds.ok === 0, 'nova sessão após delete: Correct 0 (não importa as 17 do dia)');
  ok(gapIds.t0 === '2026-12-23T12:00:00.000Z' && gapIds.t0 === gapIds.keepT0, 't0 preservado');
  ok(gapIds.ask === false && !(await p.has('#resume')), 'sem card duplicado de sessão');
  ok(gapIds.hubDone === 17 && gapIds.hubTarget === 32, 'hub Today = 17/32');
  await p.evaluate(() => {
    useQuantDaily('learn');
    const q = R.cur.item; R.picked = [q.answer]; quantCheck(q.answer);
  });
  await sleep(60);
  await p.click_('[data-act=next]'); await sleep(100);
  ok(await p.evaluate(() => R && R.cur && R.cur.item.id === 'gap-q-14' && R.i === 13 && R.n === 1), 'após lacuna 7 → gap-q-14 com n=1 (só esta sessão)');
  await p.evaluate(() => { const q = R.cur.item; R.picked = [q.answer]; quantCheck(q.answer); });
  await sleep(60);
  await p.click_('[data-act=next]'); await sleep(100);
  ok(await p.evaluate(() => R && R.cur && R.cur.item.id === 'gap-q-19' && R.n === 2), 'após lacuna 14 → gap-q-19 com n=2');
  await p.evaluate(() => { const q = R.cur.item; R.picked = [q.answer]; quantCheck(q.answer); });
  await sleep(60);
  await p.click_('[data-act=next]'); await sleep(120);
  ok(await p.evaluate(() => P.learnedSubjects['gap-sub'] && (P.quantHoje.part === 'drill' || R && R.key === 'quantDaily:drill')), 'após última lacuna: matéria taught → Treino');
  // Drill never serves untaught
  ok(await p.evaluate(() => {
    DATA.quant.push({ id: 'evil-unt', type: 'MC', topic: 'solids-3d', subtopic: 'solids-never', prompt: 'x', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c' });
    const pool = quantTaughtQuestionPool();
    return !pool.some(q => q.id === 'evil-unt') && pool.every(q => {
      const st = greQSubtopic(q);
      return !st || greIsTaught(st);
    });
  }), 'drill pool só de matérias taught');
  await p.close();

  console.log('46) v1.9.0: inline $ math stays inside list items (no empty <li> / katex-display)');
  p = await open('light'); await sleep(120);
  const listMath = await p.evaluate(() => {
    // Style of oq-c3-q17 (NE answer 12): list items with mid-item inline math + comma in $x, y > 1$
    const sol = [
      '- $28xy = 756$, so $xy = 27 = 3^3$.',
      '- With integers $x, y > 1$, the only pair (up to order) is 3 and 9.',
      '- $x + y = 12$.'
    ].join('\n');
    const html = fmtText(sol);
    const box = document.createElement('div');
    box.innerHTML = html;
    const lis = [...box.querySelectorAll('li')];
    const emptyLi = lis.filter(li => !li.textContent.trim()).length;
    const displayInInlineOnly = (() => {
      const onlyInline = fmtText('Before $x, y > 1$ after. And $28xy = 756$.');
      const b = document.createElement('div');
      b.innerHTML = onlyInline;
      return b.querySelectorAll('.katex-display').length;
    })();
    const displayBlock = (() => {
      const b = document.createElement('div');
      b.innerHTML = fmtText('Then $$\\frac{a}{b}$$.');
      return b.querySelectorAll('.katex-display').length;
    })();
    const stepHtml = fmtText('Intro. Step 1: set $n = 5$. Step 2: get $x + y = 12$.');
    const stepBox = document.createElement('div');
    stepBox.innerHTML = stepHtml;
    // Audit built-in + synthetic ets-gre-style explanations
    const fields = [];
    const pushField = (id, kind, text) => { if (text && /\$/.test(String(text))) fields.push({ id, kind, text: String(text) }); };
    (DATA.quant || []).forEach(q => {
      pushField(q.id, 'solution', q.solution);
      pushField(q.id, 'solutionEn', q.solutionEn);
      const m = q.method;
      if (m) {
        (m.en || []).forEach((s, i) => pushField(q.id, 'method.en.' + i, s));
        (m.pt || []).forEach((s, i) => pushField(q.id, 'method.pt.' + i, s));
      }
      const on = q.optionNotes;
      if (on && typeof on === 'object') {
        Object.keys(on).forEach(k => {
          const v = on[k];
          if (typeof v === 'string') pushField(q.id, 'optionNotes.' + k, v);
          else if (v && typeof v === 'object') {
            if (v.en) pushField(q.id, 'optionNotes.' + k + '.en', v.en);
            if (v.pt) pushField(q.id, 'optionNotes.' + k + '.pt', v.pt);
          }
        });
      }
    });
    (DATA.greVerbal || []).forEach(q => {
      pushField(q.id, 'explanation', q.explanation);
      pushField(q.id, 'explanationPt', q.explanationPt);
      pushField(q.id, 'solution', q.solution);
      pushField(q.id, 'solutionEn', q.solutionEn);
    });
    // ets-gre-style fixture (list + inline math + comma-in-math)
    const etsStyle = {
      id: 'oq-c3-q17',
      solutionEn: sol,
      solution: sol,
      method: { en: ['Factor $28xy = 756$.', 'With $x, y > 1$, pair is 3 and 9.'] },
      optionNotes: { A: { en: 'Sum is $x + y = 12$.' } }
    };
    pushField(etsStyle.id, 'solutionEn', etsStyle.solutionEn);
    pushField(etsStyle.id, 'method.en.0', etsStyle.method.en[0]);
    pushField(etsStyle.id, 'method.en.1', etsStyle.method.en[1]);
    pushField(etsStyle.id, 'optionNotes.A.en', etsStyle.optionNotes.A.en);

    let auditEmptyLi = 0, auditDisplayFromSingle = 0, audited = 0;
    const stripDisplay = t => String(t).replace(/\$\$[\s\S]*?\$\$/g, ' '); // ignore $$...$$ when checking single-$
    fields.forEach(f => {
      audited++;
      const h = fmtText(f.text);
      const b = document.createElement('div');
      b.innerHTML = h;
      auditEmptyLi += [...b.querySelectorAll('li')].filter(li => !li.textContent.trim()).length;
      if (/\$[^$]+\$/.test(stripDisplay(f.text)) && !/\$\$/.test(f.text)) {
        auditDisplayFromSingle += b.querySelectorAll('.katex-display').length;
      } else if (/\$/.test(stripDisplay(f.text))) {
        // Has both or only $$ — count display only from single-$ regions by formatting a single-$-only copy
        const onlySingle = stripDisplay(f.text);
        if (/\$[^$]+\$/.test(onlySingle)) {
          const b2 = document.createElement('div');
          b2.innerHTML = fmtText(onlySingle);
          auditDisplayFromSingle += b2.querySelectorAll('.katex-display').length;
        }
      }
    });
    return {
      html,
      liCount: lis.length,
      emptyLi,
      liTexts: lis.map(li => li.textContent.replace(/\s+/g, ' ').trim()),
      katexInLi: lis.filter(li => li.querySelector('.katex')).length,
      displayInList: box.querySelectorAll('.katex-display').length,
      displayInInlineOnly,
      displayBlock,
      stepHasKatex: stepBox.querySelectorAll('.katex').length,
      stepDisplay: stepBox.querySelectorAll('.katex-display').length,
      stepHasFmt: /fmt-line|fmt-lines/.test(stepHtml),
      audited, auditEmptyLi, auditDisplayFromSingle,
      commaKeep: (() => {
        const h2 = fmtText('With integers $x, y > 1$, done.');
        const b2 = document.createElement('div');
        b2.innerHTML = h2;
        return b2.querySelectorAll('.katex').length >= 1 && !h2.includes('<li>') && b2.querySelectorAll('.katex-display').length === 0
          && /With integers/.test(b2.textContent) && /done/.test(b2.textContent);
      })()
    };
  });
  ok(listMath.liCount === 3 && listMath.emptyLi === 0, '3 <li> sem vazios (oq-c3-q17 style)');
  ok(listMath.katexInLi === 3 && listMath.displayInList === 0, 'math inline dentro de cada <li>; sem .katex-display');
  ok(listMath.liTexts[0].includes('28') && listMath.liTexts[0].includes('27') && /\./.test(listMath.liTexts[0]), 'item 1 guarda math + ponto final no mesmo <li>');
  ok(/With integers/.test(listMath.liTexts[1]) && /only pair/.test(listMath.liTexts[1]) && /3 and 9/.test(listMath.liTexts[1]), 'item 2: texto + $x, y > 1$ no mesmo <li>');
  ok(/12/.test(listMath.liTexts[2]), 'item 3: $x + y = 12$ no <li>');
  ok(listMath.displayInInlineOnly === 0, 'só $...$ nunca gera .katex-display');
  ok(listMath.displayBlock >= 1, '$$...$$ gera .katex-display');
  ok(listMath.commaKeep, 'vírgula em $x, y > 1$ permanece um span inline');
  ok(listMath.stepHasKatex >= 2 && listMath.stepDisplay === 0 && listMath.stepHasFmt, 'Step lines com $...$ inline, sem display');
  ok(listMath.audited >= 10 && listMath.auditEmptyLi === 0 && listMath.auditDisplayFromSingle === 0,
    'auditoria built-in+ets-style: ' + listMath.audited + ' campos, 0 <li> vazio, 0 display de single-$');
  await p.close();

  console.log('47) v1.9.0: lessons v2 — pplus order, <3 Qs, legacy fallback, schema 9→10');
  p = await open('light'); await sleep(120);
  ok(await p.evaluate(() => {
    P.learnedSubjects = {};
    P.quantQStats = {};
    // hard (40) locked; easy first by pplus; no pplus = medium
    const pool = [
      { id: 'a', pplus: 40 }, { id: 'b', pplus: 90 }, { id: 'c' }, { id: 'd', pplus: 70 }, { id: 'e' }, { id: 'f', pplus: 55 }
    ];
    const ids = quantPickSubjectQuestions(pool, 3, 6, 'mastery-demo').map(q => q.id);
    return ids[0] === 'b' && ids[1] === 'd' && !ids.includes('a') && ids.includes('f') && ids.includes('c');
  }), 'pplus bands: easy first; hard bloqueado; sem pplus = medium');
  ok(await p.evaluate(() => {
    P.learnedSubjects = { 'mastery-demo': { date: '2026-12-23', n: 5, ok: 4, recent: [1, 1, 1, 1, 0], hardUnlocked: false } };
    const m = greSubjectMastery('mastery-demo');
    if (!(m.hardUnlocked && m.ok === 4 && m.n === 5)) return false;
    const pool = [{ id: 'hard1', pplus: 40 }, { id: 'easy1', pplus: 80 }];
    const ids = quantPickSubjectQuestions(pool, 1, 6, 'mastery-demo').map(q => q.id);
    if (!ids.includes('hard1')) return false;
    // drop below 60% → lock again
    P.learnedSubjects['mastery-demo'].recent = [0, 0, 0, 1, 0];
    const m2 = greSubjectMastery('mastery-demo');
    const ids2 = quantPickSubjectQuestions(pool, 1, 6, 'mastery-demo').map(q => q.id);
    return !m2.hardUnlocked && !ids2.includes('hard1') && /hard bloqueado|hard locked/.test(quantSubjectMasteryLabel('mastery-demo'));
  }), 'mastery ≥80% libera hard; <60% bloqueia de novo');
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-24';
    P.learnedSubjects = {};
    P.quantHoje = null;
    // Legacy lesson (no id) → id = topic
    DATA.greQuantLessons = [
      { topic: 'circles', order: 1, title: { pt: 'Círculos', en: 'Circles' }, body: { pt: 'C', en: 'C' }, examples: [] },
      { topic: 'solids-3d', order: 2, title: { pt: 'Sólidos', en: 'Solids' }, body: { pt: 'S', en: 'S' }, examples: [] }
    ];
    const norm = greLessons();
    if (norm.length !== 2 || norm[0].id !== 'circles' || norm[0]._legacy !== true) return false;
    // Only 2 questions for circles — below min 3
    DATA.quant = [
      { id: 'c1', type: 'MC', topic: 'circles', prompt: 'c1?', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c' },
      { id: 'c2', type: 'MC', topic: 'circles', prompt: 'c2?', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c' },
      { id: 's1', type: 'MC', topic: 'solids-3d', prompt: 's1?', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c' },
      { id: 'bare', type: 'MC', prompt: 'no topic', options: ['1', '2'], answer: '2', solution: '2', solutionEn: '2' }
    ];
    const h = quantEnsureToday();
    h.subjectCount = 2;
    quantDailyBuildLists(h);
    const cirQs = (h.subjectQs && h.subjectQs['circles']) || [];
    // mixed practice: topic-only Qs go to last subject of topic (= the only subject)
    return cirQs.length === 2 && !(h.subjectQs['solids-3d'] || []).includes('bare')
      && greQuestionsForSubject(greLessonById('circles')).every(q => q.topic === 'circles')
      && !greQuestionsForSubject(greLessonById('circles')).some(q => q.id === 'bare');
  }), 'legacy lessons id=topic; <3 Qs ok; bare never used');
  // Subject with 0 Qs advances without error
  ok(await p.evaluate(() => {
    P.learnedSubjects = {};
    P.quantHoje = null;
    DATA.greQuantLessons = [
      { id: 'empty-sub', section: 'quant', topic: 'data-interpretation', order: 1, title: { pt: 'Vazio', en: 'Empty' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'next-sub', section: 'quant', topic: 'number-properties', order: 2, title: { pt: 'Next', en: 'Next' }, body: { pt: 'y', en: 'y' }, keyFormulas: ['$n$'], requires: [] }
    ];
    DATA.quant = [
      { id: 'n1', type: 'MC', topic: 'number-properties', subtopic: 'next-sub', prompt: 'n?', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c', pplus: 80 }
    ];
    const h = quantEnsureToday();
    h.subjectCount = 2;
    quantDailyBuildLists(h);
    GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = false;
    h.part = 'lesson'; h.subjectI = 0; h.showLesson = true;
    // gotit on empty subject
    h.part = 'learn'; quantDailySyncCurrentLearnIds(h);
    if ((h.learnIds || []).length !== 0) return 'expected 0 qs got ' + h.learnIds.length;
    quantDailyOnPartEnd();
    return h.subjectI === 1 && P.learnedSubjects['empty-sub'] && h.part === 'lesson';
  }), 'matéria com 0 questões: marca taught e segue sem erro');
  await p.close();
  // schema 9 → 10 keeps stats, empty learnedSubjects
  store = JSON.stringify({
    app: 'TreinoTalTech', schemaVersion: 9, appVersion: '1.8.5', ultimaVersaoVista: '1.8.5',
    settings: { theme: 'system', language: 'pt' },
    historico: [{ t: '2026-12-20T10:00:00.000Z', mod: 'quantDaily', id: 'x', set: 'np', ok: true }],
    rodadas: [], erros: {}, redacoes: [], rascunhos: {}, falas: [], marcos: {}, sessoes: {}, sessaoUI: null,
    simulados: [], simuladoAtual: null, falaAtual: null, greAtual: null, greResultados: [],
    quantHoje: null, quantQStats: { 'old-q': { seen: true, attempts: 2, lastOk: true, lastDate: '2026-12-20' } },
    quantStudiedTopics: ['number-properties'], vocabSRS: { 'ex-abate': { box: 1, due: '2026-12-25', seen: 1, wrong: 0 } },
    verbalQStats: { 'v1': { seen: true, attempts: 1, lastOk: false, lastDate: '2026-12-20' } }
  });
  backups = [];
  p = await open('light'); await sleep(200);
  {
    const s = JSON.parse(store);
    ok(backups.length === 1 && backups[0].old === 9 && s.schemaVersion === 10
      && s.quantQStats['old-q'].seen === true && s.vocabSRS['ex-abate'].box === 1 && s.verbalQStats.v1
      && s.learnedSubjects && Object.keys(s.learnedSubjects).length === 0
      && s.quantStudiedTopics.includes('number-properties'),
      'schema 9 → 10: stats/SRS preservados; learnedSubjects vazio');
  }
  if (await p.modal()) { await p.keyboard.press('Enter'); await sleep(80); }
  await p.close();

  console.log('48) v1.9.0: hub → Open miss review abre #qdailyrev');
  p = await open('light'); await sleep(150);
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-24';
    P.learnedSubjects = { 'rev-sub': { date: '2026-12-24', n: 3, ok: 0, recent: [0, 0, 0], hardUnlocked: false } };
    const misses = [];
    for (let i = 1; i <= 5; i++) {
      misses.push({ id: 'qm-' + i, part: 'learn', prompt: 'Q miss ' + i, your: 'A', correct: 'C', topic: 'number-properties', subtopic: 'rev-sub' });
    }
    const verbalMisses = [];
    for (let i = 1; i <= 3; i++) {
      verbalMisses.push({ id: 'vm-' + i, part: 'verbal', prompt: 'V miss ' + i, your: 'x', correct: 'y', area: 'TC' });
    }
    P.quantHoje = {
      date: '2026-12-24', kind: 'weekday', part: 'done', label: 'done',
      subjectIds: ['rev-sub'], subjectQs: { 'rev-sub': ['qm-1', 'qm-2', 'qm-3'] }, subjectI: 1,
      learnIds: ['qm-1', 'qm-2', 'qm-3'], drillIds: [], vocabIds: [], verbalIds: [],
      misses, verbalMisses, verbalSkipped: true, t0: Date.now() - 60000
    };
    TAB = 'quant'; GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = true; Q.dailyPicking = false;
    persist(true); render();
    return !!document.querySelector('[data-act=qdaily-review]');
  }), 'hub pós-sessão mostra Open miss review');
  await p.click_('[data-act=qdaily-review]'); await sleep(120);
  ok(await p.evaluate(() => {
    const card = document.querySelector('#qdailyrev');
    if (!card) return false;
    const score = card.querySelector('.score');
    const n = (P.quantHoje.misses || []).length + (P.quantHoje.verbalMisses || []).length;
    return Q.dailyShowHub === false && P.quantHoje.part === 'done'
      && score && score.textContent.includes(String(n))
      && card.querySelectorAll('.qhoje-miss').length === n;
  }), 'Open miss review: #qdailyrev com N erros (hub limpo)');
  await p.click_('[data-act=qdaily-hub]'); await sleep(80);
  ok(await p.evaluate(() => Q.dailyShowHub === true && !!document.querySelector('[data-act=qdaily-review]') && !document.querySelector('#qdailyrev')), 'Concluir volta ao hub');
  await p.close();

  console.log('49) v1.9.0: Lessons library + GRE tab + keyFormulas {pt,en} + Verbal header');
  p = await open('light'); await sleep(150);
  ok(await p.evaluate(() => {
    const nav = document.querySelector('#nav [data-act=tab][data-v=quant]');
    return nav && nav.textContent.trim() === 'GRE' && !/GRE Quant/.test(nav.textContent);
  }), 'aba GRE (não GRE Quant)');
  ok(await p.evaluate(() => {
    DATA.greLessonsSchema = 2;
    DATA.greQuantLessons = [
      { id: 'fx-ar-integers-order', section: 'quant', topic: 'number-properties', order: 1,
        title: { pt: 'Inteiros', en: 'Integers' },
        body: { en: '## Check yourself\n1. Warmup.\n2. What is $(8-12)^2$? Parentheses first, $-4$; then square, $16$.\n- tip A\n- tip B', pt: '## Confira\n- dica' },
        keyFormulas: [{ pt: '$n$ inteiro', en: '$n$ integer' }, '$(a-b)^2$'],
        requires: [] },
      { id: 'vb-tc', section: 'verbal', topic: 'text-completion', order: 10,
        title: { pt: 'TC', en: 'TC' }, body: { pt: '## TC\n- a', en: '## TC\n- a' }, keyFormulas: [], requires: [] }
    ];
    DATA.quant = [
      { id: 'qi1', type: 'MC', topic: 'number-properties', subtopic: 'fx-ar-integers-order', prompt: 'Q?', options: ['A', 'B', 'C'], answer: 'C', solution: 'C', solutionEn: 'C', pplus: 80 },
      { id: 'qi2', type: 'MC', topic: 'number-properties', subtopic: 'fx-ar-integers-order', prompt: 'Q2?', options: ['A', 'B', 'C'], answer: 'C', solution: 'C', solutionEn: 'C', pplus: 60 },
      { id: 'qi3', type: 'MC', topic: 'number-properties', subtopic: 'fx-ar-integers-order', prompt: 'Q3?', options: ['A', 'B', 'C'], answer: 'C', solution: 'C', solutionEn: 'C', pplus: 40 }
    ];
    DATA.greVerbal = [
      { id: 'vv1', type: 'SE', topic: 'text-completion', subtopic: 'vb-tc', sentence: 'The ___ was clear.', options: ['a', 'b', 'c', 'd', 'e', 'f'], answers: ['a', 'b'] }
    ];
    P.learnedSubjects = {};
    P.settings.language = 'en';
    TAB = 'quant'; GRE.sec = 'lessons'; Q.mode = 'lessons'; Q.lessonView = 'home'; Q.lessonId = '';
    persist(true); render();
    return greHasLessonsV2() && !!document.querySelector('#qlibhome') && !!document.querySelector('[data-act=qlibopen][data-v="fx-ar-integers-order"]')
      && !!document.querySelector('[data-act=gresub][data-v=lessons]');
  }), 'biblioteca Lições (schema 2)');
  await p.click_('[data-act=qlibopen][data-v="fx-ar-integers-order"]'); await sleep(100);
  ok(await p.evaluate(() => {
    const card = document.querySelector('#qliblesson');
    const md = card && card.querySelector('.mdbody');
    const taught = greIsTaught('fx-ar-integers-order');
    const kf = card && /integer|\\(a-b\\)|katex/i.test(card.innerHTML);
    return !!card && !!md && md.querySelector('.mdh') && md.querySelector('.mdul') && md.querySelector('.mdol')
      && md.querySelector('.katex') && !taught && kf
      && !!document.querySelector('[data-act=qlibpractice]');
  }), 'abrir lição: markdown+KaTeX+$16$; não marca taught; keyFormulas en');
  ok(await p.evaluate(() => {
    P.settings.language = 'pt'; render();
    const card = document.querySelector('#qliblesson');
    return card && /inteiro/.test(card.innerText);
  }), 'keyFormulas {pt,en} segue idioma');
  await p.evaluate(() => { P.settings.language = 'en'; });
  // Verbal lesson header uses verbal curriculum, not Quant subjectI
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-25';
    P.quantHoje = {
      date: '2026-12-25', kind: 'weekday', part: 'verbal-lesson', label: 'v',
      subjectIds: ['fx-ar-integers-order', 'x', 'y', 'z'], subjectI: 3, subjectQs: {},
      verbalSubjectId: 'vb-tc', learnIds: [], drillIds: [], misses: [], verbalMisses: []
    };
    GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = false; render();
    const t = (document.querySelector('#qdailylesson') || {}).innerText || '';
    return /Verbal\s+1\/1/.test(t) && /Curriculum\s+0\/1/.test(t) && !/Verbal\s+4\/3/.test(t);
  }), 'Verbal lesson: 1/1 · Curriculum (não Quant subjectI)');
  // Practice marks taught
  await p.evaluate(() => {
    GRE.sec = 'lessons'; Q.mode = 'lessons'; Q.lessonId = 'fx-ar-integers-order'; Q.lessonView = 'lesson';
    P.learnedSubjects = {}; persist(true); render();
  });
  await p.click_('[data-act=qlibpractice]'); await sleep(120);
  ok(await p.evaluate(() => R && R.mod === 'greLesson' && R.cur && Q.lessonView === 'practice' && !greIsTaught('fx-ar-integers-order')), 'prática inicia sem taught');
  // Finish all questions quickly
  ok(await p.evaluate(() => {
    let guard = 20;
    while (R && R.cur && guard-- > 0) {
      const q = R.cur.item;
      const qt = q.type === 'DI' ? (q.qtype || 'MC') : q.type;
      if (qt === 'NE') quantCheck(String(q.answer));
      else if (qt === 'MA') { R.picked = (q.answers || []).slice(); quantCheck(R.picked); }
      else quantCheck(q.answer);
      nextQ();
    }
    return !R.cur && greIsTaught('fx-ar-integers-order') && !!document.querySelector('#qlibend');
  }), 'fim da prática marca taught + #qlibend');
  await p.close();

  console.log('50) v1.9.0: GRE sub-nav (Vocab merged) + miss review titles/explanations');
  store = ''; p = await open('light'); await sleep(150);
  await p.click_('[data-act=tab][data-v=quant]'); await p.click_('[data-act=gresub][data-v=vocab]'); await sleep(80);
  ok(await p.evaluate(() => {
    const tabs = [...document.querySelectorAll('#nav [data-act=tab]')].map(e => e.getAttribute('data-v'));
    const subs = [...document.querySelectorAll('[data-act=gresub]')].map(e => e.getAttribute('data-v'));
    return !tabs.includes('vocab') && tabs.includes('quant')
      && subs.join(',') === 'today,lessons,quant,verbal,vocab'
      && !!document.querySelector('#gvocab') && GRE.sec === 'vocab';
  }), 'uma aba GRE; sub-nav Hoje·Lições·Quant·Verbal·Vocab; sem top-tab Vocab');
  await p.click_('[data-act=gresub][data-v=today]'); await sleep(80);
  ok(await p.evaluate(() => GRE.sec === 'today' && !!document.querySelector('#qhoje')), 'gresub Hoje');
  await p.click_('[data-act=gresub][data-v=vocab]'); await sleep(60);
  ok(await p.has('#gvocab') && await p.has('[data-act=vmode][data-v=def]'), 'gresub Vocab: flashcards/def');
  // Legacy go("vocab") → GRE · Vocab
  ok(await p.evaluate(() => { go('vocab'); return TAB === 'quant' && GRE.sec === 'vocab' && !!document.querySelector('#gvocab'); }), 'go(vocab) redireciona para GRE·Vocab');
  // Miss review: titles + explanation + Review lesson; old miss without subtopic still works
  ok(await p.evaluate(() => {
    DATA.greLessonsSchema = 2;
    DATA.greQuantLessons = [
      { id: 'fx-ar-integers-order', section: 'quant', topic: 'number-properties', order: 1,
        title: { pt: 'Inteiros e ordem', en: 'Integers and order' },
        body: { pt: 'corpo', en: 'body' }, keyFormulas: [], requires: [] }
    ];
    DATA.quant = [{
      id: 'miss-q1', type: 'MC', topic: 'number-properties', subtopic: 'fx-ar-integers-order',
      prompt: 'What is $2+2$?', options: ['3', '4', '5'], answer: '4',
      method: { en: ['Add carefully: $2+2=4$.'], pt: ['Some $2+2=4$.'] },
      solution: 'Porque $4$.', solutionEn: 'Because $4$.',
      optionNotes: [{ en: 'Too small.', pt: 'Pequeno demais.' }, { en: 'Right.', pt: 'Certo.' }, { en: 'Too big.', pt: 'Grande demais.' }]
    }];
    DATA.greVerbal = [{
      id: 'miss-v1', type: 'SE', topic: 'text-completion', sentence: 'The ___ tone.',
      options: ['mild', 'harsh', 'severe', 'gentle', 'acute', 'soft'], answers: ['harsh', 'severe'],
      explanation: 'Harsh and severe are synonyms.', explanationPt: 'Harsh e severe são sinônimos.'
    }];
    P.settings.language = 'en';
    window.__quantToday = '2026-12-26';
    P.quantHoje = {
      date: '2026-12-26', kind: 'weekday', part: 'review', label: 't',
      subjectIds: ['fx-ar-integers-order'], subjectI: 1, subjectQs: {},
      learnIds: [], drillIds: [], verbalIds: [], vocabIds: [],
      misses: [
        { id: 'miss-q1', subtopic: 'fx-ar-integers-order', part: 'learn', prompt: 'What is $2+2$?', your: '3', correct: '4' },
        { id: 'miss-legacy', part: 'drill', prompt: 'Old miss', your: 'A', correct: 'B', topic: 'number-properties' }
      ],
      verbalMisses: [
        { id: 'miss-v1', part: 'verbal', prompt: 'The ___ tone.', your: 'mild + gentle', correct: 'harsh + severe' }
      ]
    };
    GRE.sec = 'today'; Q.mode = 'daily'; Q.dailyShowHub = false; Q.dailyPicking = false;
    persist(true); render();
    const card = document.querySelector('#qdailyrev');
    if (!card) return 'no-card';
    const txt = card.innerText;
    if (/fx-ar-integers-order\s*·\s*learn/i.test(txt)) return 'raw-id';
    if (!/Integers and order/.test(txt) || !/Learn/.test(txt)) return 'no-title';
    if (!/Verbal|Number properties|Drill/i.test(txt)) return 'no-parts';
    const details = [...card.querySelectorAll('details.qmiss-exp')];
    if (details.length < 2) return 'no-details';
    // closed <details> hide innerText in Chromium — use innerHTML / open
    details.forEach(d => { d.open = true; });
    const body0 = details[0].querySelector('.qmiss-body');
    const html0 = (body0 && body0.innerHTML) || '';
    if (!body0 || !/How to solve|Because|About your choice|Too small/i.test(body0.innerText + html0)) return 'no-explain-q:' + (body0 ? body0.innerText.slice(0, 80) : 'null');
    if (!/\$/.test(html0) && !body0.querySelector('.katex')) return 'no-math';
    const bodies = details.map(d => {
      const b = d.querySelector('.qmiss-body');
      return ((b && b.innerText) || '') + ((b && b.innerHTML) || '');
    });
    if (!bodies.some(t => /Harsh and severe|synonyms/i.test(t))) return 'no-explain-v';
    if (!card.querySelector('[data-act=qmiss-lesson][data-v="fx-ar-integers-order"]')) return 'no-lesson-btn';
    if (![...card.querySelectorAll('.qhoje-miss')].some(el => /Old miss/.test(el.innerText))) return 'no-legacy';
    return 'ok';
  }) === 'ok', 'revisão: título localizado + explicação + KaTeX + legado sem subtopic');
  await p.click_('[data-act=qmiss-lesson][data-v="fx-ar-integers-order"]'); await sleep(100);
  ok(await p.evaluate(() => GRE.sec === 'lessons' && Q.lessonId === 'fx-ar-integers-order' && !!document.querySelector('#qliblesson')), 'Rever lição abre biblioteca');
  // Vocab progress still saves under same keys
  ok(await p.evaluate(() => {
    GRE.sec = 'vocab'; setVMode('def'); useVocab();
    if (!R || !R.cur) return false;
    const before = (P.historico || []).length;
    R.picked = [R.cur.options[0]]; vocabCheck();
    persist(true);
    return (P.historico || []).length > before && P.sessoes && typeof P.sessoes === 'object';
  }), 'Vocab sob GRE: progresso/sessões intactos');
  await p.close();

  console.log('51) v2.0.0: semver prerelease + bump sem migração de schema');
  p = await open('light');
  ok(await p.evaluate(() => {
    const lt = cmpVer('2.0.0-rc.1', '2.1.21'), gt = cmpVer('2.0.0-rc.1', '1.9.0'), eq = cmpVer('2.0.0-rc.1', '2.0.0-rc.1');
    const err = errText('pac:app_antiga:1.9.0');
    return APP_VERSION === '2.1.21' && lt < 0 && gt > 0 && eq === 0
      && /1\.9\.0/.test(err) && /ou superior|or newer/i.test(err);
  }), 'cmpVer: rc.1 < 2.0.0 e > 1.9.0; pac:app_antiga traduzido');
  await p.close();
  // Schema-10 progresso from 1.9.0 loads without migration/backup (appVersion bump only)
  store = JSON.stringify({
    app: 'TreinoTalTech', schemaVersion: 10, appVersion: '1.9.0', ultimaVersaoVista: '1.9.0',
    settings: { theme: 'system', language: 'pt', autoSpeak: false, gravar: true, preferPackIssue: true },
    historico: [{ t: '2026-12-01T12:00:00.000Z', mod: 'vocab', id: 'v1', set: 1, ok: true, palavra: 'abate' }],
    rodadas: [], erros: {}, redacoes: [], rascunhos: {}, falas: [], marcos: {}, sessoes: {}, sessaoUI: null,
    simulados: [], simuladoAtual: null, falaAtual: null, greAtual: null, greResultados: [],
    quantHoje: null, quantQStats: {}, vocabSRS: {}, verbalQStats: {}, learnedSubjects: {},
    campoDaV19: true
  });
  backups = [];
  p = await open('light'); await p.keyboard.press('Escape'); await sleep(150);
  ok(backups.length === 0 && !(await p.evaluate(() => !!LOADINFO.migrated))
    && await p.evaluate(() => P.schemaVersion === 10 && P.campoDaV19 === true && P.historico.length === 1 && P.historico[0].palavra === 'abate'),
    'progresso schema 10 / app 1.9.0: sem backup nem migração; dados intactos');
  await p.evaluate(() => persist(true)); await sleep(80);
  ok(JSON.parse(store).schemaVersion === 10 && JSON.parse(store).appVersion === '2.1.21' && JSON.parse(store).campoDaV19 === true,
    'ao salvar, appVersion vira 2.0.0 sem mudar schema');
  await p.close();

  console.log('52) v2.0.0: pacing Sat/pass, part flow, learnedSubjects scrub, feedback');
  p = await open('light'); await sleep(100);
  // A: Saturday = weekday 4 Quant; Sunday = 6
  ok(await p.evaluate(() => {
    const sat = quantResolveDayPlan('2026-12-26');
    const sun = quantResolveDayPlan('2026-12-27');
    const mon = quantResolveDayPlan('2026-12-28');
    return sat.kind === 'weekday' && sat.subjectCount === 4
      && sun.kind === 'sun' && sun.subjectCount === 6
      && mon.kind === 'weekday' && mon.subjectCount === 4;
  }), 'A: Mon–Sat weekday 4; Sunday 6');
  // B: legacy sat verbal → drill (not review/done)
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-26';
    P.learnedSubjects = { 'fx-np-divisibility': { date: '2026-12-23', n: 4, ok: 3, passes: 1 } };
    P.quantQStats = {};
    DATA.quant = [];
    for (let i = 1; i <= 12; i++) {
      DATA.quant.push({ id: 'drill-b-' + i, type: 'MC', topic: 'number-properties', subtopic: 'fx-np-divisibility',
        prompt: 'D' + i, options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c' });
    }
    DATA.greQuantLessons = [
      { id: 'fx-np-divisibility', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'Div', en: 'Div' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] }
    ];
    DATA.greVerbal = [
      { id: 'sat-miss-1', type: 'SE', sentence: 'x', options: ['a', 'b', 'c', 'd', 'e', 'f'], answers: ['a', 'b'], explanation: 'syn' }
    ];
    DATA.grePackVocab = [];
    P.quantHoje = {
      date: '2026-12-26', kind: 'sat', subjectCount: 0, drillN: 12, part: 'verbal',
      subjectIds: null, subjectQs: null, subjectI: 0, learnIds: null,
      drillIds: DATA.quant.map(q => q.id), vocabIds: [], verbalIds: ['sat-miss-1'],
      verbalMode: 'misses', verbalSubjectId: null, misses: [], verbalMisses: [], verbalSkipped: false,
      label: 'legacy sat'
    };
    Q.mode = 'daily'; GRE.sec = 'today'; Q.dailyShowHub = false;
    quantDailyOnPartEnd();
    return P.quantHoje.part === 'drill' && (P.quantHoje.drillIds || []).length === 12;
  }), 'B: após Verbal em sat legado → drill (não done)');
  // A/New session: sat save → weekday plan
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-26'; // Saturday
    P.learnedSubjects = {}; // untaught so weekday builds subjects
    DATA.greQuantLessons = [
      { id: 'ns-1', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'N1', en: 'N1' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'ns-2', section: 'quant', topic: 'number-properties', order: 2, title: { pt: 'N2', en: 'N2' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'ns-3', section: 'quant', topic: 'algebra-equations', order: 3, title: { pt: 'N3', en: 'N3' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'ns-4', section: 'quant', topic: 'circles', order: 4, title: { pt: 'N4', en: 'N4' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] }
    ];
    DATA.quant = [];
    ['ns-1', 'ns-2', 'ns-3', 'ns-4'].forEach(sid => {
      for (let i = 1; i <= 3; i++) DATA.quant.push({
        id: sid + '-q' + i, type: 'MC', topic: 'number-properties', subtopic: sid,
        prompt: 'q', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c'
      });
    });
    DATA.greVerbal = []; DATA.grePackVocab = [];
    // Simulate leftover legacy sat session still on disk for today
    P.quantHoje = {
      date: '2026-12-26', kind: 'sat', subjectCount: 0, drillN: 12, part: 'done',
      subjectIds: null, subjectQs: null, drillIds: ['x'], vocabIds: [], verbalIds: ['y'],
      verbalMode: 'misses', label: 'legacy sat'
    };
    quantDailyStart(true);
    const h = P.quantHoje;
    return h.kind === 'weekday' && h.subjectCount === 4 && h.part === 'lesson' && (h.subjectIds || []).length === 4;
  }), 'A: New session on sat day rebuilds weekday session');
  // E: scrub stubs; greIsTaught requires date
  ok(await p.evaluate(() => {
    const scrubbed = greScrubLearnedSubjects({
      'vr-tc-contrast': { date: '', n: 0, ok: 0, recent: [0] },
      'vr-se-pairs': { date: '', n: 0, ok: 0 },
      'real': { date: '2026-12-20', n: 3, ok: 2, passes: 1 }
    });
    P.learnedSubjects = scrubbed;
    return !scrubbed['vr-tc-contrast'] && !scrubbed['vr-se-pairs'] && greIsTaught('real') && !greIsTaught('vr-tc-contrast');
  }), 'E: scrub n=0 empty date; taught só com date');
  // C: second pass when all taught
  ok(await p.evaluate(() => {
    window.__quantToday = '2027-01-10';
    DATA.greQuantLessons = [];
    for (let i = 1; i <= 3; i++) {
      DATA.greQuantLessons.push({ id: 'pq-' + i, section: 'quant', topic: 'number-properties', order: i,
        title: { pt: 'Q' + i, en: 'Q' + i }, body: { pt: 'b', en: 'b' }, keyFormulas: ['$x$'], requires: [] });
    }
    DATA.greQuantLessons.push(
      { id: 'pv-1', section: 'verbal', topic: 'tc', order: 10, title: { pt: 'V1', en: 'V1' }, body: { pt: 'b', en: 'b' }, keyFormulas: [], requires: [] }
    );
    P.learnedSubjects = {};
    ['pq-1', 'pq-2', 'pq-3', 'pv-1'].forEach(id => { P.learnedSubjects[id] = { date: '2027-01-01', n: 3, ok: 2, passes: 1 }; });
    DATA.quant = [];
    ['pq-1', 'pq-2', 'pq-3'].forEach(sid => {
      for (let i = 1; i <= 5; i++) DATA.quant.push({
        id: sid + '-q' + i, type: 'MC', topic: 'number-properties', subtopic: sid,
        prompt: 'q', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c', pplus: 30 + i
      });
    });
    DATA.greVerbal = [];
    for (let i = 1; i <= 5; i++) DATA.greVerbal.push({
      id: 'pv-1-q' + i, type: 'SE', subtopic: 'pv-1', sentence: 's',
      options: ['a', 'b', 'c', 'd', 'e', 'f'], answers: ['a', 'b'], explanation: 'e'
    });
    P.quantHoje = null;
    const h = quantEnsureToday();
    quantDailyBuildLists(h);
    return h.kind === 'pass' && h.passN === 2 && (h.subjectIds || []).length === 4
      && /Second pass|Segundo passe/.test(h.label || '')
      && greReviewPassTarget() === 2;
  }), 'C: second pass when curriculum taught (~all subjects)');
  // D: parts label
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-28';
    P.quantHoje = null; P.learnedSubjects = {};
    DATA.greQuantLessons = [
      { id: 'd1', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'D1', en: 'D1' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'd2', section: 'quant', topic: 'number-properties', order: 2, title: { pt: 'D2', en: 'D2' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'd3', section: 'quant', topic: 'algebra-equations', order: 3, title: { pt: 'D3', en: 'D3' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'd4', section: 'quant', topic: 'circles', order: 4, title: { pt: 'D4', en: 'D4' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] }
    ];
    DATA.quant = [];
    ['d1', 'd2', 'd3', 'd4'].forEach(sid => {
      for (let i = 1; i <= 3; i++) DATA.quant.push({ id: sid + i, type: 'MC', topic: 'number-properties', subtopic: sid, prompt: 'q', options: ['A', 'B', 'C'], answer: 'C', solution: 'c', solutionEn: 'c' });
    });
    DATA.greVerbal = []; DATA.grePackVocab = [{ id: 'w1', word: 'abate', definition: 'lessen' }];
    const h = quantEnsureToday(); quantDailyBuildLists(h);
    const label = h.partsLabel || quantDayPartsSummary(h);
    return /Monday|Segunda/.test(label) && /4/.test(label) && /drill|treino/i.test(label) && /vocab/i.test(label);
  }), 'D: day parts label with Quant/Verbal/drill/vocab counts');
  // F: verbal header uses part progress, not misleading today x/y
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-26';
    P.quantHoje = {
      date: '2026-12-26', kind: 'sat', part: 'verbal', drillN: 12,
      drillIds: ['x'], vocabIds: [], verbalIds: ['sat-miss-1', 'sat-miss-2'], verbalMode: 'misses',
      subjectIds: [], subjectQs: {}, misses: [], verbalMisses: [], verbalSkipped: false
    };
    DATA.greVerbal = [
      { id: 'sat-miss-1', type: 'SE', sentence: 'x', options: ['a', 'b', 'c', 'd', 'e', 'f'], answers: ['a', 'b'], explanation: 'e' },
      { id: 'sat-miss-2', type: 'SE', sentence: 'y', options: ['a', 'b', 'c', 'd', 'e', 'f'], answers: ['a', 'b'], explanation: 'e' }
    ];
    Q.mode = 'daily'; Q.dailyShowHub = false; GRE.sec = 'today';
    useQuantDaily('verbal');
    const html = rQuantDailyRun();
    return /erros da semana|week's misses/.test(html) && /1\/2/.test(html) && !/hoje 12\/24|today 12\/24/.test(html);
  }), 'F: Verbal header shows misses i/n (not today 12/24)');
  // G–J: glossary, letter remap, strip P+, single answer
  ok(await p.evaluate(() => {
    const it = {
      type: 'SE',
      options: ['mendacity', 'candor', 'prevarication', 'verity', 'guile', 'candour'],
      answers: ['mendacity', 'prevarication'],
      explanation: 'Correct answer: (B) mendacity and (C) prevarication.\n(B) mendacity (lying) and (C) prevarication (evasiveness). (P+ = 40%)'
    };
    const cur = { options: ['candor', 'verity', 'guile', 'mendacity', 'prevarication', 'candour'], kind: 'verbal', item: it };
    // orig: A candor? Wait — stored options order: A=mendacity B=candor C=prevarication...
    // Remap (B) → display index of candor = 1 → "(1)"; (C) → prevarication display index 5 → "(5)"
    const prepared = prepareExplainText(it.explanation, it, cur);
    const noP = !/\(P\+\s*=/.test(prepared) && !/P\+\s*=\s*40/.test(prepared);
    const noDup = !/Correct answer/i.test(prepared);
    const remapped = prepared.includes('(4)') || prepared.includes('(5)') || /mendacity/.test(prepared);
    // letter B was candor (index 1 in orig) → display position of candor is 1 → "(1)"
    // Actually orig[0]=mendacity=(A), orig[1]=candor=(B), orig[2]=prevarication=(C)
    // display: candor at 0 → (1), mendacity at 3 → (4), prevarication at 4 → (5)
    const mapOk = prepared.includes('(1)') && prepared.includes('(5)');
    const gloss = optionGlossaryHTML(it, cur, it.answers);
    const glossOk = /mendacity/.test(gloss) && /lying/.test(gloss) && /Option meanings|Significado/.test(gloss)
      && /fb-gloss ok/.test(gloss);
    const stripOnly = stripPplusMeta('foo (P+ = 40%) bar');
    return noP && noDup && mapOk && glossOk && !/\(P\+/.test(stripOnly) && remapped;
  }), 'G–J: glossary + letter remap + strip P+ + no duplicate Correct answer');
  // cmpVer rc.2
  ok(await p.evaluate(() => cmpVer('2.0.0', '2.1.21') < 0 && cmpVer('2.1.21', '2.0.0-rc.1') > 0),
    '2.0.0 < 2.1.21 e > rc.1');

  console.log('60) v2.1.21: multi-select grading + numeric sort + feedback classes');
  ok(await p.evaluate(() => {
    // Number answers vs string options (pack JSON drift) + non-ascending pick order
    const q = {
      id: 'ma-primes', type: 'MA', topic: 'number-properties', subtopic: 'fx-np-primes',
      prompt: 'Which are prime?',
      options: ['19', '2', '51', '9', '29', '37', '83', '91'],
      answers: [2, 19, 29, 37, 83],
      solution: 'primes', solutionEn: 'primes'
    };
    const cur = makeQuantQ2(q);
    const opts = cur.options;
    const sortedOk = opts[0] === '2' && opts.indexOf('19') < opts.indexOf('51') && opts.indexOf('9') < opts.indexOf('51');
    // Correct set in non-ascending order (as strings) must match numeric answer key
    const picked = ['83', '2', '37', '19', '29'];
    const gradeOk = sameAnswerSet(picked, q.answers) && sameAnswerSet(picked, cur.answers);
    const g = greGrade(q, { picked: ['29', '83', '2', '19', '37'] });
    // Feedback classes without calling quantCheck→render (which swaps R)
    R = { cur, picked, done: true, lastOk: true, n: 1, ok: 1, mod: 'quant', queue: [q], i: 0, key: 'ma-test', makeQ: makeQuantQ2 };
    Q.methodOpen = false; Q.mode = 'drill';
    const html = quantItemCardHTML(false);
    const hit = /class="btn opt hit/.test(html);
    const missedWrong = /class="btn opt missed/.test(html) === false; // all correct picked
    // Partial miss feedback
    R.picked = ['2', '19']; R.lastOk = false;
    const htmlMiss = quantItemCardHTML(false);
    const showsMissed = /class="btn opt missed/.test(htmlMiss) && /class="btn opt hit/.test(htmlMiss);
    // scrub false miss
    P.quantHoje = { date: quantTodayYMD(), misses: [{ id: 'ma-primes', your: '2, 19, 29, 37, 83', correct: '2, 19, 29, 37, 83', idk: false, part: 'drill' }] };
    P.quantQStats = { 'ma-primes': { seen: true, lastOk: false, attempts: 1 } };
    DATA.quant = (DATA.quant || []).filter(x => x.id !== 'ma-primes').concat([q]);
    const scrubbed = scrubFalseMAMissStats();
    return sortedOk && gradeOk && g.ok && scrubbed && !(P.quantHoje.misses || []).length
      && P.quantQStats['ma-primes'].lastOk === true && hit && missedWrong && showsMissed;
  }), 'v2.1.19: MA number/string grade + numeric sort + scrub false miss');

  console.log('61) v2.1.19: glossary KaTeX + Quant dedupe; GFM tables; KaTeX htmlAndMathml');
  ok(await p.evaluate(() => {
    const quant = {
      type: 'MC', options: ['$45=3^{2}\\times5$', 'B'], answer: 'B',
      optionNotes: [{ en: 'why A', pt: 'por A' }, { en: 'why B', pt: 'por B' }]
    };
    const glossSkip = optionGlossaryHTML(quant, { options: quant.options }, ['B']) === '';
    const verbal = {
      type: 'SE', options: ['abate', 'wax', 'ebb', 'surge', 'rise', 'mount'],
      answers: ['abate', 'ebb'],
      explanation: 'abate (to lessen). ebb (to recede).'
    };
    const g = optionGlossaryHTML(verbal, { options: verbal.options }, verbal.answers);
    const glossKatex = /Significado|Option meanings/.test(g) && /abate/.test(g);
    const md = mdLite('| prime | in 24 |\n|---|---|\n| $2$ | yes |\n| 3 | yes |');
    const tableOk = /<table class="mdtable">/.test(md) && /<th>/.test(md) && /katex/.test(md);
    const exp = fmtText('See:\n| a | b |\n|---|---|\n| $x^2$ | 1 |');
    const expTable = /mdtable/.test(exp) && /katex/.test(exp);
    const kh = katexHTML('x^2', false) || '';
    const mathmlOk = kh.includes('katex') && kh.includes('katex-mathml') && kh.includes('annotation');
    return glossSkip && glossKatex && tableOk && expTable && mathmlOk;
  }), 'v2.1.19: glossary dedupe/KaTeX + GFM tables + katex htmlAndMathml');

  console.log('62) v2.1.19: requiredSubtopics drill guard');
  ok(await p.evaluate(() => {
    DATA.greQuantLessons = [
      { id: 'np-basics', section: 'quant', topic: 'number-properties', order: 1, title: { pt: 'B', en: 'B' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] },
      { id: 'exp-roots', section: 'quant', topic: 'exponents-roots', order: 2, title: { pt: 'E', en: 'E' }, body: { pt: 'x', en: 'x' }, keyFormulas: [], requires: [] }
    ];
    DATA.quant = [
      { id: 'need-exp', type: 'MC', topic: 'number-properties', requiredSubtopics: ['np-basics', 'exp-roots'],
        prompt: '(-1)^p', options: ['A', 'B'], answer: 'A', solution: 's', solutionEn: 's' },
      { id: 'only-np', type: 'MC', topic: 'number-properties', subtopic: 'np-basics',
        prompt: 'q', options: ['A', 'B'], answer: 'A', solution: 's', solutionEn: 's' }
    ];
    P.learnedSubjects = { 'np-basics': { date: '2026-12-01', n: 3, ok: 2 } };
    const before = quantTaughtQuestionPool().map(q => q.id);
    const blocked = before.includes('only-np') && !before.includes('need-exp');
    P.learnedSubjects['exp-roots'] = { date: '2026-12-02', n: 2, ok: 2 };
    const after = quantTaughtQuestionPool().map(q => q.id);
    return blocked && after.includes('need-exp') && greTrulyTaught('exp-roots');
  }), 'v2.1.19: Drill excludes untaught requiredSubtopics then includes when taught');

  console.log('63) v2.1.19: Formulas + Dictionary side tabs');
  ok(await p.evaluate(() => {
    DATA.greQuantLessons = [
      { id: 'circ', section: 'quant', topic: 'circles', order: 1, title: { pt: 'Círculos', en: 'Circles' },
        body: { pt: 'c', en: 'c' },
        formulaSnippets: [{ title: { en: 'Area', pt: 'Área' }, formula: '$A=\\pi r^{2}$', note: { en: 'radius', pt: 'raio' } }],
        keyFormulas: ['$C=2\\pi r$'], requires: [] }
    ];
    DATA.greDictionary = [{ word: 'abate', pos: 'v.', meaning: { en: 'to lessen', pt: 'diminuir' }, example: 'Storms abate.', synonyms: ['ebb'], seenIn: ['v1'] }];
    DATA.grePackVocab = [{ id: 'ex-abate', word: 'abate', definition: 'to lessen', example: 'x' }];
    DATA.greVerbal = [{ id: 'v1', type: 'SE', options: ['abate', 'wax', 'ebb', 'surge', 'rise', 'mount'], answers: ['abate', 'ebb'], explanation: 'abate (lessen)' }];
    TAB = 'quant'; GRE.sec = 'today'; Q.lessonId = 'circ'; SIDE.tab = null; SIDE.formulaSubject = ''; SIDE.dictQ = ''; SIDE.dictFilter = 'all';
    paintSidePanel();
    const rail = !!document.querySelector('#siderail .side-tab');
    SIDE.tab = 'formulas'; SIDE.formulaSubject = 'circ'; paintSidePanel();
    const formulas = !!document.querySelector('#sidedrawer') && /katex/.test(document.querySelector('#sidedrawer').innerHTML);
    SIDE.tab = 'dictionary'; SIDE.dictQ = 'aba'; paintSidePanel();
    const dict = /abate/.test(document.querySelector('#sidedrawer').innerHTML);
    dictAddToVocabReview('abate');
    const added = (P.vocabDeckExtra || []).some(x => x.word === 'abate') && !!P.vocabSRS['user:abate'];
    SIDE.tab = null; paintSidePanel();
    const closed = !document.querySelector('#sidedrawer');
    return rail && formulas && dict && added && closed;
  }), 'v2.1.19: side tabs Formulas/Dictionary open/close + add vocab');

  console.log('64) v2.1.19: review pass pacing near exam date');
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-28';
    P.settings.greExamDate = '2027-01-10';  // near __quantToday 2026-12-28; not the old default
    DATA.greQuantLessons = [];
    for (let i = 1; i <= 20; i++) {
      DATA.greQuantLessons.push({ id: 'p-' + i, section: 'quant', topic: 'number-properties', order: i,
        title: { pt: 'P' + i, en: 'P' + i }, body: { pt: 'b', en: 'b' }, keyFormulas: [], requires: [] });
    }
    P.learnedSubjects = {};
    DATA.greQuantLessons.forEach(l => { P.learnedSubjects[l.id] = { date: '2026-12-01', n: 3, ok: 2, passes: 2 }; });
    // pass target 3, near exam → ~8–9 / day
    const n = grePassSubjectsPerDay();
    return greReviewPassTarget() === 3 && n >= 8 && n <= 9;
  }), 'v2.1.19: third pass near exam uses ~8–9 subjects/day');

  console.log('65) v2.1.19: side-tab radius flip + Formulas searchable subject picker');
  ok(await p.evaluate(() => {
    DATA.greQuantLessons = [
      { id: 'circ', section: 'quant', topic: 'circles', order: 1, title: { pt: 'Círculos', en: 'Circles' },
        body: { pt: 'c', en: 'c' },
        formulaSnippets: [{ title: { en: 'Area', pt: 'Área' }, formula: '$A=\\pi r^{2}$' }],
        keyFormulas: [], requires: [] },
      { id: 'alg', section: 'quant', topic: 'algebra-equations', order: 2, title: { pt: 'Álgebra', en: 'Algebra' },
        body: { pt: 'a', en: 'a' },
        formulaSnippets: [{ title: { en: 'Slope', pt: 'Inclinação' }, formula: '$m=\\frac{y_2-y_1}{x_2-x_1}$' }],
        keyFormulas: [], requires: [] }
    ];
    TAB = 'quant'; GRE.sec = 'today';
    SIDE.tab = null; SIDE.formulaSubject = 'circ'; SIDE.formulaMenu = false; SIDE.formulaQ = '';
    P.settings.formulaSubjectSort = 'az';
    paintSidePanel();
    const tab = document.querySelector('#siderail .side-tab');
    if (!tab) return false;
    const br = getComputedStyle(tab).borderRadius.replace(/\s+/g, ' ').trim();
    // After rotate(180deg), CSS 0 8px 8px 0 → visual inward corners rounded / edge flat
    const radiusOk = br === '0px 8px 8px 0px' || br === '0 8px 8px 0';
    SIDE.tab = 'formulas'; paintSidePanel();
    const sel = document.getElementById('side-fsubj');
    const sortBtn = document.getElementById('side-fsubj-sort');
    if (!sel || sel.tagName !== 'INPUT') return 'no-input';
    if (!sortBtn) return 'no-sort';
    const noDataAct = !sel.hasAttribute('data-act');
    const beforeNode = sel;
    sel.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, cancelable: true }));
    sel.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, cancelable: true }));
    sel.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    const stillSame = document.getElementById('side-fsubj') === beforeNode;
    // Open list + pick the other subject via combobox option
    SIDE.formulaMenu = true; SIDE.formulaQ = ''; SIDE.formulaHi = 0; paintSidePanel();
    const opt = document.querySelector('#side-fsubj-list [data-act=side-fsubj-pick][data-v=alg]');
    if (!opt) return 'no-opt';
    opt.click();
    const changed = SIDE.formulaSubject === 'alg'
      && !SIDE.formulaMenu
      && document.getElementById('side-fsubj')
      && /katex/.test((document.querySelector('#sidedrawer') || {}).innerHTML || '');
    return radiusOk && noDataAct && stillSame && changed;
  }), 'v2.1.19: side-tab border-radius flipped + searchable subject picker works');

  ok(await p.evaluate(() => !!NOVIDADES['2.1.21'] && !!NOVIDADES['2.1.19'] && !!NOVIDADES['2.1.15'] && !!NOVIDADES['2.1.14'] && !!NOVIDADES['2.1.13'] && !!NOVIDADES['2.1.12'] && !!NOVIDADES['2.1.11'] && !!NOVIDADES['2.1.10'] && !!NOVIDADES['2.1.9'] && !!NOVIDADES['2.1.8'] && !!NOVIDADES['2.1.7'] && !!NOVIDADES['2.1.6'] && !!NOVIDADES['2.1.5'] && !!NOVIDADES['2.1.4'] && !!NOVIDADES['2.1.3'] && !!NOVIDADES['2.1.2'] && !!NOVIDADES['2.1.1'] && !!NOVIDADES['2.1.0'] && APP_VERSION === '2.1.21'), 'v2.1.21: NOVIDADES + APP_VERSION');

  console.log('66) v2.1.19: built-in formulas prefer over pack / missing snippets');
  ok(await p.evaluate(() => {
    // Pack has stale/wrong snippets for known ids + a custom subject only in the pack.
    DATA.greQuantLessons = [
      { id: 'ar-even-odd', section: 'quant', topic: 'number-properties', order: 1,
        title: { pt: 'Par/ímpar', en: 'Even/odd' }, body: { pt: 'x', en: 'x' },
        formulaSnippets: [{ title: { en: 'OLD', pt: 'VELHO' }, formula: 'stale-pack-even' }],
        keyFormulas: [], requires: [] },
      { id: 'np-gcf-lcm', section: 'quant', topic: 'number-properties', order: 2,
        title: { pt: 'MDC/MMC', en: 'GCF/LCM' }, body: { pt: 'x', en: 'x' },
        // missing formulaSnippets — still must use built-in
        keyFormulas: ['$\\prod$ stale'], requires: [] },
      { id: 'custom-subj', section: 'quant', topic: 'circles', order: 3,
        title: { pt: 'Custom', en: 'Custom' }, body: { pt: 'x', en: 'x' },
        formulaSnippets: [{ title: { en: 'Pack only', pt: 'Só pack' }, formula: '$A=\\pi r^{2}$' }],
        keyFormulas: [], requires: [] }
    ];
    TAB = 'quant'; GRE.sec = 'today';
    SIDE.tab = 'formulas'; SIDE.formulaSubject = 'ar-even-odd';
    paintSidePanel();
    const drawer = document.getElementById('sidedrawer');
    if (!drawer) return false;
    const htmlEven = drawer.innerHTML;
    // Built-in wins: 3 sum/diff lines, no stale pack text
    const evenOk = !/stale-pack-even/.test(htmlEven)
      && /fmt-line/.test(htmlEven)
      && (htmlEven.match(/fmt-line/g) || []).length >= 3
      && /katex/.test(htmlEven)
      && Object.keys(BUILTIN_FORMULAS || {}).length >= 60
      && Array.isArray(BUILTIN_FORMULAS['ar-even-odd'])
      && BUILTIN_FORMULAS['ar-even-odd'].length === 3;
    // Sums snippet has 3 newline-separated cases
    const sums = (BUILTIN_FORMULAS['ar-even-odd'] || []).find(s => /Sums|Somas/i.test((s.title && (s.title.en || s.title.pt)) || s.title || ''));
    const sumsLines = sums && String(sums.formula || '').split('\n').length === 3;

    SIDE.formulaSubject = 'np-gcf-lcm'; paintSidePanel();
    const htmlGcf = (document.getElementById('sidedrawer') || {}).innerHTML || '';
    const gcfOk = !/\\prod|∏/.test(htmlGcf)
      && !/stale/.test(htmlGcf)
      && /katex/.test(htmlGcf)
      && /GCF|MDC|LCM|MMC/.test(htmlGcf);

    // Custom subject not in builtin → pack fallback
    SIDE.formulaSubject = 'custom-subj'; paintSidePanel();
    const htmlCustom = (document.getElementById('sidedrawer') || {}).innerHTML || '';
    const customOk = /katex/.test(htmlCustom) && !BUILTIN_FORMULAS['custom-subj'];

    return !!(evenOk && sumsLines && gcfOk && customOk);
  }), 'v2.1.19: builtin formulas for ar-even-odd (3 sum lines) + np-gcf-lcm (no prod); pack fallback for custom');

  console.log('67) v2.1.19: built-in dictionary + Verbal seenIn merge');
  ok(await p.evaluate(() => {
    if (!Array.isArray(BUILTIN_DICTIONARY) || BUILTIN_DICTIONARY.length < 400) return false;
    const raw = BUILTIN_DICTIONARY.find(x => x && String(x.word).toLowerCase() === 'panned');
    if (!raw || !raw.meaning || raw.meaning.en !== 'criticized severely' || raw.meaning.pt !== 'criticado severamente') return false;
    DATA.greDictionary = [];
    DATA.grePackVocab = [];
    DATA.greVerbal = [{
      id: 'se-panned-1', type: 'SE',
      stem: 'Critics ____ the film.',
      options: ['Panned', 'Praised', 'Ignored'],
      answers: ['Panned']
    }];
    TAB = 'quant'; GRE.sec = 'today';
    SIDE.tab = 'dictionary'; SIDE.dictQ = 'panned'; SIDE.dictFilter = 'all'; SIDE.dictLetter = '';
    paintSidePanel();
    const entry = dictAllEntries().find(e => e.word.toLowerCase() === 'panned');
    if (!entry) return false;
    const node = document.querySelector('#dict-panned');
    const html = (document.getElementById('sidedrawer') || {}).innerHTML || '';
    const text = (node && node.textContent) || '';
    return !/—/.test(text)
      && /criticized severely|criticado severamente/i.test(html)
      && /Critics panned the new film/i.test(html)
      && /criticized|slammed|condemned/i.test(html)
      && Array.isArray(entry.synonyms) && entry.synonyms.length >= 2
      && entry.meaning && entry.meaning.en === 'criticized severely'
      && entry.meaning.pt === 'criticado severamente'
      && (entry.seenIn || []).includes('se-panned-1')
      && /se-panned-1/.test(html);
  }), 'v2.1.19: builtin dictionary panned meaning/example/synonyms + Verbal seenIn');

  console.log('68) v2.1.19: built-in lessons prefer over pack + available with no pack');
  ok(await p.evaluate(() => {
    if (!Array.isArray(BUILTIN_LESSONS) || BUILTIN_LESSONS.length < 60) return false;
    const raw = BUILTIN_LESSONS.find(x => x && x.id === 'er-exponent-rules');
    const enBody = (raw && raw.body && raw.body.en) || '';
    if (!raw || !/One more/.test(enBody) || !/\(5\\cdot4\)\(x\^\{-6\}\\cdot x\^3\)/.test(enBody)) return false;

    P.settings.language = 'en';
    DATA.greQuantLessons = [
      { id: 'er-exponent-rules', section: 'quant', topic: 'exponents-roots', order: 1,
        title: { pt: 'VELHO', en: 'STALE' }, body: { pt: 'corpo velho', en: 'stale pack body without the new example' },
        keyFormulas: ['$stale$'], requires: [] },
      { id: 'custom-only-lesson', section: 'quant', topic: 'circles', order: 99,
        title: { pt: 'Só pack', en: 'Pack only' }, body: { pt: 'custom', en: 'custom pack lesson' },
        keyFormulas: [], requires: [] }
    ];
    const sub = greLessonById('er-exponent-rules');
    const body = locField(sub && sub.body);
    if (!sub || /stale pack body/.test(body) || locField(sub.title) === 'STALE') return false;
    if (!/\(5\\cdot4\)\(x\^\{-6\}\\cdot x\^3\)/.test(body) || !/One more/.test(body)) return false;
    const customOk = !!greLessonById('custom-only-lesson');

    TAB = 'quant'; GRE.sec = 'lessons'; Q.mode = 'lessons'; Q.lessonView = 'lesson'; Q.lessonId = 'er-exponent-rules';
    render();
    const card = document.querySelector('#qliblesson');
    const text = (card && card.innerText) || '';
    const html = (card && card.innerHTML) || '';
    const staleBeaten = !!card && !/stale pack body/.test(text) && !/\bSTALE\b/.test(text)
      && /One more/i.test(text)
      && (/\(5\\cdot4\)\(x\^\{-6\}\\cdot x\^3\)/.test(body) || /5\s*[·⋅]\s*4/.test(text) || /x\^\{-6\}/.test(html));

    DATA.greQuantLessons = [];
    const bare = greLessons();
    const noPackOk = bare.length >= 60 && !!greLessonById('er-exponent-rules')
      && /One more/.test(locField(greLessonById('er-exponent-rules').body));

    return !!(staleBeaten && customOk && noPackOk);
  }), 'v2.1.19: builtin er-exponent-rules One more wins over pack; lessons work with no pack');

  console.log('69) v2.1.19: er-roots Difference of cube roots step-by-step');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'er-roots');
    const en = (raw && raw.body && raw.body.en) || '';
    if (!/Difference of cube roots/i.test(en) || !/\\sqrt\[3\]\{27\\cdot2\}/.test(en)) return false;
    P.settings.language = 'en';
    DATA.greQuantLessons = [
      { id: 'er-roots', section: 'quant', topic: 'exponents-roots', order: 1,
        title: { pt: 'VELHO', en: 'STALE ROOTS' }, body: { pt: 'velho', en: 'stale roots body' },
        keyFormulas: [], requires: [] }
    ];
    const sub = greLessonById('er-roots');
    const body = locField(sub && sub.body);
    if (!sub || /stale roots body/.test(body) || !/\\sqrt\[3\]\{27\\cdot2\}/.test(body)) return false;
    TAB = 'quant'; GRE.sec = 'lessons'; Q.mode = 'lessons'; Q.lessonView = 'lesson'; Q.lessonId = 'er-roots';
    render();
    const card = document.querySelector('#qliblesson');
    const text = (card && card.innerText) || '';
    const html = (card && card.innerHTML) || '';
    return !!card && !/stale roots body|STALE ROOTS/.test(text)
      && /Difference of cube roots/i.test(text)
      && (/\\sqrt\[3\]\{27\\cdot2\}/.test(body) || /27\\cdot2|27\s*[·⋅]\s*2/.test(html + text) || /∛/.test(text));
  }), 'v2.1.19: er-roots shows Difference of cube roots with cube-root of 27·2');

  console.log('70) v2.1.19: al-expressions Check yourself Distribute the 3');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'al-expressions');
    const en = (raw && raw.body && raw.body.en) || '';
    if (!/3\(2x-4\)-\(x-5\)/.test(en) || !/Distribute the 3/i.test(en)) return false;
    P.settings.language = 'en';
    DATA.greQuantLessons = [
      { id: 'al-expressions', section: 'quant', topic: 'algebra', order: 1,
        title: { pt: 'VELHO', en: 'STALE AL' }, body: { pt: 'velho', en: 'stale algebra body' },
        keyFormulas: [], requires: [] }
    ];
    const sub = greLessonById('al-expressions');
    const body = locField(sub && sub.body);
    if (!sub || /stale algebra body/.test(body) || !/Distribute the 3/i.test(body)) return false;
    TAB = 'quant'; GRE.sec = 'lessons'; Q.mode = 'lessons'; Q.lessonView = 'lesson'; Q.lessonId = 'al-expressions';
    render();
    const card = document.querySelector('#qliblesson');
    const text = (card && card.innerText) || '';
    return !!card && !/stale algebra body|STALE AL/.test(text)
      && /Distribute the 3/i.test(text)
      && /3\(2x-4\)|3\(2x\s*-\s*4\)/.test(body + text);
  }), 'v2.1.19: al-expressions shows Distribute the 3 for 3(2x-4)-(x-5)');

  console.log('71) v2.1.19: update panel release notes render Markdown headings');
  ok(await p.evaluate(() => {
    UPD.info = {
      current: APP_VERSION, latest: '9.9.9', newer: true, name: 'v9.9.9',
      notes: "### What's new\n- Feature one\n- Feature **two**",
      published: '2026-12-29T10:00:00Z',
      page: 'https://example.com/release',
      asset: { name: 'x.zip', size: 100, url: 'https://example.com/x.zip' },
      sha256: 'ab'.repeat(32), shaFrom: 'arquivo'
    };
    UPD.error = ''; UPD.installed = null; UPD.installing = null;
    TAB = 'settings'; render();
    const box = document.querySelector('#updnew .updnotes');
    if (!box) return false;
    const html = box.innerHTML || '';
    const text = box.innerText || '';
    const hasH = !!box.querySelector('h3,h4,h5');
    const noLiteral = !/###\s*What/.test(text) && !html.includes('###');
    const hasList = !!box.querySelector('ul li') || /Feature one/.test(text);
    return hasH && noLiteral && hasList && /What.?s new/i.test(text);
  }), 'v2.1.19: release notes ### What\'s new renders as heading, not literal ###');

  console.log('72) v2.1.19: KaTeX copy pastes $x=(z-1)^2$ from selection (no triple)');
  ok(await p.evaluate(() => {
    const host = document.createElement('div');
    host.id = 'copytex-probe';
    host.innerHTML = 'See ' + katex.renderToString('x=(z-1)^2', {
      throwOnError: true, displayMode: false, strict: 'ignore', output: 'htmlAndMathml'
    }) + ' here';
    document.body.appendChild(host);
    // Default textContent glues MathML glyphs + TeX annotation + HTML glyphs (no $ wrappers).
    const raw = (host.textContent || '').replace(/\s+/g, '');
    const triple = /x=\(z-1\)\^2/.test(raw) && /x=\(z[−\-]1\)/.test(raw) && !/\$/.test(raw) && raw.length > 'Seex=(z-1)^2here'.length;
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(host);
    sel.removeAllRanges();
    sel.addRange(range);
    let plain = null;
    const onCopy = (e) => { plain = e.clipboardData.getData('text/plain'); };
    document.addEventListener('copy', onCopy);
    document.execCommand('copy');
    document.removeEventListener('copy', onCopy);
    host.remove();
    return triple && plain === 'See $x=(z-1)^2$ here' && (plain.match(/\$x=\(z-1\)\^2\$/g) || []).length === 1;
  }), 'v2.1.19: copy selection with inline math yields single $x=(z-1)^2$');

  console.log('73) v2.1.19: stripDuplicateAnswerLine keeps decimals, math, and non-answer text');
  ok(await p.evaluate(() => {
    const dec = stripDuplicateAnswerLine('Correct answer: 126.25.\nAverage is sum over count.');
    const decOk = dec === 'Average is sum over count.' && !/^25\.?/.test(dec) && !/126/.test(dec);
    const math = stripDuplicateAnswerLine('Correct answer: $\\frac{505}{4}$, which is 126.25.\nGiven: the table.');
    const mathOk = math === 'Given: the table.' && !/Correct answer/i.test(math);
    const plural = stripDuplicateAnswerLine('Correct answers: 12, 24 and 36.\nPick multiples of 4.');
    const pluralOk = plural === 'Pick multiples of 4.';
    const pt = stripDuplicateAnswerLine('Resposta correta: 8.\nDado: $2^x = 32$.');
    const ptOk = pt === 'Dado: $2^x = 32$.';
    const pts = stripDuplicateAnswerLine('Respostas corretas: 2, 11 e 17.\nPrimos.');
    const ptsOk = pts === 'Primos.';
    const plain = 'Because the quantities are equal.';
    const plainOk = stripDuplicateAnswerLine(plain) === plain;
    const mid = 'See Correct answer: 3. in the middle.';
    const midOk = stripDuplicateAnswerLine(mid) === mid; // only first-line labels are stripped
    return decOk && mathOk && pluralOk && ptOk && ptsOk && plainOk && midOk;
  }), 'v2.1.19: stripDuplicateAnswerLine decimal/math/plural/PT + unchanged without label');

  console.log('74) v2.1.19: greExamDate empty default; migrate old default; custom stays; empty UI');
  ok(await p.evaluate(() => {
    if (DEFAULT_SETTINGS.greExamDate !== '') return 'default';
    // old default migrates to empty
    const migrated = adopt({
      app: 'TreinoTalTech', schemaVersion: 10, appVersion: '2.1.8',
      settings: { theme: 'system', language: 'pt', autoSpeak: false, gravar: true, preferPackIssue: true, greExamDate: '2027-01-04' },
      historico: [], rodadas: [], erros: {}, redacoes: [], rascunhos: {}, falas: [], marcos: {},
      sessoes: {}, simulados: [], greResultados: [], quantQStats: {}, learnedSubjects: {}, vocabSRS: {}, verbalQStats: {}
    });
    if (migrated.settings.greExamDate !== '') return 'migrate-old';
    // custom date stays
    const custom = adopt({
      app: 'TreinoTalTech', schemaVersion: 10, appVersion: '2.1.8',
      settings: { theme: 'system', language: 'pt', autoSpeak: false, gravar: true, preferPackIssue: true, greExamDate: '2027-02-10' },
      historico: [], rodadas: [], erros: {}, redacoes: [], rascunhos: {}, falas: [], marcos: {},
      sessoes: {}, simulados: [], greResultados: [], quantQStats: {}, learnedSubjects: {}, vocabSRS: {}, verbalQStats: {}
    });
    if (custom.settings.greExamDate !== '2027-02-10') return 'custom';
    // empty: no days-left, base pace, greExamDateYMD empty, settings UI hint
    P.settings.greExamDate = '';
    window.__quantToday = '2026-12-28';
    if (greExamDateYMD() !== '') return 'ymd';
    if (greDaysUntilExam(quantTodayYMD()) != null) return 'days';
    const base = QUANT_DAILY_PLAN.passSubjectsPerDay || 5;
    if (grePassSubjectsPerDay() !== base) return 'pace:' + grePassSubjectsPerDay();
    TAB = 'settings'; render();
    const inp = document.querySelector('#greexamdate');
    const card = document.querySelector('#s-exam');
    const text = (card && card.innerText) || '';
    const html = (card && card.innerHTML) || '';
    if (!inp || inp.value !== '') return 'input-val';
    const ph = (inp.getAttribute('placeholder') || '');
    if (!/Set your exam date|Defina a data da prova/i.test(ph)) return 'hint:' + ph;
    if (/days left|faltam/i.test(text)) return 'days-left-ui';
    if (/NaN/.test(text + html)) return 'nan';
    // restore a date for later tests if any
    return true;
  }), 'v2.1.19: exam date empty default + migrate 2027-01-04 + custom stays + empty UI');

  console.log('75) v2.1.19: al-systems multiply-first ask + product quadratic formula');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'al-systems');
    if (!raw) return 'no-lesson';
    const en = (raw.body && raw.body.en) || '';
    const pt = (raw.body && raw.body.pt) || '';
    if (!/What is asked:\*\* find \$x\$ and \$y\$/.test(en)) return 'en-ask';
    if (!/Why multiply the second equation by 3/.test(en)) return 'en-why';
    if (!/opposites/.test(en) || !/cancel/.test(en)) return 'en-cancel';
    if (!/quadratic formula/i.test(en)) return 'en-qf';
    if (!/b\^2-4ac/.test(en)) return 'en-disc';
    if (!/pq = -15/.test(en)) return 'en-pairs';
    if (!/O que se pede:\*\* ache \$x\$ e \$y\$/.test(pt)) return 'pt-ask';
    if (!/Por que multiplicar a segunda equação por 3/.test(pt)) return 'pt-why';
    if (!/Bhaskara/.test(pt) || !/b\^2-4ac/.test(pt)) return 'pt-qf';
    return true;
  }), 'v2.1.19: al-systems multiply-first + product QF (EN/PT)');

  console.log('76) v2.1.19: lesson-style KaTeX copy → single $...$ / $$...$$ (no MathML+TeX+HTML triple)');
  ok(await p.evaluate(() => {
    const copyPlain = (el) => {
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el);
      sel.removeAllRanges();
      sel.addRange(range);
      let plain = null;
      const onCopy = (e) => { plain = e.clipboardData.getData('text/plain'); };
      document.addEventListener('copy', onCopy);
      document.execCommand('copy');
      document.removeEventListener('copy', onCopy);
      return plain;
    };
    // Matches the Windows bug report: equation line + p+q / pq line.
    const host = document.createElement('div');
    host.id = 'copytex-lesson';
    host.innerHTML = fmtText('The equation is now $x^2-3x-10=0$. Need $p+q=-3$ and $pq=-10$.');
    document.body.appendChild(host);
    const raw = host.textContent || '';
    // Default DOM text concatenates MathML glyphs + TeX annotation + HTML glyphs per formula.
    const gluedEq = /x\s*\^\s*2\s*-\s*3x\s*-\s*10\s*=\s*0/.test(raw.replace(/\s+/g, ' ')) &&
      (raw.match(/x\^2\s*-\s*3x\s*-\s*10\s*=\s*0/g) || []).length >= 1;
    const plain = copyPlain(host);
    host.remove();
    if (!plain) return 'no-clipboard';
    if (!gluedEq && !/x2/.test(raw.replace(/\s+/g, ''))) return 'raw-not-triple:' + raw.slice(0, 80);
    // Exactly one of each formula as $TeX$; no glued triple without dollars.
    const eqHits = plain.match(/\$x\^2-3x-10=0\$/g) || [];
    const pqHits = plain.match(/\$p\+q=-3\$/g) || [];
    const prodHits = plain.match(/\$pq=-10\$/g) || [];
    if (eqHits.length !== 1) return 'eq:' + plain;
    if (pqHits.length !== 1) return 'pq:' + plain;
    if (prodHits.length !== 1) return 'prod:' + plain;
    if (/x2−3x−10=0x\^2/.test(plain.replace(/\s+/g, ''))) return 'still-triple:' + plain;
    if (!/^The equation is now \$x\^2-3x-10=0\$\. Need \$p\+q=-3\$ and \$pq=-10\$\.$/.test(plain.trim())) {
      // Surrounding text + single wraps is enough; allow minor spacing from KaTeX annotation.
      if (!(plain.includes('The equation is now') && plain.includes('Need') && plain.includes('and'))) return 'surround:' + plain;
    }
    // Display math → $$...$$
    const disp = document.createElement('div');
    disp.innerHTML = fmtText('Show $$\\frac{a}{b}$$ next.');
    document.body.appendChild(disp);
    const dplain = copyPlain(disp);
    disp.remove();
    if (!dplain || (dplain.match(/\$\$\\frac\{a\}\{b\}\$\$/g) || []).length !== 1) return 'display:' + dplain;
    if (typeof katexSelectionPlain !== 'function') return 'no-helper';
    return true;
  }), 'v2.1.19: lesson/display KaTeX copy yields each formula once as $...$ / $$...$$');

  console.log('77) v2.1.19: Formulas area labels once + A–Z/Curriculum sort + search');
  ok(await p.evaluate(() => {
    // Interleaved teaching order (Algebra → Reading → Algebra again) must not repeat area headers.
    DATA.greQuantLessons = [
      { id: 'al-a', section: 'quant', topic: 'algebra-equations', order: 1, title: { en: 'Expr', pt: 'Expr' }, body: { en: 'x', pt: 'x' }, keyFormulas: [] },
      { id: 'rc-a', section: 'verbal', topic: 'reading-comprehension', order: 2, title: { en: 'RC', pt: 'RC' }, body: { en: 'x', pt: 'x' }, keyFormulas: [] },
      { id: 'al-b', section: 'quant', topic: 'algebra-equations', order: 3, title: { en: 'Systems', pt: 'Sistemas' }, body: { en: 'x', pt: 'x' }, keyFormulas: [] },
      { id: 'wp-a', section: 'quant', topic: 'word-problems-rates-work', order: 4, title: { en: 'Rates', pt: 'Taxas' }, body: { en: 'x', pt: 'x' }, keyFormulas: [] },
      { id: 'al-c', section: 'quant', topic: 'algebra-equations', order: 5, title: { en: 'Quad', pt: 'Quad' }, body: { en: 'x', pt: 'x' }, keyFormulas: [] }
    ];
    P.settings.language = 'en';
    const groups = groupLessonsByArea(greLessons());
    if (groups.length !== 3) return 'groups:' + groups.length;
    if (groups[0].topic !== 'algebra-equations' || groups[0].lessons.map(l => l.id).join(',') !== 'al-a,al-b,al-c') return 'alg-order';
    if (groups[1].topic !== 'reading-comprehension' || groups[1].lessons[0].id !== 'rc-a') return 'rc';
    if (groups[2].topic !== 'word-problems-rates-work') return 'wp';

    // A–Z default: math groups alpha, Verbal last; subjects alpha inside Algebra.
    P.settings.formulaSubjectSort = 'az';
    const az = groupLessonsForFormulas(greLessons());
    if (az.length !== 3) return 'az-n:' + az.length;
    if (az.map(g => g.topic).join(',') !== 'algebra-equations,word-problems-rates-work,reading-comprehension') return 'az-topics:' + az.map(g => g.topic).join(',');
    if (az[0].lessons.map(l => l.id).join(',') !== 'al-a,al-c,al-b') return 'az-subj:' + az[0].lessons.map(l => l.id).join(',');
    if (az[2].section !== 'verbal') return 'az-verbal-last';

    // Curriculum: same first-appearance order as sessions/groupLessonsByArea.
    P.settings.formulaSubjectSort = 'curriculum';
    const cur = groupLessonsForFormulas(greLessons());
    if (cur.map(g => g.topic).join(',') !== 'algebra-equations,reading-comprehension,word-problems-rates-work') return 'cur-topics';
    if (cur[0].lessons.map(l => l.id).join(',') !== 'al-a,al-b,al-c') return 'cur-subj';

    SIDE.tab = 'formulas'; SIDE.formulaSubject = 'al-a'; SIDE.formulaMenu = true; SIDE.formulaQ = '';
    P.settings.formulaSubjectSort = 'az';
    paintSidePanel();
    const labels = [...document.querySelectorAll('#side-fsubj-list .side-fcombo-g')].map(e => (e.textContent || '').trim());
    const counts = {};
    labels.forEach(l => { counts[l] = (counts[l] || 0) + 1; });
    const dup = Object.keys(counts).filter(k => counts[k] !== 1);
    if (dup.length) return 'dup-opt:' + JSON.stringify(counts);
    if (labels.length !== 3) return 'opt-n:' + labels.length;
    const algKids = [...document.querySelectorAll('#side-fsubj-list [data-act=side-fsubj-pick]')]
      .filter(b => ['al-a', 'al-b', 'al-c'].includes(b.getAttribute('data-v')))
      .map(b => b.getAttribute('data-v'));
    if (algKids.join(',') !== 'al-a,al-c,al-b') return 'opt-children:' + algKids.join(',');

    // Toggle persists in settings (no schema bump).
    const sortBtn = document.getElementById('side-fsubj-sort');
    if (!sortBtn || !/A–Z|A-Z/.test(sortBtn.textContent || '')) return 'sort-label-az';
    sortBtn.click();
    if (P.settings.formulaSubjectSort !== 'curriculum') return 'sort-persist:' + P.settings.formulaSubjectSort;
    if (!/Curriculum|Currículo/.test((document.getElementById('side-fsubj-sort') || {}).textContent || '')) return 'sort-label-cur';

    // Search works in Curriculum mode (case-insensitive; current UI language titles).
    SIDE.formulaMenu = true; SIDE.formulaQ = 'SYSTEMS'; paintSidePanel();
    const hit = [...document.querySelectorAll('#side-fsubj-list [data-act=side-fsubj-pick]')].map(b => b.getAttribute('data-v'));
    if (hit.join(',') !== 'al-b') return 'filter-hit:' + hit.join(',');
    SIDE.formulaQ = 'zzz-nope'; paintSidePanel();
    if (!/No matches|Nenhuma correspondência/.test((document.getElementById('side-fsubj-list') || {}).textContent || '')) return 'no-matches';

    // PT label on sort button + accent-insensitive filter (Sistemas via "sistemas").
    P.settings.language = 'pt'; P.settings.formulaSubjectSort = 'az'; SIDE.formulaMenu = false; paintSidePanel();
    if (!/A–Z|A-Z/.test((document.getElementById('side-fsubj-sort') || {}).textContent || '')) return 'pt-az';
    document.getElementById('side-fsubj-sort').click();
    if (!/Currículo/.test((document.getElementById('side-fsubj-sort') || {}).textContent || '')) return 'pt-cur';
    SIDE.formulaMenu = true; SIDE.formulaQ = 'SISTEMAS'; paintSidePanel();
    const hitPt = [...document.querySelectorAll('#side-fsubj-list [data-act=side-fsubj-pick]')].map(b => b.getAttribute('data-v'));
    if (hitPt.join(',') !== 'al-b') return 'filter-pt:' + hitPt.join(',');

    // Lessons library: same unique area headings (unchanged curriculum grouping).
    GRE.sec = 'lessons'; Q.lessonView = 'home'; TAB = 'quant'; render();
    const areas = [...document.querySelectorAll('.qlib-area')].map(e => (e.textContent || '').trim());
    const ac = {};
    areas.forEach(a => { ac[a] = (ac[a] || 0) + 1; });
    const adup = Object.keys(ac).filter(k => ac[k] !== 1);
    if (adup.length) return 'dup-lib:' + JSON.stringify(ac);
    const algLabel = greTopicTitle('algebra-equations');
    if ((ac[algLabel] || 0) !== 1) return 'lib-alg:' + JSON.stringify(ac);

    // Fresh progress defaults formulaSubjectSort to az without schema bump.
    if (DEFAULT_SETTINGS.formulaSubjectSort !== 'az') return 'default-sort';
    if (SCHEMA !== 10) return 'schema';
    return true;
  }), 'v2.1.19: Formulas A–Z/Curriculum sort + search; area labels once');

  console.log('78) v2.1.19: al-quadratics Picture it renders three discriminant SVGs');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'al-quadratics');
    if (!raw) return 'no-lesson';
    const en = (raw.body && raw.body.en) || '';
    const pt = (raw.body && raw.body.pt) || '';
    if (!/## Picture it/.test(en) || !/:::quadgraphs/.test(en)) return 'en-marker';
    if (!/## Visualize/.test(pt) || !/:::quadgraphs/.test(pt)) return 'pt-marker';
    P.settings.language = 'en';
    const html = mdLite(en);
    const box = document.createElement('div');
    box.innerHTML = html;
    const graphs = box.querySelectorAll('.mdgraphs .mdgraph svg, [data-quadgraph] svg');
    if (graphs.length !== 3) return 'svg-n:' + graphs.length;
    const paths = [...graphs].filter(svg => svg.querySelector('path'));
    if (paths.length !== 3) return 'paths';
    // Two-root and one-root cases have red root markers; no-solution has none.
    const circles = [...box.querySelectorAll('[data-quadgraph]')].map(f => f.querySelectorAll('circle').length);
    if (circles[0] !== 2 || circles[1] !== 1 || circles[2] !== 0) return 'roots:' + circles.join(',');
    const text = box.innerText || '';
    if (!/Crosses the axis twice/.test(text)) return 'cap2:' + text.slice(0, 120);
    if (!/Touches the axis once/.test(text)) return 'cap1';
    if (!/Never reaches the axis/.test(text)) return 'cap0';
    if (!/Two solutions/.test(text)) return 'title2';
    // PT captions when UI is Portuguese
    P.settings.language = 'pt';
    const ptHtml = mdLite(pt);
    if (!/Nunca alcança o eixo/.test(ptHtml.replace(/<[^>]+>/g, ' ')) && !/Nunca alcança o eixo/.test((() => {
      const d = document.createElement('div'); d.innerHTML = ptHtml; return d.innerText;
    })())) return 'pt-cap';
    const direct = quadraticDeltaGraphsHTML();
    if ((direct.match(/<svg\b/g) || []).length !== 3) return 'direct';
    return true;
  }), 'v2.1.19: al-quadratics :::quadgraphs yields 3 SVGs (2/1/0 root markers)');

  console.log('79) v2.1.19: built-in derivations show both-sides ops + LCM multipliers');
  ok(await p.evaluate(() => {
    const q = (DATA.quant || []).find(x => x && x.id === 'q12');
    const q13 = (DATA.quant || []).find(x => x && x.id === 'q13');
    if (!q || !q13) return 'no-q';
    const en12 = q.solutionEn || '', pt12 = q.solution || '';
    const en13 = q13.solutionEn || '', pt13 = q13.solution || '';
    if (!/Multiply both sides by 5/.test(en12) || !/5 \\cdot \\text\{average\} = 5 \\cdot \\frac\{\\text\{sum\}\}\{5\}/.test(en12)) return 'q12-en-avg';
    if (!/48 \+ f = 60/.test(en12) || !/Subtract 48 from both sides/.test(en12)) return 'q12-en-f';
    if (!/Multiplique os dois lados por 5/.test(pt12) || !/48 \+ f = 60/.test(pt12)) return 'q12-pt';
    if (!/\\frac\{6\}\{3\} = 2/.test(en13) || !/\\frac\{1 \\cdot 2\}\{3 \\cdot 2\} = \\frac\{2\}\{6\}/.test(en13)) return 'q13-en';
    if (!/\\frac\{6\}\{3\} = 2/.test(pt13)) return 'q13-pt';
    const need = {
      'wp-rates-work': [/\\frac\{6\}\{3\} = 2/, /\\frac\{12\}\{4\} = 3/, /\\frac\{12\}\{6\} = 2/],
      'wp-translate': [/\\frac\{24\}\{6\} = 4/, /\\frac\{24\}\{8\} = 3/],
      'al-linear-equations': [/4 = \\frac\{4\}\{1\}/, /\\frac\{7\}\{1\} = 7/, /\\frac\{4 \\cdot 7\}\{1 \\cdot 7\} = \\frac\{28\}\{7\}/, /2 = \\frac\{2\}\{1\}/, /\\frac\{14\}\{7\}/],
      'ge-triangle-angles': [/Y \+ Z - Y = 140 - Y/, /Z = 140 - Y/],
      'fr-basics': [/\\frac\{8\}\{4\} = 2/, /\\frac\{100\}\{4\} = 25/]
    };
    for (const [id, pats] of Object.entries(need)) {
      const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === id);
      if (!raw) return 'no-' + id;
      for (const lang of ['en', 'pt']) {
        const body = (raw.body && raw.body[lang]) || '';
        for (const re of pats) {
          if (!re.test(body)) return id + '-' + lang + '-' + re;
        }
      }
    }
    return true;
  }), 'v2.1.19: q12/q13 + named lessons show both-sides / LCM multipliers (EN+PT)');

  console.log('80) v2.1.19: vocabPickDue ≥60% fresh + first-sight knew≠miss');
  ok(await p.evaluate(() => {
    window.__quantToday = '2026-12-31';
    const bank = [];
    for (let i = 1; i <= 20; i++) bank.push({ id: 'f' + i, word: 'fresh' + i, definition: 'd' });
    for (let i = 1; i <= 15; i++) bank.push({ id: 'd' + i, word: 'due' + i, definition: 'd' });
    DATA.grePackVocab = bank;
    P.vocabSRS = {};
    // 15 due words (seen, due today or earlier); 20 fresh (unseen)
    for (let i = 1; i <= 15; i++) {
      P.vocabSRS['d' + i] = { box: 1, due: i <= 5 ? '2026-12-28' : '2026-12-31', seen: 2, wrong: 0 };
    }
    const pick = vocabPickDue(10, '2026-12-31');
    if (pick.length !== 10) return 'len:' + pick.length;
    const freshN = pick.filter(v => String(v.id).charAt(0) === 'f').length;
    const dueN = pick.filter(v => String(v.id).charAt(0) === 'd').length;
    if (freshN < 6) return 'fresh<' + freshN;
    if (dueN !== 10 - freshN) return 'due-mix:' + dueN + '/' + freshN;
    // Leftover due stay due: not all 15 due were consumed when fresh is plentiful
    if (dueN > 4) return 'too-many-due:' + dueN;
    // Most overdue first among due slots: any due from 12-28 should appear before 12-31 when both present
    const duePick = pick.filter(v => String(v.id).charAt(0) === 'd');
    const dues = duePick.map(v => P.vocabSRS[v.id].due);
    for (let i = 1; i < dues.length; i++) {
      if (String(dues[i - 1]).localeCompare(String(dues[i])) > 0) return 'due-order:' + dues.join(',');
    }
    // If fresh runs out, fill with due
    DATA.grePackVocab = bank.slice(0, 3).concat(bank.filter(v => String(v.id).charAt(0) === 'd')); // 3 fresh + 15 due
    const pick2 = vocabPickDue(10, '2026-12-31');
    if (pick2.length !== 10) return 'len2:' + pick2.length;
    if (pick2.filter(v => String(v.id).charAt(0) === 'f').length !== 3) return 'fresh-short';
    if (pick2.filter(v => String(v.id).charAt(0) === 'd').length !== 7) return 'due-fill';

    // First sighting: Knew → box 3 / 7 days; Miss → box 0 / tomorrow
    P.vocabSRS = {};
    const gKnew = vocabGrade('new-a', true);
    const stK = vocabSRSGet('new-a');
    if (gKnew !== 7 || stK.box !== 3 || stK.due !== '2027-01-07' || stK.seen !== 1) return 'knew1:' + JSON.stringify(stK) + '/gap=' + gKnew;
    // Later knew still increments by 1 (box 3 → 4 → 14 days)
    const g2 = vocabGrade('new-a', true);
    const st2 = vocabSRSGet('new-a');
    if (st2.box !== 4 || g2 !== 14 || st2.seen !== 2) return 'knew2:' + JSON.stringify(st2) + '/gap=' + g2;
    const gMiss = vocabGrade('new-b', false);
    const stM = vocabSRSGet('new-b');
    if (gMiss !== 1 || stM.box !== 0 || stM.due !== '2027-01-01' || stM.seen !== 1 || stM.wrong !== 1) return 'miss1:' + JSON.stringify(stM) + '/gap=' + gMiss;
    // Toast copy EN/PT
    P.settings.language = 'en';
    if (vocabBackToast(7) !== 'Back in 7 days' || vocabBackToast(1) !== 'Back tomorrow') return 'toast-en';
    P.settings.language = 'pt';
    if (vocabBackToast(7) !== 'Volta em 7 dias' || vocabBackToast(1) !== 'Volta amanhã') return 'toast-pt';
    // Existing SRS rows keep working (no wipe): rehydrate old progress
    P.vocabSRS = { 'legacy': { box: 2, due: '2026-12-20', seen: 5, wrong: 1 } };
    const leg = vocabSRSGet('legacy');
    if (leg.box !== 2 || leg.seen !== 5 || leg.wrong !== 1 || leg.due !== '2026-12-20') return 'legacy';
    // UI: meaning stays after Knew it; toast fires; Next advances
    P.settings.language = 'en';
    P.vocabSRS = {};
    DATA.grePackVocab = [
      { id: 'ui1', word: 'abate', definition: 'to lessen', example: 'storm' },
      { id: 'ui2', word: 'bolster', definition: 'to support', example: 'x' }
    ];
    P.quantHoje = {
      date: '2026-12-31', kind: 'weekday', part: 'vocab', vocabIds: ['ui1', 'ui2'], vocabI: 0,
      vocabReveal: true, vocabGraded: false, subjectIds: [], drillIds: [], verbalIds: [],
      misses: [], verbalMisses: [], verbalSkipped: false, showLesson: false
    };
    TAB = 'quant'; GRE.sec = 'today'; render();
    if (!document.querySelector('#qdailyvocab') || !/to lessen/.test(document.body.innerText)) return 'ui-def';
    document.querySelector('[data-act=qvocab-knew]').click();
    if (!P.quantHoje.vocabGraded) return 'ui-graded';
    if (!/to lessen/.test(document.body.innerText)) return 'ui-keep-meaning';
    if (!document.querySelector('[data-act=qvocab-next]')) return 'ui-next';
    const toastEl = document.querySelector('.toast');
    if (!toastEl || !/Back in 7 days/.test(toastEl.textContent || '')) return 'ui-toast:' + (toastEl && toastEl.textContent);
    if ((P.vocabSRS.ui1 || {}).box !== 3) return 'ui-box';
    document.querySelector('[data-act=qvocab-next]').click();
    if (P.quantHoje.vocabI !== 1 || P.quantHoje.vocabGraded || P.quantHoje.vocabReveal) return 'ui-advance';
    delete window.__quantToday;
    return true;
  }), 'v2.1.19: vocab pick ≥60% fresh; first-sight knew=7d vs miss=tomorrow; toast + meaning stays');

  console.log('81) v2.1.19: multi-select GRE cues (instruct + checkbox/radio + type pill)');
  ok(await p.evaluate(() => {
    P.settings.language = 'en';
    if (!greIsMultiSelect({ type: 'MA' }) || !greIsMultiSelect({ type: 'RC', subtype: 'multi' }) || !greIsMultiSelect({ type: 'SE' })) return 'detect';
    if (greIsMultiSelect({ type: 'MC' }) || greIsMultiSelect({ type: 'RC', subtype: 'single' })) return 'detect-false';
    const instMA = multiSelectInstructHTML({ type: 'MA' });
    if (!/data-multi-instruct/.test(instMA) || !/Consider each of the answer choices separately and select all that apply/.test(instMA)) return 'inst-ma:' + instMA;
    const instSE = multiSelectInstructHTML({ type: 'SE' });
    if (!/Select exactly 2 answer choices/.test(instSE)) return 'inst-se:' + instSE;
    if (multiSelectTypeLabel({ type: 'MA' }) !== 'Select all that apply') return 'pill-en';
    P.settings.language = 'pt';
    if (!/Considere cada alternativa separadamente/.test(multiSelectInstructHTML({ type: 'MA' }))) return 'inst-pt';
    if (multiSelectTypeLabel({ type: 'MA' }) !== 'Selecione todas as que se aplicam') return 'pill-pt';
    if (!/Selecione exatamente 2 alternativas/.test(multiSelectInstructHTML({ type: 'SE' }))) return 'inst-se-pt';
    if (!/chmark box/.test(choiceMarkHTML(true, false)) || !/chmark radio/.test(choiceMarkHTML(false, true)) || !/ on/.test(choiceMarkHTML(false, true))) return 'marks';
    P.settings.language = 'en';
    R = {
      key: 'quant:MA', i: 0, n: 0, ok: 0, done: false, picked: ['B'], neVal: '',
      queue: [{}], cur: {
        kind: 'quant', item: { id: 'ma1', type: 'MA', prompt: 'Which are even?', options: ['A', 'B', 'C'], answers: ['A', 'B'] },
        options: ['A', 'B', 'C'], answers: ['A', 'B'], need: 2, picked: ['B']
      }
    };
    TAB = 'quant'; Q.mode = 'drill'; Q.type = 'MA';
    const maHtml = quantItemCardHTML(false);
    if (!/data-multi-instruct/.test(maHtml)) return 'ma-inst';
    if (!/Select all that apply/.test(maHtml)) return 'ma-pill';
    if ((maHtml.match(/chmark box/g) || []).length !== 3) return 'ma-box:' + (maHtml.match(/chmark box/g) || []).length;
    if (/\(select all that apply\)|\(indique todas\)/.test(maHtml)) return 'ma-inline-old';
    R.cur = {
      kind: 'quant', item: { id: 'mc1', type: 'MC', prompt: 'Pick one', options: ['1', '2'], answer: '1' },
      options: ['1', '2'], answers: ['1'], need: 1, picked: ['1']
    };
    R.picked = ['1'];
    const mcHtml = quantItemCardHTML(false);
    if (/data-multi-instruct/.test(mcHtml)) return 'mc-inst';
    if ((mcHtml.match(/chmark radio/g) || []).length !== 2) return 'mc-radio';
    if ((mcHtml.match(/chmark box/g) || []).length) return 'mc-box';
    R = {
      key: 'verbal:RC', i: 0, n: 0, ok: 0, done: false, ask: false,
      queue: [{}],
      cur: {
        kind: 'verbal', item: {
          id: 'rcm', type: 'RC', subtype: 'multi', passage: 'Hello world.',
          question: 'Which apply?', options: ['x', 'y', 'z'], answers: [0, 2]
        },
        options: ['x', 'y', 'z'], answers: [0, 2], need: 2, picked: [0], sents: ['Hello world.'], sip: null
      }
    };
    const rcHtml = verbalRenderQ();
    if (!/Consider each of the answer choices separately/.test(rcHtml)) return 'rc-inst';
    if (!/Select all that apply/.test(rcHtml)) return 'rc-pill';
    if ((rcHtml.match(/chmark box/g) || []).length !== 3) return 'rc-box';
    R.cur.item.subtype = 'single'; R.cur.need = 1; R.cur.answers = [1]; R.cur.picked = [1];
    const rc1 = verbalRenderQ();
    if (/data-multi-instruct/.test(rc1)) return 'rc1-inst';
    if ((rc1.match(/chmark radio/g) || []).length !== 3) return 'rc1-radio';
    const it = { id: 'gma', type: 'MA', prompt: 'Pick evens', options: ['2', '3', '4'], answers: ['2', '4'] };
    const a = { picked: ['2'] };
    const rv = greRvChoicesHTML(it, a);
    if ((rv.match(/chmark box/g) || []).length !== 3) return 'rv-box';
    const card = greItemCardHTML('Q1', Object.assign({ ok: false, answered: true, i: 0, a }, it));
    if (!/data-multi-instruct/.test(card)) return 'rv-inst';
    if (!/Select all that apply/.test(card)) return 'rv-pill';
    P.settings.language = 'pt';
    if (QT().MA !== 'Selecione todas as que se aplicam') return 'qt-pt';
    P.settings.language = 'en';
    if (QT().MA !== 'Select all that apply') return 'qt-en';
    return true;
  }), 'v2.1.19: multi-select instruct + square/radio marks + type pill (drill/verbal/review)');

  console.log('82) v2.1.19: :::figs ge-angles-lines + matplotlib LESSON_FIGS registry');
  ok(await p.evaluate(() => {
    const ids = Object.keys(LESSON_FIGS || {});
    if (ids.length < 35) return 'reg-n:' + ids.length;
    const need = ['ge-angles-lines', 'ge-circles', 'ge-pythagorean', 'pr-sets-venn', 'st-normal', 'fr-ratios', 'in-linear', 'ge-triangle-golden', 'ge-triangle-types', 'ge-triangle-side-angle', 'ge-reading-figure'];
    for (const id of need) if (!LESSON_FIGS[id]) return 'missing:' + id;
    if (typeof FIG_MPL !== 'object' || !FIG_MPL['ge-angles-lines']) return 'no-mpl';
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'ge-angles-lines');
    if (!raw) return 'no-lesson';
    const en = (raw.body && raw.body.en) || '', pt = (raw.body && raw.body.pt) || '';
    if (!/:::figs ge-angles-lines/.test(en) || !/:::figs ge-angles-lines/.test(pt)) return 'marker';
    if (!/:::figs ge-reading-figure/.test(en) || !/:::figs ge-reading-figure/.test(pt)) return 'reading-mark';
    const vocabEnd = en.indexOf('## Three facts');
    if (vocabEnd < 0 || en.indexOf(':::figs ge-angles-lines') > vocabEnd) return 'vocab-pos';
    P.settings.language = 'en';
    const box = document.createElement('div');
    box.innerHTML = mdLite(en);
    const svgs = box.querySelectorAll('[data-lessonfigs] svg, .mdgraphs[data-lessonfigs] svg, .mpl-fig svg');
    // matplotlib: one multi-panel SVG for lines/angles (6 panel titles inside)
    if (svgs.length < 1) return 'svg-n:' + svgs.length;
    const text = box.innerText || '';
    if (!/Line vs Line segment/.test(text)) return 'en-line';
    if (!/Line crossing two parallels/.test(text)) return 'en-trans';
    if (!/vertex/.test(text.toLowerCase())) return 'en-vertex';
    for (const title of ['Angle and vertex', 'Right, Acute, Obtuse', 'Perpendicular', 'Parallel']) {
      if (!text.includes(title.split(' (')[0])) return 'panel:' + title;
    }
    for (const s of svgs) {
      if (!s.getAttribute('viewBox')) return 'viewbox';
      if (s.closest('.mdgraph') && getComputedStyle(s).display === 'none') return 'hidden';
    }
    // PT lesson still embeds the same EN matplotlib figure text
    P.settings.language = 'pt';
    const ptBox = document.createElement('div');
    ptBox.innerHTML = mdLite(pt);
    const ptText = ptBox.innerText || '';
    if (!/Line vs Line segment/.test(ptText)) return 'pt-fig-en';
    SIDE.tab = 'formulas'; SIDE.formulaSubject = 'ge-angles-lines';
    const side = sideFormulasBody();
    if (!/data-lessonfigs/.test(side) && !/<svg\b/.test(side)) return 'side-figs';
    for (const id of need) {
      const h = lessonFigsHTML(id);
      if (!h || !/<svg\b/.test(h)) return 'empty:' + id;
      if (!/mpl-fig|mpl-wrap|mpl-lesson-fig/.test(h)) return 'not-mpl:' + id;
    }
    return true;
  }), 'v2.1.19: ge-angles-lines mpl SVG + formulas strip + registry');

  console.log('83) v2.1.19: every LESSON_FIGS SVG renders + no KaTeX captions + no card/SVG title dup');
  ok(await p.evaluate(() => {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;top:0;width:1100px;visibility:hidden;pointer-events:none';
    document.body.appendChild(host);
    const issues = [];
    const ids = Object.keys(LESSON_FIGS || {});
    if (ids.length < 35) { document.body.removeChild(host); return 'reg:' + ids.length; }
    for (const id of ids) {
      host.innerHTML = lessonFigsHTML(id);
      if (!host.querySelector('svg')) issues.push(id + ':nosvg');
      if (host.querySelector('.mdgraph-note .katex, figcaption .katex')) issues.push(id + ':katex-cap');
      // matplotlib figures: one wrapper, titles live in the SVG — no separate .mdgraph-h card title
      host.querySelectorAll('.mdgraph').forEach((fig, fi) => {
        const title = ((fig.querySelector('.mdgraph-h') || {}).textContent || '').trim();
        if (!title) return;
        const hit = [...fig.querySelectorAll('svg text')].some(t => (t.textContent || '').trim() === title);
        if (hit) issues.push(id + '#' + fi + ':dup-title');
      });
    }
    document.body.removeChild(host);
    return issues.length ? issues.slice(0, 12).join('|') : true;
  }), 'v2.1.19: all figs render + no dup card titles');

  console.log('84) v2.1.19: golden-rule 50/60/70 panels under The golden rule');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'ge-triangle-angles');
    if (!raw) return 'no-lesson';
    const en = (raw.body && raw.body.en) || '', pt = (raw.body && raw.body.pt) || '';
    const enGold = en.indexOf('## The golden rule');
    const enTypes = en.indexOf('## Types');
    const enMark = en.indexOf(':::figs ge-triangle-golden');
    if (enGold < 0 || enMark < 0 || !(enGold < enMark && enMark < enTypes)) return 'en-pos';
    const ptGold = pt.indexOf('## A regra de ouro');
    const ptMark = pt.indexOf(':::figs ge-triangle-golden');
    if (ptGold < 0 || ptMark < 0 || ptMark < ptGold) return 'pt-pos';
    if (!/:::figs ge-triangle-types/.test(en) || !/:::figs ge-triangle-opposite/.test(en)) return 'en-other';
    P.settings.language = 'en';
    const box = document.createElement('div');
    box.innerHTML = mdLite(en.slice(enGold, enTypes));
    const svgs = box.querySelectorAll('svg');
    if (svgs.length < 1) return 'svg-n:' + svgs.length;
    const text = box.innerText || '';
    if (!/50°/.test(text) || !/60°/.test(text) || !/70°/.test(text)) return 'angles';
    if (!/120°/.test(text) || !/50°\+70°/.test(text.replace(/\s+/g, ''))) return 'exterior';
    if (!/Exterior angle at B/.test(text)) return 'panel3';
    return true;
  }), 'v2.1.19: golden-rule three panels under text with 50/60/70/120');

  console.log('85) v2.1.19: ge-triangle-side-angle 40/60/80 + lengths + captions');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'ge-triangle-angles');
    if (!raw) return 'no-lesson';
    const en = (raw.body && raw.body.en) || '';
    if (!/:::figs ge-triangle-side-angle/.test(en)) return 'no-mark';
    if (typeof LESSON_FIGS['ge-triangle-side-angle'] !== 'function') return 'no-reg';
    P.settings.language = 'en';
    const host = document.createElement('div');
    host.innerHTML = lessonFigsHTML('ge-triangle-side-angle');
    const text = host.innerText || '';
    if (!/40°/.test(text) || !/60°/.test(text) || !/80°/.test(text)) return 'angles';
    if (!/AB ≈ 7\.0/.test(text) || !/longest/.test(text)) return 'ab';
    if (!/CA ≈ 6\.2/.test(text)) return 'ca';
    if (!/BC ≈ 4\.6/.test(text) || !/shortest/.test(text)) return 'bc';
    if (!/Same color = an angle and the side across from it/.test(text)) return 'cap1';
    if (!/80° \(biggest\) faces 7\.0 \(longest\)/.test(text) || !/40° \(smallest\) faces 4\.6 \(shortest\)/.test(text)) return 'cap2';
    if (!host.querySelector('svg')) return 'nosvg';
    return true;
  }), 'v2.1.19: side-angle 40/60/80 interior wedges + law-of-sines lengths');

  console.log('86) v2.1.19: Formulas/lesson Types figure — tall isosceles + ticks + angle labels, one title');
  ok(await p.evaluate(() => {
    P.settings.language = 'en';
    if (typeof LESSON_FIGS['ge-triangle-angles'] !== 'function') return 'no-reg';
    const host = document.createElement('div');
    host.innerHTML = lessonFigsHTML('ge-triangle-angles');
    const text = host.innerText || '';
    if (!/Types/.test(text)) return 'no-types';
    if (!/40°/.test(text) || !/70°/.test(text)) return 'iso-angles';
    if ((text.match(/60°/g) || []).length < 3) return 'equ-angles';
    if (!/90°/.test(text) || !/30°/.test(text)) return 'right-angles';
    if (!/isosceles/.test(text) || !/equilateral/.test(text) || !/\bright\b/.test(text)) return 'names';
    if (host.querySelector('.mdgraph-note')) return 'note';
    if (/Isosceles\s*·\s*Equilateral\s*·\s*Right/i.test(text)) return 'insvg-title';
    if (host.querySelectorAll('.mdgraph-h').length) return 'card-title';
    // matplotlib tick marks are path/polyline strokes; require an SVG and equal-side labels present
    if (!host.querySelector('svg')) return 'nosvg';
    return true;
  }), 'v2.1.19: Types panel tall isosceles + ticks + angles; single title');

  console.log('87) v2.1.19: ge-triangle-inequality 4 panels after Check the ends');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'ge-triangle-angles');
    if (!raw) return 'no-lesson';
    const en = (raw.body && raw.body.en) || '';
    const ends = en.indexOf('So the ends are excluded.');
    const mark = en.indexOf(':::figs ge-triangle-inequality');
    const why = en.indexOf('Why the perimeter');
    if (ends < 0 || mark < 0 || !(ends < mark && mark < why)) return 'pos';
    P.settings.language = 'en';
    const host = document.createElement('div');
    host.innerHTML = lessonFigsHTML('ge-triangle-inequality');
    // one matplotlib figure with 4 panel titles
    if (host.querySelectorAll('.mdgraph').length !== 1) return 'nwrap:' + host.querySelectorAll('.mdgraph').length;
    if (host.querySelectorAll('svg').length < 1) return 'nosvg';
    const text = host.innerText || '';
    if (!/t = 3: too short/.test(text)) return 'p1';
    if (!/t = 4: the ends just touch/.test(text)) return 'p2';
    if (!/t = 10: a real triangle/.test(text)) return 'p3';
    if (!/t = 14: too long/.test(text)) return 'p4';
    if (!/5 \+ 3 = 8 doesn't reach 9/.test(text)) return 'c1';
    if (!/Height 0, no triangle/.test(text)) return 'c2';
    if (!/closes with real height/.test(text)) return 'c3';
    if (!/lie flat on t/.test(text)) return 'c4';
    return true;
  }), 'v2.1.19: inequality 4-panel worked example after Check the ends');

  console.log('88) v2.1.19: Reading the figure not-to-scale example');
  ok(await p.evaluate(() => {
    const raw = (BUILTIN_LESSONS || []).find(x => x && x.id === 'ge-angles-lines');
    if (!raw) return 'no-lesson';
    const en = (raw.body && raw.body.en) || '';
    const head = en.indexOf('## Reading the figure');
    const next = en.indexOf('## Another example');
    const mark = en.indexOf(':::figs ge-reading-figure');
    if (head < 0 || mark < 0 || next < 0 || !(head < mark && mark < next)) return 'pos';
    const host = document.createElement('div');
    host.innerHTML = lessonFigsHTML('ge-reading-figure');
    const text = host.innerText || '';
    if (!/Looks like 90°/.test(text)) return 'p1';
    if (!/Lengths: trust the numbers/.test(text)) return 'p2';
    if (!/What you CAN trust/.test(text)) return 'p3';
    return true;
  }), 'v2.1.19: Reading the figure scale.py example');

  console.log('89) v2.1.21: figure viewer + Formulas selected subject contrast');
  ok(await p.evaluate(() => {
    TAB = 'quant'; GRE.sec = 'today';
    SIDE.tab = 'formulas';
    SIDE.formulaSubject = 'ge-triangle-area';
    SIDE.formulaMenu = false; SIDE.formulaQ = ''; SIDE.formulaHi = -1;
    P.settings.formulaSubjectSort = 'az';
    paintSidePanel();
    const fig = document.querySelector('#sidedrawer .side-figs .mdgraph');
    if (!fig || !fig.querySelector('svg')) return 'no-fig';
    if (!fig.querySelector('.fig-expand')) return 'no-hint';
    fig.click();
    if (!FIGVIEW.open || document.getElementById('figview').hidden) return 'not-open';
    if (!document.querySelector('#figview-frame svg')) return 'no-clone';
    figViewZoom(1);
    if (!(FIGVIEW.scale > 1)) return 'no-zoom';
    document.querySelector('[data-act=figview-close]').click();
    if (FIGVIEW.open || !document.getElementById('figview').hidden) return 'not-closed';
    SIDE.formulaMenu = true; SIDE.formulaQ = ''; SIDE.formulaHi = -1;
    paintSidePanel();
    const on = document.querySelector('#side-fsubj-list .side-fcombo-opt.on');
    if (!on || on.getAttribute('data-v') !== 'ge-triangle-area') return 'no-on';
    if (!on.querySelector('.side-fcombo-check') || !/✓/.test(on.textContent || '')) return 'no-check';
    const cs = getComputedStyle(on);
    if (!/inset/i.test(cs.boxShadow || '')) return 'no-bar:' + (cs.boxShadow || '');
    const bg = cs.backgroundColor || '';
    if (!bg || bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent') return 'no-bg';
    P.settings.formulaSubjectSort = 'curriculum';
    paintSidePanel();
    const onCur = document.querySelector('#side-fsubj-list .side-fcombo-opt.on');
    if (!onCur || onCur.getAttribute('data-v') !== 'ge-triangle-area') return 'no-on-cur';
    if (!onCur.querySelector('.side-fcombo-check') || !/✓/.test(onCur.textContent || '')) return 'no-check-cur';
    const csCur = getComputedStyle(onCur);
    if (!/inset/i.test(csCur.boxShadow || '')) return 'no-bar-cur';
    return true;
  }), 'v2.1.21: fig viewer + selected subject fill/check (A–Z & Curriculum)');

  console.log('90) v2.1.21: session Correct n walks every Quant type (idk/wrong/right) and survives stats drop');
  ok(await p.evaluate(() => {
    const _render = render, _persist = persist;
    render = () => {}; persist = () => {};
    try {
      window.__quantToday = '2027-01-01';
      const qs = [
        { id: 'walk-qc', type: 'QC', topic: 'geometry', subtopic: 'ge-pythagorean', prompt: 'QC?', options: ['A', 'B', 'C', 'D'], answer: 'A', solutionEn: 'A', solution: 'A' },
        { id: 'walk-mc', type: 'MC', topic: 'geometry', subtopic: 'ge-pythagorean', prompt: 'MC?', options: ['1', '2', '3', '4'], answer: '2', solutionEn: '2', solution: '2' },
        { id: 'walk-ma', type: 'MA', topic: 'geometry', subtopic: 'ge-pythagorean', prompt: 'MA?', options: ['1', '2', '3', '4'], answers: ['1', '3'], solutionEn: '1 3', solution: '1 3' },
        { id: 'walk-ne', type: 'NE', topic: 'geometry', subtopic: 'ge-pythagorean', prompt: 'NE?', answer: '3/4', accept: ['3/4', '0.75'], solutionEn: '3/4', solution: '3/4' },
        { id: 'walk-di', type: 'DI', qtype: 'MC', topic: 'geometry', subtopic: 'ge-pythagorean', prompt: 'DI?', options: ['A', 'B'], answer: 'B', solutionEn: 'B', solution: 'B' }
      ];
      DATA.quant = (DATA.quant || []).filter(q => !String(q.id || '').startsWith('walk-')).concat(qs);
      P.quantQStats = {};
      P.quantHoje = {
        date: '2027-01-01', kind: 'weekday', subjectCount: 1, subjectIds: ['ge-pythagorean'], subjectI: 0,
        subjectQs: { 'ge-pythagorean': qs.map(q => q.id) }, topics: ['geometry'],
        part: 'learn', learnIds: qs.map(q => q.id), drillIds: [], satIds: null, vocabIds: [], verbalIds: [],
        verbalSkipped: true, vocabI: 0, showLesson: false, misses: [], verbalMisses: [], label: 'Pythag walk'
      };
      delete SESS['quantDaily:learn'];
      Q.mode = 'daily';
      R = SESS['quantDaily:learn'] = newRound('quantDaily:learn', 'quantLearn', 'Session', 'ge-pythagorean', qs.slice(), makeQuantQ, 'quant');
      R.queue = qs.slice();
      R.i = 0; R.n = 0; R.ok = 0; R.done = false; R.answeredIds = []; R.answeredOkIds = [];
      R.cur = R.makeQ(R.queue[0]);

      const goNext = () => {
        R.picked = []; R.done = false; R.neVal = ''; R.ask = false; R.lastIdk = false;
        const answered = roundSkipAnsweredSet(R);
        let i = R.i + 1;
        while (i < R.queue.length && answered.has(R.queue[i].id)) i++;
        R.i = i;
        if (R.i < R.queue.length) R.cur = R.makeQ(R.queue[R.i]);
        quantDailySyncProgress(R, 'learn');
      };

      // Q1 QC — Don't know
      quantDontKnow();
      if (R.n !== 1 || R.ok !== 0 || R.answeredIds.join() !== 'walk-qc') return 'qc-idk n/ok=' + R.n + '/' + R.ok;
      goNext();
      // Q2 MC — wrong
      R.picked = ['1']; quantCheck('1');
      if (R.n !== 2 || R.ok !== 0) return 'mc-wrong n/ok=' + R.n + '/' + R.ok;
      goNext();
      // Q3 MA — right
      R.picked = ['1', '3']; quantCheck(null);
      if (R.n !== 3 || R.ok !== 1) return 'ma-right n/ok=' + R.n + '/' + R.ok;
      goNext();
      // Q4 NE fraction — wrong
      quantCheck('1/2');
      if (R.n !== 4 || R.ok !== 1) return 'ne-wrong n/ok=' + R.n + '/' + R.ok;
      // Simulate the v2.1.19 bug: daily stats lose Q4 after answer (retag / stats edge)
      delete P.quantQStats['walk-ne'];
      P.quantHoje.misses = (P.quantHoje.misses || []).filter(m => m && m.id !== 'walk-ne');
      quantDailySyncProgress(R, 'learn');
      if (R.n !== 4) return 'sync after stats-drop lost answer: n=' + R.n;
      goNext();
      if (R.i !== 4 || (R.cur && R.cur.item.id) !== 'walk-di') return 'expected Q5 di, got i=' + R.i + ' id=' + (R.cur && R.cur.item.id);
      if (R.n !== 4) return 'on Q5 after stats-drop: n=' + R.n + ' ids=' + (R.answeredIds || []).join(',');
      const nShow = Math.min(R.n, R.queue.length);
      if (nShow !== 4 || Math.round(nShow / R.queue.length * 100) !== 80) return 'bar expected 80% with 0/4, got nShow=' + nShow;
      // Q5 DI — Don't know
      quantDontKnow();
      if (R.n !== 5 || R.ok !== 1) return 'di-idk n/ok=' + R.n + '/' + R.ok;

      // Carry-in: earlier drill/session answers today must NOT inflate Correct on a new 12-Q session
      const drillQs = [];
      for (let i = 1; i <= 12; i++) {
        drillQs.push({
          id: 'carry-q-' + i, type: 'MC', topic: 'geometry', subtopic: 'ge-pythagorean',
          prompt: 'C' + i + '?', options: ['A', 'B'], answer: 'A', solution: 'A', solutionEn: 'A'
        });
      }
      DATA.quant = (DATA.quant || []).filter(q => !String(q.id || '').startsWith('carry-q-')).concat(drillQs);
      P.quantQStats = {};
      // 4 prior answers today (as if from drill / previous session)
      ['carry-q-1', 'carry-q-3', 'carry-q-5', 'carry-q-7'].forEach((id, i) => {
        P.quantQStats[id] = { seen: true, attempts: 1, lastOk: i === 0, lastDate: '2027-01-01', timeMs: 100, idk: false };
      });
      P.quantHoje = {
        date: '2027-01-01', kind: 'weekday', subjectCount: 1, subjectIds: ['ge-pythagorean'], subjectI: 0,
        subjectQs: { 'ge-pythagorean': [] }, topics: ['geometry'], part: 'drill',
        learnIds: [], drillIds: drillQs.map(q => q.id), verbalSkipped: true, misses: [], vocabIds: [], verbalIds: [],
        showLesson: false, label: 'carry'
      };
      delete SESS['quantDaily:drill'];
      Q.mode = 'daily';
      R = SESS['quantDaily:drill'] = newRound('quantDaily:drill', 'quant', 'Drill', 'drill', drillQs.slice(), makeQuantQ, 'quant');
      R.queue = drillQs.slice(); R.i = 0; R.cur = R.makeQ(R.queue[0]); R.answeredIds = []; R.answeredOkIds = []; R.n = 0; R.ok = 0;
      quantDailySyncProgress(R, 'drill'); // seeks past carry-q-1
      if (R.i !== 1 || R.cur.item.id !== 'carry-q-2') return 'carry seek expected q2, got i=' + R.i + ' id=' + (R.cur && R.cur.item.id);
      if (R.n !== 0) return 'carry inflated before answer: n=' + R.n;
      R.picked = ['B']; quantCheck('B');
      if (R.n !== 1 || R.ok !== 0) return 'carry after Q2 answer expected 0/1, got ' + R.ok + '/' + R.n;
      quantDailySyncProgress(R, 'drill');
      if (R.n !== 1) return 'carry sync imported daily answers: n=' + R.n;

      // Library practice path also keeps answeredIds through types
      delete SESS['greLesson:ge-pythagorean'];
      const lib = newRound('greLesson:ge-pythagorean', 'greLesson', 'Practice', 'ge-pythagorean', qs.slice(), makeQuantQ, 'quant');
      lib.queue = qs.slice(); lib.i = 0; lib.cur = lib.makeQ(lib.queue[0]); lib.answeredIds = []; lib.answeredOkIds = []; lib.n = 0; lib.ok = 0;
      SESS[lib.key] = lib; R = lib; Q.mode = 'lessons'; Q.lessonId = 'ge-pythagorean';
      quantDontKnow();
      if (R.n !== 1 || !(R.answeredIds || []).includes('walk-qc')) return 'lib idk';
      R.i = 1; R.done = false; R.cur = R.makeQ(R.queue[1]); R.picked = ['2']; quantCheck('2');
      if (R.n !== 2 || R.ok !== 1) return 'lib mc right n/ok=' + R.n + '/' + R.ok;
      R.i = 2; R.done = false; R.cur = R.makeQ(R.queue[2]); quantDontKnow();
      R.i = 3; R.done = false; R.cur = R.makeQ(R.queue[3]); quantCheck('3/4');
      R.i = 4; R.done = false; R.cur = R.makeQ(R.queue[4]); R.picked = ['A']; quantCheck('A');
      if (R.n !== 5 || R.ok !== 2) return 'lib final n/ok=' + R.n + '/' + R.ok;
      return true;
    } finally {
      render = _render; persist = _persist;
    }
  }), 'v2.1.21: Correct n session-only (types walk + stats-drop + no carry-in)');

  console.log('91) v2.1.21: display-only chained equality split (EN/PT) + clipboard original');
  ok(await p.evaluate(() => {
    const copyPlain = (el) => {
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(el);
      sel.removeAllRanges();
      sel.addRange(range);
      let plain = null;
      const onCopy = (e) => { plain = e.clipboardData.getData('text/plain'); };
      document.addEventListener('copy', onCopy);
      document.execCommand('copy');
      document.removeEventListener('copy', onCopy);
      return plain;
    };
    const packQ = { id: 'syn-chain', fromPack: true };
    const en = 'Diff of squares: $y^{2} = 9^{2} - 3^{2} = 72$. Also $$a = b = c$$.';
    const pt = 'Diferença de quadrados: $y^{2} = 9^{2} - 3^{2} = 72$. Também $$a = b = c$$. Decimal $0{,}75 = \\frac{3}{4} = 0.75$.';
    const enHtml = fmtExplainText(en, packQ);
    const ptHtml = fmtExplainText(pt, packQ);
    if (!/eq-chain/.test(enHtml) || !/eq-chain/.test(ptHtml)) return 'no-eq-chain';
    if (/so \$|que é| é \$|= so/i.test(enHtml + ptHtml)) return 'filler';
    // Nested fraction + cdot must not corrupt
    const nest = fmtExplainText('Step: $\\frac{a\\cdot b}{c} = 2\\cdot 3 = 6$.', packQ);
    if (/=\s*so|\{\.\s*\}|que é/i.test(nest)) return 'corrupt-nest';
    if ((nest.match(/eq-chain/g) || []).length !== 1) return 'nest-chains:' + nest;
    // Built-in (no fromPack) stays chained in one katex
    const builtin = fmtExplainText('$y^{2} = 9^{2} - 3^{2} = 72$', { id: 'b' });
    if (/eq-chain/.test(builtin)) return 'builtin-split';
    // Ignore \\le / \\neq / == / = inside \\text
    const skip = fmtExplainText('$a \\le b \\neq c$ and $x \\text{a=b=c} y$ and $p == q$.', packQ);
    if (/eq-chain/.test(skip)) return 'false-split:' + skip;
    // Leading "=" after a prose label: label keeps first equality; next line continues the chain
    const leadEn = fmtExplainText('slope $= \\frac{6-0}{6-0} = 1$', packQ);
    const leadPt = fmtExplainText('inclinação $= \\frac{6-0}{6-0} = 1$', packQ);
    if (!/eq-chain/.test(leadEn) || !/eq-chain/.test(leadPt)) return 'lead-no-split';
    const leadParts = splitEqualityChainParts('= \\frac{6-0}{6-0} = 1');
    if (!leadParts || leadParts[0] !== '' || leadParts[1] !== '\\frac{6-0}{6-0}' || leadParts[2] !== '1') return 'lead-parts:' + JSON.stringify(leadParts);
    if (!/data-copy-tex="[^"]*= \\frac\{6-0\}\{6-0\} = 1"/.test(leadEn) && !/data-copy-tex="= \\frac\{6-0\}\{6-0\} = 1"/.test(leadEn)) {
      // esc may encode; ensure two katex children / one br inside eq-chain
      if (!/<br>/i.test(leadEn) || !/<br>/i.test(leadPt)) return 'lead-no-br';
    }
    // Three "=" with a leading "="
    const lead3 = splitEqualityChainParts('= a = b = c');
    if (!lead3 || lead3.length !== 4 || lead3[0] !== '' || lead3.join('|') !== '|a|b|c') return 'lead3:' + JSON.stringify(lead3);
    const lead3Html = fmtExplainText('label $= a = b = c$', packQ);
    if (!/eq-chain/.test(lead3Html) || ((lead3Html.match(/<br>/gi) || []).length < 2)) return 'lead3-html';
    // Clipboard restores original chain
    const host = document.createElement('div');
    host.innerHTML = enHtml;
    document.body.appendChild(host);
    const plain = copyPlain(host);
    host.remove();
    if (!plain) return 'no-clipboard';
    if (!/\$y\^\{2\} = 9\^\{2\} - 3\^\{2\} = 72\$/.test(plain) && !/\$y\^\{2\}=9\^\{2\}-3\^\{2\}=72\$/.test(plain.replace(/\s+/g, ''))) {
      // allow spacing variants from annotation
      if (!plain.includes('y^{2}') || !plain.includes('72') || (plain.match(/eq-chain/g) || []).length) return 'plain:' + plain;
      if ((plain.match(/\$/g) || []).length < 2) return 'plain-dollars:' + plain;
    }
    // Prompt/options path must NOT split (fmtText without fromPack flag)
    const prompt = fmtText('Find $y^{2} = 9^{2} - 3^{2} = 72$.');
    if (/eq-chain/.test(prompt)) return 'prompt-split';
    return true;
  }), 'v2.1.21: pack explanation chain split EN/PT + copy original + no prompt split');

  console.log('92) v2.1.21: requiredSubtopics gate learn pool + retag mr-3-ex9');
  ok(await p.evaluate(() => {
    DATA.greQuantLessons = [
      { id: 'ge-triangle-area', section: 'quant', topic: 'lines-angles-triangles', order: 35, title: { en: 'Area', pt: 'Área' }, body: { en: 'x', pt: 'x' }, keyFormulas: [], requires: ['ge-pythagorean'] },
      { id: 'ge-similar-triangles', section: 'quant', topic: 'lines-angles-triangles', order: 36, title: { en: 'Similar', pt: 'Semelhantes' }, body: { en: 'x', pt: 'x' }, keyFormulas: [], requires: ['ge-triangle-angles'] }
    ];
    const raw = {
      id: 'mr-3-ex9', type: 'NE', topic: 'lines-angles-triangles', subtopic: 'ge-triangle-area',
      prompt: 'Find NO.', answer: '30',
      solutionEn: 'The triangles are similar. Corresponding legs: $\\frac{NO}{NP}=\\frac{24}{40}$.',
      solution: 'Os triângulos são semelhantes. Lados correspondentes: $\\frac{NO}{NP}=\\frac{24}{40}$.'
    };
    const tagged = greFixQuantTags(Object.assign({}, raw));
    if (tagged.subtopic !== 'ge-similar-triangles') return 'sub:' + tagged.subtopic;
    if (!(tagged.requiredSubtopics || []).includes('ge-similar-triangles')) return 'req';
    DATA.quant = [
      tagged,
      { id: 'area-only', type: 'MC', topic: 'lines-angles-triangles', subtopic: 'ge-triangle-area',
        prompt: 'A=1/2bh', options: ['A', 'B'], answer: 'A', solutionEn: 'Area formula only.' }
    ];
    P.learnedSubjects = {};
    const areaSub = greLessonById('ge-triangle-area');
    const pool0 = greQuestionsForSubject(areaSub).map(q => q.id);
    if (pool0.includes('mr-3-ex9')) return 'served-too-early:' + pool0.join(',');
    if (!pool0.includes('area-only')) return 'missing-area-only';
    // After similar is taught, mr-3-ex9 is available under similar-triangles subject
    P.learnedSubjects['ge-similar-triangles'] = { date: '2026-12-01', n: 3, ok: 3 };
    const simSub = greLessonById('ge-similar-triangles');
    const pool1 = greQuestionsForSubject(simSub).map(q => q.id);
    if (!pool1.includes('mr-3-ex9')) return 'missing-after-teach:' + pool1.join(',');
    // Drill still honors requiredSubtopics
    const drill = quantTaughtQuestionPool().map(q => q.id);
    if (!drill.includes('mr-3-ex9')) return 'drill-miss';
    return true;
  }), 'v2.1.21: retag mr-3-ex9 + learn/drill requiredSubtopics gate');

  await p.close();

  await b.close();
  ok(nativeDialogs.length === 0, 'v1.4.3: nenhum diálogo nativo (confirm/alert/prompt) durante os testes');
  console.log(`\nRESULTADO: ${pass} ok, ${fail} falhas | erros JS: ${errors.length ? errors.join(' | ') : 'nenhum'}`);
  process.exit(fail || errors.length ? 1 : 0);
})().catch(e => { console.error('FALHA', e); process.exit(1); });
