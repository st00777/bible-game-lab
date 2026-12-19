// 樣品檢查：經文嚴格驗證（用 phase3 verify-strict.cjs 的 judge）、凍結欄位、字數、形狀、快篩。只讀、只輸出報告。
const fs = require('fs');
const S = require(require('path').join(__dirname,'../../scripture/verify-strict.cjs'));
const DIR = require('path').join(__dirname,'..')+'/';
const OLD = JSON.parse(fs.readFileSync(DIR + 'old-reps.json', 'utf8'));
const NEW = JSON.parse(fs.readFileSync(DIR + 'new-reps.json', 'utf8'));
const pages = S.makePages((process.env.CUNP1_CACHE||'cunp1-cache'));
const LOC = { GEN22: ['GEN', 22], EXO15: ['EXO', 15], LEV13: ['LEV', 13], GEN36: ['GEN', 36], ROM9: ['ROM', 9], REV18: ['REV', 18], JN1_3: ['1JN', 3] };
const len = s => Array.from(String(s || '').replace(/\s+/g, '')).length;
const strip = s => String(s).replace(/^[「]/, '').replace(/[」]$/, '');
const out = { scripture: [], unregistered: [], frozen: [], shape: [], counts: {}, screen: {} };

function visibleText(c) { // 玩家看得到的欄位（必看＋展開），不含 understandingGoal 等團隊欄位
  const g = c.guide || {};
  const t = { intro: g.intro, focus: g.focus, outline: (g.outline || []).map(x => x.text).join('\n'), hard: [].concat(g.hard || []).join('\n'), scene: c.scene, reflection: c.reflection };
  if (c.interact) { const i = c.interact; t.interact = [i.prompt, i.hint, i.doneText, i.skipText, ...(i.items || []).map(x => x.text), ...(i.pairs || []).flatMap(p => [p.l, p.r])].join('\n'); }
  else { t.q = c.q; t.choices = c.choices.map(x => x.text).join('\n'); t.responses = Object.values(c.responses).join('\n'); }
  return t;
}
function seen(c, mode) { // 600 口徑（Skill:56），不含金句；mode avg|max
  const g = c.guide;
  let core;
  if (c.interact) { const i = c.interact; core = len(i.prompt) + (i.items || []).reduce((a, x) => a + len(x.text), 0) + (i.pairs || []).reduce((a, p) => a + len(p.l) + len(p.r), 0) + len(i.hint) + len(i.doneText); }
  else { const rs = Object.values(c.responses).map(len); core = len(c.q) + c.choices.reduce((a, x) => a + len(x.text), 0) + (mode === 'max' ? Math.max(...rs) : rs.reduce((a, b) => a + b, 0) / rs.length); }
  return Math.round(len(g.intro) + len(g.focus) + len(c.scene) + core + len(c.reflection));
}
function fields(c) {
  const g = c.guide; const r = { intro: len(g.intro), focus: len(g.focus), scene: len(c.scene), reflection: len(c.reflection), hard: len([].concat(g.hard || []).join('')), outline: len((g.outline || []).map(x => x.text).join('')), verse: len(c.verse) };
  if (c.interact) { const i = c.interact; r.prompt = len(i.prompt); r.items = (i.items || []).map(x => len(x.text)).concat((i.pairs || []).map(p => len(p.l) + '/' + len(p.r))); r.doneText = len(i.doneText); r.hint = len(i.hint); }
  else { r.q = len(c.q); r.choices = c.choices.map(x => len(x.text)); r.responses = Object.values(c.responses).map(len); }
  return r;
}
for (const [key, c] of Object.entries(NEW)) {
  const [code, ch] = LOC[key];
  const o = OLD[key];
  const viewNew = { ...c }; // 新玩家實際看到的（互動章不看 q/choices）
  // 1. 經文：金句、兩件裝備、登記的引語、互動 ref
  const items = [['verse', c.verse, c.verseRef], ['baseItem.desc', c.baseItem.desc, null], ['bonusItem.desc', c.bonusItem.desc, null], ...c.scripture.map(s => [s.field, s.quote, s.ref])];
  for (const [f, q, ref] of items) {
    const r = S.judge(pages, code, ch, strip(q), ref ? (/[\u4e00-\u9fff]/.test(ref) ? ref : code + ' ' + ref) : null, f);
    const isNew = !(f === 'verse' && c.verse === o.verse) && !(f.endsWith('Item.desc') && c[f.split('.')[0]].desc === o[f.split('.')[0]].desc);
    out.scripture.push({ key, field: f, ref: ref ? String(ref).replace(/^[—\s]+/, '') : '(本章)', quote: strip(q), verdict: r.verdict, detail: r.detail, found: r.found ? `${ch}:${r.found.nums.join(',')}` : '', isNew });
  }
  if (c.interact) for (const it of [...(c.interact.items || []), ...(c.interact.pairs || [])]) {
    const pr = S.parseRef(it.ref, code); const p = pages(code, ch); const have = new Set(p.units.flatMap(u => u.nums));
    const ok = pr && pr.segs.every(g => g.ch === ch && g.from >= 1 && have.has(g.from) && (g.to === Infinity || have.has(g.to)));
    out.scripture.push({ key, field: 'interact.ref', ref: it.ref, quote: it.text || (it.l + '↔' + it.r), verdict: ok ? 'REF_OK' : 'REF_BAD', detail: '節號存在於本章（內容為轉述，不加引號）', isNew: true });
  }
  // 2. 未登記的「」
  const reg = c.scripture.map(s => S.W(s.quote));
  const vis = visibleText(c);
  for (const [f, t] of Object.entries(vis)) for (const m of String(t || '').matchAll(/「([^「」]+)」/g)) {
    const q = S.W(m[1]);
    if (reg.some(x => x === q || x.includes(q))) continue;
    if ((c.nonScriptureQuotes || []).includes(m[1])) { out.unregistered.push({ key, field: f, quote: m[1], status: '登記為非經文（V7 白名單）' }); continue;}
    const oldVis = Object.values(visibleText(o)).join('\n');
    const inherited = oldVis.includes('「' + m[1] + '」');
    out.unregistered.push({ key, field: f, quote: m[1], status: inherited ? '沿用舊欄位（未改寫，不在本次範圍）' : '⚠ 新寫且未登記' });
  }
  // 3. 凍結欄位
  const fz = [];
  for (const it of ['baseItem', 'bonusItem']) for (const k of ['name', 'emoji', 'slot']) if (c[it][k] !== o[it][k]) fz.push(`${it}.${k} 變了`);
  if (String(c.chapter) !== String(o.chapter)) fz.push('chapter key 變了');
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const st = { key, rev: c.rev, choicesSame: same(c.choices, o.choices), responsesSame: same(c.responses, o.responses), qSame: c.q === o.q, reflTitleSame: c.reflectionTitle === o.reflectionTitle, reflSame: c.reflection === o.reflection, interactAdded: !!c.interact && !o.interact, baseDescSame: c.baseItem.desc === o.baseItem.desc, bonusDescSame: c.bonusItem.desc === o.bonusItem.desc, verseSame: c.verse === o.verse, frozenBreaks: fz };
  st.needsRev = !(st.choicesSame && st.responsesSame && st.qSame && st.reflTitleSame && st.reflSame && !st.interactAdded);
  out.frozen.push(st);
  // 4. 形狀（對照 validateContent 11 與 spec 字數）
  const sh = [];
  if (c.interact) {
    const i = c.interact;
    for (const f of ['prompt', 'hint', 'doneText', 'skipText']) if (!String(i[f] || '').trim()) sh.push('缺 ' + f);
    if (i.kind === 'order') { if (i.items.length < 4 || i.items.length > 6) sh.push('排序幕數'); i.items.forEach(x => len(x.text) > 22 && sh.push('幕超過22字：' + x.text)); if (new Set(i.items.map(x => x.id)).size !== i.items.length) sh.push('id 重複'); }
    if (i.kind === 'match') { if (i.pairs.length < 2 || i.pairs.length > 4) sh.push('配對組數'); i.pairs.forEach(p => { if (len(p.l) > 16 || len(p.r) > 16) sh.push('配對超過16字：' + p.l + '/' + p.r); }); if (new Set(i.pairs.map(p => p.l)).size !== i.pairs.length || new Set(i.pairs.map(p => p.r)).size !== i.pairs.length) sh.push('左右重複'); }
  }
  if (!Array.isArray(c.choices) || c.choices.length !== 4) sh.push('choices 不是 4 格（舊紀錄需要）');
  for (const k of 'ABCD') if (!c.responses[k]) sh.push('缺回應 ' + k);
  out.shape.push({ key, issues: sh });
  // 5. 字數
  out.counts[key] = { old: { seenAvg: seen(o, 'avg'), seenMax: seen(o, 'max'), withVerseAvg: seen(o, 'avg') + len(o.verse), fields: fields(o) }, new: { seenAvg: seen(c, 'avg'), seenMax: seen(c, 'max'), withVerseAvg: seen(c, 'avg') + len(c.verse), fields: fields(c) } };
  // 新玩家看到的回應：互動章看 doneText
  // 6. 快篩（只算玩家看得到的回應／doneText／默想）
  const scr = t => ({ 成熟: (t.match(/成熟/g) || []).length, 你願不願意: (t.match(/你願不願意|願意.{0,6}嗎/g) || []).length, 今天: (t.match(/今天/g) || []).length, 找人傳話: (t.match(/找一個|傳一句|找那個|跟.{0,4}說一句/g) || []).length });
  const respText = x => x.interact ? [x.interact.doneText, x.reflection].join('\n') : [...Object.values(x.responses), x.reflection].join('\n');
  out.screen[key] = { old: scr(respText(o)), new: scr(respText(c)) };
}
fs.writeFileSync(DIR + 'check-output.json', JSON.stringify(out, null, 1));
const bad = out.scripture.filter(r => !/^PASS|REF_OK/.test(r.verdict));
console.log('經文筆數', out.scripture.length, '非 PASS', bad.length); bad.forEach(b => console.log(' ✖', JSON.stringify(b)));
out.unregistered.forEach(u => console.log(' 「」', u.key, u.field, u.quote, u.status));
out.shape.forEach(s => s.issues.length && console.log(' 形狀', s.key, s.issues));
out.frozen.forEach(f => console.log(' 凍結', JSON.stringify(f)));
for (const [k, v] of Object.entries(out.counts)) console.log(' 字數', k, 'old', v.old.seenAvg, v.old.seenMax, 'new', v.new.seenAvg, v.new.seenMax, JSON.stringify(v.new.fields));
for (const [k, v] of Object.entries(out.screen)) console.log(' 快篩', k, JSON.stringify(v));
