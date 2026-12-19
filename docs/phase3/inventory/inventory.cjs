#!/usr/bin/env node
// 靈修冒險 315 章內容唯讀盤點（第三階段・實驗站）
// 用法：node inventory.cjs [Bible-game 專案路徑] [輸出資料夾]
//   預設專案路徑 ~/bible-work/Bible-game、輸出資料夾＝本檔所在資料夾
// 只讀 content.js／schedule.js（node vm 載入，不連網、不連 Firestore、不寫專案檔）。零外部套件。
// ⚠️ 所有結果只用來「篩選待人工審查的章節」，不代表內容品質、神學正確或是否真的有問題。
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os');
const ROOT = path.resolve(process.argv[2] || path.join(os.homedir(), 'bible-work/Bible-game'));
const OUT = path.resolve(process.argv[3] || __dirname);

// ── 載入 content.js ───────────────────────────────
const sb = { console: { log() {}, warn() {}, error() {} } };
vm.createContext(sb);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'content.js'), 'utf8') + ';this.__C=CHAPTERS;this.__B=BOOKS;', sb);
const CH = sb.__C, BOOKS = sb.__B;
let SCHED = null;
try { const s2 = { console: sb.console }; vm.createContext(s2); vm.runInContext(fs.readFileSync(path.join(ROOT, 'schedule.js'), 'utf8') + ';this.__S=(typeof SCHEDULE!=="undefined")?SCHEDULE:null;', s2); SCHED = s2.__S; } catch (e) { /* schedule 只用來標日期，缺了不影響 */ }
const dateOf = {};
if (SCHED) for (const [d, v] of Object.entries(SCHED)) (Array.isArray(v) ? v : [v]).forEach(k => { if (!dateOf[k]) dateOf[k] = d; });

// ── 工具 ────────────────────────────────────────
const len = s => Array.from(String(s || '').replace(/\s+/g, '')).length;   // 字數＝去空白後的字元數（含標點）
const txt = v => (v == null ? '' : String(v));
const stripQuote = s => txt(s).replace(/「[^」]*」/g, '').replace(/『[^』]*』/g, '');   // 去掉引號內（多為經文原句）
const sentences = s => txt(s).split(/[。！？\n]+/).map(x => x.trim()).filter(Boolean);
const pct = (arr, p) => { if (!arr.length) return 0; const a = [...arr].sort((x, y) => x - y); const i = (a.length - 1) * p; const lo = Math.floor(i), hi = Math.ceil(i); return +(a[lo] + (a[hi] - a[lo]) * (i - lo)).toFixed(1); };
const mean = a => a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : 0;
const dist = a => ({ n: a.length, min: Math.min(...a), p25: pct(a, .25), median: pct(a, .5), mean: mean(a), p75: pct(a, .75), p90: pct(a, .9), max: Math.max(...a) });
const bookCode = k => { k = String(k); return /^\d+$/.test(k) ? 'ACT' : (k.includes('_') ? k.split('_')[0] : k.replace(/\d+$/, '')); };
const chNum = k => { const m = String(k).match(/(\d+)$/); return m ? +m[1] : 0; };
const bookName = {}; (BOOKS || []).forEach(b => { (b.entries || []).forEach(e => { bookName[bookCode(e)] = b.name || b.id; }); });
const BOOK_ORDER = []; CH.forEach(c => { const b = bookCode(c.chapter); if (!BOOK_ORDER.includes(b)) BOOK_ORDER.push(b); });

// ── 文體初判（手寫對照；conf=low 表示混合或不確定，須人工看）─────────
const G = { N: '敘事', GEN: '族譜／名單', L: '律法／條例', GEO: '地理／路線', P: '詩歌', E: '書信論述', V: '異象／啟示', S: '講道／講論' };
function genreOf(code, n, key) {
  const r = (g, conf = 'high', note = '') => ({ genre: g, conf, note });
  switch (code) {
    case 'ACT': return [20, 22, 24, 26].includes(n) ? r(G.S, 'low', '敘事中含大段講論／申辯') : r(G.N);
    case 'ROM': case 'COR1': case 'COR2': case 'GAL': case 'EPH': case 'PHP': case 'COL': case 'TH1': case 'TH2': case 'TIM1': case 'TIM2': case 'TIT': case 'PHM': case 'JN1': case 'JN2': case 'JN3': case 'JUD': case 'PE1': case 'PE2':
      return r(G.E, ['ROM', 'GAL', 'HEB'].includes(code) ? 'high' : 'high');
    case 'HEB': return r(G.E, 'high', '講章式書信');
    case 'JAS': return r(G.E, 'low', '智慧勸勉體');
    case 'REV': return (n === 2 || n === 3) ? r(G.V, 'low', '七教會書信體＋異象') : r(G.V);
    case 'GEN':
      if ([5, 10, 36].includes(n)) return r(G.GEN);
      if ([11, 25, 46].includes(n)) return r(G.N, 'low', '敘事中夾族譜／名單');
      if (n === 49) return r(G.P, 'low', '雅各祝福詩（敘事框架）');
      if (n === 1) return r(G.N, 'low', '創造記（詩化敘事）');
      return r(G.N);
    case 'EXO':
      if (n === 15) return r(G.P);
      if (n === 6) return r(G.N, 'low', '含族譜');
      if ([12, 13].includes(n)) return r(G.N, 'low', '敘事夾逾越節條例');
      if (n >= 20 && n <= 23) return r(G.L, 'high', '十誡與典章');
      if (n === 24) return r(G.N, 'low', '立約儀式');
      if ((n >= 25 && n <= 31) || n === 35 || (n >= 36 && n <= 39)) return r(G.L, 'low', '會幕規格（條例／規格描述）');
      if (n === 32 || n === 33 || n === 34 || n === 40) return r(G.N);
      return r(G.N);
    case 'LEV':
      if ([8, 9, 10].includes(n)) return r(G.N, 'low', '祭司就職＋亞倫兩子之死');
      if (n === 24) return r(G.L, 'low', '條例＋褻瀆者事件');
      return r(G.L);
    case 'NUM':
      if ([1, 2, 3, 4, 26].includes(n)) return r(G.GEN, 'low', '點數／名單，夾職務條例');
      if (n === 7) return r(G.GEN, 'high', '十二支派獻禮清單');
      if (n === 33) return r(G.GEO);
      if ([34, 35].includes(n)) return r(G.GEO, 'low', '邊界與利未城，夾條例');
      if ([5, 6, 15, 18, 19, 28, 29, 30].includes(n)) return r(G.L);
      if ([23, 24].includes(n)) return r(G.P, 'low', '巴蘭的詩體預言（敘事框架）');
      if ([8, 9, 36].includes(n)) return r(G.L, 'low', '條例夾敘事');
      if (n === 21) return r(G.N, 'low', '含詩歌片段');
      return r(G.N);
  }
  return r('未分類', 'low');
}

// ── 詞表 ─────────────────────────────────────────
const LEX = {
  // 評判語氣（只標記，不判定；理由見報告）
  應然要求: ['應該', '必須', '一定要', '不可以', '不能不', '該要', '務必', '理當'],
  不足評價: ['不夠', '不足', '還不', '太少', '還沒做到', '做得不好', '比不上', '落後'],
  自我審判提問: ['真的有', '是否', '有沒有真', '檢討', '反省自己', '反省', '省察', '捫心自問', '誠實面對自己'],
  羞愧虧欠: ['羞愧', '虧欠', '愧疚', '慚愧', '內疚', '自責', '丟臉'],
  失敗軟弱標籤: ['失敗', '軟弱', '不順服', '悖逆', '悔改', '不信', '小信', '屬肉體'],
  人格診斷: ['你其實', '其實你', '你只是', '你是不是在逃避', '逃避', '藉口', '自欺', '你不過是', '你真正的問題'],
  成熟度暗示: ['初信', '成熟', '還不夠成熟', '更深', '更深入', '屬靈高', '屬靈的人', '長大', '剛信', '老信徒', '進深', '更進一步'],
};
const SIN = '罪';
// 「你有沒有…」是這個產品最常見的開放邀請句型，單獨統計，不算評判（見報告）
const INVITE_WORDS = ['你有沒有', '你願不願意', '你願意'];
// 否定式安撫：「不是你不夠屬靈」「不代表軟弱」前面有這些字就不算命中，另計為「被否定的評判詞」
const NEG_RE = /(不是|不代表|不等於|不必|不用|不需要|不取決於|不取決|沒有|別|不要|並非|才不|不算|不會|不意味)[^。，；！？]{0,8}$/;
const TASK_RE = /(今天(可以|就|試著|先|把|挑|找|寫|做|跟|傳|打|只)|這週|這一週|這幾天|找一個人|寫下|試著|去做|跟[^，。]{0,6}說一次|傳(個|一則)?訊息|打給|禱告一次|說出口)/;
// 抽象／神學術語（密度＋是否附解釋）
const ABSTRACT = ['恩典', '救贖', '稱義', '成聖', '因信', '律法', '順服', '信靠', '倚靠', '榮耀', '聖潔', '公義', '憐憫', '屬靈', '國度', '旨意', '使命', '見證', '盟約', '立約', '洗禮', '割禮', '贖罪', '挽回祭', '代求', '和好', '揀選', '預定', '末世', '啟示', '福音', '得勝', '永生', '審判', '稱義', '肉體', '聖靈', '基督', '彌賽亞', '燔祭', '素祭', '平安祭', '贖愆祭', '潔淨', '聖約', '應許'];
const EXPLAIN_RE = /(就是|意思是|也就是|指的是|叫做|意即|所謂|簡單說|白話)/;

let NEGATED = 0;
function countHits(text, words) { const hits = []; for (const w of words) { let i = 0; while ((i = text.indexOf(w, i)) !== -1) { if (words.__neg && NEG_RE.test(text.slice(Math.max(0, i - 12), i))) NEGATED++; else hits.push(w); i += w.length; } } return hits; }
function exampleSentence(field, text, word) { const s = sentences(text).find(x => x.includes(word)) || ''; return s.length > 70 ? s.slice(0, 70) + '…' : s; }

// ── 欄位取出 ─────────────────────────────────────
const K = ['A', 'B', 'C', 'D'];
function fields(c) {
  const g = c.guide || {}, ia = c.interact;
  const f = {};
  f.guide_intro = txt(g.intro);
  f.guide_outline = (g.outline || []).map(o => txt(o.text)).join('');
  f.guide_focus = txt(g.focus);
  f.guide_hard = (g.hard || []).map(txt).join('');
  f.verse = txt(c.verse);
  f.scene = txt(c.scene);
  f.node_text = c.node ? txt(c.node.text) : '';
  f.q = txt(c.q);
  K.forEach(k => { f['choice_' + k] = txt((c.choices || []).find(x => x.k === k)?.text); });
  K.forEach(k => { f['resp_' + k] = txt((c.responses || {})[k]); });
  f.refl_title = txt(c.reflectionTitle);
  f.reflection = txt(c.reflection);
  f.base_desc = txt(c.baseItem && (c.baseItem.desc || c.baseItem.default?.desc));
  f.bonus_desc = txt(c.bonusItem && (c.bonusItem.desc || c.bonusItem.default?.desc));
  if (ia) {
    f.ia_prompt = txt(ia.prompt);
    f.ia_items = (ia.items || []).map(x => txt(x.text)).join('') + (ia.pairs || []).map(p => txt(p.l) + txt(p.r)).join('');
    f.ia_hint = txt(ia.hint); f.ia_done = txt(ia.doneText); f.ia_skip = txt(ia.skipText);
  }
  return f;
}

// ── 逐章計算 ─────────────────────────────────────
const rows = [];
const hitExamples = {};       // 類別 → [{key,field,word,sentence}]
const openers = { choice: {}, resp: {}, reflEnd: {}, respEnd: {}, reflStart: {} };
const bump = (m, k, key) => { (m[k] = m[k] || new Set()).add(key); };
const phraseCorpus = {};      // key → 供重複片語用文字（去引號後的 q／選項／回應／默想／導讀）

for (const c of CH) {
  const key = String(c.chapter), code = bookCode(key), n = chNum(key);
  const f = fields(c);
  const L = {}; for (const [k, v] of Object.entries(f)) L[k] = len(v);
  const hasIA = !!c.interact;
  const guideSum = L.guide_intro + L.guide_focus;
  const respLens = K.map(k => L['resp_' + k]), choiceLens = K.map(k => L['choice_' + k]);
  const respAvg = mean(respLens), respMax = Math.max(...respLens);
  const iaDone = hasIA ? Math.max(L.ia_done || 0, L.ia_skip || 0) : 0;
  // 「約 600 字」口徑（bible-content-generator SKILL.md 第 56 行）：玩家預設看得到的字＝intro＋focus＋scene＋q＋四選項＋一則回應＋reflection
  // 互動題章不顯示 q／四選項／回應，改算 interact 的 prompt＋題項＋hint＋一則 doneText（以較長者計）
  const base600 = L.guide_intro + L.guide_focus + L.scene + L.reflection;
  const seenAvg = hasIA ? base600 + (L.ia_prompt + L.ia_items + L.ia_hint + L.ia_done) : base600 + L.q + choiceLens.reduce((a, b) => a + b, 0) + respAvg;
  const seenMax = hasIA ? base600 + (L.ia_prompt + L.ia_items + L.ia_hint + iaDone) : base600 + L.q + choiceLens.reduce((a, b) => a + b, 0) + respMax;
  const qPlus = L.q + choiceLens.reduce((a, b) => a + b, 0) + respAvg;   // 題目＋四選項＋一則回應
  let total = 0; for (const [k, v] of Object.entries(L)) total += v;
  const gen = genreOf(code, n, key);

  // 選項結構
  const cmax = Math.max(...choiceLens), cmin = Math.min(...choiceLens);
  const longest = K[choiceLens.indexOf(cmax)];
  const WEAK = /(累|做不到|不敢|不知道|放不下|很難|卡住|怕|痛|失望|焦慮|撐不|沒力氣|沒辦法|不確定|沒有把握|不太敢|說不出|心裡很|難過|委屈|不甘心|害怕|疲|煩|迷惘|沒信心)/;
  const EASY = /(已經|我在做|不難|習慣|一直都|做得到|常常|平常就|早就|沒問題|我可以|我做得來)/;
  const NONE = /(沒特別|沒什麼感覺|不太有感|還好|沒有特別|普通|無感|沒感覺)/;
  const weakN = K.filter(k => WEAK.test(f['choice_' + k])).length;
  const easyN = K.filter(k => EASY.test(f['choice_' + k]) || NONE.test(f['choice_' + k])).length;
  const quotaOk = (weakN <= 2) && (easyN >= 1);
  const firstChars = K.map(k => f['choice_' + k].replace(/^[「『（(\s]+/, '').slice(0, 2));
  const dupStartWithin = new Set(firstChars).size < 4;
  K.forEach((k, i) => { if (firstChars[i].length === 2) bump(openers.choice, firstChars[i], key); });

  // 回應／默想結構
  const respLast = K.map(k => sentences(f['resp_' + k]).slice(-1)[0] || '');
  const END_RE = /(願不願意|有沒有一|問自己|想一(件|個)|說一句|對祂說|跟神說|今天什麼都不用|今天不用|今天可以|今晚)/;
  const respTask = K.filter((k, i) => TASK_RE.test(respLast[i])).length;
  const respEnd = K.filter((k, i) => TASK_RE.test(respLast[i]) || END_RE.test(respLast[i])).length;
  const respAnyTask = K.filter(k => TASK_RE.test(f['resp_' + k])).length;
  K.forEach(k => { const o = f['resp_' + k].replace(/^[「『]/, '').slice(0, 4); if (o.length === 4) bump(openers.resp, o, key); });
  K.forEach((k, i) => { const e = respLast[i].replace(/[「」『』，、]/g, '').slice(0, 5); if (e.length >= 3 && /^(今天|這週|這一週|明天|下次)/.test(respLast[i])) bump(openers.respEnd, e, key); });
  const reflLast = sentences(f.reflection).slice(-1)[0] || '';
  const reflPrompt = /今天|這週|寫下/.test(reflLast);
  if (reflLast) bump(openers.reflEnd, reflLast.replace(/[「」，、]/g, '').slice(0, 6), key);
  const reflQcount = (f.reflection.match(/[？?]/g) || []).length;
  const reflHasBackground = L.reflection > 220;   // 欄位分工：默想只放問題，過長多半夾了背景段

  // 評判語氣（q、回應、默想、互動文字；去掉引號內經文）
  const voice = { q: f.q, refl: f.reflection, ia: [f.ia_prompt, f.ia_done, f.ia_skip].join('') };
  K.forEach(k => { voice['resp_' + k] = f['resp_' + k]; });
  const judg = {}; let judgTotal = 0; let inviteN = 0;
  for (const [cat, words] of Object.entries(LEX)) {
    words.__neg = ['不足評價', '羞愧虧欠', '失敗軟弱標籤', '成熟度暗示', '應然要求'].includes(cat);
    let cnt = 0;
    for (const [fld, t] of Object.entries(voice)) {
      const own = stripQuote(t);
      const h = countHits(own, words);
      cnt += h.length;
      if (h.length) { const w = h[0]; (hitExamples[cat] = hitExamples[cat] || []).push({ key, field: fld, word: w, s: exampleSentence(fld, own, w) }); }
    }
    judg[cat] = cnt; judgTotal += cnt;
  }
  for (const t of Object.values(voice)) inviteN += countHits(stripQuote(t), INVITE_WORDS).length;
  // 選項自述（玩家第一人稱，出現「軟弱／不夠」是立場的一部分，另計不入章節分數）
  const choiceWeakWords = K.reduce((a, k) => a + countHits(f['choice_' + k], [...LEX.不足評價, ...LEX.羞愧虧欠, ...LEX.失敗軟弱標籤]).length, 0);
  // 「罪」：回應／默想自己的話 vs 經文引用（引號內、金句、裝備 desc、導讀）
  let sinOwn = 0, sinQuote = 0;
  for (const [fld, t] of Object.entries({ q: f.q, refl: f.reflection, rA: f.resp_A, rB: f.resp_B, rC: f.resp_C, rD: f.resp_D })) {
    const own = stripQuote(t); sinOwn += countHits(own, [SIN]).length;
    sinQuote += countHits(t, [SIN]).length - countHits(own, [SIN]).length;
    if (countHits(own, [SIN]).length) (hitExamples['罪(自己的話)'] = hitExamples['罪(自己的話)'] || []).push({ key, field: fld, word: SIN, s: exampleSentence(fld, own, SIN) });
  }
  sinQuote += countHits(f.verse + f.base_desc + f.bonus_desc, [SIN]).length;
  const taskHits = [];
  K.forEach(k => { const m = f['resp_' + k].match(TASK_RE); if (m) taskHits.push({ key, field: 'resp_' + k, word: m[0], s: exampleSentence('', f['resp_' + k], m[0]) }); });
  taskHits.forEach(h => (hitExamples['隱性功課'] = hitExamples['隱性功課'] || []).push(h));
  { const m = f.reflection.match(TASK_RE); if (m) (hitExamples['默想引導要求'] = hitExamples['默想引導要求'] || []).push({ key, field: 'reflection', word: m[0], s: exampleSentence('', f.reflection, m[0]) }); }

  // 難懂
  const own600 = [f.guide_intro, f.guide_focus, f.scene, f.q, f.reflection, ...K.map(k => f['resp_' + k])].join('');
  const sents = [];
  for (const fld of ['guide_intro', 'guide_focus', 'scene', 'q', 'reflection', 'resp_A', 'resp_B', 'resp_C', 'resp_D']) sentences(f[fld]).forEach(s => sents.push({ fld, s, l: len(s) }));
  const longS = sents.filter(x => x.l > 40);
  const absHits = countHits(stripQuote(own600), ABSTRACT);
  const absDensity = +(absHits.length / Math.max(1, len(stripQuote(own600))) * 100).toFixed(2);
  let unexplained = 0; const unexTerms = new Set();
  for (const w of new Set(absHits)) {
    const T = stripQuote(own600); let i = T.indexOf(w), explained = false;
    while (i !== -1 && !explained) { if (EXPLAIN_RE.test(T.slice(Math.max(0, i - 15), i + w.length + 25))) explained = true; i = T.indexOf(w, i + 1); }
    if (!explained && ['稱義', '成聖', '救贖', '預定', '揀選', '挽回祭', '贖罪', '聖約', '立約', '割禮', '彌賽亞', '末世', '得勝', '平安祭', '素祭', '贖愆祭', '燔祭', '代求', '和好', '因信'].includes(w)) { unexplained++; unexTerms.add(w); }
  }

  phraseCorpus[key] = { q: stripQuote(f.q), refl: stripQuote(f.reflection), choices: K.map(k => stripQuote(f['choice_' + k])), resp: K.map(k => stripQuote(f['resp_' + k])), guide: stripQuote(f.guide_intro + '｜' + f.guide_focus + '｜' + f.scene) };

  rows.push({
    chapter: key, book: code, bookName: bookName[code] || code, n, date: dateOf[key] || '', type: c.type || '', interact: hasIA ? c.interact.kind : '',
    genre: gen.genre, genreConf: gen.conf, genreNote: gen.note,
    total, seen600_avg: Math.round(seenAvg), seen600_max: Math.round(seenMax), qPlusOneResp: Math.round(qPlus),
    L_intro: L.guide_intro, L_outline: L.guide_outline, L_focus: L.guide_focus, L_hard: L.guide_hard, L_verse: L.verse, L_scene: L.scene, L_q: L.q,
    L_cA: L.choice_A, L_cB: L.choice_B, L_cC: L.choice_C, L_cD: L.choice_D, L_rA: L.resp_A, L_rB: L.resp_B, L_rC: L.resp_C, L_rD: L.resp_D,
    L_reflTitle: L.refl_title, L_refl: L.reflection, L_baseDesc: L.base_desc, L_bonusDesc: L.bonus_desc,
    L_iaPrompt: L.ia_prompt || 0, L_iaItems: L.ia_items || 0, L_iaHint: L.ia_hint || 0, L_iaDone: L.ia_done || 0, L_iaSkip: L.ia_skip || 0, L_nodeText: L.node_text,
    choiceSpread: cmax - cmin, choiceRatio: +(cmax / Math.max(1, cmin)).toFixed(2), longestChoice: longest, respSpread: Math.max(...respLens) - Math.min(...respLens),
    weakChoices: weakN, easyOrNoneChoices: easyN, quotaLooksOk: quotaOk ? 1 : 0, dupChoiceStart: dupStartWithin ? 1 : 0,
    respTaskLast: respTask, respEndAsk: respEnd, respTaskAny: respAnyTask, reflEndsWithTask: reflPrompt ? 1 : 0, reflQuestions: reflQcount, reflOver220: reflHasBackground ? 1 : 0,
    j_應然要求: judg.應然要求, j_不足評價: judg.不足評價, j_自我審判提問: judg.自我審判提問, j_羞愧虧欠: judg.羞愧虧欠, j_失敗軟弱標籤: judg.失敗軟弱標籤, j_人格診斷: judg.人格診斷, j_成熟度暗示: judg.成熟度暗示,
    judgTotal, inviteWords: inviteN, choiceSelfWords: choiceWeakWords, sinOwnVoice: sinOwn, sinInQuote: sinQuote,
    longSentences: longS.length, maxSentence: Math.max(0, ...sents.map(x => x.l)), absDensity, unexplainedTerms: unexplained, unexplainedList: [...unexTerms].join('、'),
    _longSample: longS.sort((a, b) => b.l - a.l)[0] ? `${longS.sort((a, b) => b.l - a.l)[0].fld}:${longS[0].s.slice(0, 60)}…(${longS[0].l})` : '',
  });
}

// ── 重複片語（8 字以上）─────────────────────────
// 作法：把 q／選項／回應／默想／導讀去掉引號後，取所有 8 字連續片段，算出現在幾個章節；df≥8 的片段向左右合併成最長片語。
function topPhrases() {
  const N = 8, MIN_DF = 8;
  const df = new Map();
  const keys = Object.keys(phraseCorpus);
  const docText = {};
  for (const k of keys) {
    const p = phraseCorpus[k]; const t = [p.q, ...p.choices, ...p.resp, p.refl, p.guide].join('｜').replace(/[\s]/g, '').replace(/[0-9０-９]+/g, '#');
    docText[k] = t;
    const seen = new Set();
    for (let i = 0; i + N <= t.length; i++) { const g = t.substr(i, N); if (/[｜]/.test(g)) continue; if ((g.match(/[\u4e00-\u9fff]/g) || []).length < 6) continue; seen.add(g); }
    for (const g of seen) df.set(g, (df.get(g) || 0) + 1);
  }
  const good = new Set([...df].filter(([, v]) => v >= MIN_DF).map(([g]) => g));
  const found = new Map();
  for (const k of keys) {
    const t = docText[k]; let i = 0;
    while (i + N <= t.length) {
      if (!good.has(t.substr(i, N))) { i++; continue; }
      let j = i; while (j + 1 + N <= t.length && good.has(t.substr(j + 1, N))) j++;
      found.set(t.slice(i, j + N), 0); i = j + 1;
    }
  }
  const out = [];
  for (const ph of found.keys()) { let c = 0; const ks = []; for (const k of keys) if (docText[k].includes(ph)) { c++; ks.push(k); } out.push({ phrase: ph, chapters: c, sample: ks.slice(0, 4) }); }
  out.forEach(o => { o.phrase = o.phrase.replace(/^[。，、？！：；—「」『』）\)#-]+|[。，、？！：；—「」『』（\(-]+$/g, ''); });
  { const m = new Map(); out.forEach(o => { const e = m.get(o.phrase); if (!e || e.chapters < o.chapters) m.set(o.phrase, o); }); out.length = 0; m.forEach(v => out.push(v)); }
  out.forEach(o => { let c = 0; for (const k of keys) if (docText[k].includes(o.phrase)) c++; o.chapters = c; });
  out.sort((a, b) => b.chapters - a.chapters || b.phrase.length - a.phrase.length);
  // 去除被更長且同章數片語包含者
  return out.filter((x, i) => !out.some((y, j) => j !== i && y.phrase.length > x.phrase.length && y.phrase.includes(x.phrase) && y.chapters >= x.chapters)).slice(0, 30);
}
const phrases = topPhrases();
const topOf = (m, k = 15) => Object.entries(m).map(([s, set]) => ({ text: s, chapters: set.size })).sort((a, b) => b.chapters - a.chapters).slice(0, k);

// ── 彙整 ─────────────────────────────────────
const num = (r, f) => r.map(x => x[f]);
const byBook = {};
BOOK_ORDER.forEach(b => {
  const rs = rows.filter(r => r.book === b);
  byBook[b] = { name: bookName[b] || b, chapters: rs.length, total: dist(num(rs, 'total')), seen600_avg: dist(num(rs, 'seen600_avg')), over600: rs.filter(r => r.seen600_avg > 600).length, over800: rs.filter(r => r.seen600_avg > 800).length, judgPerChapter: mean(num(rs, 'judgTotal')), respTaskLastShare: +(rs.reduce((a, r) => a + r.respTaskLast, 0) / (rs.length * 4)).toFixed(2), longSentPerChapter: mean(num(rs, 'longSentences')), reflLenMedian: pct(num(rs, 'L_refl'), .5), sceneMedian: pct(num(rs, 'L_scene'), .5), absDensity: mean(num(rs, 'absDensity')) };
});
const fieldDist = {}; ['L_intro', 'L_outline', 'L_focus', 'L_hard', 'L_verse', 'L_scene', 'L_q', 'L_cA', 'L_cB', 'L_cC', 'L_cD', 'L_rA', 'L_rB', 'L_rC', 'L_rD', 'L_refl', 'L_baseDesc', 'L_bonusDesc'].forEach(f => { fieldDist[f] = dist(num(rows, f).filter((v, i) => f !== 'L_hard' || v > 0)); });
const allC = rows.flatMap(r => [r.L_cA, r.L_cB, r.L_cC, r.L_cD]), allR = rows.flatMap(r => [r.L_rA, r.L_rB, r.L_rC, r.L_rD]);
fieldDist.所有選項 = dist(allC); fieldDist.所有回應 = dist(allR);
const longestCount = { A: 0, B: 0, C: 0, D: 0 }; rows.forEach(r => longestCount[r.longestChoice]++);
const topRank = (key, k = 30) => [...rows].filter(r => r[key] > 0).sort((a, b) => b[key] - a[key] || a.chapter.localeCompare(b.chapter)).slice(0, k).map(r => ({ chapter: r.chapter, hits: r[key], genre: r.genre, seen600: r.seen600_avg }));
const exStore = {}; for (const [cat, arr] of Object.entries(hitExamples)) { const counts = {}; arr.forEach(a => counts[a.key] = (counts[a.key] || 0) + 1); exStore[cat] = { hitChapters: Object.keys(counts).length, totalHits: arr.length, topWords: Object.entries(arr.reduce((m, a) => (m[a.word] = (m[a.word] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).slice(0, 8), examples: arr.slice(0, 600).filter((a, i, s) => s.findIndex(b => b.key === a.key) === i).sort((a, b) => (counts[b.key] - counts[a.key])).slice(0, 4) }; }
const genreStats = {}; rows.forEach(r => { const g = genreStats[r.genre] = genreStats[r.genre] || { chapters: 0, low: 0, seen600: [], judg: [] }; g.chapters++; if (r.genreConf === 'low') g.low++; g.seen600.push(r.seen600_avg); g.judg.push(r.judgTotal); });
for (const g of Object.values(genreStats)) { g.seen600median = pct(g.seen600, .5); g.judgMean = mean(g.judg); delete g.seen600; delete g.judg; }
// 早期新約 vs 最近民數記
const nt = rows.filter(r => !['GEN', 'EXO', 'LEV', 'NUM'].includes(r.book)), numR = rows.filter(r => r.book === 'NUM'), ot = rows.filter(r => ['GEN', 'EXO', 'LEV'].includes(r.book));
const cmp = rs => ({ chapters: rs.length, seen600_median: pct(num(rs, 'seen600_avg'), .5), seen600_p90: pct(num(rs, 'seen600_avg'), .9), refl_median: pct(num(rs, 'L_refl'), .5), scene_median: pct(num(rs, 'L_scene'), .5), intro_median: pct(num(rs, 'L_intro'), .5), resp_median: pct(allRof(rs), .5), choice_median: pct(rs.flatMap(r => [r.L_cA, r.L_cB, r.L_cC, r.L_cD]), .5), judg_mean: mean(num(rs, 'judgTotal')), respTaskLast_share: +(rs.reduce((a, r) => a + r.respTaskLast, 0) / (rs.length * 4)).toFixed(2), longSent_mean: mean(num(rs, 'longSentences')), hasHard_share: +(rs.filter(r => r.L_hard > 0).length / rs.length).toFixed(2) });
function allRof(rs) { return rs.flatMap(r => [r.L_rA, r.L_rB, r.L_rC, r.L_rD]); }
const era = { 新約_使徒行傳到啟示錄: cmp(nt), 創出利_舊約前三卷: cmp(ot), 民數記: cmp(numR) };
const REP = ['GEN22', 'EXO15', 'LEV13', 'GEN36', 'ROM9', 'REV18'];
const pctRank = (field, v) => +(rows.filter(r => r[field] <= v).length / rows.length * 100).toFixed(0);
const repInfo = REP.map(k => { const r = rows.find(x => x.chapter === k); return { chapter: k, genre: r.genre, genreConf: r.genreConf, total: r.total, seen600_avg: r.seen600_avg, seen600_pctile: pctRank('seen600_avg', r.seen600_avg), L_scene: r.L_scene, L_refl: r.L_refl, judgTotal: r.judgTotal, judg_pctile: pctRank('judgTotal', r.judgTotal), sinOwnVoice: r.sinOwnVoice, sinInQuote: r.sinInQuote, respTaskLast: r.respTaskLast, longSentences: r.longSentences, absDensity: r.absDensity, unexplainedTerms: r.unexplainedTerms, unexplainedList: r.unexplainedList, quotaLooksOk: r.quotaLooksOk, hasHard: r.L_hard > 0 }; });

const summary = {
  _說明: '自動結果只用來篩選待人工審查的章節，不代表內容品質或神學正確。字數＝去空白後字元數（含標點）。',
  generatedFor: { chapters: rows.length, source: 'content.js（唯讀）', scriptDate: new Date().toISOString().slice(0, 10) },
  口徑600: '依 .claude/skills/bible-content-generator/SKILL.md 第 56 行：intro＋focus＋scene＋q＋四選項＋一則回應＋reflection；seen600_avg 用四則回應平均、seen600_max 用最長那則；互動題章改算 interact 的 prompt＋題項＋hint＋一則 doneText。收合區 outline／hard 不計。',
  seen600: { avg: dist(num(rows, 'seen600_avg')), max: dist(num(rows, 'seen600_max')), over600_avg: rows.filter(r => r.seen600_avg > 600).length, over700_avg: rows.filter(r => r.seen600_avg > 700).length, over800_avg: rows.filter(r => r.seen600_avg > 800).length, over600_max: rows.filter(r => r.seen600_max > 600).length, over800_max: rows.filter(r => r.seen600_max > 800).length, over600_list: rows.filter(r => r.seen600_avg > 600).sort((a, b) => b.seen600_avg - a.seen600_avg).map(r => `${r.chapter}:${r.seen600_avg}`) },
  totalPerChapter: dist(num(rows, 'total')), qPlusOneResp: dist(num(rows, 'qPlusOneResp')), fieldDist, byBook, era, genreStats,
  選項結構: { choiceSpreadMedian: pct(num(rows, 'choiceSpread'), .5), choiceRatioP90: pct(num(rows, 'choiceRatio'), .9), longestChoiceByPosition: longestCount, quotaLooksOkChapters: rows.filter(r => r.quotaLooksOk).length, quotaFailChapters: rows.filter(r => !r.quotaLooksOk).map(r => r.chapter), dupChoiceStartChapters: rows.filter(r => r.dupChoiceStart).length, topChoiceOpeners2chars: topOf(openers.choice, 12), 說明: '立場配額用關鍵字偵測，只是粗篩（軟弱詞≤2 格且至少 1 格「已在做／無感」）；實際立場要人讀。' },
  重複: { top30Phrases: phrases, topResponseOpeners4chars: topOf(openers.resp, 15), topLastSentenceStarts_resp: topOf(openers.respEnd, 15), topReflectionLastSentence6chars: topOf(openers.reflEnd, 12) },
  小步與隱性功課: { responsesTotal: rows.length * 4, responsesLastSentenceHasTask: rows.reduce((a, r) => a + r.respTaskLast, 0), responsesLastSentenceTaskOrInvite: rows.reduce((a, r) => a + r.respEndAsk, 0), chaptersAllFourEndAsk: rows.filter(r => r.respEndAsk === 4).length, 說明2: '任務＝TASK_RE（今天可以／試著／寫下…）；邀請＝END_RE（你願不願意／有沒有一件／今天不用…）；皆為字串偵測，偏低估', responsesAnyTask: rows.reduce((a, r) => a + r.respTaskAny, 0), chaptersAllFourEndWithTask: rows.filter(r => r.respTaskLast === 4).length, reflEndsWithTaskChapters: rows.filter(r => r.reflEndsWithTask).length, reflOver220Chapters: rows.filter(r => r.reflOver220).length, reflLenDist: dist(num(rows, 'L_refl')) },
  評判語氣: { 說明: '只標記，不判定。「罪」分開統計；「你有沒有」另計為邀請句型；「不是你不夠…」這類否定式安撫不算命中（negatedHitsSkipped）。', negatedHitsSkipped: NEGATED, categories: exStore, sin: { chaptersWithOwnVoice: rows.filter(r => r.sinOwnVoice > 0).length, totalOwnVoice: rows.reduce((a, r) => a + r.sinOwnVoice, 0), totalInQuote: rows.reduce((a, r) => a + r.sinInQuote, 0) }, top30ByJudgTotal: topRank('judgTotal'), top10ByCategory: Object.fromEntries(Object.keys(LEX).map(c => [c, topRank('j_' + c, 10)])), choiceSelfWordsTop10: topRank('choiceSelfWords', 10) },
  難懂: { longSentenceChapters: rows.filter(r => r.longSentences > 0).length, longSentences: dist(num(rows, 'longSentences')), maxSentence: dist(num(rows, 'maxSentence')), absDensity: dist(num(rows, 'absDensity')), chaptersWithUnexplainedTerms: rows.filter(r => r.unexplainedTerms > 0).length, topLongSentence: topRank('longSentences', 15), topAbstract: [...rows].sort((a, b) => b.absDensity - a.absDensity).slice(0, 15).map(r => ({ chapter: r.chapter, absDensity: r.absDensity })) },
  文體不確定章數: rows.filter(r => r.genreConf === 'low').length,
  代表章: repInfo,
};

// 優先人工審查分數（只是排序用）
const z = (field, r) => { const a = num(rows, field); const m = mean(a), sd = Math.sqrt(mean(a.map(v => (v - m) ** 2))) || 1; return (r[field] - m) / sd; };
rows.forEach(r => { r._priority = +(1.2 * z('seen600_avg', r) + 1.2 * z('judgTotal', r) + 0.8 * z('longSentences', r) + 0.6 * z('absDensity', r) + 0.8 * z('respTaskLast', r) + 0.5 * (r.unexplainedTerms > 0 ? 1 : 0) + 0.5 * (r.quotaLooksOk ? 0 : 1) + (r.dupChoiceStart ? 0.3 : 0)).toFixed(2); });
summary.priorityTop40 = [...rows].sort((a, b) => b._priority - a._priority).slice(0, 40).map(r => ({ chapter: r.chapter, priority: r._priority, genre: r.genre, seen600: r.seen600_avg, judgTotal: r.judgTotal, longSentences: r.longSentences, respTaskLast: r.respTaskLast, unexplained: r.unexplainedList, quotaOk: r.quotaLooksOk }));

// ── 輸出 ─────────────────────────────────────
const cols = Object.keys(rows[0]).filter(k => k !== '_longSample');
const esc = v => { v = String(v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
fs.writeFileSync(path.join(OUT, 'chapters.csv'), '\uFEFF' + [cols.join(','), ...rows.map(r => cols.map(c => esc(r[c])).join(','))].join('\n'));
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 1));
console.log(`完成：${rows.length} 章 → ${path.join(OUT, 'chapters.csv')}、summary.json（唯讀盤點，未改動任何專案檔）`);
