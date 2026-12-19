'use strict';
/* 閱讀風格比較台。無建置步驟。只用 localStorage 前綴 cc.readinglab.20261220:，不呼叫 clear()。 */
(function () {
  var PFX = 'cc.readinglab.20261220:';
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(PFX + k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(PFX + k, v); } catch (e) {} }
  };

  /* ── 字型家族（含退路）。web 字型排第一，載入前／失敗時退到系統字。 ── */
  var FAM = {
    serif: { label: '思源宋體 Noto Serif TC（網路字型）', stack: '"Noto Serif TC","Source Han Serif TC","Songti TC","Noto Serif CJK TC","PMingLiU",serif', scale: 1 },
    sans:  { label: '思源黑體 Noto Sans TC（網路字型）', stack: '"Noto Sans TC","PingFang TC","Noto Sans CJK TC","Microsoft JhengHei",system-ui,sans-serif', scale: 1 },
    sys:   { label: '系統黑體（不下載）', stack: 'system-ui,-apple-system,"PingFang TC","Noto Sans CJK TC","Microsoft JhengHei","Heiti TC",sans-serif', scale: 1 },
    kai:   { label: '霞鶩文楷 TC（網路字型）', stack: '"LXGW WenKai TC","Kaiti TC","BiauKai","DFKai-SB","Noto Serif CJK TC",serif', scale: 1.06 }
  };
  var GF = {
    serif: 'https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@400;700&display=swap',
    sans: 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700&display=swap',
    kai: 'https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC&display=swap'
  };
  var OLD_GF = { // 正式版 index 載入：Sans 400/500/700/900 + Serif 400/700
    sans: 'https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;700;900&display=swap',
    serif: GF.serif
  };
  var ROLES = ['title', 'verse', 'guide', 'scene', 'q', 'choice', 'resp', 'refl', 'small'];
  var ROLE_NAME = { title: '章名／區塊標題', verse: '經文金句', guide: '導讀（概述、焦點）', scene: '情境描述', q: '題目', choice: '選項', resp: '選後回應', refl: '默想引導', small: '節次大綱、小字、裝備說明' };
  function R(t, v, g, s, q, c, r, f, sm) { return { title: t, verse: v, guide: g, scene: s, q: q, choice: c, resp: r, refl: f, small: sm }; }
  var STYLES = {
    mix: { name: '經典混排', tag: '建議預設', roles: R('serif', 'serif', 'sys', 'sys', 'serif', 'sys', 'sys', 'sys', 'sys'), scale: 1, lsVerse: '.03em', ls: '.01em', fwTitle: 700, fwQ: 700, need: ['serif'],
      why: '黑體系統字做長文與操作（螢幕上筆畫均勻、小字不糊、各平台都內建、零下載）；宋體只用在章名、經文金句、題目，需要下載的字很少（可做成小子集）。經文有「書」的味道，操作區不會累。' },
    serif: { name: '書卷宋體', tag: '', roles: R('serif', 'serif', 'serif', 'serif', 'serif', 'sys', 'serif', 'serif', 'sys'), scale: 1, lsVerse: '.03em', ls: '.02em', fwTitle: 700, fwQ: 700, need: ['serif'],
      why: '最像紙本聖經與書籍，適合安靜長讀。代價：細橫畫在低解析螢幕與室外強光下較淡；需要網路字型（Android 多數沒有內建宋體；iOS 內建宋體未能確認），故選項與操作仍用黑體。' },
    sans: { name: '清楚黑體', tag: '', roles: R('sans', 'sans', 'sans', 'sans', 'sans', 'sans', 'sans', 'sans', 'sans'), scale: 1, lsVerse: '.02em', ls: '.01em', fwTitle: 700, fwQ: 700, need: ['sans'],
      why: '筆畫粗細均勻，小字、低解析度、弱視或長輩最穩。全部用同一套網路黑體，所有手機看起來一致（系統黑體在 iOS／Android 長相不同）。代價：要下載字型；經文與一般文字差異靠底色與字級區分。' },
    kai: { name: '溫和楷體', tag: '', roles: R('kai', 'kai', 'kai', 'kai', 'kai', 'kai', 'kai', 'kai', 'sys'), scale: 1.06, lsVerse: '.04em', ls: '.03em', fwTitle: 400, fwQ: 400, need: ['kai'],
      why: '手寫溫度，筆畫接近教科書與國小識字，對初學者與長輩友善、情緒柔和。代價：只有一個字重（標題不能再加粗，改靠字級）；字面視覺偏小，所以放大 6%；字檔較大；長篇連讀比宋體、黑體更容易疲勞（未實測，待長輩試讀）。' },
    system: { name: '系統預設', tag: '零下載', roles: R('sys', 'sys', 'sys', 'sys', 'sys', 'sys', 'sys', 'sys', 'sys'), scale: 1, lsVerse: '.02em', ls: '.01em', fwTitle: 700, fwQ: 700, need: [],
      why: '完全不下載字型：弱網、LINE 內建瀏覽器、舊手機都最快、最穩。iOS 是蘋方、Android 是 Noto Sans CJK，各平台長相略有不同。是所有風格失敗時的最終退路。' }
  };
  var SIZES = { 1: { name: '標準', px: 17 }, 2: { name: '大', px: 20 }, 3: { name: '特大', px: 23 } };
  var OLDSIZES = { sm: '小 14px', md: '中 16px（預設）', lg: '大 19px' };

  var S = {
    font: store.get('font', 'mix'), size: store.get('size', '1'), elder: store.get('elder', '0') === '1',
    old: store.get('old', '0') === '1', oldsize: store.get('oldsize', 'md'), chapter: store.get('chapter', 'GEN22'),
    view: store.get('view', 'old'), offline: store.get('offline', '0') === '1', resp: 'A'
  };
  if (!STYLES[S.font]) S.font = 'mix';
  if (!SIZES[S.size]) S.size = '1';

  var DATA = { old: {}, reps: {}, pilot: {} };
  var root = document.documentElement, stage = document.getElementById('stage');

  /* ── 工具 ── */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function cc(s) { return Array.from(String(s == null ? '' : s).replace(/\s+/g, '')).length; }
  function cnt(n) { return '<span class="cnt">' + n + ' 字</span>'; }
  function blk(label, n, inner) { return '<div class="blk"><div class="lbl"><span>' + esc(label) + '</span>' + (n != null ? cnt(n) : '') + '</div>' + inner + '</div>'; }
  function paras(s) { return String(s == null ? '' : s).split(/\n\s*\n|\n/).filter(Boolean).map(function (p) { return '<p>' + esc(p) + '</p>'; }).join(''); }
  function generic(v) { return typeof v === 'string' ? v : JSON.stringify(v, null, 1); }

  /* 必看字數：與 docs/phase3/04 盤點、06／07 樣品報告同口徑（SKILL.md 約 600 字標準） */
  function sel0(o) { return o.responses && o.responses[S.resp] != null ? S.resp : (o.responses ? Object.keys(o.responses)[0] : null); }
  function mustReadCount(o, sel) {
    var g = (o.guide && typeof o.guide === 'object') ? o.guide : { intro: typeof o.guide === 'string' ? o.guide : '' };
    var n = cc(g.intro) + cc(g.focus) + cc(o.scene) + cc(o.reflectionTitle ? '' : '') + cc(o.reflection);
    if (o.interact && typeof o.interact === 'object') {
      var it = o.interact; n += cc(it.prompt) + cc(it.doneText);
      (it.items || []).forEach(function (p) { n += cc(p.text); });
      (it.pairs || []).forEach(function (p) { n += cc(p.l) + cc(p.r); });
    } else {
      n += cc(o.q);
      (o.choices || []).forEach(function (c) { n += cc(c.text); });
      if (sel && o.responses) n += cc(o.responses[sel]);
    }
    return n;
  }

  /* ── 一章的完整流程 ── */
  var KNOWN = { chapter: 1, sceneEmoji: 1, readTime: 1, guide: 1, verse: 1, verseRef: 1, scene: 1, q: 1, choices: 1, responses: 1, reflectionTitle: 1, reflection: 1, baseItem: 1, bonusItem: 1, interact: 1 };
  function chapterHTML(o, tag, tagCls) {
    var h = '', total = 0;
    function add(label, text, inner) { var n = cc(text); total += n; h += blk(label, n, inner); }
    h += '<div class="pane-tag ' + (tagCls || '') + '">' + esc(tag) + '</div><article class="chap">';
    h += '<h2 class="title">' + esc((o.sceneEmoji || '') + ' ' + (o.chapter || '')) + '</h2>';
    h += '<div class="meta">預估閱讀 ' + esc(o.readTime != null ? o.readTime : '—') + ' 分鐘（content.js 標註）</div>';
    var g = o.guide;
    if (g && typeof g === 'object') {
      if (g.intro) add('導讀・概述', g.intro, '<p class="guide-intro">' + esc(g.intro) + '</p>');
      if (Array.isArray(g.outline) && g.outline.length) {
        var ot = g.outline.map(function (r) { return (r.nodes || '') + (r.text || ''); }).join('');
        add('導讀・節次大綱（' + g.outline.length + ' 段）', ot, '<ul class="outline">' + g.outline.map(function (r) { return '<li><span class="n">' + esc(r.nodes) + '</span><span>' + esc(r.text) + '</span></li>'; }).join('') + '</ul>');
      }
      if (g.focus) add('導讀・今日焦點', g.focus, '<p class="focus">' + esc(g.focus) + '</p>');
      if (Array.isArray(g.hard) && g.hard.length) add('導讀・難處說明', g.hard.join(''), '<ul class="hard">' + g.hard.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>');
      Object.keys(g).forEach(function (k) { if (['intro', 'outline', 'focus', 'hard'].indexOf(k) < 0) add('導讀・其他欄位 ' + k, generic(g[k]), '<p class="other">' + esc(generic(g[k])) + '</p>'); });
    } else if (typeof g === 'string') add('導讀', g, '<p class="guide-intro">' + esc(g) + '</p>');
    if (o.verse) add('金句', (o.verse || '') + (o.verseRef || ''), '<blockquote class="verse" style="margin:0">' + esc(o.verse) + '</blockquote><div class="verse-ref">' + esc(o.verseRef) + '</div>');
    if (o.scene) add('情境', o.scene, '<p class="scene">' + esc(o.scene) + '</p>');
    if (o.q) add('題目', o.q, '<p class="q">' + esc(o.q) + '</p>');
    var diaryOnly = !!(o.interact && typeof o.interact === 'object');
    if (Array.isArray(o.choices) && o.choices.length) {
      var ch = o.choices.map(function (c) {
        var n = cc(c.text); if (!diaryOnly) total += n;
        return '<button type="button" class="choice" data-k="' + esc(c.k) + '" aria-pressed="' + (S.resp === c.k) + '"><span class="k">' + esc(c.k) + '</span><span class="t">' + esc(c.text) + '</span>' + cnt(n) + '</button>';
      }).join('');
      h += blk(diaryOnly ? '四個選項（本章由經文互動取代，玩家不會看到；保留供舊日記回看，不計字數）' : '四個選項（點選看回應）', null, ch);
      if (o.responses) {
        var keys = Object.keys(o.responses), sel = o.responses[S.resp] != null ? S.resp : keys[0];
        var tabs = '<div class="tabs" role="tablist">' + keys.map(function (k) { return '<button type="button" class="chip" data-resp="' + esc(k) + '" aria-pressed="' + (k === sel) + '">' + esc(k) + '</button>'; }).join('') + '</div>';
        var rt = o.responses[sel], rn = cc(rt); if (!diaryOnly) total += rn;
        h += blk('選擇 ' + sel + ' 後的回應', rn, '<p class="resp">' + esc(rt) + '</p>' + tabs);
        h += '<div class="lbl" style="margin-top:-8px"><span>四個回應合計</span>' + cnt(keys.reduce(function (a, k) { return a + cc(o.responses[k]); }, 0)) + '</div>';
      }
    }
    if (o.interact && typeof o.interact === 'object') {
      var it = o.interact, ih = '<div class="inter"><p><b>' + esc(it.kind) + '</b>　' + esc(it.prompt) + '</p>';
      var txt = (it.prompt || '');
      if (Array.isArray(it.pairs)) { ih += '<ul>' + it.pairs.map(function (p) { txt += (p.l || '') + (p.r || ''); return '<li>' + esc(p.l) + ' ⇄ ' + esc(p.r) + ' <small>(' + esc(p.ref) + ')</small></li>'; }).join('') + '</ul>'; }
      if (Array.isArray(it.items)) { ih += '<ul>' + it.items.map(function (p) { txt += (p.text || ''); return '<li>' + esc(p.id) + '：' + esc(p.text) + ' <small>(' + esc(p.ref) + ')</small></li>'; }).join('') + '</ul>'; }
      ['hint', 'doneText', 'skipText'].forEach(function (k) { if (it[k]) { txt += it[k]; ih += '<p><b>' + k + '</b>：' + esc(it[k]) + '</p>'; } });
      Object.keys(it).forEach(function (k) { if (['kind', 'prompt', 'pairs', 'items', 'hint', 'doneText', 'skipText'].indexOf(k) < 0) ih += '<p class="other">其他欄位 ' + esc(k) + '：' + esc(generic(it[k])) + '</p>'; });
      add('經文互動（interact）', txt, ih + '</div>');
    }
    if (o.reflection) {
      add('默想引導', (o.reflectionTitle || '') + o.reflection, (o.reflectionTitle ? '<div class="refl-t">' + esc(o.reflectionTitle) + '</div>' : '') + '<div class="refl">' + paras(o.reflection) + '</div>');
    }
    [['baseItem', '裝備（基本）'], ['bonusItem', '裝備（默想）']].forEach(function (p) {
      var i = o[p[0]]; if (!i) return;
      var n = cc((i.name || '') + (i.desc || '')); total += n;
      h += blk(p[1] + '・' + (i.slot || ''), n, '<div class="item"><span class="em">' + esc(i.emoji) + '</span><span><b>' + esc(i.name) + '</b>' + esc(i.desc) + '</span></div>');
    });
    var others = Object.keys(o).filter(function (k) { return !KNOWN[k]; });
    if (others.length) {
      h += '<div class="blk"><div class="lbl"><span>其他欄位（頁面不認得的鍵，原樣顯示）</span></div><dl class="other">' + others.map(function (k) { return '<dt>' + esc(k) + '</dt><dd>' + esc(generic(o[k])) + '</dd>'; }).join('') + '</dl></div>';
    }
    var mr = mustReadCount(o, sel0(o));
    h += '<div class="total">必看字數（報告口徑：概述＋今日焦點＋情境＋題目＋四選項＋一則回應＋默想；互動章以互動題文字取代題目與選項；不含金句、收合的大綱與難處）約 <b class="must">' + mr + '</b> 字</div>';
    h += '<div class="total">全部攤開（含收合的大綱、難處、金句、裝備）約 <b>' + total + '</b> 字</div>';
    return h + '</article>';
  }

  /* ── 套用設定 ── */
  function effSize() { return S.elder ? '3' : S.size; }
  function apply() {
    var st = STYLES[S.font];
    root.setAttribute('data-elder', S.elder ? '1' : '0');
    root.style.setProperty('--b', SIZES[effSize()].px + 'px');
    ROLES.forEach(function (r) { root.style.setProperty('--ff-' + r, FAM[st.roles[r]].stack); });
    root.style.setProperty('--scale', st.scale);
    root.style.setProperty('--ls', S.elder ? '.02em' : st.ls);
    root.style.setProperty('--ls-verse', S.elder ? '.04em' : st.lsVerse);
    root.style.setProperty('--fw-title', st.fwTitle); root.style.setProperty('--fw-q', st.fwQ);
    document.getElementById('seg-font').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(!S.old && b.dataset.v === S.font)); b.disabled = S.old; });
    document.getElementById('seg-size').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(!S.old && b.dataset.v === effSize())); b.disabled = S.old; });
    document.getElementById('btn-elder').setAttribute('aria-pressed', String(S.elder));
    document.getElementById('btn-old').setAttribute('aria-pressed', String(S.old));
    document.getElementById('old-size-wrap').hidden = !S.old;
    document.getElementById('seg-oldsize').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === S.oldsize)); });
    document.getElementById('chk-offline').checked = S.offline;
    var need = S.old ? ['sans', 'serif'] : st.need;
    ensureFonts(need);
    render();
  }

  var loaded = {};
  function ensureFonts(need) {
    if (S.offline) { fontStatus(); return; }
    need.forEach(function (f) {
      var url = S.old ? OLD_GF[f] : GF[f], key = f + (S.old ? ':old' : '');
      if (loaded[key] || (S.old && loaded[f]) ) return; // 同家族已載入就不重複（舊版與新版 CSS 的 weight 清單不同，真正差別只在是否多抓 500/900）
      loaded[key] = true;
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url;
      l.onerror = function () { fontErr = (fontErr || '') + f + ' 載入失敗；'; fontStatus(); };
      document.head.appendChild(l);
    });
    setTimeout(fontStatus, 1200); setTimeout(fontStatus, 4000);
  }
  var fontErr = '';

  /* ── 字型載入實況（Resource Timing）── */
  function fontStatus() {
    var el = document.getElementById('font-status');
    var es = (performance.getEntriesByType ? performance.getEntriesByType('resource') : []).filter(function (e) { return /fonts\.(googleapis|gstatic)\.com/.test(e.name); });
    var css = es.filter(function (e) { return /googleapis/.test(e.name); }), wf = es.filter(function (e) { return /gstatic/.test(e.name); });
    function sz(e) { return e.transferSize || e.encodedBodySize || 0; }
    var kbC = css.reduce(function (a, e) { return a + sz(e); }, 0) / 1024, kbW = wf.reduce(function (a, e) { return a + sz(e); }, 0) / 1024;
    var unk = es.filter(function (e) { return !sz(e); }).length;
    var ready = 0; try { document.fonts.forEach(function (f) { if (f.status === 'loaded') ready++; }); } catch (e) {}
    var st = STYLES[S.font], used = S.old ? '正式版現行：Noto Sans TC ＋ Noto Serif TC（Google Fonts）' : (st.need.length ? st.need.map(function (f) { return FAM[f].label; }).join('、') : '無（純系統字）');
    el.innerHTML = '<div>目前需要的網路字型：<b>' + esc(S.offline ? '（弱網模擬：不下載）' : used) + '</b></div>' +
      '<ul><li>來源：fonts.googleapis.com（CSS）＋ fonts.gstatic.com（woff2 切片，依 unicode-range 只抓這頁用到的字所在切片）</li>' +
      '<li>已載入 CSS：' + css.length + ' 個，約 ' + kbC.toFixed(0) + ' KB；字型檔 ' + wf.length + ' 片，約 ' + kbW.toFixed(0) + ' KB（合計約 ' + (kbC + kbW).toFixed(0) + ' KB' + (unk ? '；有 ' + unk + ' 筆瀏覽器未回報大小，實際會更多' : '') + '）</li>' +
      '<li>瀏覽器回報已就緒的字型面：' + ready + '</li>' +
      '<li>策略：<code>display=swap</code>——先用系統字顯示，字型到了才換字（可能輕微跳動）；網路失敗就維持系統字。</li></ul>' +
      (fontErr ? '<div class="warn">' + esc(fontErr) + '已退回系統字。</div>' : '') +
      '<div>注意：切換風格會累計載入；想量單一風格請重新整理頁面後只選該風格。數字是本機瀏覽器的 Resource Timing 回報值。</div>';
  }
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', fontStatus);

  /* ── 章節資料 ── */
  function chapterKeys() {
    var ks = Object.keys(DATA.old); [DATA.reps, DATA.pilot].forEach(function (d) { Object.keys(d).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); });
    return ks;
  }
  function newOf(k) { return DATA.pilot[k] || DATA.reps[k] || null; }
  function render() {
    var k = S.chapter, o = DATA.old[k], n = newOf(k), vw = S.view;
    var viewSel = document.getElementById('sel-view');
    document.getElementById('wrap-view').style.display = n ? '' : 'none';
    if (!n) vw = 'old'; else if (!o && vw === 'old') vw = 'new';
    viewSel.value = vw;
    var wrapCls = S.old ? 'old' : '';
    stage.className = 'stage' + (vw === 'both' ? ' both' : '');
    function pane(obj, tag, cls) { return '<div class="' + wrapCls + '" data-oldsize="' + S.oldsize + '">' + chapterHTML(obj, tag, cls) + '</div>'; }
    var h = '';
    if (vw !== 'new' && o) h += pane(o, '舊版（正式專案 content.js 原文）', '');
    if (vw !== 'old' && n) h += pane(n, '新版（' + (DATA.pilot[k] ? 'new-pilot.json' : 'new-reps.json') + '）', 'new');
    if (!h) h = '<p class="panel">這一章沒有資料。</p>';
    stage.innerHTML = h;
  }

  /* ── 事件 ── */
  function build() {
    var f = document.getElementById('seg-font'), z = document.getElementById('seg-size'), os = document.getElementById('seg-oldsize');
    Object.keys(STYLES).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.innerHTML = STYLES[k].name + (STYLES[k].tag ? '<small>' + STYLES[k].tag + '</small>' : ''); f.appendChild(b); });
    Object.keys(SIZES).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.innerHTML = SIZES[k].name + '<small>' + SIZES[k].px + 'px</small>'; z.appendChild(b); });
    Object.keys(OLDSIZES).forEach(function (k) { var b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.textContent = OLDSIZES[k]; os.appendChild(b); });
    f.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; S.font = b.dataset.v; store.set('font', S.font); apply(); });
    z.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b || b.disabled) return; S.size = b.dataset.v; S.elder = false; store.set('size', S.size); store.set('elder', '0'); apply(); });
    os.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; S.oldsize = b.dataset.v; store.set('oldsize', S.oldsize); apply(); });
    document.getElementById('btn-elder').addEventListener('click', function () { S.elder = !S.elder; store.set('elder', S.elder ? '1' : '0'); apply(); });
    document.getElementById('btn-old').addEventListener('click', function () { S.old = !S.old; store.set('old', S.old ? '1' : '0'); apply(); });
    document.getElementById('chk-offline').addEventListener('change', function (e) { S.offline = e.target.checked; store.set('offline', S.offline ? '1' : '0'); apply(); });
    document.getElementById('sel-chapter').addEventListener('change', function (e) { S.chapter = e.target.value; S.resp = 'A'; store.set('chapter', S.chapter); render(); });
    document.getElementById('sel-view').addEventListener('change', function (e) { S.view = e.target.value; store.set('view', S.view); render(); });
    stage.addEventListener('click', function (e) {
      var b = e.target.closest('[data-k],[data-resp]'); if (!b) return;
      S.resp = b.dataset.k || b.dataset.resp; var y = window.scrollY; render(); window.scrollTo(0, y);
    });
  }
  function fillChapters() {
    var sel = document.getElementById('sel-chapter'), ks = chapterKeys();
    sel.innerHTML = ks.map(function (k) { var o = DATA.old[k] || newOf(k) || {}; return '<option value="' + esc(k) + '">' + esc(k) + (newOf(k) ? '（有新版）' : '') + (o.interact ? '・互動題' : '') + '</option>'; }).join('');
    if (ks.indexOf(S.chapter) < 0) S.chapter = ks[0];
    sel.value = S.chapter;
  }
  function styleTable() {
    var ks = Object.keys(STYLES), h = '';
    h += '<h4>每種風格各用途用什麼字</h4><table><tr><th>用途</th>' + ks.map(function (k) { return '<th>' + STYLES[k].name + '</th>'; }).join('') + '</tr>';
    ROLES.forEach(function (r) { h += '<tr><td>' + ROLE_NAME[r] + '</td>' + ks.map(function (k) { return '<td>' + FAM[STYLES[k].roles[r]].label.replace('（網路字型）', '').replace('（不下載）', '') + '</td>'; }).join('') + '</tr>'; });
    h += '</table><h4>字級與行高（基準 b＝標準 17px／大 20px／特大 23px）</h4><table><tr><th>用途</th><th>字級</th><th>行高</th></tr>' +
      '<tr><td>章名</td><td>1.35b</td><td>1.5</td></tr><tr><td>經文金句</td><td>1.08b</td><td>2.0</td></tr><tr><td>導讀概述、情境、回應、默想</td><td>1.0b</td><td>1.85–1.9</td></tr>' +
      '<tr><td>導讀焦點</td><td>0.95b</td><td>1.8</td></tr><tr><td>題目</td><td>1.1b 粗</td><td>1.7</td></tr><tr><td>選項</td><td>1.0b</td><td>1.7（按鈕高≥48px）</td></tr>' +
      '<tr><td>節次大綱、難處、裝備說明</td><td>0.9b，且不小於 15px</td><td>1.7–1.8</td></tr><tr><td>標籤、字數、出處</td><td>0.82b，且不小於 14px</td><td>—</td></tr></table>' +
      '<p>楷體另乘 1.06（視覺補償）。長輩視角：特大字、字距 +.01em、行高 +0.12、字重 500、近黑字色（#1C140E 對 #FFFEFA）。</p>';
    h += '<h4>各風格設計理由</h4>' + ks.map(function (k) { return '<p><b>' + STYLES[k].name + '</b>：' + STYLES[k].why + '</p>'; }).join('');
    document.getElementById('style-table').innerHTML = h;
  }

  function getJSON(u, must) {
    return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) { if (must) throw new Error(u + ' → ' + r.status); return {}; } return r.json(); }).catch(function (e) { if (must) throw e; return {}; });
  }
  build(); styleTable();
  Promise.all([getJSON('data/old.json', true), getJSON('data/new-reps.json'), getJSON('data/new-pilot.json')]).then(function (r) {
    DATA.old = r[0]; DATA.reps = r[1] || {}; DATA.pilot = r[2] || {};
    fillChapters(); apply();
  }).catch(function (e) {
    stage.innerHTML = '<p class="panel warn">讀不到 data/old.json（' + esc(e.message) + '）。請用 http(s) 開啟，不要用 file://。</p>';
  });
})();
