#!/usr/bin/env node
// 防套句量測腳本（內容標準 3.0 第二版 §6.3 M1–M10）
// 用法：node measure.cjs <章節.json> [--compare <第二個.json>] [--ref <參照集.json>] [--json]
//   輸入格式：{ "NUM21": {chapter, guide, scene, q, choices, responses, reflection, interact, …}, … }（同 pilot/new-pilot.json）
// 只讀不寫、零外部套件、Node 18。⚠️ 只報告數字與命中句，不改任何內容檔；超門檻項與 M6 交主編逐條判定（§6.4）。
//
// ── 本腳本對規格的解讀（規格不夠清楚處，照最合理的讀法）──────────────────
//  1. N＝輸入檔章數；T(N)＝N≤8→2；9–14→3；≥15→ceil(N/5)。
//  2. 正規化（§6.2）：「」『』內換成〔經〕；第N節／N:M／N節 換成〔節〕；其他數字換成〔數〕；去空白與標點，句界。？！；保留供斷句。
//     〔經〕〔節〕〔數〕各算 1 字。M1/M3/M4 用正規化文字；M5/M6/M8 用原文（M6 先把引號內經文去掉，經文裡的「都」不是宣稱）。
//  3. 「玩家文字」欄位＝focus、scene、q、四選項、四則回應、reflection、reflectionTitle、interact 的 doneText/skipText/hint；
//     導讀 intro／outline／hard 與金句不進 M1–M4、M8（它們是章專屬內容）；M5、M6 掃全部欄位。互動 prompt 不計 M1、M4（規格明說）。
//  4. M1：focus/scene/q/reflection/doneText 取第一句前 6 字，按「欄」統計不同章的重複；回應取第一句前 4 字，
//     (a) 同章四則內 ≤2、(b) 全批回應同開頭 ≤T+1 則。
//  5. M2：回應與 doneText 的最後一句，以關鍵詞分型（優先序：指示句 > 不用做或許可 > 向神說話 > 邀請 > 帶走一個問題 > 經文觀察 > 承接後停 > 其他）。
//     分母＝回應＋doneText 總數；「任一型 ≤40%」排除「其他」與「經文觀察」不排除；「不用做或許可 ≤ ceil(N/2)」以「則」計。分型是關鍵詞近似，命中句全列，供主編覆核。
//  6. M3：每章把玩家文字（逐欄正規化、去標點，不跨欄）做子字串集合，找長度≥5、出現在≥3 章的子字串，只留「最長」（不被更長者涵蓋）。
//     過半字元是〔經〕〔節〕〔數〕的略過。長度≥8＝❌。「參照集≥5 章」：以輸入檔（＋--ref 檔）章數≥5 才提名。
//  7. M4：只看有 q 的章，最後一個問句（以？結尾）前 4＋後 4 字為句框。「排程相鄰兩天」以章號相鄰（NUM21、NUM22）近似，不查 SCHEDULE。
//     另列「前 4 字相同」為參考（不判定）。「與批次表指派的句型類別不符」需要設計表，本腳本不做（輸出註明）。
//  8. M5：詞庫照 §6.6；「第〔節〕」以 第\d+節 的正規式比對；同組「合計」用併集計次（同一處不重複算）；「各 ≤T」逐條。
//     「本標準全部〔示例〕句各≤1」不自動抽取（需人工維護，見 EXTRA_EXAMPLES 欄位）。「（選項開頭）老實說」只比選項開頭。
//  9. M6：宣稱詞全句列出（每句一條，附命中詞），不設門檻、狀態恆為「待主編核對」。
// 10. M7：「今天」出現在回應、doneText、reflection（默想）的次數合計 ≤N。
// 11. M8（v2.1）：可見率＝默想題或 doneText 有出口→1，否則＝帶出口回應格數÷4；每章 ≥1/2，只靠回應時至少一格不在「不足」位置（依 positions 標籤，無標籤用選項關鍵詞）；出口放默想題的章 ≤ceil(N×0.6)。形式 f＝替自己或替人代求（含「求神／求祂」）。向神說話出口＝回應／doneText／reflection（不含 intro/hard）中以「向神／跟神／對神／禱告／祢／在神面前…」等偵測；
//     光有「神」字不算（敘述經文會誤報）。形式 a–f 以關鍵詞近似，兜不上者歸 a。「形式≥3 種」＝全批合計；
//     「同一形式 ≤ceil(N×0.4)」以「有該形式的章數」計；同章 ≤2 則回應有出口；四則回應全有出口＝❌。互動章沒有四則回應，出口看 doneText／reflection。
// 12b. M2b：「還沒辦法」格那幾則回應的收尾，同型 ≤ceil(該格數÷2)。M9b：該格選項類型以章物件 notYetType 欄為準，沒有則關鍵詞猜（猜不到＝未分類，交主編）；每類 ≤ceil(該格數÷3)；該格句框（前4＋後4字）同批不得重複。
// 12. M9：用 positions 欄（值含「還沒辦法」）判定；沒有 positions 時以選項文字關鍵詞猜；猜不到者列為「未偵測」。每字母 ≤ ceil(M/3)，M＝四選一章數。
// 13. M10：預算＝intro 120、focus 40、scene 60、選項 24、回應 80、doneText 80、整章必看 600；有 budgetNote 時 intro/回應放寬到 180/110、
//     並把超標標為「有 budgetNote」（不算不過）。回應節數＝回應內不同節號（第N節、N:M、N節）個數，>1＝❌。
//     必看字數口徑與 docs/phase3/inventory/inventory.cjs 相同（見 seenChars）。
const fs = require('fs');
const path = require('path');

// ── 參數 ─────────────────────────────────────────
const argv = process.argv.slice(2);
const opt = { json: false, compare: null, ref: null, file: null };
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a === '--json') opt.json = true;
  else if (a === '--compare') opt.compare = argv[++i];
  else if (a === '--ref') opt.ref = argv[++i];
  else if (!opt.file) opt.file = a;
}
if (!opt.file) { console.error('用法：node measure.cjs <章節.json> [--compare <第二個.json>] [--ref <參照集.json>] [--json]'); process.exit(2); }

// ── 共用工具（字數口徑同 inventory.cjs；2026-12-20 起 len／fieldsOf／seenChars／安全句／出口宣告搬到 lib.cjs）──
const L_ = require('./lib.cjs');
const { len, txt, K, fieldsOf, seenChars, checkSafety, stripSafety, GOD, FORM_LABEL, checkDeclaredExits, declaredExits, godObject, CLAIM_RE, HEAVY_WORDS, mentions, singleMentions, extractQuotes } = L_;
const TOK = { 經: '\uE000', 節: '\uE001', 數: '\uE002' };
const TOKRE = /[\uE000-\uE002]/g;
const show = s => String(s).replace(/\uE000/g, '〔經〕').replace(/\uE001/g, '〔節〕').replace(/\uE002/g, '〔數〕');
const T = n => n <= 8 ? 2 : n <= 14 ? 3 : Math.ceil(n / 5);
const ceil = Math.ceil;
const chNum = k => { const m = String(k).match(/(\d+)$/); return m ? +m[1] : 0; };
const chBook = k => String(k).replace(/\d+$/, '');

// 正規化（§6.2）。句界 。？！； 保留，其餘標點與空白去掉。
const VERSE_RE = /第?\s*\d+(?:\s*[-–－~、,]\s*\d+)*\s*節|\d+\s*[:：]\s*\d+(?:\s*[-–－]\s*\d+)?|\d+\s*節/g;
function norm(s) {
  return txt(s)
    .replace(/「[^」]*」/g, TOK.經).replace(/『[^』]*』/g, TOK.經)
    .replace(VERSE_RE, TOK.節)
    .replace(/\d+/g, TOK.數)
    .replace(/[\s，、：,.:（）()「」『』“”"'‘’—－\-…·〔〕《》]/g, '');
}
const normFlat = s => norm(s).replace(/[。？！；]/g, '');
const sentencesN = s => norm(s).split(/(?<=[。？！；])/).map(x => x.trim()).filter(Boolean);   // 正規化後的句（保留句尾標點）
const sentencesRaw = s => txt(s).split(/(?<=[。？！；!?\n])/).map(x => x.trim()).filter(Boolean);
const firstN = (s, n) => Array.from(sentencesN(s)[0] || '').filter(c => !/[。？！；]/.test(c)).slice(0, n).join('');
const stripQuotes = s => txt(s).replace(/「[^」]*」/g, '〔經〕').replace(/『[^』]*』/g, '〔經〕');

// 玩家文字欄位清單（供 M3/M5…用）
const PLAYER = ['focus', 'scene', 'q', 'choiceA', 'choiceB', 'choiceC', 'choiceD', 'respA', 'respB', 'respC', 'respD', 'reflectionTitle', 'reflection', 'doneText', 'skipText', 'iaHint'];
const ALLF = ['intro', 'outline', 'hard', 'focus', 'scene', 'q', 'choiceA', 'choiceB', 'choiceC', 'choiceD', 'respA', 'respB', 'respC', 'respD', 'reflectionTitle', 'reflection', 'iaPrompt', 'iaItems', 'iaHint', 'doneText', 'skipText'];
const RESP_SLOTS = ['respA', 'respB', 'respC', 'respD'];

// ── 結果物件 ─────────────────────────────────────
// status：pass 過 / fail 不過 / review 待主編核對
const R = (id, name, threshold, status, value, lines, hits) => ({ id, name, threshold, status, value, lines: lines || [], hits: hits || [] });
const H = (ch, field, text, note) => ({ chapter: ch, field, text: show(text), note: note || '' });

// ── 詞庫（§6.6）──────────────────────────────────
// limit：'T'＝≤T(N)；'B'＝禁(0)；數字＝上限；group＝同組併集合計上限（'T+1'、數字）
const J = '第〔節〕';
const LEXICON = [
  { src: '舊產線', words: ['今日情境題聚焦在', '今天聚焦在' + J, '對自己說一句', '可以對自己說一句', '今天什麼都不用做', '今天，有沒有一', '問自己一個問題', '你有沒有過那種', '謝謝你這麼誠實'], limit: 'T' },
  { src: '舊產線', words: ['老實說'], limit: 'T', optionStartOnly: true },
  { src: '舊產線', words: ['你願不願意'], limit: 1 },
  { src: '舊產線', words: ['成熟的信仰', '這是一種成熟', '很成熟的理解', '你其實'], limit: 0 },
  { src: '3.0 第一版', words: ['讀到這裡，你停在哪', '停在哪', '哪一處讓你停下來', '哪一句最接近你', '你在哪個位置'], limit: 'T', group: 'T+1' },
  { src: '3.0 第一版', words: ['經文沒有', '這一章沒有', '經文沒有交代'], limit: 'T', note: '每次都要過 M6 核對' },
  { src: '3.0 第一版', words: ['今天不用', '今天不必', '讀過就好', '就算讀了', '先放著也可以', '就夠了'], limit: 'T' },
  { src: '3.0 第一版', words: ['只讀' + J, '只看' + J, '只抓' + J, '讀到這裡就好'], limit: 0 },
  { src: '3.0 第一版', words: ['不代表你不夠'], limit: 0 },
  { src: '主編替換句', words: ['可以只寫一個詞', '寫不出來也可以', '也可以不寫'], limit: 'T', group: 2, groupOnly: true },
  { src: '邀請語', words: ['如果想'], limit: 'N' },
];
const EXTRA_EXAMPLES = [];   // 〔示例〕句人工補充處（各 ≤1）；本腳本不自動從標準文件抽取
const toRe = w => new RegExp(w.replace(J, '第\\s*\\d+(?:\\s*[-–－~、,]\\s*\\d+)*\\s*節').replace(/[.*+?^$()|[\]\\{}]/g, m => m).replace(/，/g, '[，,]?'));
// 注意：toRe 只特別處理「第〔節〕」，其餘都是純字串（已去除正規式特殊字元的風險：詞庫無特殊字元）。

// ── 量測主體 ─────────────────────────────────────
function measure(data, refData) {
  const keys = Object.keys(data).filter(k => data[k] && typeof data[k] === 'object' && (data[k].chapter || data[k].guide)).sort((a, b) => chBook(a).localeCompare(chBook(b)) || chNum(a) - chNum(b));
  const N = keys.length, TN = T(N);
  const F = {}; keys.forEach(k => F[k] = fieldsOf(data[k]));
  const out = [];
  const isMC = k => !!(data[k].q && data[k].choices);

  // 收尾分型（M2）
  const END = [
    ['指示句', /(只讀|只看|只抓|先看|先讀|讀到這裡就好|讀到這裡|讀過就好)/],
    ['不用做或許可', /(不用|不必|可以不|不要緊|沒關係|也可以|可以先不|先放著|就夠了|沒有關係|不想.*也行)/],
    ['向神說話', /(向神|跟神|對神|禱告|祢|向主|跟主|對主|神面前|向他說|對祂說|跟祂說|告訴神|求神|向祂)/],
    ['邀請', /(如果想|想的話|有興趣)/],
    ['帶走一個問題', /[？?]|(問自己|想一想|想想)/],
    ['經文觀察', /[\uE000\uE001]|經文|寫著|寫的是|寫下|記著|記下|經上/],
    ['承接後停', /(很多人|不只你|難怪|可以理解|辛苦|沒錯|是這樣|人之常情|不容易|真的很|你不是)/],
  ];
  const endType = s => { const n = norm(s); const last = (n.split(/(?<=[。？！；])/).map(x => x.trim()).filter(Boolean).pop()) || ''; const t = END.find(([, re]) => re.test(last)); return { type: t ? t[0] : '其他', last }; };

  // 「還沒辦法」格（M2b、M8、M9 共用）：優先 positions 欄（值含「還沒辦法」），否則以選項關鍵詞猜
  const GUESS = /(還沒辦法|還沒停在|讀不下去|不確定|讀不懂|說不出|說不上來|還沒有|沒有特別|不知道)/;
  const INSUFF = /(還沒辦法|做不到|害怕|沒力氣|快沒力|不夠|讀不下去|不確定|讀不懂|不敢|太累|撐不)/;   // 「不足」位置（P3-1：還沒辦法、做不到、害怕、快沒力氣、覺得自己不夠）
  const ny = {};
  keys.filter(isMC).forEach(k => { let at = null, how = ''; const pos = data[k].positions; if (pos) { at = K.find(x => /還沒辦法/.test(txt(pos[x]))); how = 'positions'; } if (!at) { at = K.find(x => GUESS.test(F[k]['choice' + x])); how = '選項文字關鍵詞'; } ny[k] = at ? { letter: at, how } : null; });
  const insuff = (k, x) => { const pos = data[k].positions; if (pos && pos[x]) return /(還沒辦法|不足|做不到|害怕|快沒力氣|不夠)/.test(txt(pos[x])); return INSUFF.test(F[k]['choice' + x]); };

  // M1 開頭重複
  {
    const lines = [], hits = []; let bad = 0;
    for (const fld of ['focus', 'scene', 'q', 'reflection', 'doneText']) {
      const m = {}; keys.forEach(k => { const p = firstN(F[k][fld], 6); if (p.length >= 6) (m[p] = m[p] || []).push(k); });
      for (const [p, ks] of Object.entries(m)) if (ks.length > 1) { const over = ks.length > TN; if (over) bad++; lines.push(`${fld} 前6字「${show(p)}」× ${ks.length} 章（${ks.join('、')}）${over ? ' ❌ 超過 T=' + TN : ''}`); ks.forEach(k => hits.push(H(k, fld, F[k][fld].slice(0, 30)))); }
    }
    const rm = {};
    keys.forEach(k => { const per = {}; RESP_SLOTS.forEach(sl => { const p = firstN(F[k][sl], 4); if (p.length >= 4) { per[p] = (per[p] || 0) + 1; (rm[p] = rm[p] || []).push(k + '.' + sl.slice(-1)); } }); for (const [p, n] of Object.entries(per)) if (n > 2) { bad++; lines.push(`${k} 同章回應前4字「${show(p)}」× ${n} 則 ❌（>2）`); } });
    for (const [p, ls] of Object.entries(rm)) if (ls.length > 1) { const over = ls.length > TN + 1; if (over) bad++; lines.push(`回應 前4字「${show(p)}」全批 ${ls.length} 則（${ls.join('、')}）${over ? ' ❌ 超過 T+1=' + (TN + 1) : ''}`); }
    out.push(R('M1', '開頭重複', `同欄同開頭 ≤${TN} 章；同章回應 ≤2；全批回應同開頭 ≤${TN + 1} 則`, bad ? 'fail' : 'pass', bad + ' 項超標', lines, hits));
  }

  // M2 收尾型態
  {
    const items = [];
    keys.forEach(k => { RESP_SLOTS.concat(['doneText']).forEach(sl => { if (F[k][sl]) { const e = endType(F[k][sl]); items.push({ k, sl, ...e, raw: sentencesRaw(F[k][sl]).pop() || '' }); } }); });
    const cnt = {}; items.forEach(i => cnt[i.type] = (cnt[i.type] || 0) + 1);
    const total = items.length, lines = [], hits = []; let bad = 0;
    lines.push('分布：' + Object.entries(cnt).map(([t, n]) => `${t} ${n}（${total ? Math.round(n / total * 100) : 0}%）`).join('、') + `（共 ${total} 則）`);
    for (const [t, n] of Object.entries(cnt)) if (t !== '其他' && n / total > 0.4) { bad++; lines.push(`❌ 「${t}」占 ${Math.round(n / total * 100)}% > 40%`); }
    if (cnt['指示句']) { bad++; lines.push(`❌ 指示句型 ${cnt['指示句']} 則（門檻＝0）`); }
    if ((cnt['不用做或許可'] || 0) > ceil(N / 2)) { bad++; lines.push(`❌ 不用做或許可 ${cnt['不用做或許可']} 則 > ceil(N/2)=${ceil(N / 2)}`); }
    keys.forEach(k => { const c = {}; items.filter(i => i.k === k && i.sl.startsWith('resp')).forEach(i => c[i.type] = (c[i.type] || 0) + 1); for (const [t, n] of Object.entries(c)) if (n > 2 && t !== '其他') { bad++; lines.push(`❌ ${k} 同章 ${n} 則「${t}」`); } });
    items.filter(i => i.type === '指示句' || i.type === '不用做或許可').forEach(i => hits.push(H(i.k, i.sl, i.raw, i.type)));
    out.push(R('M2', '收尾型態', '任一型 ≤40%；同章 ≤2 則同型；指示句＝0；不用做或許可 ≤ ceil(N/2)', bad ? 'fail' : 'pass', bad + ' 項超標', lines, hits));
    // M2b：「還沒辦法」格那幾則回應的收尾，同批同型 ≤ ceil(該格數/2)
    const l2 = [], h2 = []; let b2 = 0; const ty = {}; let nyN = 0;
    items.forEach(i => { const a = ny[i.k]; if (a && i.sl === 'resp' + a.letter) { nyN++; (ty[i.type] = ty[i.type] || []).push(i); h2.push(H(i.k, i.sl, i.raw, i.type)); } });
    const cap2 = ceil(nyN / 2);
    for (const [t, ar] of Object.entries(ty)) { const over = ar.length > cap2; if (over) b2++; l2.push(`「${t}」× ${ar.length}（${ar.map(i => i.k).join('、')}）${over ? ' ❌ > ceil(' + nyN + '/2)=' + cap2 : ''}`); }
    if (!nyN) l2.push('沒有偵測到「還沒辦法」格（互動章沒有）');
    out.push(R('M2b', '「還沒辦法」格收尾輪替', `同型 ≤ ceil(該格數÷2)=${cap2}（該格 ${nyN} 則）`, b2 ? 'fail' : 'pass', b2 + ' 項超標', l2, h2));
  }

  // M3 重複片語
  {
    const all = Object.assign({}, data); if (refData) Object.keys(refData).forEach(k => { if (!all[k]) all[k] = refData[k]; });
    const mk = Object.keys(all).filter(k => all[k] && typeof all[k] === 'object' && (all[k].chapter || all[k].guide)), refN = mk.length;
    const segs = {}; mk.forEach(k => { const f = fieldsOf(all[k]); segs[k] = PLAYER.map(fl => normFlat(f[fl])).filter(s => s.length >= 5); });
    const MAXL = 40; const qual = {};   // L → Map(sub → Set(ch))
    for (let L = 5; L <= MAXL; L++) {
      const m = new Map();
      for (const k of mk) { const seen = new Set(); for (const s of segs[k]) { const a = Array.from(s); for (let i = 0; i + L <= a.length; i++) { const sub = a.slice(i, i + L).join(''); if (seen.has(sub)) continue; seen.add(sub); let st = m.get(sub); if (!st) m.set(sub, st = new Set()); st.add(k); } } }
      const q = new Map(); for (const [sub, st] of m) if (st.size >= 3) q.set(sub, st); qual[L] = q; if (!q.size) break;
    }
    const res = [];
    for (const L of Object.keys(qual).map(Number)) for (const [sub, st] of qual[L]) {
      const longer = qual[L + 1]; if (longer) { let cover = false; for (const [s2] of longer) if (s2.startsWith(sub) || s2.endsWith(sub)) { cover = true; break; } if (cover) continue; }
      const toks = (sub.match(TOKRE) || []).length; if (toks * 2 >= Array.from(sub).length) continue;
      res.push({ sub, L, chs: [...st].sort() });
    }
    res.sort((a, b) => b.L - a.L); const lines = [], hits = []; let bad = 0;
    res.forEach(r => { const inBatch = r.chs.filter(k => data[k]); if (inBatch.length < 3 && !(refData && r.chs.length >= 3)) return; const fail = r.L >= 8 && inBatch.length >= 3; if (fail) bad++; const nom = refN >= 5 && r.chs.length >= 5 ? '；→ 提名進監測詞庫' : ''; lines.push(`「${show(r.sub)}」（${r.L} 字）× ${r.chs.length} 章（${r.chs.join('、')}）${fail ? ' ❌' : ''}${nom}`); inBatch.forEach(k => { const f = fieldsOf(data[k]); const fl = PLAYER.find(x => normFlat(f[x]).includes(r.sub)); if (fl) hits.push(H(k, fl, f[fl].slice(0, 40), '含重複片語')); }); });
    if (!lines.length) lines.push('沒有長度 ≥5 且出現在 ≥3 章的重複片語');
    out.push(R('M3', '重複片語', '≥5 字且 ≥3 章全列；≥8 字且 ≥3 章＝❌', bad ? 'fail' : 'pass', `${res.length} 組（❌ ${bad}）`, lines, hits));
  }

  // M4 題目句框
  {
    const lines = [], hits = []; let bad = 0; const frames = {}, fronts = {}, prev = {};
    const mc = keys.filter(isMC);
    mc.forEach(k => { const qs = sentencesN(F[k].q).filter(s => /？$/.test(s)); const lastQ = qs.pop() || sentencesN(F[k].q).pop() || ''; const a = Array.from(lastQ.replace(/[。？！；]/g, '')); const frame = a.length >= 8 ? a.slice(0, 4).join('') + '…' + a.slice(-4).join('') : a.join(''); prev[k] = frame; (frames[frame] = frames[frame] || []).push(k); const fr = a.slice(0, 4).join(''); (fronts[fr] = fronts[fr] || []).push(k); });
    for (const [fr, ks] of Object.entries(frames)) if (ks.length > 1) { const over = ks.length > TN; if (over) bad++; lines.push(`句框「${show(fr)}」× ${ks.length}（${ks.join('、')}）${over ? ' ❌' : ''}`); }
    for (let i = 1; i < mc.length; i++) if (prev[mc[i]] === prev[mc[i - 1]] && chBook(mc[i]) === chBook(mc[i - 1]) && chNum(mc[i]) - chNum(mc[i - 1]) === 1) { bad++; lines.push(`❌ 相鄰兩天同句框：${mc[i - 1]}、${mc[i]}`); }
    for (const [fr, ks] of Object.entries(fronts)) if (ks.length >= 3) lines.push(`（參考）最後一問前 4 字「${show(fr)}」× ${ks.length}（${ks.join('、')}）`);
    mc.forEach(k => { const re = /(你停在哪|停在哪|哪一處讓你停下來|哪一句最接近你|你在哪個位置)/; const m = F[k].q.match(re); if (m) hits.push(H(k, 'q', F[k].q, '監測詞庫題目句型「' + m[1] + '」')); });
    if (hits.length) lines.push(`監測詞庫題目句型命中 ${hits.length} 章（詳見命中句；計次與門檻見 M5）`);
    lines.push(`（未做）與批次設計表指派的句型類別比對：需設計表，本腳本略；四選一章 ${mc.length} 章，互動章不計。`);
    out.push(R('M4', '題目句框', `同批同句框 ≤${TN}；相鄰兩天不得同框`, bad ? 'fail' : 'pass', `${mc.length} 章四選一；${bad} 項超標`, lines, hits));
  }

  // M5 監測詞庫
  {
    const lines = [], hits = []; let bad = 0;
    const scan = (re, onlyOptStart) => { const found = []; keys.forEach(k => ALLF.forEach(fl => { const t = F[k][fl]; if (!t) return; if (onlyOptStart) { if (/^choice/.test(fl) && /^[「『（(\s]*老實說/.test(t)) found.push({ k, fl, t, idx: 0 }); return; } const g = new RegExp(re.source, 'g'); let m; while ((m = g.exec(t))) { found.push({ k, fl, t, idx: m.index, end: m.index + m[0].length, w: m[0] }); if (m[0].length === 0) g.lastIndex++; } })); return found; };
    const ctx = h => { const ss = sentencesRaw(h.t); const s = ss.find(x => h.w ? x.includes(h.w) : true) || h.t; return s.length > 70 ? s.slice(0, 70) + '…' : s; };
    for (const ent of LEXICON) {
      const lim = ent.limit === 'T' ? TN : ent.limit === 'N' ? N : ent.limit;
      const per = ent.words.map(w => ({ w, f: scan(toRe(w), ent.optionStartOnly) }));
      if (!ent.groupOnly) per.forEach(({ w, f }) => { if (!f.length) return; const over = f.length > lim; if (over) bad++; lines.push(`〔${ent.src}〕「${w}」× ${f.length}（上限 ${lim === 0 ? '禁(0)' : lim}）${over ? ' ❌' : ''}${ent.note ? '｜' + ent.note : ''}`); f.forEach(h => hits.push(H(h.k, h.fl, ctx(h), w))); });
      if (ent.group) {
        const gl = ent.group === 'T+1' ? TN + 1 : ent.group; const re = new RegExp(ent.words.map(w => toRe(w).source).sort((a, b) => b.length - a.length).join('|'), 'g');
        let tot = 0; const gh = []; keys.forEach(k => ALLF.forEach(fl => { const t = F[k][fl]; let m; const g = new RegExp(re.source, 'g'); while (t && (m = g.exec(t))) { tot++; gh.push({ k, fl, t, w: m[0] }); } }));
        if (tot) { const over = tot > gl; if (over) bad++; lines.push(`〔組合計〕${ent.words.slice(0, 3).join('／')}… 共 ${tot} 處（上限 ${gl}）${over ? ' ❌' : ''}`); if (ent.groupOnly) gh.forEach(h => hits.push(H(h.k, h.fl, ctx(h), h.w))); }
      }
    }
    EXTRA_EXAMPLES.forEach(w => { const f = scan(new RegExp(w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))); if (f.length > 1) { bad++; lines.push(`示例句「${w}」× ${f.length} ❌（上限 1）`); } });
    if (!lines.length) lines.push('沒有命中任何監測詞');
    lines.push('（未做）「本標準全部〔示例〕句各 ≤1」不自動抽取，可填入檔頭 EXTRA_EXAMPLES。');
    out.push(R('M5', '監測詞庫命中', '禁＝0；≤1；其餘 ≤T(N)=' + TN, bad ? 'fail' : 'pass', bad + ' 項超標', lines, hits));
  }

  // M6 宣稱候選（2026-12-20：詞表補範圍與位置詞；每句列出句中標的節號，交主編核範圍）
  {
    const hits = []; const lines = [];
    keys.forEach(k => ALLF.forEach(fl => {
      const pieces = fl === 'outline' ? ((data[k].guide || {}).outline || []).map(o => ({ t: txt(o.text), nodes: txt(o.nodes) })) : [{ t: F[k][fl], nodes: '' }];
      pieces.forEach(p => {
        if (!p.t) return;
        sentencesRaw(stripQuotes(p.t)).forEach(s => {
          const ws = [...new Set([...s.matchAll(CLAIM_RE)].map(m => m[0]))];
          if (!ws.length) return;
          const tg = mentions(s).map(m => m.text.trim());
          const tgt = tg.length ? tg.join('、') : (p.nodes ? p.nodes + '（所在段落）' : '');
          hits.push(H(k, fl, s, ws.join('、') + (tgt ? '｜標的：' + tgt : '')));
        });
      });
    }));
    lines.push(`共 ${hits.length} 句（${new Set(hits.map(h => h.chapter)).size} 章），每句都要有主編「成立／不成立（反例節號）」結論；已略去「」內經文。2026-12-20 起詞表含範圍與位置詞（這一帶、那裡、同一段、夾在、接在…後面、往前幾節、沒有說、推不出、先前、一帶），每句附「標的」節號（句中節號；沒有就用該段落的節範圍）。⚠ 啟發式，只是提醒。`);
    out.push(R('M6', '宣稱候選', '不設門檻，100% 交主編核對', 'review', hits.length + ' 句待核對', lines, hits));
  }

  // M6b 重話候選（2026-12-20）：章內每節原文含重話詞（HEAVY_WORDS）＝候選節；列出「必看層沒有出現（引文或單點節號）」者
  // 必看層＝金句、intro（扣已登記安全句：安全句只指向某節，不算呈現）、focus、scene、q、選項、回應、默想、互動各欄。outline／hard 不算。
  // 「出現」＝①「」引文經 scripture-strict.judge 判定落在該節，或 ②單點節號（「15 節」；範圍如「8–19 節」不算）。⚠ 只是交主編的提醒清單，不是自動判錯。
  {
    const lines = [], skipped = []; const S = L_.strict(); let tot = 0, miss = 0;
    keys.forEach(k => {
      const kk = L_.chapterKey(k), pg = kk && L_.pages(kk.code, kk.ch);
      if (!S || !pg || !pg.idOk) { skipped.push(k); return; }
      const c = data[k], g = c.guide || {}, ia = c.interact || {};
      const seen = [['guide.intro', g.intro], ['guide.focus', g.focus], ['verse', c.verse], ['scene', c.scene], ['q', c.q], ['reflectionTitle', c.reflectionTitle], ['reflection', c.reflection],
        ['interact.prompt', ia.prompt], ['interact.hint', ia.hint], ['interact.doneText', ia.doneText], ['interact.skipText', ia.skipText]];
      (c.choices || []).forEach(x => seen.push(['choices', x.text])); K.forEach(x => seen.push(['responses', (c.responses || {})[x]]));
      (ia.items || []).forEach(x => seen.push(['interact.items', x.text])); (ia.pairs || []).forEach(x => { seen.push(['interact.pairs', x.l]); seen.push(['interact.pairs', x.r]); }); (ia.sides || []).forEach(x => seen.push(['interact.sides', x.text]));
      const presented = new Set();
      seen.forEach(([p, t]) => {
        if (!t) return; const tx = p === 'guide.intro' ? stripSafety(c, p, t) : String(t);
        singleMentions(tx).forEach(n => presented.add(n));
        extractQuotes(tx).forEach(qt => { if (len(qt.q) < 2) return; const r = S.judge(L_.pages, kk.code, kk.ch, qt.q, null); if (r.found && L_.judgeOK(r.verdict)) r.found.nums.forEach(n => presented.add(n)); });
      });
      const cand = []; pg.units.forEach(u => { const ws = HEAVY_WORDS.filter(w => u.text.includes(w)); if (ws.length) cand.push({ nums: u.nums, ws }); });
      const missing = cand.filter(x => !x.nums.some(n => presented.has(n)));
      tot += cand.length; miss += missing.length;
      lines.push(`${k}：重話候選 ${cand.length} 節；必看層沒出現 ${missing.length} 節` + (missing.length ? '：' + missing.map(x => `${kk.ch}:${x.nums[0]}${x.nums.length > 1 ? '-' + x.nums[x.nums.length - 1] : ''}〔${x.ws.join('、')}〕`).join('、') : ''));
    });
    if (skipped.length) lines.push(`（略過 ${skipped.join('、')}：沒有 CUNP1 章頁快取 ${L_.CACHE_DIR} 或 scripture-strict.js 載入失敗；不上網補抓）`);
    lines.push(`詞表（可在 lib.cjs HEAVY_WORDS 擴充）：${HEAVY_WORDS.join('、')}。`);
    out.push(R('M6b', '重話候選（必看層有沒有出現）', '不設門檻，交主編判「該不該進必看層」', 'review', `${tot} 節候選；${miss} 節必看層沒出現`, lines, []));
  }

  // M7 「今天」密度
  {
    const hits = []; let n = 0;
    keys.forEach(k => RESP_SLOTS.concat(['doneText', 'reflection']).forEach(fl => { const t = F[k][fl]; const c = (t.match(/今天/g) || []).length; if (c) { n += c; hits.push(H(k, fl, sentencesRaw(t).filter(s => s.includes('今天')).join('　'), `今天×${c}`)); } }));
    out.push(R('M7', '「今天」密度', `回應＋doneText＋默想合計 ≤N=${N}`, n > N ? 'fail' : 'pass', `${n} 次（${N} 章，平均 ${(n / N).toFixed(1)}）`, [], hits));
  }

  // M8 出口分布與可見率（標準 v2.1：P3-1、P3-6）
  {
    const FORM = [
      ['f 代求（替自己或替人）', /(替|為).{0,12}(禱告|代求|求)|代求|(求神|求祂|求主)/],
      ['e 寫給神', /寫給神|寫給祂|寫下.{0,8}給神|可以寫給/],
      ['d 安靜', /(安靜|靜靜|不用說什麼|不必說什麼|坐一下|默默)/],
      ['c 帶問題到神面前', /(帶到神面前|帶給神|問神|帶到祂面前|帶一個問題|把這個問題)/],
      ['b 借經文向神說', /(用這一句|這一節|這句|\uE000).{0,12}(向神|跟神|對神|禱告)|(向神|跟神|對神|禱告).{0,12}(這一節|這句|\uE000)/],
      ['a 照著說的一句話', /./],
    ];
    const lines = [], hits = []; let bad = 0; const formCh = {}, forms = new Set(); let reflCh = 0;
    const hasExit = t => !!t && GOD.test(t);
    keys.forEach(k => {
      const c = data[k], dx = declaredExits(c);
      const ex = [];
      if (dx.declared) {
        // 2026-12-20：有 _meta.exit／_meta.exits 宣告就以宣告為準（形式不靠關鍵詞猜）；工具只驗「欄位有字、有向神的對象」
        checkDeclaredExits(c).forEach(e => {
          if (!e.hasText) { bad++; lines.push(`❌ ${k}.${e.field} 宣告有出口，但欄位是空的`); return; }
          if (!e.god.ok) { bad++; lines.push(`❌ ${k}.${e.field} 宣告有出口（形式 ${e.form || '未標'}），但沒有向神的對象（沒有向神／禱告／祢等詞，也沒有點到金句字句）`); return; }
          ex.push({ sl: e.field, form: FORM_LABEL[e.form] || '未標形式', via: e.god.via, declared: true });
        });
      } else {
        RESP_SLOTS.concat(['doneText', 'skipText', 'reflection']).forEach(sl => { const t = F[k][sl]; if (hasExit(t)) { const form = FORM.find(([, re]) => re.test(norm(t)))[0]; ex.push({ sl, form }); } });
      }
      const inRefl = ex.some(e => e.sl === 'reflection'), inDone = ex.some(e => e.sl === 'doneText'), inSkip = ex.some(e => e.sl === 'skipText');
      const respEx = ex.filter(e => e.sl.startsWith('resp')), nResp = respEx.length;
      // §6.3：默想題有出口＝1；doneText 有出口且 skipText 也有＝1；只有 doneText（或只有 skipText）＝「完成互動者 1」另列，不能直接給 1；否則＝帶出口回應格數÷4
      const vis = (inRefl || (inDone && inSkip)) ? 1 : nResp / 4;
      if (inRefl) reflCh++;
      let msg = `${k}：可見率 ${vis}（${inRefl ? '默想題' : inDone && inSkip ? 'doneText＋skipText' : nResp ? '回應 ' + respEx.map(e => e.sl.slice(-1)).join('、') : '無'}）${dx.declared ? '〔依宣告〕' : ''}`;
      if (inDone !== inSkip && !inRefl) msg += `；${inDone ? '完成互動者 1（只有 doneText 有出口，skipText 沒有；跳過的人看不到）' : '只有 skipText 有出口'}，不能直接給 1`;
      if (vis < 0.5) { bad++; msg += ' ❌ <1/2'; }
      else if (vis < 1) { const okCell = respEx.some(e => !insuff(k, e.sl.slice(-1))); if (!okCell) { bad++; msg += ' ❌ 只掛在「不足」位置'; } }
      lines.push(msg);
      const fs_ = [...new Set(ex.map(e => e.form))]; fs_.forEach(f => { forms.add(f); (formCh[f] = formCh[f] || new Set()).add(k); });
      if (nResp > 2) { bad++; lines.push(`❌ ${k} 有 ${nResp} 則回應帶出口（≤2）`); }
      if (nResp === 4) { bad++; lines.push(`❌ ${k} 四則回應全帶出口`); }
      ex.forEach(e => hits.push(H(k, e.sl, sentencesRaw(F[k][e.sl]).find(s => GOD.test(s)) || F[k][e.sl].slice(0, 40), e.form + (e.via ? '｜對象：' + e.via : ''))));
    });
    const capR = ceil(N * 0.6); if (reflCh > capR) { bad++; lines.push(`❌ 出口在默想題的章 ${reflCh} > ceil(N×0.6)=${capR}`); } else lines.push(`出口在默想題的章 ${reflCh}（上限 ${capR}）`);
    if (forms.size < 3) { bad++; lines.push(`❌ 全批只偵測到 ${forms.size} 種形式（≥3）：${[...forms].join('、') || '無'}`); }
    const cap = ceil(N * 0.4); for (const [f, st] of Object.entries(formCh)) { if (st.size > cap) { bad++; lines.push(`❌ 形式「${f}」出現在 ${st.size} 章 > ceil(N×0.4)=${cap}`); } else lines.push(`形式「${f}」${st.size} 章（上限 ${cap}）`); }
    lines.push('註：有 _meta.exit／_meta.exits 宣告的章，形式依宣告、工具只驗有沒有出口與向神的對象（GOD 詞或點到金句字句，啟發式）；沒宣告的章仍以關鍵詞近似偵測、兜不上 b–f 者歸 a，請主編覆核。M8 已掃 skipText（2026-12-20）。「不足」位置依 positions 標籤，無標籤時以選項文字關鍵詞猜。');
    out.push(R('M8', '出口分布與可見率', `每章可見率 ≥1/2；只靠回應時一格不在「不足」位置；形式 ≥3；同形式 ≤${cap} 章；同章回應 ≤2；不得四格全有；出口在默想題的章 ≤${capR}`, bad ? 'fail' : 'pass', `${bad} 項超標；形式 ${forms.size} 種`, lines, hits));
  }

  // M9 「還沒辦法」格位置與類型（含 M9b）
  {
    const mc = keys.filter(isMC), lines = [], hits = []; const cnt = { A: 0, B: 0, C: 0, D: 0 }; let undetected = 0, bad = 0;
    mc.forEach(k => { const a = ny[k]; if (a) { cnt[a.letter]++; hits.push(H(k, 'choice' + a.letter, F[k]['choice' + a.letter], a.how)); } else { undetected++; lines.push(`${k} 未偵測到「還沒辦法」格（沒有 positions 且關鍵詞沒命中）`); } });
    const cap = ceil(mc.length / 3); K.forEach(x => { if (cnt[x] > cap) { bad++; lines.push(`❌ 字母 ${x} × ${cnt[x]} > ceil(${mc.length}/3)=${cap}`); } });
    lines.unshift(`分布：A ${cnt.A}、B ${cnt.B}、C ${cnt.C}、D ${cnt.D}；未偵測 ${undetected}`);
    // M9b：類型（設計單標籤 notYetType 優先；否則關鍵詞猜）與句框
    const TYPES = [['讀不懂', /(讀不懂|看不懂|不懂|繞|搞不清)/], ['讀不下去', /(讀不下去|太長|太多|數字|名單|份量|讀到一半|只剩)/], ['不確定', /(不確定|離我|跟我|我在哪|不知道)/], ['還沒想過或做不到', /(還沒想過|沒想過|做不到|不敢|還沒辦法)/]];
    const tmap = {}, fmap = {}; let nyN = 0;
    mc.forEach(k => { const a = ny[k]; if (!a) return; nyN++; const txtc = F[k]['choice' + a.letter]; const tag = txt(data[k].notYetType); const t = tag || (TYPES.find(([, re]) => re.test(txtc)) || ['未分類'])[0]; (tmap[t] = tmap[t] || []).push(k); const aa = Array.from(normFlat(txtc)); const fr = aa.length >= 8 ? aa.slice(0, 4).join('') + '…' + aa.slice(-4).join('') : aa.join(''); (fmap[fr] = fmap[fr] || []).push(k); });
    const capT = ceil(nyN / 3);
    for (const [t, ks] of Object.entries(tmap)) { const over = t !== '未分類' && ks.length > capT; if (over) bad++; lines.push(`〔M9b〕類型「${t}」× ${ks.length}（${ks.join('、')}）${over ? ' ❌ > ceil(' + nyN + '/3)=' + capT : ''}${t === '未分類' ? '（請主編以設計單標籤判）' : ''}`); }
    for (const [fr, ks] of Object.entries(fmap)) if (ks.length > 1) { bad++; lines.push(`❌ 〔M9b〕「還沒辦法」格同句框「${show(fr)}」× ${ks.length}（${ks.join('、')}）`); }
    lines.push('（未做）與批次表指派不符者：需設計表；類型可在章物件加 notYetType 欄覆蓋關鍵詞猜測。');
    out.push(R('M9', '「還沒辦法」格位置與類型', `字母 ≤ ceil(四選一章數÷3)=${cap}；類型 ≤ ceil(該格數÷3)=${capT}；同句框 0`, bad ? 'fail' : (undetected ? 'review' : 'pass'), `${mc.length} 章四選一；${bad} 項超標`, lines, hits));
  }

  // M10 字量與節數
  {
    const lines = [], hits = []; let bad = 0;
    keys.forEach(k => {
      const c = data[k], f = F[k], bn = !!txt(c.budgetNote).trim(); const over = [];
      const sf = checkSafety(c), safeIntro = sf.byField.intro || 0;   // 安全句（_meta.safety）不計字量（P4-3）；登記找不到＝報錯
      sf.errors.forEach(e => { bad++; lines.push(`❌ ${k}：${e}`); });
      if (sf.items.length) { const okI = sf.items.filter(x => x.found); lines.push(`${k}：安全句 ${okI.reduce((a, x) => a + x.chars, 0)} 字（登記 ${sf.items.length} 句；其中 intro ${safeIntro} 字，已從 intro 字數與必看合計扣除；其他欄只列出不影響預算）；intro 本文 ${len(f.intro) - safeIntro}（含安全句共 ${len(f.intro)}）`); }
      const chk = (fl, label, limit, wide) => { const n = len(f[fl]) - (fl === 'intro' ? safeIntro : 0); if (!f[fl]) return; const lim = bn && wide ? wide : limit; if (n > lim) over.push(`${label} ${n}>${lim}`); else if (bn && wide && n > limit) over.push(`${label} ${n}>${limit}（有 budgetNote，放寬至 ${wide}）`); };
      chk('intro', 'intro', 120, 180); chk('focus', 'focus', 40); chk('scene', 'scene', 60);
      K.forEach(x => chk('choice' + x, '選項' + x, 24)); K.forEach(x => chk('resp' + x, '回應' + x, 80, 110)); chk('doneText', 'doneText', 80);
      const sc = seenChars(c); if (sc.max > 600) over.push(`必看 ${sc.max}（均 ${sc.avg}）>600`);
      if (over.length) { const unexcused = over.filter(o => !/有 budgetNote/.test(o)); if (unexcused.length) bad++; lines.push(`${k}${bn ? '〔有 budgetNote〕' : ''}：${over.join('；')}`); }
      RESP_SLOTS.forEach(sl => { const t = F[k][sl]; if (!t) return; const refs = new Set(); for (const m of t.matchAll(/第\s*(\d+)(?:\s*[-–－~、]\s*\d+)*\s*節|(\d+)\s*[:：]\s*(\d+)|(\d+)\s*節/g)) refs.add(m[1] || (m[2] != null ? m[2] + ':' + m[3] : m[4])); if (refs.size > 1) { bad++; hits.push(H(k, sl, t.slice(0, 50), `節號 ${refs.size} 處：${[...refs].join('、')} ❌`)); } });
    });
    const seen = keys.map(k => { const sc = seenChars(data[k]); return `${k} ${sc.max}` + (sc.safety ? `（已扣安全句 ${sc.safety}）` : ''); }).join('、');
    lines.push('必看字數（最長那則回應計）：' + seen);
    out.push(R('M10', '字量與節數', '超預算且無 budgetNote＝列出；回應節數 >1＝❌', bad ? 'fail' : 'pass', `${bad} 項超標`, lines, hits));
  }
  return { N, T: TN, chapters: keys, metrics: out };
}

// ── 輸出 ─────────────────────────────────────────
const ST = { pass: '✅ 過', fail: '❌ 不過', review: '🔎 待主編核對' };
function render(label, r) {
  const L = [`══ ${label} ══`, `章數 N=${r.N}（${r.chapters.join('、')}）；T(N)=${r.T}`, ''];
  for (const m of r.metrics) {
    L.push(`【${m.id} ${m.name}】${ST[m.status]}　數值：${m.value}　門檻：${m.threshold}`);
    m.lines.forEach(x => L.push('  · ' + x));
    if (m.hits.length) { L.push('  命中句：'); m.hits.forEach(h => L.push(`   - ${h.chapter}.${h.field}${h.note ? '〔' + h.note + '〕' : ''}：${h.text}`)); }
    L.push('');
  }
  return L.join('\n');
}
function load(p) { return JSON.parse(fs.readFileSync(path.resolve(p), 'utf8')); }
const A = measure(load(opt.file), opt.ref ? load(opt.ref) : null);
const B = opt.compare ? measure(load(opt.compare), opt.ref ? load(opt.ref) : null) : null;
if (opt.json) { console.log(JSON.stringify(B ? { a: { file: opt.file, ...A }, b: { file: opt.compare, ...B } } : { file: opt.file, ...A }, null, 2)); process.exit(0); }
const out = [];
out.push(render('A：' + path.basename(opt.file), A));
if (B) {
  out.push(render('B：' + path.basename(opt.compare), B));
  out.push('══ 比較（A ↔ B）══');
  A.metrics.forEach((m, i) => { const b = B.metrics[i]; out.push(`${m.id} ${m.name}｜A ${ST[m.status]}（${m.value}）｜B ${ST[b.status]}（${b.value}）`); });
}
console.log(out.join('\n'));
