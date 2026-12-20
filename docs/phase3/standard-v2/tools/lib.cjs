// 共用函式庫（measure.cjs、check-v2.cjs 共用）｜零外部套件、Node 18、只讀不寫
// 2026-12-20 新增（新章產線自檢補強，主編第二關「工具建議」1–6）：
//   · _meta.safety：安全句登記與字數扣除（工具建議 2）
//   · _meta.exit／_meta.exits：出口宣告解析＋「有沒有向神的對象」驗證（工具建議 3）
//   · M6 範圍宣稱詞、重話候選詞表（工具建議 6，及 James 指定第 4 項）
//   · 「」引文逐條判定＋引文實際所在節 vs 句中最近標的節號（工具建議 5）
//   · 設計單字量預算解析、CUNP1 快取與 scripture-strict 載入（只讀本機快取，不上網）
const fs = require('fs');
const path = require('path');
const os = require('os');

const len = s => Array.from(String(s == null ? '' : s).replace(/\s+/g, '')).length;
const txt = v => (v == null ? '' : String(v));
const K = ['A', 'B', 'C', 'D'];

// ── 欄位取出（同原 measure.cjs）──────────────────────
function fieldsOf(c) {
  const g = c.guide || {}, ia = c.interact || null;
  const f = {
    intro: txt(g.intro), outline: (g.outline || []).map(o => txt(o.text)).join('｜'), focus: txt(g.focus),
    hard: (g.hard || []).map(txt).join('｜'), scene: txt(c.scene), q: txt(c.q),
    reflectionTitle: txt(c.reflectionTitle), reflection: txt(c.reflection),
  };
  K.forEach(k => { f['choice' + k] = txt((c.choices || []).find(x => x.k === k)?.text); f['resp' + k] = txt((c.responses || {})[k]); });
  if (ia) {
    f.iaPrompt = txt(ia.prompt);
    f.iaItems = (ia.items || []).map(x => txt(x.text)).join('｜') + (ia.pairs || []).map(p => txt(p.l) + '→' + txt(p.r)).join('｜') + (ia.sides || []).map(p => txt(p.text)).join('｜');
    f.iaHint = txt(ia.hint); f.doneText = txt(ia.doneText); f.skipText = txt(ia.skipText);
  }
  ['iaPrompt', 'iaItems', 'iaHint', 'doneText', 'skipText'].forEach(x => { if (f[x] == null) f[x] = ''; });
  return f;
}

// ── 安全句登記（_meta.safety）────────────────────────
// 格式：_meta.safety = [{ field: 'guide.intro', text: '安全句原文' }, …]（只在實驗站 JSON，不進正式 content）
// field 用章物件路徑：guide.intro、guide.hard[3]、reflection、interact.doneText…；也接受 'intro'（＝guide.intro）。
// 對應量測欄位名（measure 的欄位）：guide.intro→intro、guide.hard[n]→hard、reflection→reflection…
const flatWs = s => String(s == null ? '' : s).replace(/\s+/g, '');
function getPath(c, p) {
  if (p === 'intro' || p === 'focus' || p === 'hard' || p === 'outline') p = 'guide.' + p;
  const parts = String(p).replace(/\[(\d+)\]/g, '.$1').split('.').filter(Boolean);
  let v = c; for (const k of parts) { if (v == null) return undefined; v = v[k]; }
  return v;
}
const fieldKeyOfPath = p => { const s = String(p).replace(/^guide\./, '').replace(/\[\d+\]$/, '').replace(/^interact\./, ''); return s; };   // guide.intro→intro、guide.hard[3]→hard、interact.doneText→doneText
function safetyList(c) { const m = c && c._meta; return Array.isArray(m && m.safety) ? m.safety : []; }
// 回傳 { errors:[], items:[{field,fieldKey,text,chars,found}], byField:{intro:42,…}（只計找得到的）}
function checkSafety(c) {
  const errors = [], items = [], byField = {};
  safetyList(c).forEach((s, i) => {
    const field = s && s.field, text = s && s.text;
    if (!field || !text) { errors.push(`_meta.safety[${i}] 缺 field 或 text`); return; }
    const host = getPath(c, field);
    if (host === undefined) { errors.push(`_meta.safety[${i}] 欄位 ${field} 在章物件裡不存在`); items.push({ field, fieldKey: fieldKeyOfPath(field), text, chars: len(text), found: false }); return; }
    const found = flatWs(host).includes(flatWs(text));
    if (!found) errors.push(`_meta.safety[${i}] 登記的安全句在 ${field} 找不到（登記與成品漂移）：「${String(text).slice(0, 24)}…」`);
    const fk = fieldKeyOfPath(field);
    items.push({ field, fieldKey: fk, text, chars: len(text), found });
    if (found) byField[fk] = (byField[fk] || 0) + len(text);
  });
  return { errors, items, byField };
}
// 把某欄位文字中的已登記安全句拿掉（掃「必看層有沒有呈現某節」時用：安全句只指向某節，不算呈現）
function stripSafety(c, fieldPath, text) {
  let t = String(text == null ? '' : text);
  safetyList(c).forEach(s => { if (s && s.field && s.text && fieldKeyOfPath(s.field) === fieldKeyOfPath(fieldPath)) t = t.replace(s.text, ''); });
  return t;
}

// 必看字數（口徑同 inventory.cjs；2026-12-20 起 intro 扣安全句）
function seenChars(c) {
  const f = fieldsOf(c), L = {}; for (const [k, v] of Object.entries(f)) L[k] = len(v);
  const safeIntro = checkSafety(c).byField.intro || 0;
  const base = L.intro - safeIntro + L.focus + L.scene + L.reflection;
  if (c.interact) {
    const done = Math.max(L.doneText || 0, L.skipText || 0);
    return { avg: base + L.iaPrompt + L.iaItems + L.iaHint + L.doneText, max: base + L.iaPrompt + L.iaItems + L.iaHint + done, safety: safeIntro };
  }
  const resp = K.map(k => L['resp' + k]), ch = K.map(k => L['choice' + k]);
  const cs = ch.reduce((a, b) => a + b, 0);
  return { avg: +(base + L.q + cs + resp.reduce((a, b) => a + b, 0) / 4).toFixed(1), max: base + L.q + cs + Math.max(...resp), safety: safeIntro };
}

// ── 向神說話出口 ─────────────────────────────────────
const GOD = /(向神|跟神|對神|禱告|祢|向主|跟主|對主|神面前|向他說|對祂說|跟祂說|告訴神|求神|求祂|求主|向祂|問神|把.{0,12}帶給神|帶到神|(替|為).{0,12}求)/;
const FORM_LABEL = { a: 'a 照著說的一句話', b: 'b 借經文向神說', c: 'c 帶問題到神面前', d: 'd 安靜', e: 'e 寫給神', f: 'f 代求（替自己或替人）' };

// 解析出口宣告。支援：
//   _meta.exit  = { where:'reflection', form:'c', … }（或陣列）
//   _meta.exits = 陣列 [{where|field, form}]｜物件 { doneText:{form}, skipText:{form} }｜字串「doneText：形式 a、…｜skipText：形式 d（…）」
// 回傳 { declared:bool, list:[{field, form}] }；field 為 reflection／doneText／skipText／respA…
function declaredExits(c) {
  const m = (c && c._meta) || {}; const list = [];
  const push = (field, form) => { if (field) list.push({ field: String(field), form: form ? String(form).toLowerCase().slice(0, 1) : null }); };
  const fromObj = o => { if (o && typeof o === 'object') push(o.where || o.field, o.form); };
  if (m.exit) { if (Array.isArray(m.exit)) m.exit.forEach(fromObj); else fromObj(m.exit); }
  if (m.exits) {
    if (typeof m.exits === 'string') { for (const x of m.exits.matchAll(/(doneText|skipText|reflection|resp[A-D])\s*[：:]\s*形式\s*([a-fA-F])/g)) push(x[1], x[2]); }
    else if (Array.isArray(m.exits)) m.exits.forEach(fromObj);
    else if (typeof m.exits === 'object') Object.entries(m.exits).forEach(([k, v]) => push(k, v && v.form));
  }
  const seen = new Set(); const uniq = list.filter(e => seen.has(e.field) ? false : seen.add(e.field));
  return { declared: uniq.length > 0, list: uniq };
}
const flatQuoteIn = (t, verse) => { const v = flatWs(verse).replace(/[，。、；：？！]/g, ''); for (const q of String(t).matchAll(/「([^「」]+)」/g)) { const s = flatWs(q[1]).replace(/[，。、；：？！]/g, ''); if (s.length >= 2 && v.includes(s)) return q[1]; } return null; };
// 這段出口文字有沒有「向神的對象」：①GOD 詞（向神／禱告／祢…）②點到金句裡的字句（「」內且為 verse 的子字串，例：在「他都知道了」那裡多待）
// ⚠ 啟發式：只驗「看得到對象」，不判斷對象是不是真的指向神，交主編。
function godObject(text, verse) {
  if (!text) return { ok: false, via: null };
  if (GOD.test(text)) return { ok: true, via: 'GOD詞' };
  const q = flatQuoteIn(text, verse); if (q) return { ok: true, via: `點到金句「${q}」` };
  return { ok: false, via: null };
}
// 依宣告檢查每個出口：{ field, form, text, hasText, god }
function checkDeclaredExits(c) {
  const d = declaredExits(c), f = fieldsOf(c);
  const keyMap = { reflection: 'reflection', doneText: 'doneText', skipText: 'skipText', respA: 'respA', respB: 'respB', respC: 'respC', respD: 'respD' };
  return d.list.map(e => { const t = f[keyMap[e.field] || e.field] || ''; return { ...e, text: t, hasText: !!t.trim(), god: godObject(t, txt(c.verse)) }; });
}

// ── M6 範圍宣稱詞（James 指定第 4 項）／重話候選詞 ───────────
// 範圍與位置詞：每句命中的交主編核句中標的節號範圍。啟發式、會誤報。
const SCOPE_WORDS = ['這一帶', '那一帶', '那裡', '這裡(?![不只照就先])', '同一段', '夾在', '接在[^，。？！；]{0,12}後面', '往前[一二兩三四五六七八九十\\d]{1,2}節', '沒有說', '推不出', '先前', '一帶'];
// 既有宣稱詞（原 measure.cjs 的 RE）
const CLAIM_WORDS = ['經文沒有', '沒有寫', '沒交代', '沒有交代', '只有', '唯一', '整章', '都', '每一', '一直', '從來', '第一個', '最後一個', '最早', '比[^，。？！；]{1,12}晚', '[\\d一二兩三四五六七八九十]+次'];
const CLAIM_RE = new RegExp('(' + SCOPE_WORDS.concat(CLAIM_WORDS).join('|') + ')', 'g');
// 重話詞（可擴充）：章內每節原文含其一＝重話候選節
const HEAVY_WORDS = ['攻擊', '除滅', '滅絕', '毀滅', '滅盡', '擊殺', '殺', '發怒', '烈怒', '剛硬', '頑梗', '咒詛', '不聽', '擊打', '刀劍'];

// ── 節號提取 ─────────────────────────────────────────
// 句中標的節號：「第N節」「N 節」「N–M 節」「5、9、19 節」「2:15」。回傳 [{nums:[…], from, to, text, range}]
const NUMS_RE = /(\d+(?:\s*[-–－~]\s*\d+)?(?:\s*[、,，]\s*\d+(?:\s*[-–－~]\s*\d+)?)*)\s*節|(\d+)\s*[:：]\s*(\d+)(?:\s*[-–－]\s*(\d+))?/g;
function expandList(s) {
  const out = []; let hasRange = false;
  String(s).split(/[、,，]/).forEach(p => { const m = p.trim().match(/^(\d+)(?:\s*[-–－~]\s*(\d+))?$/); if (!m) return; const a = +m[1], b = m[2] ? +m[2] : a; if (m[2]) hasRange = true; for (let v = a; v <= b && v - a < 200; v++) out.push(v); });
  return { nums: out, hasRange };
}
function mentions(text) {
  const out = [], t = String(text);
  for (const m of t.matchAll(NUMS_RE)) {
    if (m[1] != null) { const e = expandList(m[1]); out.push({ nums: e.nums, hasRange: e.hasRange, from: m.index, to: m.index + m[0].length, text: m[0] }); }
    else { const a = +m[3], b = m[4] ? +m[4] : a; const nums = []; for (let v = a; v <= b; v++) nums.push(v); out.push({ nums, hasRange: !!m[4], from: m.index, to: m.index + m[0].length, text: m[0] }); }
  }
  return out;
}
// 「單點提到」的節號（範圍不算：「翻到 8–19 節」只是指路，不是呈現）
function singleMentions(text) { const s = new Set(); mentions(text).forEach(m => { if (!m.hasRange) m.nums.forEach(n => s.add(n)); }); return s; }

// ── 「」引文抽取 ─────────────────────────────────────
function extractQuotes(text) {
  const t = String(text), out = [];
  for (const m of t.matchAll(/「([^「」]+)」/g)) {
    const from = m.index, to = from + m[0].length;
    const a = Math.max(t.lastIndexOf('。', from - 1), t.lastIndexOf('？', from - 1), t.lastIndexOf('！', from - 1), t.lastIndexOf('\n', from - 1)) + 1;
    const nxt = [t.indexOf('。', to), t.indexOf('？', to), t.indexOf('！', to)].filter(i => i >= 0); const b = nxt.length ? Math.min(...nxt) + 1 : t.length;
    out.push({ q: m[1], from, to, sFrom: a, sTo: b });
  }
  return out;
}
// 該引文旁邊最近的節號提及（同一句內；距離＝引文邊界到提及邊界的字元數）。沒有回 null。
function nearestMention(text, qt) {
  const ms = mentions(text.slice(qt.sFrom, qt.sTo)).map(m => ({ ...m, from: m.from + qt.sFrom, to: m.to + qt.sFrom }));
  let best = null, bd = Infinity;
  // 引文後面的節號若後接「說／又說／寫／記」＝它是在引介「下一條」引文，不是這一條的出處，略過
  ms.forEach(m => { if (m.from >= qt.to && /[；;]/.test(text.slice(qt.to, m.from))) return;   // 隔了「；」＝下一個分句的節號
    if (m.from >= qt.to && /^\s*(又|接著|也)?(說|寫|記|提|講)/.test(text.slice(m.to, m.to + 4))) return; const d = m.to <= qt.from ? qt.from - m.to : m.from >= qt.to ? m.from - qt.to : 0; if (d < bd) { bd = d; best = m; } });
  return best;
}

// ── 設計單字量預算 ───────────────────────────────────
const BUDGET_LABELS = { intro: 'intro', focus: 'focus', scene: 'scene', q: 'q', 選項: 'choice', 回應: 'resp', 默想: 'reflection', 每幕: 'item', doneText: 'doneText' };
function parseDesignBudget(md) {
  const line = String(md).split('\n').find(l => /字量預算/.test(l)); if (!line) return null;
  const b = {}; for (const m of line.matchAll(/(intro|focus|scene|q|選項|回應|默想|每幕|doneText)\s*\*{0,2}(\d+)\*{0,2}/g)) { const k = BUDGET_LABELS[m[1]]; if (!(k in b)) b[k] = +m[2]; }
  return Object.keys(b).length ? b : null;
}
// 找預算：_meta.budget（優先）→ 設計單 .md（--design 指定，或 JSON 旁 ../design/KEY.md、./design/KEY.md）→ null（標「無預算」）
function findBudget(key, c, jsonPath, designOpt) {
  const mb = c && c._meta && c._meta.budget;
  if (mb && typeof mb === 'object') { const b = { ...mb }; return { source: '_meta.budget', budget: b }; }
  const cands = [];
  if (designOpt) { const p = path.resolve(designOpt); cands.push(fs.existsSync(p) && fs.statSync(p).isDirectory() ? path.join(p, key + '.md') : p); }
  if (jsonPath) { const d = path.dirname(path.resolve(jsonPath)); cands.push(path.join(d, '..', 'design', key + '.md'), path.join(d, 'design', key + '.md')); }
  for (const p of cands) { try { const b = parseDesignBudget(fs.readFileSync(p, 'utf8')); if (b) return { source: '設計單 ' + path.basename(p), budget: b }; } catch (e) { /* 找不到就換下一個 */ } }
  return null;
}

// ── CUNP1 快取與 scripture-strict（只讀本機；不上網）───────────
const CACHE_DIR = process.env.CUNP1_CACHE || path.join(os.homedir(), 'bible-work', '.cunp1-cache');
const STRICT_PATH = process.env.SCRIPTURE_STRICT || path.join(os.homedir(), 'bible-work', 'Bible-game', 'scripts', 'scripture-strict.js');
let _strict;
function strict() { if (_strict === undefined) { try { _strict = require(STRICT_PATH); } catch (e) { _strict = null; } } return _strict; }
const pageCache = {};
function pages(code, ch) {
  const S = strict(); if (!S) return null;
  const k = code + '/' + ch; if (k in pageCache) return pageCache[k];
  let r = null; try { r = S.parseChapter(fs.readFileSync(path.join(CACHE_DIR, code, ch + '.html'), 'utf8')); } catch (e) { r = null; }
  return (pageCache[k] = r);
}
function chapterKey(key) { const S = strict(); const p = S && S.parseKey ? S.parseKey(key) : null; return p; }   // {code, ch} 或 null
const judgeOK = v => /^(PASS|WARN)/.test(v);
const rangeRef = (ch, nums) => { const a = Math.min(...nums), b = Math.max(...nums); return `${ch}:${a}${b > a ? '-' + b : ''}`; };

module.exports = {
  len, txt, K, fieldsOf, flatWs, getPath, fieldKeyOfPath, safetyList, checkSafety, stripSafety, seenChars,
  GOD, FORM_LABEL, declaredExits, godObject, checkDeclaredExits,
  SCOPE_WORDS, CLAIM_WORDS, CLAIM_RE, HEAVY_WORDS, mentions, singleMentions, extractQuotes, nearestMention,
  parseDesignBudget, findBudget, CACHE_DIR, STRICT_PATH, strict, pages, chapterKey, judgeOK, rangeRef,
};
