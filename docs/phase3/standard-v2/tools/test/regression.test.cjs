// 回歸測試：新章自檢工具（measure.cjs／check-v2.cjs／lib.cjs）
// 執行：node --test --test-reporter=dot docs/phase3/standard-v2/tools/test/
// 素材＝DEU2 主編第二關抓到、當時量測與自檢都沒抓到的錯（pilot-new/editor-gate2.md 第一節／第七節）。
// ⚠ 「修正前 DEU2」是【重建】的：git 紀錄裡沒有修正前版本（試產只留定稿一個 commit），
//   所以由定稿 DEU2.json 反向套用 `_writerNotes.第二關套用紀錄` 與 editor-gate2 第一節描述的修改重建。
//   凡重建處下面都標【重建】；依據：intro＝主編「補『；15 節又說「…」』」的反向；outline[3]＝主編描述
//   「利乏音人…、何利人、亞衛人先前住在這一帶」；skipText＝主編引的修正前原句；hint 開頭「撒烈溪是一條溪。」與
//   reflection 背景句「這和吩咐他們轉向北的是同一段話」＝主編「刪掉」的句子（reflection 的位置是推定）。
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync, spawnSync } = require('child_process');

const TOOLS = path.resolve(__dirname, '..');
const NEWDIR = path.resolve(TOOLS, '..', 'pilot-new', 'new');
const load = f => JSON.parse(fs.readFileSync(path.join(NEWDIR, f), 'utf8'));
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'v2tools-'));
const write = (name, obj) => { const p = path.join(TMP, name); fs.writeFileSync(p, JSON.stringify(obj)); return p; };
const measure = file => JSON.parse(execFileSync('node', [path.join(TOOLS, 'measure.cjs'), file, '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 }));
const check = args => { const r = spawnSync('node', [path.join(TOOLS, 'check-v2.cjs'), ...args, '--json'], { encoding: 'utf8', maxBuffer: 1 << 26 }); return { code: r.status, json: JSON.parse(r.stdout) }; };
const metric = (m, id) => m.metrics.find(x => x.id === id);
const len = s => Array.from(String(s).replace(/\s+/g, '')).length;
const clone = o => JSON.parse(JSON.stringify(o));

const FIXED2 = { DEU2: load('DEU2.json').DEU2 };
const FIXED1 = { DEU1: load('DEU1.json').DEU1 };
function buildPrefix() {   // 【重建】修正前 DEU2
  const c = clone(FIXED2.DEU2);
  c.guide.intro = c.guide.intro.replace('；15 節又說「耶和華的手也攻擊他們」', '');
  assert.notStrictEqual(c.guide.intro, FIXED2.DEU2.guide.intro, '重建 intro 失敗');
  c.guide.outline[3].text = '耶和華吩咐他們從摩押的境界亞珥經過，走近亞捫人之地，不可擾害他們，因為那地已賜給羅得的子孫為業。括號裡又插進一段說明：這地先前住過利乏音人（亞捫人稱他們為散送冥）、何利人、亞衛人，他們先前都住在這一帶。經文記下他們被除滅，由別族接著居住（20–23 節）。';
  c.interact.skipText = '沒關係，這六句先放著。往下走之前，可以把上面那節金句再讀一遍，讓它在心裡待一會兒。';
  c.interact.hint = '撒烈溪是一條溪。' + c.interact.hint;
  c.reflection = c.reflection.replace('」。', '」。這和吩咐他們轉向北的是同一段話。');
  return { DEU2: c };
}
const PRE2 = buildPrefix();

test('修正前 DEU2：M6 抓到「這一帶」範圍宣稱，且附標的節號', () => {
  const m = metric(measure(write('pre2.json', PRE2)), 'M6');
  const hit = m.hits.find(h => h.field === 'outline' && /這一帶/.test(h.note));
  assert.ok(hit, 'M6 沒抓到 outline「這一帶」');
  assert.match(hit.note, /標的：/);
  assert.match(hit.note, /17-23節/);   // 句中沒標節號，退而用所在段落的節範圍
});

test('修正前 DEU2：重話候選列出 2:15 不在必看層（安全句只指向 15 節不算呈現）', () => {
  const m = metric(measure(write('pre2.json', PRE2)), 'M6b');
  assert.match(m.lines.find(l => l.startsWith('DEU2：')), /2:15〔[^〕]*攻擊/);
});

test('修正前 DEU2：M8 報 skipText 沒有向神的對象，可見率不是 1', () => {
  const m = metric(measure(write('pre2.json', PRE2)), 'M8');
  assert.ok(m.lines.some(l => /DEU2\.skipText/.test(l) && /沒有向神的對象/.test(l)));
  const v = m.lines.find(l => /^DEU2：可見率/.test(l));
  assert.ok(v && !/可見率 1（/.test(v), '可見率不該是 1：' + v);
  assert.match(v, /完成互動者 1/);
  assert.strictEqual(m.status, 'fail');
});

test('修正前 DEU2：check-v2 新章模式在 skipText 擋下', () => {
  const r = check(['--new', write('pre2.json', PRE2)]);
  const ch = r.json.results.find(x => x.chapter === 'DEU2');
  assert.strictEqual(ch.status, 'block');
  assert.ok(ch.items.some(i => i.level === 'block' && /skipText/.test(i.msg) && /沒有向神的對象/.test(i.msg)));
  assert.strictEqual(r.code, 1);
});

test('修正後 DEU2：「這一帶」、2:15 重話候選、skipText 出口問題都不再出現', () => {
  const m = measure(write('fix2.json', FIXED2));
  assert.ok(!metric(m, 'M6').hits.some(h => /這一帶/.test(h.note)));
  assert.ok(!/2:15/.test(metric(m, 'M6b').lines.find(l => l.startsWith('DEU2：'))));
  const m8 = metric(m, 'M8');
  assert.ok(!m8.lines.some(l => /^❌ DEU2\.skipText/.test(l)));
  assert.match(m8.lines.find(l => /^DEU2：可見率/.test(l)), /可見率 1（doneText＋skipText）/);
});

test('M8 掃 skipText、形式讀宣告：定稿兩章合計 3 種形式（c、a、d）', () => {
  const m8 = metric(measure(write('both.json', { ...FIXED1, ...FIXED2 })), 'M8');
  const forms = m8.hits.map(h => h.note.split('｜')[0]);
  ['c 帶問題到神面前', 'a 照著說的一句話', 'd 安靜'].forEach(f => assert.ok(forms.includes(f), '缺形式 ' + f));
  assert.ok(m8.hits.some(h => h.chapter === 'DEU2' && h.field === 'skipText'));
});

test('字數扣安全句：DEU1 intro 本文＝總字數−登記的 intro 安全句字數；登記無漂移；超預算要如實報', () => {
  // 2026-12-20 主編複審後 intro 末句改成「45 節要連着 42–43 節讀：這一節記的是加低斯那一次。」（指回前後文，沒有條件句保護），
  // 本工具判它不是安全句短版、不登記，所以 intro 照實算；若日後登記了，這裡的算式自動跟著走。
  const c = FIXED1.DEU1, total = len(c.guide.intro);
  const safeIntro = (c._meta.safety || []).filter(s => s.field === 'guide.intro').reduce((a, s) => a + len(s.text), 0);
  const m = metric(measure(write('fix1.json', FIXED1)), 'M10');
  assert.ok(!m.lines.some(x => /登記的安全句|不存在/.test(x)), '登記不該漂移');
  const body = total - safeIntro;
  const l = m.lines.find(x => /^DEU1：安全句/.test(x));
  // 2026-12-20 夜 James 同意拿掉 hard[3] 最後一句後，DEU1 已無任何登記安全句：此時不應出現「安全句」行。
  if ((c._meta.safety || []).length === 0) assert.ok(!l, '沒有登記安全句卻列出安全句行：' + l);
  else assert.ok(l && l.includes(`intro 本文 ${body}（含安全句共 ${total}）`), l);
  assert.strictEqual(m.lines.some(x => new RegExp(`^DEU1〔有 budgetNote〕：intro ${body}>180`).test(x)), body > 180);
});

test('字數扣安全句：DEU2 修正前 intro 本文 214（含 274、安全句 60）；定稿 232（含 292）', () => {
  const pre = metric(measure(write('pre2.json', PRE2)), 'M10').lines.find(x => /^DEU2：安全句/.test(x));
  assert.match(pre, /intro 本文 214（含安全句共 274）/);
  assert.match(pre, /其中 intro 60 字/);
  const fix = metric(measure(write('fix2.json', FIXED2)), 'M10').lines.find(x => /^DEU2：安全句/.test(x));
  assert.match(fix, /intro 本文 232（含安全句共 292）/);
});

test('必看字數扣安全句：DEU2 定稿 592（measure 原 652−60，editor-gate2 口徑）', () => {
  const m = metric(measure(write('fix2.json', FIXED2)), 'M10');
  assert.match(m.lines.find(l => /^必看字數/.test(l)), /DEU2 592（已扣安全句 60）/);
});

test('_meta.safety 登記句不在成品時報錯（登記與成品漂移）', () => {
  const bad = clone(FIXED2); bad.DEU2._meta.safety[0].text = '讀到 99 節若想起別的事：這是一句成品裡沒有的安全句。';
  const m = metric(measure(write('drift1.json', bad)), 'M10');
  assert.strictEqual(m.status, 'fail');
  assert.ok(m.lines.some(l => /登記的安全句在 guide\.intro 找不到/.test(l)));
  const c = check(['--new', write('drift1.json', bad)]);
  assert.ok(c.json.results[0].items.some(i => i.level === 'block' && /找不到/.test(i.msg)));
  const bad2 = clone(FIXED2); bad2.DEU2._meta.safety[0].field = 'guide.nothing';
  assert.ok(metric(measure(write('drift2.json', bad2)), 'M10').lines.some(l => /不存在/.test(l)));
});

test('check-v2 對新章不再「0 章比對略過」（--new 與舊式「空舊稿」兩種呼叫）', () => {
  const a = check(['--new', path.join(NEWDIR, 'DEU2.json')]);
  assert.strictEqual(a.json.results.length, 1);
  assert.strictEqual(a.json.results[0].mode, 'new');
  assert.ok(!a.json.skipped.includes('DEU2'));
  const b = check([write('empty.json', {}), path.join(NEWDIR, 'DEU1.json')]);
  assert.strictEqual(b.json.results[0].mode, 'new');
  assert.strictEqual(b.json.results[0].chapter, 'DEU1');
});

test('check-v2 新章模式：定稿兩章無硬錯；欄位、預算、「」判定、出口都有報', () => {
  ['DEU1', 'DEU2'].forEach(k => {
    const ch = check(['--new', path.join(NEWDIR, k + '.json')]).json.results[0];
    assert.notStrictEqual(ch.status, 'block', k + ' 不該有硬錯：' + JSON.stringify(ch.items.filter(i => i.level === 'block')));
    const all = ch.items.map(i => i.msg).join('\n');
    assert.match(all, /欄位齊全/); assert.match(all, /「」判定：\d+ 條/); assert.match(all, /出口：/); assert.match(all, /預算來源/);
  });
});

test('check-v2 新章模式：欄位缺漏、回應節數>1、指示句、「還沒辦法：」標籤都擋', () => {
  const c = clone(FIXED1); const x = c.DEU1;
  x.guide.hard = []; delete x.positions;
  x.responses.A = '請看 5 節和 9 節。只讀第 3 節就好。';
  x.choices[2].text = '還沒辦法：我說不上來';
  const ch = check(['--new', write('broken.json', c)]).json.results[0];
  const msgs = ch.items.filter(i => i.level === 'block').map(i => i.msg).join('\n');
  assert.match(msgs, /欄位缺漏：[^\n]*guide\.hard/); assert.match(msgs, /欄位缺漏：[^\n]*positions/);
  assert.match(msgs, /回應節數 >1/); assert.match(msgs, /指示句/); assert.match(msgs, /還沒辦法：/);
});

test('「」引文：實際所在節與句中最近標的節號不一致會列出（主編第七節第 5 點的句式）', () => {
  const c = clone(FIXED2); c.DEU2.guide.intro = c.DEU2.guide.intro.replace('15 節又說', '14 節又說');
  const r = check(['--new', write('mis.json', c)]).json.results[0];
  assert.ok(r.items.some(i => /不一致/.test(i.msg) && /實際在 2:15，句中最近標的 14 節/.test(i.msg)));
});

test('check-v2 新章模式：改一個字的經文引文會被判 FAIL 擋下', () => {
  const c = clone(FIXED2); c.DEU2.guide.intro = c.DEU2.guide.intro.replace('耶和華的手也攻擊他們', '耶和華的手也攻打他們');
  const r = check(['--new', write('altered.json', c)]);
  assert.strictEqual(r.json.results[0].status, 'block');
  assert.ok(r.json.results[0].items.some(i => i.level === 'block' && /FAIL/.test(i.msg)));
});

test('舊式「舊稿＋新稿」比對沒壞：舊 pilot 照常比對、修訂章仍略過不當新章', () => {
  const dir = path.resolve(TOOLS, '..', '..', 'pilot');
  const r = check([path.join(dir, 'old-pilot.json'), path.join(dir, 'new-pilot.json')]);
  assert.strictEqual(r.json.results.length, 4);
  assert.ok(r.json.results.every(x => x.mode !== 'new'));
  assert.deepStrictEqual(r.json.skipped.sort(), ['NUM21', 'NUM24', 'NUM25']);
});

test('舊第一輪 8 章：measure 跑得完、M1–M10 與新增 M6b 都在、未登記安全句的章 M10 不受影響', () => {
  const m = measure(path.resolve(TOOLS, '..', 'pilot', 'new-batch.json'));
  ['M1', 'M2', 'M2b', 'M3', 'M4', 'M5', 'M6', 'M6b', 'M7', 'M8', 'M9', 'M10'].forEach(id => assert.ok(metric(m, id), '缺 ' + id));
  assert.ok(!metric(m, 'M10').lines.some(l => /安全句/.test(l)));
});
