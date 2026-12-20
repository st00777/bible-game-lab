// check-v2 新章模式（標準 3.0 v2.2 §13.1 表：除「凍結欄位」「字母與立場」「舊稿必要句」三項外，其餘全部對新章跑）
// 由 check-v2.cjs 呼叫：新章＝舊稿沒有這一章。只讀不寫、零外部套件、Node 18、不上網（經文只讀 CUNP1 本機快取）。
// 每項結果分級：block＝硬錯（✗ 擋）｜review＝提醒或啟發式（🔎／⚠ 交主編）｜info＝資訊｜ok＝過。
// 哪些是硬錯、哪些只是提醒：見 tools/README.md「限制」表。
const L = require('./lib.cjs');
const { len, txt, K } = L;

const REQ_TOP = ['chapter', 'sceneEmoji', 'readTime', 'verse', 'verseRef', 'scene', 'reflectionTitle', 'reflection', 'baseItem', 'bonusItem', 'positions', 'notYetType', '_writerNotes'];
const REQ_ITEM = ['emoji', 'name', 'desc', 'slot'];
const INTERNAL_TERMS = /(位置|讀法|我還好|還沒辦法|出口|形式|必看層)/;
const INSTRUCT = /((只讀|只看|只抓)\s*第?\s*\d+(?:\s*[-–－~、]\s*\d+)*\s*節|讀到這裡就好)/;
const DEFAULT_BUDGET = { intro: 120, focus: 40, scene: 60, choice: 24, resp: 80, doneText: 80, seenTotal: 600 };   // §6.3 M10 預設；有 budgetNote 時 intro 180、回應 110
const has = v => v != null && String(typeof v === 'string' ? v : JSON.stringify(v)).trim() !== '' && !(Array.isArray(v) && !v.length);

// 玩家看得到的文字欄位（不含 _meta、_writerNotes、budgetNote、positions、notYetType）：[路徑, 文字, 類別]
function playerTexts(c) {
  const g = c.guide || {}, ia = c.interact || null, out = [];
  const add = (p, t, cls) => { if (t != null && String(t) !== '') out.push([p, String(t), cls || 'B']); };
  add('guide.intro', g.intro); (g.outline || []).forEach((o, i) => add(`guide.outline[${i}]`, o.text)); add('guide.focus', g.focus);
  (g.hard || []).forEach((h, i) => add(`guide.hard[${i}]`, h)); add('verse', c.verse, 'A'); add('scene', c.scene); add('q', c.q);
  (c.choices || []).forEach(x => add(`choices.${x.k}`, x.text)); K.forEach(k => add(`responses.${k}`, (c.responses || {})[k]));
  add('reflectionTitle', c.reflectionTitle); add('reflection', c.reflection);
  add('baseItem.desc', c.baseItem && c.baseItem.desc, 'A'); add('bonusItem.desc', c.bonusItem && c.bonusItem.desc, 'A');
  if (ia) { add('interact.prompt', ia.prompt); (ia.items || []).forEach((x, i) => add(`interact.items[${i}]`, x.text, 'C')); add('interact.hint', ia.hint); add('interact.doneText', ia.doneText); add('interact.skipText', ia.skipText); }
  return out;
}

function checkNewChapter(key, c, ctx = {}) {
  const items = []; const add = (level, msg) => items.push({ level, msg });
  const f = L.fieldsOf(c), g = c.guide || {}, ia = c.interact || null, meta = c._meta || {};
  const safe = L.checkSafety(c);

  // 1. 欄位齊全 ───────────────────────────────────
  const miss = [];
  REQ_TOP.forEach(k => { if (!has(c[k])) miss.push(k); });
  ['intro', 'outline', 'focus', 'hard'].forEach(k => { if (!has(g[k])) miss.push('guide.' + k); });
  ['baseItem', 'bonusItem'].forEach(b => REQ_ITEM.forEach(k => { if (!has((c[b] || {})[k])) miss.push(`${b}.${k}`); }));
  const isMC = !!(c.q && c.choices), isIA = !!ia;
  if (!isMC && !isIA) miss.push('q＋choices＋responses（四選一）或 interact（互動）擇一');
  if (isMC) { if (!Array.isArray(c.choices) || c.choices.length !== 4) miss.push('choices（需 4 格）'); K.forEach(k => { if (!has((c.choices || []).find(x => x.k === k)?.text)) miss.push('choices.' + k); if (!has((c.responses || {})[k])) miss.push('responses.' + k); }); }
  if (isIA) {
    ['kind', 'prompt', 'hint', 'doneText', 'skipText'].forEach(k => { if (!has(ia[k])) miss.push('interact.' + k); });
    const arr = ia.items || ia.pairs || ia.sides; if (!has(arr)) miss.push('interact.items／pairs／sides');
    (ia.items || []).forEach((x, i) => { if (!has(x.id)) miss.push(`interact.items[${i}].id`); if (!has(x.ref)) miss.push(`interact.items[${i}].ref`); });
  }
  if (!has(c._meta)) miss.push('_meta');
  if (miss.length) add('block', `✗ 欄位缺漏：${miss.join('、')}`); else add('ok', `欄位齊全（${isIA ? '互動章 ' + ia.kind : '四選一'}）`);
  const wn = c._writerNotes; const wnKeys = wn && typeof wn === 'object' ? Object.keys(wn).join('｜') : txt(wn);
  if (has(wn)) { const lack = [['自檢', /自檢/], ['最不確定的點', /不確定/], ['各步驟分鐘', /時間|分鐘/]].filter(([, re]) => !re.test(wnKeys)).map(([n]) => n); if (lack.length) add('review', `⚠ _writerNotes 看不到：${lack.join('、')}（以鍵名判斷，啟發式）`); }
  if (isMC && c.positions && typeof c.positions === 'object') { const pk = K.filter(k => !c.positions[k]); if (pk.length) add('block', `✗ positions 缺字母：${pk.join('、')}`); }

  // 2. 字數 vs 預算（intro 扣已登記安全句）────────────────
  const fb = L.findBudget(key, c, ctx.jsonPath, ctx.design);
  const bn = !!txt(c.budgetNote).trim();
  let budget, src;
  if (fb) { budget = { ...fb.budget }; src = fb.source; } else { budget = { ...DEFAULT_BUDGET }; src = '無設計單預算、無 _meta.budget，改用標準 §6.3 M10 預設'; if (bn) { budget.intro = 180; budget.resp = 110; } add('review', `⚠ 無預算：找不到 _meta.budget 或設計單的「字量預算」行（${src}）`); }
  if (budget.seenTotal == null) budget.seenTotal = 600;
  const safeIntro = safe.byField.intro || 0;
  safe.errors.forEach(e => add('block', `✗ ${e}`));
  const over = [], within = [];
  const cmp = (label, n, lim, extra) => { if (lim == null || !n) return; (n > lim ? over : within).push(`${label} ${n}${extra || ''}${n > lim ? '>' + lim : '≤' + lim}`); };
  const introBody = len(f.intro) - safeIntro;
  cmp('intro 本文', introBody, budget.intro, safeIntro ? `（另有安全句 ${safeIntro} 字不計；含安全句 ${len(f.intro)}）` : '');
  cmp('focus', len(f.focus), budget.focus); cmp('scene', len(f.scene), budget.scene); cmp('q', len(f.q), budget.q);
  K.forEach(k => { cmp('選項' + k, len(f['choice' + k]), budget.choice); cmp('回應' + k, len(f['resp' + k]), budget.resp); });
  (ia && ia.items || []).forEach((x, i) => cmp(`幕${i + 1}`, len(String(x.text).replace(/[「」『』]/g, '')), budget.item));   // 幕字數不含引號（設計單口徑）
  cmp('doneText', len(f.doneText), budget.doneText); cmp('默想', len(f.reflection), budget.reflection);
  const sc = L.seenChars(c); cmp('必看合計', sc.max, budget.seenTotal, safeIntro ? `（已扣安全句 ${safeIntro}）` : '');
  const status = `〔預算來源：${src}${bn ? '；有 budgetNote' : ''}〕`;
  if (over.length) add(bn ? 'review' : 'block', `${bn ? '⚠' : '✗'} 超預算${bn ? '（有 budgetNote，交主編判是否接受）' : '，且沒有 budgetNote'}：${over.join('；')} ${status}`);
  else add('ok', `字數都在預算內（${within.length} 項比對）${status}`);
  if (safe.items.length) add('info', `安全句 ${safe.items.filter(x => x.found).reduce((a, x) => a + x.chars, 0)} 字，${safe.items.filter(x => x.found).length} 句（已登記於 _meta.safety，intro 預算不計）`);
  else if (/讀到\s*\d+\s*節若/.test(f.intro)) add('review', '⚠ intro 看起來有安全句（「讀到 N 節若…」）但 _meta.safety 沒登記，字數會被當成本文');

  // 3. 每則回應節數 ≤1／指示句 ─────────────────────
  const REF_RE = /第\s*(\d+)(?:\s*[-–－~、]\s*\d+)*\s*節|(\d+)\s*[:：]\s*(\d+)|(\d+)\s*節/g;
  const badR = [];
  K.forEach(k => { const t = (c.responses || {})[k]; if (!t) return; const refs = new Set(); for (const m of String(t).matchAll(REF_RE)) refs.add(m[1] || (m[2] != null ? m[2] + ':' + m[3] : m[4])); if (refs.size > 1) badR.push(`回應${k}（${[...refs].join('、')}）`); });
  if (badR.length) add('block', `✗ 回應節數 >1：${badR.join('、')}`); else if (isMC) add('ok', '每則回應節數 ≤1');
  const ins = [];
  [...K.map(k => ['回應' + k, (c.responses || {})[k]]), ['doneText', ia && ia.doneText], ['skipText', ia && ia.skipText]].forEach(([n, t]) => { if (t && INSTRUCT.test(t)) ins.push(n + '：「' + t.match(INSTRUCT)[0] + '」'); });
  if (ins.length) add('block', `✗ 指示句：${ins.join('、')}`); else add('ok', '回應／doneText／skipText 無指示句');

  // 4. 內部術語 ─────────────────────────────────
  const terms = [], labels = [];
  playerTexts(c).forEach(([p, t]) => { const m = t.match(INTERNAL_TERMS); if (m) terms.push(`${p}「${m[0]}」`); });
  (c.choices || []).forEach(x => { if (/^\s*還沒辦法\s*[：:]/.test(x.text || '')) labels.push('選項' + x.k); });
  if (labels.length) add('block', `✗ 選項以「還沒辦法：」標籤開頭：${labels.join('、')}`);
  if (terms.length) add('review', `⚠ 玩家字裡出現內部術語：${terms.join('、')}`); else add('ok', '玩家字裡無內部術語（位置／讀法／我還好／還沒辦法／出口／形式／必看層）');

  // 5. 出口：宣告 → 有字、有向神的對象；doneText 有出口時 skipText 也要有 ──────────
  const dx = L.declaredExits(c);
  if (!dx.declared) add('review', '⚠ 沒有 _meta.exit／_meta.exits 出口宣告，無法驗出口（形式不靠關鍵詞猜）');
  else {
    const chk = L.checkDeclaredExits(c); const okEx = [];
    chk.forEach(e => { if (!e.hasText) add('block', `✗ ${e.field} 宣告有出口，但欄位是空的`); else if (!e.god.ok) add('block', `✗ ${e.field} 宣告有出口（形式 ${e.form || '未標'}），但沒有向神的對象（無向神／禱告／祢等詞，也沒點到金句字句）`); else okEx.push(`${e.field}（形式 ${e.form || '未標'}；對象：${e.god.via}）`); });
    if (okEx.length) add('ok', `出口：${okEx.join('、')}`);
    if (isIA) {
      const d = chk.some(e => e.field === 'doneText' && e.hasText && e.god.ok), s = chk.some(e => e.field === 'skipText' && e.hasText && e.god.ok), r = chk.some(e => e.field === 'reflection' && e.hasText && e.god.ok);
      if (d && !s && !r) add('review', '⚠ 互動章 doneText 有出口但 skipText 沒有（P3-1：跳過的人看不到；或改放默想題）');
      else if (!d && !r && !chk.length) add('review', '⚠ 互動章沒有任何出口宣告');
    }
  }
  // 沒有宣告但 doneText 有 GOD 詞、skipText 沒有：也列出（宣告缺漏時的底線檢查）
  if (isIA && !dx.declared && L.GOD.test(f.doneText || '') && !L.GOD.test(f.skipText || '')) add('review', '⚠ doneText 有向神說話的詞但 skipText 沒有（關鍵詞偵測；沒有宣告）');

  // 6. 「」引文逐條 judge＋引文實際所在節 vs 句中最近標的節號 ───────────
  const S = L.strict(); const kk = L.chapterKey(key); const pg = kk && L.pages(kk.code, kk.ch);
  if (!S || !pg) add('review', `⚠ 「」經文判定略過：沒有 ${key} 的 CUNP1 章頁快取（${L.CACHE_DIR}）或 scripture-strict.js 載入失敗；不上網補抓`);
  else if (!pg.idOk) add('block', '✗ 章頁快取缺 CUNP1 版本識別區塊，不採用');
  else {
    const rows = { total: 0, pass: 0 }; const bad = [], warn = [], unfound = [], mism = [], nomention = [];
    const nonScripture = txt(typeof wn === 'object' && wn ? Object.entries(wn).filter(([k]) => /非經文/.test(k)).map(([, v]) => JSON.stringify(v)).join('') : '');
    const judgeQ = (p, q, ref, opts) => {
      rows.total++;
      const r = S.judge(L.pages, kk.code, kk.ch, q, ref, opts);
      if (/^ERR/.test(r.verdict)) { bad.push(`${p} ${r.verdict}：${r.detail}`); return r; }
      if (/^FAIL/.test(r.verdict)) { if (r.verdict === 'FAIL_TEXT' && !r.found) { if (nonScripture && L.flatWs(nonScripture).includes(L.flatWs(q).slice(0, 8))) rows.pass++; else unfound.push(`${p}「${q.slice(0, 16)}…」`); } else bad.push(`${p}「${q.slice(0, 16)}…」${r.verdict}：${r.detail}`); }
      else { rows.pass++; if (/^WARN/.test(r.verdict) && !/WARN_CLAUSE/.test(r.verdict)) warn.push(`${p} ${r.verdict}：${r.detail}`); }
      return r;
    };
    // A 類：金句、裝備 desc（有 _meta.descRef 就對 ref，沒有就整章找並提示）
    const refOf = s => { const m = String(s || '').match(/(\d+):(\d+(?:-\d+)?)/); return m ? `${m[1]}:${m[2]}` : null; };
    const vq = String(c.verse || '').replace(/^[「『]|[」』]$/g, '');
    if (vq) judgeQ('verse', vq, refOf(c.verseRef), { exactRange: true });
    ['baseItem', 'bonusItem'].forEach(b => { const d = String((c[b] || {}).desc || '').replace(/^[「『]|[」』]$/g, ''); if (d) { const ref = refOf((meta.descRef || {})[b]); if (!ref) add('review', `⚠ ${b}.desc 沒有 _meta.descRef.${b}，只能整章找，不驗節號`); judgeQ(b + '.desc', d, ref); } });
    // C 類：互動項目（有 ref）
    (ia && ia.items || []).forEach((x, i) => { const q = String(x.text || '').replace(/^[「『]|[」』]$/g, ''); if (q) judgeQ(`interact.items[${i}]`, q, x.ref ? String(x.ref) : null); });
    // B 類：散文裡的「」
    playerTexts(c).filter(([, , cls]) => cls === 'B').forEach(([p, t]) => {
      const node = (p.match(/^guide\.outline\[(\d+)\]/) || [])[1]; const nodes = node != null ? txt((g.outline[+node] || {}).nodes) : '';
      L.extractQuotes(t).forEach(qt => {
        if (len(qt.q) < 2) return;
        const r0 = judgeQ(p, qt.q, null); if (!r0 || !r0.found || /^(ERR|FAIL)/.test(r0.verdict)) return;
        const mn = L.nearestMention(t, qt);
        if (mn) {
          const ref = mn.nums.length ? L.rangeRef(kk.ch, mn.nums) : null;
          const refs = mn.hasRange || mn.nums.length === 1 ? ref : mn.nums.map(n => `${kk.ch}:${n}`).join('、');
          const r1 = S.judge(L.pages, kk.code, kk.ch, qt.q, refs);
          if (/^FAIL/.test(r1.verdict)) mism.push(`${p}：「${qt.q.slice(0, 14)}…」實際在 ${kk.ch}:${r0.found.nums.join(',')}，句中最近標的 ${mn.text.trim()}`);
        } else if (nodes) {
          const m = nodes.match(/(\d+)(?:\s*[-–－~]\s*(\d+))?/); const a = m ? +m[1] : null, b = m ? (m[2] ? +m[2] : a) : null;
          if (a != null && !r0.found.nums.every(n => n >= a && n <= b)) mism.push(`${p}：「${qt.q.slice(0, 14)}…」實際在 ${kk.ch}:${r0.found.nums.join(',')}，句中沒標節號、所在段落是 ${nodes}`);
        } else nomention.push(p);
      });
    });
    if (bad.length) add('block', `✗ 「」經文判定失敗 ${bad.length} 處：${bad.join('；')}`);
    if (unfound.length) add('review', `⚠ 「」找不到對應經文 ${unfound.length} 處（若是非經文請登記在 _writerNotes「非經文引號登記」）：${unfound.join('、')}`);
    if (mism.length) add('review', `⚠ 引文實際所在節與句中最近標的節號不一致 ${mism.length} 處（交主編判）：${mism.join('；')}`); else add('ok', '引文所在節與句中最近標的節號一致（有標號者）');
    if (warn.length) add('info', `判定提醒（非失敗）：${warn.join('；')}`);
    if (nomention.length) add('info', `${nomention.length} 處散文引文句中沒標節號，未比對節號`);
    if (!bad.length) add('ok', `「」判定：${rows.total} 條，${rows.pass} 條通過／片語通過，0 條失敗（scripture-strict.judge，CUNP1 快取）`);
  }

  const status2 = items.some(i => i.level === 'block') ? 'block' : items.some(i => i.level === 'review') ? 'review' : 'ok';
  return { chapter: key, mode: 'new', status: status2, items };
}

module.exports = { checkNewChapter, playerTexts, parseDesignBudget: L.parseDesignBudget };
