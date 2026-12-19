#!/usr/bin/env node
// 經文嚴格驗證（第三階段獨立查核原型，CC 2026-12-20）
// 零外部套件。只讀快取資料夾裡的 CUNP1 章頁（{書卷代碼}/{章}.html，原始 HTML），
// 不寫任何正式檔案。--fetch 才會連線，而且只連唯一合法來源 rcuv.hkbs.org.hk/CUNP1/。
//
// 用法（詳見同資料夾 README.md）：
//   node verify-strict.cjs --cache <快取> --cases cases.json              跑可重現案例
//   node verify-strict.cjs --cache <快取> --content <正式庫根目錄> [--json out.json] [--keys NUM6,GEN1]
//   node verify-strict.cjs --cache <快取> --content <根目錄> --compat     重現叩叩／正式兩支舊工具的判定
//   node verify-strict.cjs --cache <快取> --content <根目錄> --prose       掃導讀／回應等散文中的「」引語（只篩選，不判錯）
//   node verify-strict.cjs --cache <快取> --content <根目錄> --fetch      先補抓缺少的章頁（同時 ≤3、重試 2 次）

'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

// ---------- 版本識別 ----------
const ID_BLOCK = 'CUNP1|新標點和合本(神)';   // 頁面內嵌 catalog 區塊的字面字串；title 不算、HTTP 200 不算

// ---------- 書卷 ----------
const CODES = 'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(' ');
const FULL = '創世記,出埃及記,利未記,民數記,申命記,約書亞記,士師記,路得記,撒母耳記上,撒母耳記下,列王紀上,列王紀下,歷代志上,歷代志下,以斯拉記,尼希米記,以斯帖記,約伯記,詩篇,箴言,傳道書,雅歌,以賽亞書,耶利米書,耶利米哀歌,以西結書,但以理書,何西阿書,約珥書,阿摩司書,俄巴底亞書,約拿書,彌迦書,那鴻書,哈巴谷書,西番雅書,哈該書,撒迦利亞書,瑪拉基書,馬太福音,馬可福音,路加福音,約翰福音,使徒行傳,羅馬書,哥林多前書,哥林多後書,加拉太書,以弗所書,腓立比書,歌羅西書,帖撒羅尼迦前書,帖撒羅尼迦後書,提摩太前書,提摩太後書,提多書,腓利門書,希伯來書,雅各書,彼得前書,彼得後書,約翰一書,約翰二書,約翰三書,猶大書,啟示錄'.split(',');
const ABBR = '創,出,利,民,申,書,士,得,撒上,撒下,王上,王下,代上,代下,拉,尼,斯,伯,詩,箴,傳,歌,賽,耶,哀,結,但,何,珥,摩,俄,拿,彌,鴻,哈,番,該,亞,瑪,太,可,路,約,徒,羅,林前,林後,加,弗,腓,西,帖前,帖後,提前,提後,多,門,來,雅,彼前,彼後,約一,約二,約三,猶,啟'.split(',');
const NAME2CODE = {};
CODES.forEach((c, i) => { NAME2CODE[FULL[i]] = c; NAME2CODE[ABBR[i]] = c; NAME2CODE[c] = c; });
// 遊戲章節 key 前綴 → 代碼（與正式 verify-scripture.js 同表）
const KEY_PREFIX = { GEN: 'GEN', EXO: 'EXO', LEV: 'LEV', NUM: 'NUM', ACT: 'ACT', ROM: 'ROM', COR1: '1CO', COR2: '2CO', GAL: 'GAL', EPH: 'EPH', PHP: 'PHP', COL: 'COL', TH1: '1TH', TH2: '2TH', TIM1: '1TI', TIM2: '2TI', TIT: 'TIT', PHM: 'PHM', HEB: 'HEB', JAS: 'JAS', PE1: '1PE', PE2: '2PE', JN1: '1JN', JN2: '2JN', JN3: '3JN', JUD: 'JUD', REV: 'REV' };
function parseKey(key) {
  const k = String(key);
  if (/^\d+$/.test(k)) return { code: 'ACT', ch: +k };
  if (k.includes('_')) { const [p, c] = k.split('_'); return { code: KEY_PREFIX[p], ch: +c }; }
  const m = k.match(/^([A-Z]+?)(\d+)$/);
  return m ? { code: KEY_PREFIX[m[1]], ch: +m[2] } : null;
}

// ---------- 出處解析 ----------
// 「—— 民數記 6:24-26」「徒 10:9-16、10:34」「6:24」（缺書卷時用 defaultCode）
// 回傳 { code, segs:[{ch, from, to}] }；解析不了回 null
function parseRef(ref, defaultCode) {
  let s = String(ref || '').replace(/^[—\s]+/, '').replace(/[–－—]/g, '-').replace(/：/g, ':').replace(/\s+/g, ' ').trim();
  let code = defaultCode;
  const bm = s.match(/^([\u4e00-\u9fff]+|[1-3]?[A-Z]{2,3})\s*/);
  if (bm) { code = NAME2CODE[bm[1]]; if (!code) return null; s = s.slice(bm[0].length); }
  const segs = []; let ch = null;
  for (const part of s.split(/[、,，;；]\s*/)) {
    let m;
    if ((m = part.match(/^(\d+):(\d+)-(\d+):(\d+)$/))) { segs.push({ ch: +m[1], from: +m[2], to: Infinity }); segs.push({ ch: +m[3], from: 1, to: +m[4] }); ch = +m[3]; }
    else if ((m = part.match(/^(\d+):(\d+)(?:-(\d+))?$/))) { ch = +m[1]; segs.push({ ch, from: +m[2], to: m[3] ? +m[3] : +m[2] }); }
    else if ((m = part.match(/^(\d+)(?:-(\d+))?$/)) && ch != null) segs.push({ ch, from: +m[1], to: m[2] ? +m[2] : +m[1] });
    else return null;
  }
  if (!code || !segs.length) return null;
  for (const g of segs) if (!(g.from >= 1 && g.to >= g.from)) return null;
  return { code, segs };
}

// ---------- 章頁解析 ----------
const decode = s => s.replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
// 回傳 { idOk, units:[{nums:[..], text}] }。只取 <textarea name="bible"> 的正文：
// <b>N</b> 或 <b>N-M</b>（新標點和合本合併節）開一個節單位；其後所有 <span> 都屬該節
// （詩行續段、人名分行在不同 <p>／<span>）；<h3>/<h5> 小標題與交叉參照不算經文。
function parseChapter(html) {
  const idOk = html.includes(ID_BLOCK);
  const m = html.match(/<textarea name="bible"[^>]*>([\s\S]*?)<\/textarea>/);
  if (!m) return { idOk, units: [] };
  const body = m[1].replace(/<h[1-6][^>]*>[\s\S]*?<\/h[1-6]>/g, '');
  const units = []; let cur = null;
  for (const t of body.matchAll(/<b>(\d+)(?:-(\d+))?<\/b>|<span>([\s\S]*?)<\/span>/g)) {
    if (t[1]) {
      const a = +t[1], b = t[2] ? +t[2] : a; const nums = []; for (let i = a; i <= b; i++) nums.push(i);
      cur = { nums, text: '' }; units.push(cur);
    } else if (cur) cur.text += decode(t[3].replace(/<[^>]*>/g, ''));
  }
  return { idOk, units };
}

// ---------- 正規化白名單（只允許這四條；其餘任何差異都報） ----------
// W1 去空白（詩行續段接合、全形空白）
// W2 裏→裡（專案規則：異體字統一用「裡」）
// W3 去 「」『』（遊戲外層引號、引號層級改換、說話者引號省略）
// W4 只在比對「標點以外」時才用：去全部標點（結果另列為標點差異，不算通過）
const PUNCT = /[，。；：、！？（）—…－·‧,.;:!?()\-]/g;
const W = t => String(t).replace(/\s+/g, '').replace(/裏/g, '裡').replace(/[「」『』]/g, '');
const stripEdge = t => t.replace(/^[，。；：、！？]+/, '').replace(/[，。；：、！？]+$/, '');

function buildIndex(units) {
  let S = ''; const owner = []; const starts = new Set(); const ends = new Set();
  units.forEach((u, ui) => { starts.add(S.length); const t = W(u.text); S += t; for (let i = 0; i < t.length; i++) owner.push(ui); ends.add(S.length); });
  // 去標點版本＋對回原位置
  let P = ''; const pmap = [];
  for (let i = 0; i < S.length; i++) { if (!/[，。；：、！？（）—…－·‧,.;:!?()\-]/.test(S[i])) { P += S[i]; pmap.push(i); } }
  return { S, owner, starts, ends, P, pmap, units };
}
const SENT_START = '。；：？！';
const SENT_END = '。？！';
function spanInfo(ix, a, b) {
  const nums = []; for (let ui = ix.owner[a]; ui <= ix.owner[b - 1]; ui++) nums.push(...ix.units[ui].nums);
  const wholeStart = ix.starts.has(a), wholeEnd = ix.ends.has(b);
  const sentStart = wholeStart || SENT_START.includes(ix.S[a - 1]);
  const sentEnd = wholeEnd || SENT_END.includes(ix.S[b - 1]) || SENT_END.includes(ix.S[b] || '');   // 後者＝句子完整、只是沒抄句末標點
  return { first: nums[0], last: nums[nums.length - 1], nums, wholeStart, wholeEnd, sentStart, sentEnd };
}
function allIdx(hay, needle) { const r = []; let i = -1; while ((i = hay.indexOf(needle, i + 1)) !== -1) r.push(i); return r; }
// 最相近的一段（只用來給人看差在哪，不做判定通過）
function nearest(ix, q) {
  const qp = q.replace(PUNCT, ''); if (!qp) return null;
  let best = null;
  // 以 4 字種子定位候選，再對候選窗做 LCS 字數比
  const cand = new Set();
  for (let i = 0; i + 4 <= qp.length; i += 2) for (const p of allIdx(ix.P, qp.slice(i, i + 4))) cand.add(Math.max(0, p - i));
  for (const st of cand) {
    const win = ix.P.slice(st, st + qp.length + 8);
    const l = lcs(qp, win);
    if (!best || l > best.l) best = { l, st, win };
  }
  if (!best) return null;
  const a = ix.pmap[best.st], b = ix.pmap[Math.min(best.st + qp.length, ix.pmap.length) - 1] + 1;
  return { ratio: best.l / qp.length, a, b, src: ix.S.slice(a, b), diff: diffStr(qp, ix.P.slice(best.st, best.st + qp.length + 4)) };
}
function lcs(a, b) { const dp = new Array(b.length + 1).fill(0); for (let i = 1; i <= a.length; i++) { let prev = 0; for (let j = 1; j <= b.length; j++) { const t = dp[j]; dp[j] = a[i - 1] === b[j - 1] ? prev + 1 : Math.max(dp[j], dp[j - 1]); prev = t; } } return dp[b.length]; }
function diffStr(q, s) { // 簡易逐字差異：回報 q 有、s 沒有的字串段與反向
  const n = q.length, m = s.length; const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) dp[i][j] = q[i] === s[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  let i = 0, j = 0, out = '', mode = '';
  const put = (md, c) => { if (md !== mode) { if (mode) out += ']'; if (md) out += md === '+' ? '[遊戲多:' : '[原文作:'; mode = md; } out += c; };
  while (i < n && j < m) { if (q[i] === s[j]) { put('', q[i]); i++; j++; } else if (dp[i + 1][j] >= dp[i][j + 1]) { put('+', q[i]); i++; } else { put('-', s[j]); j++; } }
  while (i < n) { put('+', q[i]); i++; }
  if (mode) out += ']';
  return out.replace(/\[原文作:[^\]]*\]$/, ''); // 尾端多抓的原文窗不算
}
function inSegs(segs, ch, nums) { return nums.every(v => segs.some(g => g.ch === ch && v >= g.from && v <= g.to)); }

// ---------- 單筆判定 ----------
// field: verse | base | bonus | interact | prose ；ref 可為 null（裝備＝整章）
// 回傳 { verdict, detail, found:{first,last,...}, src }
// verdict 枚舉（cases.json 用同一組）：
//   PASS_WHOLE        與宣稱範圍的完整節（或完整連續數節）逐字相同
//   PASS_SENTENCE     宣稱範圍內的節內完整句（句首在節首或。；：？！後、句尾。？！或節尾）
//   WARN_CLAUSE       字對、但起或止在逗號／頓號／分號（半句；正式規則「截斷經文等同引用錯誤」）
//   WARN_PUNCT_EDGE   字對、只有尾端標點被改（例：原文「，」遊戲收「。」）
//   FAIL_PUNCT        去標點後字對，中間標點不同
//   FAIL_REF          字對，但不在宣稱的節範圍（節號錯，或跨節卻只標單節）
//   FAIL_SPLICE       由不相鄰片段拼成（中間省略未標）
//   FAIL_TEXT         有字詞差異（錯字、漏字、多字、改字、他本用字）
//   ERR_ID / ERR_REF / ERR_NOPAGE 版本識別失敗／出處無法解析／缺章頁
function judge(pages, code, ch, quote, ref, field) {
  const page = pages(code, ch);
  if (!page) return { verdict: 'ERR_NOPAGE', detail: `${code}/${ch} 未快取` };
  if (!page.idOk) return { verdict: 'ERR_ID', detail: '頁面缺 ' + ID_BLOCK };
  let segs = [{ ch, from: 1, to: Infinity }];
  if (ref) {
    const r = parseRef(ref, code);
    if (!r) return { verdict: 'ERR_REF', detail: '出處無法解析：' + ref };
    if (r.code !== code) return { verdict: 'FAIL_REF', detail: `出處書卷 ${r.code} ≠ 章節 ${code}` };
    if (r.segs.some(g => g.ch !== ch)) return { verdict: 'FAIL_REF', detail: '出處跨章或章號不符：' + ref };
    segs = r.segs;
    const have = new Set(page.units.flatMap(u => u.nums));
    for (const g of segs) for (let v = g.from; v <= Math.min(g.to, 999); v++) if (!have.has(v)) return { verdict: 'FAIL_REF', detail: `第 ${v} 節不存在` };
  }
  const ix = page.ix || (page.ix = buildIndex(page.units));
  const q = W(quote);
  if (!q) return { verdict: 'FAIL_TEXT', detail: '引文為空' };
  const claimText = () => page.units.filter(u => u.nums.some(v => segs.some(g => v >= g.from && v <= g.to))).map(u => u.nums.join('-') + ' ' + u.text).join(' ');
  // 1. 原樣（W1-W3）
  let hits = allIdx(ix.S, q).map(a => ({ a, b: a + q.length, info: spanInfo(ix, a, a + q.length) }));
  let mode = 'exact';
  // 2. 尾端標點改動
  if (!hits.length) { const q2 = stripEdge(q); if (q2 && q2 !== q) { hits = allIdx(ix.S, q2).map(a => ({ a, b: a + q2.length, info: spanInfo(ix, a, a + q2.length) })); mode = 'edge'; } }
  if (hits.length) {
    const inside = hits.filter(h => inSegs(segs, ch, h.info.nums));
    const h = inside[0] || hits[0];
    const src = ix.S.slice(h.a, h.b), info = h.info;
    if (!inside.length) return { verdict: 'FAIL_REF', detail: `文字在 ${ch}:${info.first}${info.last !== info.first ? '-' + info.last : ''}，不在宣稱範圍`, found: info, src, claim: claimText() };
    if (mode === 'edge') {
      // 尾標點改了：看去掉後的片段在原文的邊界
      const srcEdgeEnd = ix.S[h.b] || '';
      const fixedEnd = (q.match(/[，。；：、！？]+$/) || [''])[0];
      return { verdict: 'WARN_PUNCT_EDGE', detail: `尾端標點：遊戲「${fixedEnd}」原文「${srcEdgeEnd}」；起點${info.sentStart ? '在句首' : '在句中'}`, found: info, src: ix.S.slice(h.a, h.b + 1) };
    }
    const exactWhole = info.wholeStart && info.wholeEnd;
    if (exactWhole) {
      // 宣稱範圍有沒有完整涵蓋？（例：標 24-26 但只引 24）
      const covered = segs.every(g => { const to = g.to === Infinity ? info.last : g.to; for (let v = g.from; v <= to; v++) if (!info.nums.includes(v)) return false; return true; });
      if (ref && !covered) return { verdict: 'PASS_WHOLE', detail: `整節，但只涵蓋 ${info.nums.join(',')}（出處範圍較寬）`, found: info, src };
      return { verdict: 'PASS_WHOLE', detail: info.nums.length > 1 ? `完整 ${info.nums.length} 節` : '整節', found: info, src };
    }
    if (info.sentStart && info.sentEnd) return { verdict: 'PASS_SENTENCE', detail: `${ch}:${info.first}${info.last !== info.first ? '-' + info.last : ''} 節內完整句`, found: info, src };
    return { verdict: 'WARN_CLAUSE', detail: `${info.sentStart ? '' : '起點在句中'}${!info.sentStart && !info.sentEnd ? '、' : ''}${info.sentEnd ? '' : '終點在句中（原文下一字「' + (ix.S[h.b] || '') + '」）'}`, found: info, src };
  }
  // 3. 去標點
  const qp = q.replace(PUNCT, '');
  const ph = allIdx(ix.P, qp);
  if (qp && ph.length) {
    const a = ix.pmap[ph[0]], b = ix.pmap[ph[0] + qp.length - 1] + 1; const info = spanInfo(ix, a, b);
    const src = ix.S.slice(a, b);
    if (!inSegs(segs, ch, info.nums)) return { verdict: 'FAIL_REF', detail: `去標點後在 ${ch}:${info.first}-${info.last}，不在宣稱範圍（另有標點差異）`, found: info, src };
    return { verdict: 'FAIL_PUNCT', detail: '標點：' + diffStr(q, src), found: info, src };
  }
  // 4. 拼接：拆成以標點為界的片段，每段都在範圍內且依序出現
  const parts = q.split(/(?<=[，。；：、！？])/).map(stripEdge).filter(Boolean);
  if (parts.length > 1) {
    let pos = 0, ok = true, gap = false; const locs = [];
    for (const p of parts) { const at = ix.S.indexOf(p, pos); if (at < 0) { ok = false; break; } if (pos && at > pos + 1) gap = true; locs.push(spanInfo(ix, at, at + p.length)); pos = at + p.length; }
    if (ok && gap) { const nums = [...new Set(locs.flatMap(l => l.nums))]; return { verdict: 'FAIL_SPLICE', detail: `由不相鄰片段組成（${ch}:${nums.join(',')}）`, found: { first: nums[0], last: nums[nums.length - 1], nums }, src: '' }; }
  }
  const nb = nearest(ix, q);
  if (nb) { const info = spanInfo(ix, nb.a, nb.b); return { verdict: 'FAIL_TEXT', detail: nb.diff, found: info, src: nb.src, ratio: +nb.ratio.toFixed(2) }; }
  return { verdict: 'FAIL_TEXT', detail: '本章找不到相近文字（可能跨章或非經文）' };
}

// ---------- 載入 ----------
function makePages(cacheDir) {
  const memo = {};
  return (code, ch) => {
    const k = code + '/' + ch; if (k in memo) return memo[k];
    const f = path.join(cacheDir, code, ch + '.html');
    return (memo[k] = fs.existsSync(f) ? parseChapter(fs.readFileSync(f, 'utf8')) : null);
  };
}
function loadContent(root) {
  const ctx = { window: {}, console: { log() {}, warn() {}, error() {} }, __out: {}, location: { hostname: 'x' } };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'schedule.js'), 'utf8'), ctx);
  vm.runInContext(fs.readFileSync(path.join(root, 'content.js'), 'utf8') + '\n;__out.CHAPTERS=CHAPTERS;__out.BIBLE_LINKS=BIBLE_LINKS;__out.CHARACTERS=CHARACTERS;__out.BOOK_INTRO=BOOK_INTRO;', ctx);
  return ctx.__out;
}
function locOf(o, key) { // 以 BIBLE_LINKS 為主、key 規則為輔，兩者不一致就報
  const m = String(o.BIBLE_LINKS[key] || '').match(/\/([A-Z0-9]{3})\.(\d+)\./);
  const k = parseKey(key);
  const a = m ? { code: m[1], ch: +m[2] } : null;
  if (a && k && (a.code !== k.code || a.ch !== k.ch)) return { ...a, warn: `BIBLE_LINKS ${a.code}/${a.ch} 與 key 規則 ${k.code}/${k.ch} 不一致` };
  return a || k;
}

// ---------- 抓取（只在 --fetch） ----------
async function fetchMissing(cacheDir, jobs) {
  const list = [...new Set(jobs)].filter(j => { const f = path.join(cacheDir, j + '.html'); return !(fs.existsSync(f) && fs.readFileSync(f, 'utf8').includes(ID_BLOCK)); });
  let i = 0; const bad = [];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function worker() {
    while (i < list.length) {
      const j = list[i++];
      for (let t = 0; t < 3; t++) {
        try {
          const r = await fetch('https://rcuv.hkbs.org.hk/CUNP1/' + j + '/'); const h = await r.text();
          if (!r.ok) throw Error('HTTP ' + r.status);
          if (!h.includes(ID_BLOCK)) throw Error('缺識別區塊');
          fs.mkdirSync(path.join(cacheDir, j.split('/')[0]), { recursive: true }); fs.writeFileSync(path.join(cacheDir, j + '.html'), h); await sleep(300); break;
        } catch (e) { if (t === 2) bad.push([j, e.message]); else await sleep(1500 * (t + 1)); }
      }
    }
  }
  await Promise.all([worker(), worker(), worker()]);
  console.log(`抓取：需要 ${list.length} 章，失敗 ${bad.length}`, bad);
}

// ---------- 舊工具重現（只為對照數字，不是建議做法） ----------
function compatCodex(html, quote) { // 叩叩 tools/scripture.cjs：整頁去標籤後 includes
  const canon = s => s.replace(/裡/g, '裏').replace(/[\n\s「」『』0-9]/g, '');
  const clean = s => s.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  return canon(clean(html.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ''))).includes(canon(quote));
}
function compatCodexLines(html) { // 叩叩的逐節解析（不認得 <b>20-21</b>）
  const clean = s => s.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim();
  const lines = {}; let current;
  for (const m of html.matchAll(/<b>(\d+)<\/b>|<span>([\s\S]*?)<\/span>|<\/article>|<script|<h[1-6]/g)) {
    if (m[1]) { current = m[1]; lines[current] = ''; } else if (m[2] && current) lines[current] += clean(m[2]); else current = null;
  }
  return lines;
}
function compatOfficial(html, quote) { // 正式 scripts/verify-scripture.js
  const src = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, '\n').replace(/&nbsp;/g, ' ');
  const nq = t => t.replace(/裡/g, '裏').replace(/[\n\s「」『』]/g, '');
  const frag = nq(quote.replace(/^「/, '').replace(/」$/, '')).replace(/\d+/g, '');
  return !!frag && nq(src).replace(/\d+/g, '').includes(frag);
}

// 舊工具對同一筆的判定（cases.json 的 compat 欄：'codex' 或 'official'），回 { verdict:'OLD_PASS'|'OLD_FAIL' }
function compatCase(c, cache) {
  const html = fs.readFileSync(path.join(cache, c.code, c.ch + '.html'), 'utf8');
  const ok = c.compat === 'codex' ? compatCodex(html, c.quote) : compatOfficial(html, c.quote);
  return { verdict: ok ? 'OLD_PASS' : 'OLD_FAIL', detail: c.compat };
}

// ---------- 主程式 ----------
async function main() {
  const argv = process.argv.slice(2); const opt = {};
  for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith('--')) { const k = argv[i].slice(2); opt[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } }
  if (!opt.cache) { console.error('需要 --cache <快取資料夾>（內含 {代碼}/{章}.html 原始章頁）'); process.exit(2); }
  const cache = path.resolve(opt.cache);
  const pages = makePages(cache);

  if (opt.cases) {
    const cases = JSON.parse(fs.readFileSync(opt.cases, 'utf8'));
    let pass = 0; const bad = [];
    const fixtures = makePages(path.join(path.dirname(path.resolve(opt.cases)), 'fixtures'));
    for (const c of cases.cases) {
      const r = c.compat ? compatCase(c, cache) : judge(c.fixture ? fixtures : pages, c.code, c.ch, c.quote, c.ref || null, c.field);
      if (r.verdict === c.expect) pass++; else bad.push({ id: c.id, expect: c.expect, got: r.verdict, detail: r.detail });
    }
    console.log(`案例 ${cases.cases.length} 筆：符合期望 ${pass}，不符 ${bad.length}`);
    bad.forEach(b => console.log('  ✖', JSON.stringify(b)));
    process.exit(bad.length ? 1 : 0);
  }

  if (!opt.content) { console.error('需要 --content <正式庫根目錄> 或 --cases <案例檔>'); process.exit(2); }
  const o = loadContent(path.resolve(opt.content));
  let chapters = o.CHAPTERS;
  if (opt.keys) { const ks = new Set(String(opt.keys).split(',')); chapters = chapters.filter(c => ks.has(String(c.chapter))); }

  if (opt.fetch) await fetchMissing(cache, chapters.map(c => { const l = locOf(o, String(c.chapter)); return l.code + '/' + l.ch; }));

  if (opt.compat) {
    const out = { codexMismatch: [], officialMismatch: [], codexProjection: [], codexMergedVerseBug: [] };
    for (const c of chapters) {
      const key = String(c.chapter), l = locOf(o, key);
      const html = fs.readFileSync(path.join(cache, l.code, l.ch + '.html'), 'utf8');
      for (const [f, q] of [['verse', c.verse], ['base', c.baseItem.desc], ['bonus', c.bonusItem.desc]]) {
        if (!compatCodex(html, q)) out.codexMismatch.push([key, f]);
        if (!compatOfficial(html, q)) out.officialMismatch.push([key, f]);
      }
      const lines = compatCodexLines(html); const v = (c.verseRef.match(/[:：]\s*(\d+)/) || [])[1];
      const canon = s => s.replace(/裡/g, '裏').replace(/[\n\s「」『』0-9]/g, '');
      if (canon(c.verse) !== canon(lines[v] || '')) out.codexProjection.push(key);
      if (/<b>\d+-\d+<\/b>/.test(html)) out.codexMergedVerseBug.push(key);
    }
    const s = a => a.map(x => [].concat(x).join(':')).sort();
    console.log(JSON.stringify({ codexMismatch: out.codexMismatch.length, officialMismatch: out.officialMismatch.length, sameSet: JSON.stringify(s(out.codexMismatch)) === JSON.stringify(s(out.officialMismatch)), codexProjection: out.codexProjection.length, chaptersWithMergedVerses: out.codexMergedVerseBug }));
    if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(out, null, 1));
    return;
  }

  if (opt.prose) { proseScan(o, chapters, pages, opt); return; }

  const rows = [];
  for (const c of chapters) {
    const key = String(c.chapter), l = locOf(o, key);
    if (l.warn) rows.push({ key, field: 'loc', verdict: 'WARN_LOC', detail: l.warn });
    const items = [['verse', c.verse, c.verseRef], ['base', c.baseItem.desc, null], ['bonus', c.bonusItem.desc, null]];
    for (const [field, quote, ref] of items) {
      const r = judge(pages, l.code, l.ch, quote, ref, field);
      rows.push({ key, field, quote, ref: ref ? ref.replace(/^[—\s]+/, '') : null, ...r, found: r.found ? { first: r.found.first, last: r.found.last, nums: r.found.nums } : undefined });
    }
    // 兩件裝備不拆同一節（正式 skill 規則）
    const b = rows[rows.length - 2], n = rows[rows.length - 1];
    if (b.found && n.found && b.found.nums.some(v => n.found.nums.includes(v))) rows.push({ key, field: 'base+bonus', verdict: 'WARN_SAME_VERSE', detail: `兩件裝備同在第 ${b.found.nums.filter(v => n.found.nums.includes(v)).join(',')} 節` });
    // 互動題 ref 與其中的「」引語
    if (c.interact) {
      for (const it of [...(c.interact.items || []), ...(c.interact.pairs || [])]) {
        const txt = (it.text || '') + ' ' + (it.l || '') + ' ' + (it.r || '');
        const pr = parseRef(it.ref, l.code);
        if (!pr || pr.segs.some(g => g.ch !== l.ch)) { rows.push({ key, field: 'interact', verdict: 'FAIL_REF', detail: 'ref 無法解析或跨章：' + it.ref }); continue; }
        for (const m of txt.matchAll(/「([^」]+)」/g)) {
          const r = judge(pages, l.code, l.ch, m[1], `${l.code} ${it.ref}`, 'interact');
          rows.push({ key, field: 'interact', quote: m[1], ref: it.ref, ...r, found: r.found ? { first: r.found.first, last: r.found.last, nums: r.found.nums } : undefined });
        }
      }
    }
  }
  const tally = {}; for (const r of rows) tally[r.field + ':' + r.verdict] = (tally[r.field + ':' + r.verdict] || 0) + 1;
  console.log(JSON.stringify(tally, null, 1));
  const bad = rows.filter(r => !/^PASS/.test(r.verdict));
  console.log(`非通過 ${bad.length} 筆（PASS_* 以外）`);
  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(rows, null, 1));
  process.exitCode = rows.some(r => /^(FAIL|ERR)/.test(r.verdict)) ? 1 : 0;
}

// ---------- 散文引語掃描（篩選用） ----------
// 抓 guide／hard／scene／q／choices／responses／reflection／interact 文字與人物冊 desc 中的「」引語。
// 只對 ≥4 字者比對本章（人物冊依 ref 的章）；前 12 字內有「N節」「N:M」就檢查是否落在該節。
function proseScan(o, chapters, pages, opt) {
  const res = { total: 0, found: 0, foundWrongVerse: [], punct: [], notFound: [] };
  const check = (key, code, ch, field, text, chs) => {
    for (const m of String(text).matchAll(/「([^「」]{4,})」/g)) {
      const q = W(m[1]); if (q.replace(PUNCT, '').length < 4) continue;
      res.total++;
      const before = String(text).slice(Math.max(0, m.index - 14), m.index);
      const vm1 = before.match(/(?:(\d+)[:：])?(\d+)(?:[-–](\d+))?(節)?[^\d]{0,6}$/);
      const cited = !!(vm1 && (vm1[1] || vm1[4]));
      let hit = null;
      for (const c of chs) { const p = pages(code, c); if (!p || !p.idOk) continue; const ix = p.ix || (p.ix = buildIndex(p.units)); const qq = stripEdge(q); const as = allIdx(ix.S, qq); if (as.length) { hit = { c, info: spanInfo(ix, as[0], as[0] + qq.length), all: as.flatMap(a => spanInfo(ix, a, a + qq.length).nums) }; break; } }
      if (hit) {
        res.found++;
        // 引語前同一句內出現的所有節號（「6:12、6:30 兩次」「13、41、45節」）都算宣稱位置
        const seg = before.split(/[」。\n]/).pop();
        const said = [...seg.matchAll(/(?:(\d+)[:：])?(\d+)(?:[-–](\d+))?/g)].map(x => ({ c: x[1] ? +x[1] : hit.c, a: +x[2], b: x[3] ? +x[3] : +x[2] }));
        if (cited && said.length) { const v = +vm1[2], v2 = vm1[3] ? +vm1[3] : v, cc = vm1[1] ? +vm1[1] : hit.c; if (cc === hit.c && !hit.all.some(n => said.some(r => r.c === hit.c && n >= r.a && n <= r.b))) res.foundWrongVerse.push({ key, field, quote: m[1], said: (vm1[1] ? vm1[1] + ':' : '') + v + (v2 !== v ? '-' + v2 : ''), actual: hit.c + ':' + hit.info.nums.join(','), context: before + '「' + m[1] + '」' }); }
        continue;
      }
      let ph = null;
      for (const c of chs) { const p = pages(code, c); if (!p) continue; const ix = p.ix || (p.ix = buildIndex(p.units)); if (ix.P.includes(q.replace(PUNCT, ''))) { ph = c; break; } }
      if (ph) res.punct.push({ key, field, quote: m[1], cited }); else res.notFound.push({ key, field, quote: m[1], cited, context: before + '「' + m[1] + '」' });
    }
  };
  for (const c of chapters) {
    const key = String(c.chapter), l = locOf(o, key);
    const g = c.guide || {};
    const fields = { intro: g.intro, focus: g.focus, outline: (g.outline || []).map(x => x.text).join('\n'), hard: [].concat(g.hard || []).join('\n'), scene: c.scene, q: c.q, choices: (c.choices || []).map(x => x.text).join('\n'), responses: Object.values(c.responses || {}).join('\n'), reflection: c.reflection, interact: c.interact ? JSON.stringify(c.interact) : '' };
    for (const [f, t] of Object.entries(fields)) if (t) check(key, l.code, l.ch, f, t, [l.ch]);
  }
  for (const [id, p] of Object.entries(o.CHARACTERS)) for (const [pk, per] of Object.entries(p.periods || {})) {
    const r = String(per.ref || ''); const code = NAME2CODE[(r.match(/^([\u4e00-\u9fff]+)/) || [])[1]];
    const chs = [...new Set([...r.matchAll(/(\d+)[:：]/g)].map(x => +x[1]))];
    if (code && chs.length) check('CHAR:' + id + '.' + pk, code, chs[0], 'character', per.desc, chs);
  }
  console.log(JSON.stringify({ total: res.total, found: res.found, foundWrongVerse: res.foundWrongVerse.length, punctOnly: res.punct.length, notFound: res.notFound.length, notFoundButCited: res.notFound.filter(x => x.cited).length }));
  if (opt.json) fs.writeFileSync(opt.json, JSON.stringify(res, null, 1));
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
module.exports = { parseRef, parseChapter, judge, makePages, W, ID_BLOCK };
