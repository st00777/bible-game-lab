











(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else Object.assign(root, api);
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';


  function chapterKey(ch) {
    if (typeof ch === 'string') return ch;
    return `ACT${ch}`;
  }


  let CHAPTERS_BY_KEY = null;
  function getChapter(ch) {
    if (!CHAPTERS_BY_KEY) {
      CHAPTERS_BY_KEY = new Map();
      CHAPTERS.forEach(c => {
        CHAPTERS_BY_KEY.set(String(c.chapter), c);
        CHAPTERS_BY_KEY.set(chapterKey(c.chapter), c);
      });
    }
    return CHAPTERS_BY_KEY.get(String(ch)) || null;
  }
  function resetChapterIndex() { CHAPTERS_BY_KEY = null; }

  function dateStr(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function calDateStr(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }
  function calWeekOfMonth(y, m, d) {
    return Math.floor((d + new Date(y, m, 1).getDay() - 1) / 7);
  }
  function calWeeksInMonth(y, m) {
    const days = new Date(y, m + 1, 0).getDate();
    const first = new Date(y, m, 1).getDay();
    return Math.ceil((days + first) / 7);
  }

  function timeOfDay(h) {
    if (h >= 5 && h < 12) return 'morning';
    if (h >= 12 && h < 18) return 'afternoon';
    if (h >= 18 && h < 22) return 'evening';
    return 'night';
  }
  function formatThreadTime(d) {
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function shouldShowVersionNotice(lastSeen, version, suppress) {
    return !suppress && lastSeen !== version;
  }

  function statHourFlags(h) {
    return { morning: h >= 5 && h < 9, night: h >= 22 || h < 5 };
  }



  function splitByPrefix(ch) {
    if (typeof ch !== 'string') return null;
    for (const book of BOOKS) {
      if (book.prefix && ch.startsWith(book.prefix)) {
        return { book, num: ch.slice(book.prefix.length) };
      }
    }
    return null;
  }
  function chapterLabel(ch) {
    if (typeof ch === 'number') return `徒${ch}`;
    const m = splitByPrefix(ch);
    return m ? `${m.book.shortName}${m.num}` : ch;
  }

  function chapterFull(ch) {
    if (typeof ch === 'number') return `使徒行傳 第${ch}章`;
    const m = splitByPrefix(ch);
    return m ? `${m.book.name} 第${m.num}章` : ch;
  }

  function bookOfChapter(ch) {
    const key = /^\d+$/.test(String(ch)) ? `ACT${ch}` : chapterKey(ch);
    return BOOKS.find(b => b.entries.some(en => chapterKey(en) === key)) || null;
  }

  function getScheduleChapters(date) {
    return SCHEDULE[date] || [];
  }

  function findScheduleDate(ch) {
    return Object.keys(SCHEDULE).find(d => getScheduleChapters(d).some(c => c === ch)) || null;
  }

  function isMakeupChapterOn(ch, today) {
    const key = chapterKey(ch);
    const scheduledDate = Object.keys(SCHEDULE).find(d =>
      (SCHEDULE[d] || []).some(c => chapterKey(c) === key)
    );
    return scheduledDate ? scheduledDate < today : false;
  }

  function isChapterDoneIn(ch, completed) {
    return !!(completed || {})[chapterKey(ch)];
  }
  function bookProgress(book, completed) {
    completed = completed || {};


    const doneEntries = book.entries.filter(ch => completed[chapterKey(ch)]).length;
    return { done: doneEntries, total: book.entries.length, complete: doneEntries >= book.entries.length };
  }

  function pickDefaultChapterFrom(chapters, completed) {
    if (!chapters || chapters.length === 0) return null;

    const undone = chapters.find(c => !isChapterDoneIn(c, completed) && getChapter(c));
    if (undone) return undone;
    const firstAvail = chapters.find(c => getChapter(c));
    return firstAvail || null;
  }

  function todayChapterFor(today, completed) {
    const todays = getScheduleChapters(today).filter(c => getChapter(c));
    const pick = pickDefaultChapterFrom(todays, completed);
    if (pick) return pick;
    const availableDates = Object.keys(SCHEDULE)
      .filter(d => d <= today && getScheduleChapters(d).some(c => getChapter(c)))
      .sort();
    if (availableDates.length > 0) {
      const lastChapters = getScheduleChapters(availableDates[availableDates.length - 1])
        .filter(c => getChapter(c));
      return pickDefaultChapterFrom(lastChapters, completed) || CHAPTERS[0].chapter;
    }
    return CHAPTERS[0].chapter;
  }



  const TITLE_LADDER = [
    { books: 1,  emoji: '🥾', name: '啟程者',   desc: '「你要離開本地、本族、父家，往我所要指示你的地去。」', ref: '創 12:1' },
    { books: 3,  emoji: '🏕️', name: '客旅',     desc: '「承認自己在世上是客旅，是寄居的。」', ref: '來 11:13' },
    { books: 6,  emoji: '🤝', name: '同行者',   desc: '「耶穌親自就近他們，和他們同行」', ref: '路 24:15' },
    { books: 10, emoji: '📖', name: '門徒',     desc: '「你們若常常遵守我的道，就真是我的門徒」', ref: '約 8:31' },
    { books: 15, emoji: '🕊️', name: '見證人',   desc: '「直到地極，作我的見證。」', ref: '徒 1:8' },
    { books: 20, emoji: '✉️', name: '使者',     desc: '「所以，我們作基督的使者」', ref: '林後 5:20' },
    { books: 30, emoji: '🏰', name: '守望者',   desc: '「人子啊，我立你作以色列家守望的人」', ref: '結 3:17' },
    { books: 45, emoji: '🐑', name: '牧者',     desc: '「務要牧養在你們中間神的群羊」', ref: '彼前 5:2' },
    { books: 66, emoji: '📜', name: '走遍全書的人', desc: '「聖經都是神所默示的」', ref: '提後 3:16' },
  ];

  function titlesForBooks(n) {
    return TITLE_LADDER.filter(t => t.books <= n).map(t => ({ ...t, slot: 'title', chapter: 'title' }));
  }

  function titlesUnlockedBetween(prev, now) {
    return TITLE_LADDER.filter(t => t.books > prev && t.books <= now).map(t => ({ ...t, slot: 'title', chapter: 'title' }));
  }

  function nextTitle(n) {
    return TITLE_LADDER.find(t => t.books > n) || null;
  }

  function resolveItem(itemData, gender) {
    if (!itemData) return null;
    if (itemData.default) return itemData[gender] || itemData.default;
    return itemData;
  }

  function applyXp(xp, level, delta) {
    let nextXp = Math.min(xp + delta, 100);
    let nextLevel = level;
    if (nextXp >= 100) { nextLevel++; nextXp = 10; }
    return { xp: nextXp, level: nextLevel };
  }
  function computeCompletion({ data, chapter, hasBonus, gender, xp, level, completed, dayChapters, today }) {
    const newItem = { ...resolveItem(data.baseItem, gender), chapter };
    const bonusItem = hasBonus ? { ...resolveItem(data.bonusItem, gender), chapter } : null;

    const { xp: nextXp, level: nextLevel } = applyXp(xp, level, hasBonus ? 35 : 20);

    const sameDayOtherChapters = dayChapters.filter(c => c !== chapter);
    const sameDayAlreadyDoneToday = sameDayOtherChapters.some(c => completed[chapterKey(c)] === today);

    const completedAfter = { ...completed, [chapterKey(chapter)]: today };
    const isMergedDayAllDone = dayChapters.length >= 2
      && dayChapters.every(c => completedAfter[chapterKey(c)]);
    return {
      newItem, bonusItem,
      xp: nextXp, level: nextLevel,
      streakInc: sameDayAlreadyDoneToday ? 0 : 1,
      completedKey: chapterKey(chapter),
      isMergedDayAllDone,
    };
  }




  function bestStreak(completed) {
    const dates = [...new Set(Object.values(completed || {}).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)))].sort();
    let run = 0, best = 0, prev = null;
    dates.forEach(d => {
      run = (prev && (new Date(d) - new Date(prev) === 86400000)) ? run + 1 : 1;
      if (run > best) best = run;
      prev = d;
    });
    return best;
  }
  function totalDevotionDays(completed) {
    const seen = new Set();
    Object.values(completed || {}).forEach(d => { if (/^\d{4}-\d{2}-\d{2}$/.test(d)) seen.add(d); });
    return seen.size;
  }



  function equippedVerses({ hat, body, item, bg, title, items }) {
    const worn = { hat, body, hand: item, bg, title };
    const out = [];
    (items || []).forEach(it => {
      if (!it || !it.desc) return;
      const wornVal = it.slot === 'title' ? it.name : it.emoji;
      if (worn[it.slot] !== wornVal) return;
      const d = String(it.desc).trim();
      if (d && !out.includes(d)) out.push(d);
    });
    return out.slice(0, 4);
  }

  function escapeHtmlMyMsg(s) {
    return String(s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }



  const CHAPTER_TYPES = ['node', 'review'];
  function chapterType(data) {
    const t = data && data.type;
    return CHAPTER_TYPES.includes(t) ? t : 'normal';
  }


  function reviewChapters(data, completed) {
    const keys = data && Array.isArray(data.reviewOf) ? data.reviewOf : [];
    return keys.map(k => {
      const ch = getChapter(k);
      if (!ch) return null;
      return { key: ch.chapter, emoji: ch.sceneEmoji || '📖', label: chapterLabel(ch.chapter), done: isChapterDoneIn(ch.chapter, completed || {}) };
    }).filter(Boolean);
  }

  function choiceEmoji(choice) {
    const ch = choice && choice.ref ? getChapter(choice.ref) : null;
    return ch && ch.sceneEmoji ? ch.sceneEmoji : '';
  }



  const INTERACT_KINDS = ['order', 'match'];
  function interactKind(data) {
    const k = data && data.interact && data.interact.kind;
    return INTERACT_KINDS.includes(k) ? k : 'none';
  }



  function seededShuffle(list, key) {
    const str = String(key);
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    let a = h >>> 0;
    const rand = () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    if (out.length > 1 && out.every((v, i) => v === list[i])) out.push(out.shift());
    return out;
  }


  function interactLayout(data) {
    const kind = interactKind(data);
    if (kind === 'none') return null;
    const it = data.interact;
    if (kind === 'order') return { kind, items: seededShuffle(it.items || [], data.chapter) };
    const pairs = (it.pairs || []).map((p, i) => ({ id: 'p' + i, l: p.l, r: p.r, ref: p.ref }));
    const left = seededShuffle(pairs.map(p => ({ id: p.id, text: p.l })), String(data.chapter) + ':L');
    const shuffled = seededShuffle(pairs.map(p => ({ id: p.id, text: p.r })), String(data.chapter) + ':R');


    const aligned = list => list.filter((x, i) => x.id === left[i].id).length;
    let right = shuffled;
    for (let k = 1; k < shuffled.length && aligned(right) > 0; k++) {
      const rot = shuffled.slice(k).concat(shuffled.slice(0, k));
      if (aligned(rot) < aligned(right)) right = rot;
    }


    const reversed = shuffled.slice().reverse();
    for (let k = 0; k < reversed.length && aligned(right) > 0; k++) {
      const rot = reversed.slice(k).concat(reversed.slice(0, k));
      if (aligned(rot) < aligned(right)) right = rot;
    }
    return { kind, pairs, left, right };
  }


  function interactSummary(data) {
    const kind = interactKind(data);
    if (kind === 'none') return null;
    const it = data.interact;
    if (kind === 'order') return { title: '📜 經文裡的一幕', lines: (it.items || []).map(x => ({ text: x.text, ref: x.ref })) };
    return { title: '🔗 經文裡的線索', lines: (it.pairs || []).map(p => ({ text: `${p.l}　—　${p.r}`, ref: p.ref })) };
  }






  const REFL_PENDING_MAX = 50;
  function reflPendingKey(uid) { return `refl_pending_v1:${uid}`; }
  function parseReflPending(raw) {
    let a;
    try { a = JSON.parse(raw || '[]'); } catch (e) { return []; }
    if (!Array.isArray(a)) return [];
    return a.filter(p => p && typeof p.key === 'string' && typeof p.id === 'string' && typeof p.text === 'string' && p.text);
  }
  function addReflPending(list, item) {
    const rest = list.filter(p => !(p.key === item.key && p.id === item.id));
    return rest.concat([item]).slice(-REFL_PENDING_MAX);
  }
  function removeReflPending(list, key, id) {
    return list.filter(p => !(p.key === key && p.id === id));
  }








  const CHAPTER_PENDING_MAX = 200;
  function chapterPendingKey(uid) { return `chapter_pending_v1:${uid}`; }
  function parseChapterPending(raw) {
    let a;
    try { a = JSON.parse(raw || '[]'); } catch (e) { return []; }
    if (!Array.isArray(a)) return [];
    return a.filter(p => p && typeof p.key === 'string' && p.key && typeof p.opId === 'string'
      && typeof p.date === 'string' && p.statsInc && typeof p.statsInc === 'object');
  }

  function upsertChapterPending(list, entry) {
    const old = list.find(p => p.key === entry.key);
    if (!old) return list.concat([entry]).slice(-CHAPTER_PENDING_MAX);
    const merged = Object.assign({}, old);
    if (entry.hasReflection && !old.hasReflection) {
      ['hasReflection', 'reflId', 'reflectionText', 'aiResponse', 'aiIsFallback'].forEach(k => { if (entry[k] !== undefined) merged[k] = entry[k]; });
      merged.statsInc = Object.assign({}, old.statsInc, { reflectionCount: 1 });
    }
    return list.map(p => p.key === entry.key ? merged : p);
  }
  function removeChapterPending(list, key, opId) {
    return list.filter(p => !(p.key === key && p.opId === opId));
  }




  function planChapterWrite(existing, entry) {
    const RECORD_FIELDS = ['date', 'timeOfDay', 'choiceSelected', 'hasReflection', 'hasRead',
      'reflectionText', 'mood', 'interact', 'aiResponse', 'aiIsFallback'];
    if (!existing) {
      const chapterData = {};
      RECORD_FIELDS.forEach(k => { if (entry[k] !== undefined && entry[k] !== null) chapterData[k] = entry[k]; });
      chapterData.hasReflection = !!entry.hasReflection;
      chapterData.hasRead = !!entry.hasRead;
      return { op: 'create', chapterData, statsInc: Object.assign({}, entry.statsInc), profileInc: 1 };
    }
    if (entry.hasReflection && !existing.hasReflection) {
      const chapterData = { hasReflection: true };
      ['reflectionText', 'aiResponse', 'aiIsFallback'].forEach(k => { if (entry[k] !== undefined && entry[k] !== null) chapterData[k] = entry[k]; });
      return { op: 'upgrade', chapterData, statsInc: { reflectionCount: 1 }, profileInc: 0 };
    }
    return { op: 'noop', chapterData: null, statsInc: {}, profileInc: 0 };
  }





  function itemIdentity(i) {
    if (!i || typeof i !== 'object') return String(i);
    return [i.chapter == null ? '' : String(i.chapter), i.slot || '', i.name || '', i.emoji || ''].join('|');
  }
  function mergeSyncState(local, cloud, fields) {
    const out = Object.assign({}, local);
    fields.forEach(f => { if (cloud[f] !== undefined) out[f] = cloud[f]; });
    let changed = false;
    const lc = local.completed || {}, cc = cloud.completed || {};
    const completed = Object.assign({}, cc);
    Object.keys(lc).forEach(k => {
      if (!(k in completed)) { completed[k] = lc[k]; changed = true; }
      else if (lc[k] && completed[k] && lc[k] < completed[k]) { completed[k] = lc[k]; changed = true; }
    });
    out.completed = completed;
    const rc = Object.assign({}, cloud.rewardClaimed || {});
    Object.keys(local.rewardClaimed || {}).forEach(k => { if (local.rewardClaimed[k] && !rc[k]) { rc[k] = true; changed = true; } });
    out.rewardClaimed = rc;
    const items = Array.isArray(cloud.items) ? cloud.items.slice() : [];
    const seen = new Set(items.map(itemIdentity));
    (Array.isArray(local.items) ? local.items : []).forEach(i => {
      const id = itemIdentity(i);
      if (!seen.has(id)) { items.push(i); seen.add(id); changed = true; }
    });
    out.items = items;
    ['xp', 'level', 'streak'].forEach(f => {
      const a = Number(local[f]) || 0, b = Number(cloud[f]) || 0;
      if (cloud[f] === undefined) { out[f] = local[f]; return; }
      out[f] = Math.max(a, b);
      if (a > b) changed = true;
    });
    if (local.setup && !cloud.setup) { out.setup = true; changed = true; }
    if (local.rewardClaimedMigrated && !cloud.rewardClaimedMigrated) { out.rewardClaimedMigrated = true; changed = true; }
    return { state: out, changed };
  }






  function ownerAction(owner, uid) {
    if (!uid) return 'signedOut';
    if (owner === uid) return 'same';
    if (owner === 'legacy' || owner == null) return 'fromLegacy';
    if (owner === 'guest') return 'fromGuest';
    return 'switch';
  }

  return {
    chapterKey, getChapter, resetChapterIndex,
    dateStr, calDateStr, calWeekOfMonth, calWeeksInMonth, timeOfDay, formatThreadTime,
    shouldShowVersionNotice, statHourFlags,
    chapterLabel, chapterFull, bookOfChapter,
    getScheduleChapters, findScheduleDate, isMakeupChapterOn,
    isChapterDoneIn, bookProgress, pickDefaultChapterFrom, todayChapterFor,
    TITLE_LADDER, titlesForBooks, titlesUnlockedBetween, nextTitle, resolveItem, applyXp, computeCompletion, escapeHtmlMyMsg,
    totalDevotionDays, bestStreak, equippedVerses,
    chapterType, reviewChapters, choiceEmoji,
    interactKind, seededShuffle, interactLayout, interactSummary,
    reflPendingKey, parseReflPending, addReflPending, removeReflPending,
    chapterPendingKey, parseChapterPending, upsertChapterPending, removeChapterPending, planChapterWrite,
    itemIdentity, mergeSyncState, ownerAction,
  };
});
