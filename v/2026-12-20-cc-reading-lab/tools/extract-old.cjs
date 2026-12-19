#!/usr/bin/env node
// 唯讀擷取：以 node vm 載入正式專案 content.js（不修改、不寫回），
// 把指定章節的「完整舊內容」原物件輸出到 ../data/old.json。
// 用法：node extract-old.cjs [content.js 路徑]
// 預設路徑：~/bible-work/Bible-game/content.js（schedule.js 取同目錄）
const fs = require('fs'), path = require('path'), vm = require('vm'), os = require('os');
const KEYS = ['GEN22','EXO15','LEV13','GEN36','ROM9','REV18','NUM21','NUM22','NUM23','NUM24','NUM25','NUM26','NUM27'];
const file = process.argv[2] || path.join(os.homedir(), 'bible-work/Bible-game/content.js');
const sched = path.join(path.dirname(file), 'schedule.js');
const ctx = vm.createContext({ console: { log(){}, warn(){}, error(){} } });
if (fs.existsSync(sched)) vm.runInContext(fs.readFileSync(sched, 'utf8'), ctx, { filename: sched });
vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
const { CHAPTERS } = vm.runInContext('({ CHAPTERS })', ctx);
const out = {}, miss = [];
for (const k of KEYS) {
  const c = CHAPTERS.find(x => String(x.chapter) === k);
  if (c) out[k] = JSON.parse(JSON.stringify(c)); else miss.push(k);
}
const dest = path.join(__dirname, '..', 'data', 'old.json');
fs.writeFileSync(dest, JSON.stringify(out, null, 1));
console.log('輸出', Object.keys(out).length, '章 →', dest, miss.length ? '；找不到：' + miss.join(',') : '');
