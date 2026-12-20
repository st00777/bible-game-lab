#!/usr/bin/env node
// check-v2：選項字母與立場不得調換（標準 3.0 v2.1 §13.1「字母與立場（修訂時）」、§10.4）
// 用法：node check-v2.cjs <舊稿.json> <新稿.json> [--map 設計單對照.json] [--design 設計單檔或資料夾] [--json]
//       node check-v2.cjs --new <新稿.json> [--design …] [--json]      （只有新章、沒有舊稿；等同舊稿給 {}）
// 2026-12-20 新章模式：新稿裡「舊稿完全沒有」的章，改跑 §13.1 除「凍結欄位、字母與立場、舊稿必要句」外的全部檢查（tools/newchapter.cjs）；
//   舊稿有這一章、只是兩邊不是四選一的（修訂成互動章等）仍照舊略過，不當新章。限制見 tools/README.md。
//   兩檔格式同 pilot/*.json（key → 章物件）。只比兩檔都有、且都是四選一的章。只讀不寫、零外部套件、Node 18。
// ── 解讀（規格沒寫死處，照最合理的讀法）────────────────────────
//  1. 設計單第 3 欄「舊四格立場→新字母」對照可用 --map 檔提供：
//       { "NUM22": { "A": {"to":"A","type":"I"}, "B": {"to":"B","type":"II"}, "C": {"drop":true} } }
//     鍵＝舊字母；to＝新字母；type：I＝一字不差沿用、II＝改寫但立場同（交主編判同義）；drop＝這個立場不再沿用。
//     也可把同樣的物件放在新稿章物件的 stanceMap 欄（設計單機讀欄位），--map 優先。
//  2. 有對照時：標「沿用」（I 或 II）的舊立場，to 必須＝原字母，否則 ✗ 擋（換字母）。
//     I 類：新稿該字母選項必須與舊稿「一字不差」（比對只去掉空白），否則 ✗ 擋。
//     II 類：不自動判，列出新舊兩句交主編（🔎）。
//  3. 沒有對照時（只有舊稿＋新稿）：自動偵測「換字母」：
//     - 新稿某字母的選項與舊稿「另一個字母」的選項一字不差 ＝ ✗ 擋（立場被搬到別的字母）。
//     - 新舊同一字母選項相似度（字二連詞 Jaccard）≥0.6 但不一字不差 ＝ 🔎 疑似 II 類沿用，列出交主編。
//     - 新稿某字母與舊稿「別的字母」相似度 ≥0.6，且高於與同字母的相似度 ＝ 🔎 疑似換字母（⚠ 列出，需主編判）。
//     - 其他＝視為新立場（不擋）。
//  4. 「還沒辦法」格：新稿有 positions 欄、舊稿以關鍵詞猜得出該格時，兩者字母不同則 🔎 列出（舊稿格若屬沿用立場，不得換字母）。
//  5. 結束碼：有 ✗ 擋＝1，否則 0。
const fs = require('fs'), path = require('path');
const argv = process.argv.slice(2); const opt = { json: false, map: null, design: null, newOnly: false, files: [] };
for (let i = 0; i < argv.length; i++) { const a = argv[i]; if (a === '--json') opt.json = true; else if (a === '--map') opt.map = argv[++i]; else if (a === '--design') opt.design = argv[++i]; else if (a === '--new') opt.newOnly = true; else opt.files.push(a); }
if (opt.newOnly) opt.files.unshift(null);
if (opt.files.length < 2 || !opt.files[1]) { console.error('用法：node check-v2.cjs <舊稿.json> <新稿.json> [--map 對照.json] [--design 設計單] [--json]\n      node check-v2.cjs --new <新稿.json> [--design 設計單] [--json]'); process.exit(2); }
const load = p => JSON.parse(fs.readFileSync(path.resolve(p), 'utf8'));
const { checkNewChapter } = require('./newchapter.cjs');
const OLD = opt.files[0] ? load(opt.files[0]) : {}, NEW = load(opt.files[1]), MAP = opt.map ? load(opt.map) : {};
const K = ['A', 'B', 'C', 'D'];
const flat = s => String(s || '').replace(/\s+/g, '');
const bigrams = s => { const a = Array.from(flat(s).replace(/[，。、：；？！「」『』（）,.?!]/g, '')); const set = new Set(); for (let i = 0; i < a.length - 1; i++) set.add(a[i] + a[i + 1]); return set; };
const sim = (x, y) => { const a = bigrams(x), b = bigrams(y); if (!a.size || !b.size) return 0; let n = 0; a.forEach(g => { if (b.has(g)) n++; }); return n / (a.size + b.size - n); };
const opts = c => { const m = {}; (c.choices || []).forEach(x => m[x.k] = x.text); return m; };
const GUESS = /(還沒辦法|還沒停在|讀不下去|不確定|讀不懂|說不出|說不上來|還沒有|沒有特別|不知道)/;
const nyLetter = c => { if (c.positions) { const k = K.find(x => /還沒辦法/.test(c.positions[x] || '')); if (k) return k; } const o = opts(c); return K.find(x => GUESS.test(o[x] || '')) || null; };

const results = [];
for (const key of Object.keys(NEW).filter(k => NEW[k] && NEW[k].choices && OLD[k] && OLD[k].choices)) {
  const o = opts(OLD[key]), n = opts(NEW[key]), map = MAP[key] || NEW[key].stanceMap || null, items = [];
  const add = (level, msg) => items.push({ level, msg });
  if (map) {
    for (const X of K) {
      const m = map[X]; if (!m) { add('info', `舊 ${X}：設計單沒填對照`); continue; }
      if (m.drop) { add('info', `舊 ${X}：標為不沿用`); continue; }
      if (m.to !== X) { add('block', `✗ 舊 ${X} 立場標「沿用」卻改到新 ${m.to}（沿用的舊立場必須留在原字母）`); continue; }
      if (m.type === 'I') { if (flat(o[X]) === flat(n[X])) add('ok', `舊 ${X}＝新 ${X}：一字不差（Ⅰ）`); else add('block', `✗ 舊 ${X} 標 Ⅰ 類（一字不差），但新 ${X} 不同：「${n[X]}」 vs 舊「${o[X]}」`); }
      else add('review', `🔎 舊 ${X}→新 ${X}（Ⅱ 類）請主編判同義：舊「${o[X]}」／新「${n[X]}」`);
    }
  } else {
    for (const Y of K) {
      const sameExact = flat(o[Y]) === flat(n[Y]) && n[Y];
      if (sameExact) { add('ok', `${Y}：沿用且在原字母（一字不差）`); continue; }
      const moved = K.find(X => X !== Y && n[Y] && flat(o[X]) === flat(n[Y]));
      if (moved) { add('block', `✗ 新 ${Y} 的選項與舊 ${moved} 一字不差：立場從 ${moved} 被搬到 ${Y}（換字母）`); continue; }
      const sS = sim(o[Y], n[Y]); let best = null, bs = 0; K.forEach(X => { if (X !== Y) { const s = sim(o[X], n[Y]); if (s > bs) { bs = s; best = X; } } });
      if (bs >= 0.6 && bs > sS) add('review', `🔎 新 ${Y} 與舊 ${best} 很像（相似度 ${bs.toFixed(2)}，與舊 ${Y} 只有 ${sS.toFixed(2)}）：疑似換字母。新「${n[Y]}」／舊 ${best}「${o[best]}」`);
      else if (sS >= 0.6) add('review', `🔎 ${Y}：與舊稿相似度 ${sS.toFixed(2)} 但不一字不差，疑似 Ⅱ 類沿用，請主編判同義`);
      else add('info', `${Y}：視為新立場（與舊稿同字母相似度 ${sS.toFixed(2)}）`);
    }
  }
  const a = nyLetter(OLD[key]), b = nyLetter(NEW[key]);
  if (a && b && a !== b) add('review', `🔎 「還沒辦法」格：舊稿在 ${a}、新稿在 ${b}（若舊格屬沿用立場，不得換字母）`);
  const status = items.some(i => i.level === 'block') ? 'block' : items.some(i => i.level === 'review') ? 'review' : 'ok';
  results.push({ chapter: key, status, items });
}
const isChap = k => NEW[k] && typeof NEW[k] === 'object' && (NEW[k].chapter || NEW[k].guide);
const newChaps = Object.keys(NEW).filter(k => isChap(k) && !(OLD[k] && typeof OLD[k] === 'object' && (OLD[k].choices || OLD[k].interact || OLD[k].q || OLD[k].guide)));
newChaps.forEach(k => results.push(checkNewChapter(k, NEW[k], { jsonPath: opt.files[1], design: opt.design })));
const skipped = Object.keys(NEW).filter(k => NEW[k] && typeof NEW[k] === 'object' && !newChaps.includes(k) && !(NEW[k].choices && OLD[k] && OLD[k].choices));
if (opt.json) { console.log(JSON.stringify({ results, skipped }, null, 2)); } else {
  const L = [`══ check-v2：選項字母與立場（舊：${opt.files[0] ? path.basename(opt.files[0]) : '（無）'}　新：${path.basename(opt.files[1])}${opt.map ? '　對照：' + path.basename(opt.map) : '　無對照，自動偵測'}）══`, ''];
  results.forEach(r => { L.push(`【${r.chapter}】${r.mode === 'new' ? '〔新章模式〕' : ''}${{ block: '❌ 擋', review: '🔎 交主編', ok: '✅ 過' }[r.status]}`); r.items.forEach(i => L.push('  · ' + i.msg)); L.push(''); });
  const nOld = results.filter(r => r.mode !== 'new').length, nNew = results.filter(r => r.mode === 'new').length;
  L.push(`共 ${results.length} 章比對（舊稿比對 ${nOld} 章、新章模式 ${nNew} 章）：擋 ${results.filter(r => r.status === 'block').length}、交主編 ${results.filter(r => r.status === 'review').length}、過 ${results.filter(r => r.status === 'ok').length}。`);
  if (skipped.length) L.push(`略過（非四選一或舊稿沒有）：${skipped.join('、')}`);
  console.log(L.join('\n'));
}
process.exit(results.some(r => r.status === 'block') ? 1 : 0);
