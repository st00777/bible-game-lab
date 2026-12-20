'use strict';
/* 審稿比較頁 v2。無建置步驟、不連網、不放 GA。
   localStorage 只用前綴 ccreview.v2.（偏好 ui.*、各章審稿 r.<章鍵>）；不提供、也不呼叫 clear()。 */
(function () {
  var PFX = 'ccreview.v2.';
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(PFX + k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(PFX + k, v); } catch (e) {} }
  };
  var BG_LIMIT = 2 * 60 * 1000;   // 切到背景超過 2 分鐘就自動暫停
  var VERDICT = { pass: '放行', fix: '要改', reject: '退回' };
  var K = ['A', 'B', 'C', 'D'];

  var DATA = null, S = { ch: null, view: store.get('ui.view', 'both'), size: store.get('ui.size', '17'), pick: {} };
  if (['old', 'new', 'both'].indexOf(S.view) < 0) S.view = 'both';
  if (['17', '20', '23'].indexOf(S.size) < 0) S.size = '17';
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cc(s) { return Array.from(String(s == null ? '' : s).replace(/\s+/g, '')).length; }

  /* ── 必看字數（口徑同 docs/phase3/inventory/inventory.cjs：intro＋focus＋scene＋reflection＋題目類／互動類，不含金句）── */
  function iaItemsText(ia) {
    return (ia.items || []).map(function (x) { return x.text || ''; }).join('') + (ia.pairs || []).map(function (p) { return (p.l || '') + (p.r || ''); }).join('') + (ia.sides || []).map(function (p) { return p.text || ''; }).join('');
  }
  function seen(o) {
    var g = o.guide || {}, base = cc(g.intro) + cc(g.focus) + cc(o.scene) + cc(o.reflection);
    if (o.interact) { var ia = o.interact; return { avg: base + cc(ia.prompt) + cc(iaItemsText(ia)) + cc(ia.hint) + cc(ia.doneText), max: base + cc(ia.prompt) + cc(iaItemsText(ia)) + cc(ia.hint) + Math.max(cc(ia.doneText), cc(ia.skipText)) }; }
    var cs = (o.choices || []).reduce(function (a, c) { return a + cc(c.text); }, 0);
    var rs = K.map(function (k) { return cc((o.responses || {})[k]); });
    return { avg: Math.round((base + cc(o.q) + cs + rs.reduce(function (a, b) { return a + b; }, 0) / 4) * 10) / 10, max: base + cc(o.q) + cs + Math.max.apply(null, rs) };
  }

  /* ── 章節畫面（必看在前、展開層用 <details>）── */
  function paneHTML(o, label, cls, pid) {
    if (!o) return '<div class="pane"><div class="pane-h"><span class="tag ' + cls + '">' + label + '</span></div><p class="missing">這一章沒有' + label + '資料。</p></div>';
    var g = o.guide || {}, n = seen(o), h = '';
    h += '<div class="pane"><div class="pane-h"><span class="tag ' + cls + '">' + label + '</span><span class="cnt">必看 ' + (n.avg === n.max ? n.avg : n.avg + '（最長回應 ' + n.max + '）') + ' 字（不含金句）</span></div>';
    if (g.intro) h += '<div class="blk"><div class="lbl">導讀</div><p>' + esc(g.intro) + '</p></div>';
    if (g.focus) h += '<div class="blk focus">' + esc(g.focus) + '</div>';
    if (o.verse) h += '<div class="blk verse">' + esc(o.verse) + '<small>' + esc(o.verseRef || '') + '</small></div>';
    if (o.scene) h += '<div class="blk scene"><div class="lbl">場景</div><p>' + esc(o.sceneEmoji || '') + ' ' + esc(o.scene) + '</p></div>';
    var qh = '';
    if (o.q) {
      qh += '<div class="blk"><p class="q">' + esc(o.q) + '</p>';
      var sel = S.pick[pid];
      (o.choices || []).forEach(function (c) { qh += '<button type="button" class="choice" data-pick="' + pid + '" data-k="' + esc(c.k) + '" aria-pressed="' + (sel === c.k) + '"><b>' + esc(c.k) + '</b>' + esc(c.text) + '</button>'; });
      if (sel && o.responses && o.responses[sel] != null) qh += '<div class="resp">' + esc(o.responses[sel]) + '</div>';
      else qh += '<p class="muted">點一個選項，看對應的回應。</p>';
      qh += '</div>';
    }
    // 互動章（類型Ⅲ）同時留著舊四選一：新玩家只做互動，舊題只在重看舊紀錄時出現，所以收進展開層
    if (qh && !o.interact) h += qh;
    if (o.interact) {
      var ia = o.interact, open = S.pick[pid + ':ia'];
      h += '<div class="blk"><div class="lbl">互動（' + esc({ order: '排序', match: '配對', sides: '分邊' }[ia.kind] || ia.kind || '') + '）</div><p class="q">' + esc(ia.prompt || '') + '</p>';
      if (ia.kind === 'order') h += '<p class="muted">遊戲裡會打亂順序讓玩家排；這裡照正確順序列出。</p>';
      var li = '';
      (ia.sides || []).forEach(function (s) { li += '<li><b>' + esc(s.label || '') + '</b>　' + esc(s.text) + ' <span class="muted">' + esc(s.ref || '') + '</span></li>'; });
      (ia.items || []).forEach(function (s) { li += '<li>' + esc(s.text) + ' <span class="muted">' + esc(s.ref || '') + '</span></li>'; });
      (ia.pairs || []).forEach(function (p) { li += '<li>' + esc(p.l) + ' ⇄ ' + esc(p.r) + ' <span class="muted">' + esc(p.ref || '') + '</span></li>'; });
      if (li) h += '<ul class="items">' + li + '</ul>';
      if (ia.hint) h += '<details><summary>提示</summary><p>' + esc(ia.hint) + '</p></details>';
      h += '<button type="button" class="choice" data-ia="' + pid + '" aria-pressed="' + !!open + '">' + (open ? '收起完成文與略過文' : '看完成文與略過文') + '</button>';
      if (open) { h += '<div class="resp"><b>完成文</b>　' + esc(ia.doneText || '') + '</div>'; if (ia.skipText) h += '<div class="resp"><b>略過</b>　' + esc(ia.skipText) + '</div>'; }
      h += '</div>';
      if (qh) h += '<details><summary>舊四選一（凍結，只在重看舊紀錄時出現）</summary>' + qh + '</details>';
    }
    if (o.reflection) h += '<div class="blk"><div class="lbl">默想・' + esc(o.reflectionTitle || '') + '</div><p>' + esc(o.reflection) + '</p></div>';
    // 展開層
    if (Array.isArray(g.outline) && g.outline.length) h += '<details><summary>展開：節次大綱（' + g.outline.length + ' 段）</summary><ul>' + g.outline.map(function (r) { return '<li><b>' + esc(r.nodes) + '</b>　' + esc(r.text) + '</li>'; }).join('') + '</ul></details>';
    if (Array.isArray(g.hard) && g.hard.length) h += '<details><summary>展開：難處說明（' + g.hard.length + ' 則）</summary><ul>' + g.hard.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></details>';
    [['baseItem', '裝備（基本）'], ['bonusItem', '裝備（默想）']].forEach(function (p) { var it = o[p[0]]; if (it) h += '<details><summary>' + p[1] + '：' + esc(it.emoji || '') + ' ' + esc(it.name || '') + '</summary><p class="equip">' + esc(it.desc || '') + ' <span class="muted">' + esc(it.descRef || '') + (it.slot ? '・' + esc(it.slot) : '') + '</span></p></details>'; });
    if (o.goal || o.budgetNote) h += '<details><summary>設計單（團隊用，玩家看不到）</summary>' + (o.goal ? '<p><b>目標</b>　' + esc(o.goal.one || '') + '</p><p><b>不在這裡做</b>　' + esc(o.goal.notHere || '') + '</p>' : '') + (o.budgetNote ? '<p><b>budgetNote</b>　' + esc(o.budgetNote) + '</p>' : '') + '</details>';
    return h + '</div>';
  }

  /* ── 審稿狀態（每章一筆）── */
  function load(k) { try { var r = JSON.parse(store.get('r.' + k, 'null')); if (r && typeof r === 'object') return r; } catch (e) {} return { status: 'idle', accMs: 0, segStart: null, lastBeat: null, hiddenAt: null, verdict: '', note: '', notice: '' }; }
  function save(k, r) { store.set('r.' + k, JSON.stringify(r)); }
  function elapsed(r) { return r.accMs + (r.status === 'running' && r.segStart ? Math.max(0, Date.now() - r.segStart) : 0); }
  function fmt(ms) { var s = Math.floor(ms / 1000), m = Math.floor(s / 60); return m + ':' + ('0' + (s % 60)).slice(-2); }
  function mins(ms) { return Math.round(ms / 6000) / 10; }
  /* 重新載入時：若上次是跑著的，以最後心跳判斷；離開超過 2 分鐘就停在最後心跳那一刻 */
  function recover(k) {
    var r = load(k); if (r.status !== 'running') return r;
    var beat = r.lastBeat || r.segStart || Date.now();
    if (Date.now() - beat > BG_LIMIT) { r.accMs += Math.max(0, beat - (r.segStart || beat)); r.status = 'paused'; r.segStart = null; r.hiddenAt = null; r.notice = '你離開這一頁超過 2 分鐘，計時已自動暫停（只算到離開那一刻）。要繼續請按「繼續」。'; save(k, r); }
    return r;
  }
  function act(k, what) {
    var r = load(k), now = Date.now();
    if (what === 'start' || what === 'resume') { r.status = 'running'; r.segStart = now; r.lastBeat = now; r.hiddenAt = null; r.notice = ''; }
    else if (what === 'pause' && r.status === 'running') { r.accMs += now - r.segStart; r.status = 'paused'; r.segStart = null; r.notice = ''; }
    else if (what === 'done') { if (r.status === 'running') r.accMs += now - r.segStart; r.status = 'done'; r.segStart = null; r.hiddenAt = null; r.notice = ''; }
    save(k, r); renderReview();
  }
  function setVerdict(k, v) { var r = load(k); r.verdict = r.verdict === v ? '' : v; save(k, r); renderReview(); renderChips(); }

  function renderReview() {
    var k = S.ch, r = load(k), c = chapter(k), root = $('review'); if (!c) return;
    var t = elapsed(r), run = r.status === 'running';
    var main = r.status === 'idle' ? '<button type="button" class="btn" data-act="start">開始審這章</button>'
      : r.status === 'running' ? '<button type="button" class="btn" data-act="pause">暫停</button><button type="button" class="btn" data-act="done">審完</button>'
      : r.status === 'paused' ? '<button type="button" class="btn" data-act="resume">繼續</button><button type="button" class="btn" data-act="done">審完</button>'
      : '<button type="button" class="btn" data-act="resume">再審一次（接著累計）</button>';
    var state = { idle: '尚未開始', running: '計時中', paused: '已暫停', done: '已審完' }[r.status];
    root.innerHTML = '<h2>審這一章：' + esc(c.title) + '</h2>' +
      (r.notice ? '<div class="notice" role="alert">' + esc(r.notice) + '</div>' : '') +
      '<div class="timer" id="timer" aria-live="off">' + fmt(t) + '</div><p class="sub">' + state + (r.status === 'done' ? '　共 ' + mins(t) + ' 分鐘' : '') + '　切到背景超過 2 分鐘會自動暫停。</p>' +
      '<div class="row">' + main + '</div>' +
      '<div class="row verdict" role="group" aria-label="判定">' + ['pass', 'fix', 'reject'].map(function (v) { return '<button type="button" class="' + v + '" data-verdict="' + v + '" aria-pressed="' + (r.verdict === v) + '">' + VERDICT[v] + '</button>'; }).join('') + '</div>' +
      '<label class="sub" for="note">備註</label><textarea id="note" rows="4" placeholder="這章哪裡好、哪裡要改…">' + esc(r.note) + '</textarea>';
    $('note').addEventListener('input', function (e) { var x = load(k); x.note = e.target.value; save(k, x); });
  }
  function tick() {
    var k = S.ch; if (!k) return; var r = load(k);
    if (r.status === 'running') { var tm = $('timer'); if (tm) tm.textContent = fmt(elapsed(r)); if (!r.hiddenAt) { r.lastBeat = Date.now(); save(k, r); } }
  }
  /* 背景暫停：隱藏時記下時刻；回來時若超過 2 分鐘，只算到離開那一刻並暫停 */
  document.addEventListener('visibilitychange', function () {
    var k = S.ch; if (!k) return; var r = load(k); if (r.status !== 'running') return;
    if (document.visibilityState === 'hidden') { r.hiddenAt = Date.now(); r.lastBeat = r.hiddenAt; save(k, r); }
    else if (r.hiddenAt) {
      var gap = Date.now() - r.hiddenAt;
      if (gap > BG_LIMIT) { r.accMs += Math.max(0, r.hiddenAt - r.segStart); r.status = 'paused'; r.segStart = null; r.notice = '你離開這一頁超過 2 分鐘（約 ' + Math.round(gap / 60000) + ' 分鐘），計時已自動暫停，只算到離開那一刻。要繼續請按「繼續」。'; }
      r.hiddenAt = null; r.lastBeat = Date.now(); save(k, r); renderReview();
    }
  });
  setInterval(tick, 1000);

  /* ── 頁面 ── */
  function chapter(k) { return DATA.chapters.filter(function (c) { return c.key === k; })[0]; }
  function renderChips() {
    $('chips').innerHTML = DATA.chapters.map(function (c) { var r = load(c.key); return '<button type="button" class="chip" role="tab" data-ch="' + esc(c.key) + '" aria-selected="' + (c.key === S.ch) + '"><span class="dot ' + (r.verdict || '') + '"></span>' + esc(c.key) + '<small>' + (r.status === 'done' ? '審畢 ' + mins(r.accMs) + ' 分' : r.status === 'idle' ? '未審' : '審稿中') + '</small></button>'; }).join('');
  }
  function renderStage() {
    var c = chapter(S.ch), v = S.view, h = '';
    var o = paneHTML(c.old, '舊版', '', 'old'), n = paneHTML(c.new, '新版', 'new', 'new');
    $('stage').className = 'stage' + (v === 'both' ? ' both' : '');
    if (v === 'both') h = '<p class="swipe-hint">← 左右滑動，切換舊版／新版 →</p><div class="panes both">' + o + n + '</div>';
    else h = '<div class="panes">' + (v === 'old' ? o : n) + '</div>';
    $('stage').innerHTML = '<p class="sub" style="padding:0 10px">' + esc(c.title) + (c.genre ? '・' + esc(c.genre) : '') + '</p>' + (c.reviewHint ? '<p class="hint">' + esc(c.reviewHint) + '</p>' : '') + h;
  }
  function renderBar() {
    document.querySelectorAll('#seg-view button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.view)); });
    document.querySelectorAll('#seg-size button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.size)); });
    document.documentElement.style.setProperty('--b', S.size + 'px');
  }
  function go(k) { S.ch = k; store.set('ui.ch', k); S.pick = {}; var r = recover(k); renderChips(); renderStage(); renderReview(); }

  /* ── 匯出 ── */
  function exportText() {
    var L = ['【審稿紀錄】' + DATA.meta.title, '資料版本：' + DATA.meta.updated + '　匯出時間：' + new Date().toLocaleString('zh-TW'), ''];
    DATA.chapters.forEach(function (c) { var r = load(c.key); L.push(c.key + '｜' + (VERDICT[r.verdict] || '未判定') + '｜' + (r.status === 'idle' ? '未審' : mins(elapsed(r)) + ' 分鐘' + (r.status === 'done' ? '' : '（' + { running: '計時中', paused: '已暫停' }[r.status] + '）')) + '｜' + (r.note ? r.note.replace(/\s*\n\s*/g, ' ／ ') : '（無備註）')); });
    return L.join('\n');
  }

  function init() {
    $('meta-line').textContent = DATA.meta.title + '（資料 ' + DATA.meta.updated + '）' + (DATA.meta.note ? '・' + DATA.meta.note : '');
    var saved = store.get('ui.ch', ''); go(chapter(saved) ? saved : DATA.chapters[0].key); renderBar();
    document.body.addEventListener('click', function (e) {
      var t = e.target.closest('button'); if (!t) return;
      if (t.dataset.ch) go(t.dataset.ch);
      else if (t.parentNode.id === 'seg-view') { S.view = t.dataset.v; store.set('ui.view', S.view); renderBar(); renderStage(); }
      else if (t.parentNode.id === 'seg-size') { S.size = t.dataset.v; store.set('ui.size', S.size); renderBar(); }
      else if (t.dataset.pick) { S.pick[t.dataset.pick] = t.dataset.k; renderStage(); }
      else if (t.dataset.ia) { var key = t.dataset.ia + ':ia'; S.pick[key] = !S.pick[key]; renderStage(); }
      else if (t.dataset.act) { act(S.ch, t.dataset.act); renderChips(); }
      else if (t.dataset.verdict) setVerdict(S.ch, t.dataset.verdict);
      else if (t.id === 'btn-export') { $('export-text').value = exportText(); $('btn-copy').disabled = false; $('copy-msg').textContent = ''; }
      else if (t.id === 'btn-copy') {
        var ta = $('export-text'), done = function (ok) { $('copy-msg').textContent = ok ? '已複製，可以貼回對話。' : '這個瀏覽器不讓我自動複製，請長按文字框全選後複製。'; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ta.value).then(function () { done(true); }, function () { ta.select(); try { done(document.execCommand('copy')); } catch (x) { done(false); } });
        else { ta.select(); try { done(document.execCommand('copy')); } catch (x) { done(false); } }
      }
    });
  }
  fetch('data/chapters.json').then(function (r) { return r.json(); }).then(function (d) { DATA = d; init(); }).catch(function (e) { $('meta-line').textContent = '資料載入失敗：' + e.message + '（請用本機伺服器或網站開啟，不能直接開檔案）'; });
})();
