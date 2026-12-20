'use strict';
/* 審稿計時核心（純邏輯，不碰 DOM／localStorage，時間由呼叫端傳入，方便假時鐘測試）。
   一筆紀錄＝一章 × 一份稿件版本；時間分三桶：old（只看舊版）、new（只看新版）、both（並排比較）。 */
(function (root) {
  var MODES = ['old', 'new', 'both'];
  function blank() { return { v: 2, status: 'idle', mode: null, ms: { old: 0, new: 0, both: 0 }, segStart: null, lastBeat: null, hiddenAt: null, verdict: '', note: '', notice: '' }; }
  function norm(r) {
    if (!r || typeof r !== 'object' || r.v !== 2) return blank();
    var b = blank(); for (var k in b) if (r[k] === undefined) r[k] = b[k];
    MODES.forEach(function (m) { if (typeof r.ms[m] !== 'number') r.ms[m] = 0; });
    return r;
  }
  function open(r, mode, now) { r.mode = mode; r.segStart = now; r.lastBeat = now; r.hiddenAt = null; }
  function close(r, at) { if (r.segStart != null && r.mode) r.ms[r.mode] += Math.max(0, at - r.segStart); r.segStart = null; }
  function bucket(r, m, now) { return r.ms[m] + (r.status === 'running' && r.mode === m && r.segStart != null ? Math.max(0, now - r.segStart) : 0); }
  function total(r, now) { return MODES.reduce(function (a, m) { return a + bucket(r, m, now); }, 0); }

  function start(r, mode, now) { r.status = 'running'; r.notice = ''; open(r, mode, now); return r; }
  function pause(r, now, notice) { if (r.status === 'running') { close(r, now); r.status = 'paused'; r.hiddenAt = null; r.notice = notice || ''; } return r; }
  function done(r, now) { if (r.status === 'running') close(r, now); r.status = 'done'; r.hiddenAt = null; r.notice = ''; return r; }
  /* 檢視模式改變：跑著的話，舊桶結算、新桶接著算（不漏、不重複） */
  function setMode(r, mode, now) { if (r.status === 'running' && r.mode !== mode) { close(r, now); open(r, mode, now); } return r; }
  /* 重新載入：最後心跳離現在超過 limit，就只算到最後心跳並暫停 */
  function recover(r, now, limit) {
    if (r.status !== 'running') return r;
    var beat = r.lastBeat || r.segStart || now;
    if (now - beat > limit) pause(r, beat, '你離開這一頁超過 2 分鐘，計時已自動暫停（只算到離開那一刻）。要繼續請按「繼續」。');
    return r;
  }
  function hide(r, now) { if (r.status === 'running') { r.hiddenAt = now; r.lastBeat = now; } return r; }
  function show(r, now, limit) {
    if (r.status !== 'running' || !r.hiddenAt) return r;
    var gap = now - r.hiddenAt;
    if (gap > limit) pause(r, r.hiddenAt, '你離開這一頁超過 2 分鐘（約 ' + Math.round(gap / 60000) + ' 分鐘），計時已自動暫停，只算到離開那一刻。要繼續請按「繼續」。');
    else { r.hiddenAt = null; r.lastBeat = now; }
    return r;
  }
  /* 稿件指紋（FNV-1a 32 位元）：稿件內容一變、紀錄鍵就變，舊稿紀錄原封不動留在舊鍵 */
  function hash(s) { var h = 0x811c9dc5; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0; } return ('00000000' + h.toString(16)).slice(-8); }

  var api = { MODES: MODES, blank: blank, norm: norm, bucket: bucket, total: total, start: start, pause: pause, done: done, setMode: setMode, recover: recover, hide: hide, show: show, hash: hash };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ReviewTimer = api;
})(typeof window !== 'undefined' ? window : this);
