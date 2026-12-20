// node timer.test.cjs ：假時鐘驗收（不用等真的 60 秒）
const T = require('./timer.js'); const assert = require('assert');
const S = 1000, LIM = 120000; let n = 0; const ok = (c, m) => { assert(c, m); n++; };
// 1) A、B 各審 60 秒，切章時前一章停；各自只累計 60 秒
let now = 1e12, A = T.blank(), B = T.blank();
T.start(A, 'both', now); now += 60 * S;
T.pause(A, now);                       // 切換章節＝停前一章
T.start(B, 'both', now); now += 60 * S; T.done(B, now);
ok(T.total(A, now) === 60 * S, 'A=60s'); ok(T.total(B, now) === 60 * S, 'B=60s');
now += 300 * S; ok(T.total(A, now) === 60 * S, 'A 停後不再長');
// 2) 三種模式分桶：新 20、舊 15、並排 30
let r = T.blank(), t = 2e12; T.start(r, 'new', t); t += 20 * S; T.setMode(r, 'old', t); t += 15 * S; T.setMode(r, 'both', t); t += 30 * S; T.done(r, t);
ok(r.ms.new === 20 * S && r.ms.old === 15 * S && r.ms.both === 30 * S, '三桶分開'); ok(T.total(r, t) === 65 * S, '總和 65');
T.setMode(r, 'new', t + 1); ok(r.ms.new === 20 * S, '非 running 切模式不累計');
// 3) 計時中即時讀數含進行中片段
let q = T.blank(); T.start(q, 'old', 0); ok(T.bucket(q, 'old', 7 * S) === 7 * S && T.bucket(q, 'new', 7 * S) === 0, '即時讀數');
// 4) 背景／重新載入：超過 2 分鐘只算到離開那一刻
let h = T.blank(); T.start(h, 'both', 0); T.hide(h, 30 * S); T.show(h, 30 * S + 5 * 60 * S, LIM);
ok(h.status === 'paused' && h.ms.both === 30 * S, '背景超時只算 30s');
let g = T.blank(); T.start(g, 'both', 0); T.hide(g, 10 * S); T.show(g, 50 * S, LIM); ok(g.status === 'running' && g.hiddenAt === null, '短暫離開不暫停');
let rc = T.blank(); T.start(rc, 'new', 0); rc.lastBeat = 40 * S; T.recover(rc, 40 * S + 10 * 60 * S, LIM); ok(rc.status === 'paused' && rc.ms.new === 40 * S, '重載只算到最後心跳');
// 5) 稿件隔離：內容不同指紋不同、相同則相同
ok(T.hash('abc') !== T.hash('abd') && T.hash('abc') === T.hash('abc'), '指紋');
// 6) 舊格式（無 v:2）紀錄不被當成新紀錄
ok(T.norm({ status: 'running', accMs: 99999 }).status === 'idle', '舊格式不沿用');
console.log('timer.test 通過 ' + n + ' 項斷言');
