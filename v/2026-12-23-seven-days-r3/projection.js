// f13aa57 · CC samples minus inventory text. Rules from core.js, checked by verify/contracts.cjs.
const samples={"A":{"s":{"setup":true,"name":"合成甲","gender":"m","level":1,"xp":10,"streak":0,"hat":"","body":"🧔","item":"","bg":"🌿","title":"","items":[{"emoji":"🧥","name":"先知的斗篷","slot":"body","chapter":"starter"},{"emoji":"⚔️","name":"屬靈的寶劍","slot":"hand","chapter":"starter"}],"completed":{},"rewardClaimed":{},"rewardClaimedMigrated":true},"stats":{},"unlocks":{},"notes":{}},"B":{"s":{"setup":true,"name":"合成乙","gender":"f","level":1,"xp":30,"streak":1,"hat":"","body":"👩","item":"","bg":"🌿","title":"","items":[{"emoji":"👘","name":"服事的外袍","slot":"body","chapter":"starter"},{"emoji":"🕯️","name":"代禱的燈台","slot":"hand","chapter":"starter"},{"emoji":"🫙","name":"倒上活水","slot":"hand","chapter":"NUM19"}],"completed":{"NUM19":"2026-12-31"},"rewardClaimed":{"NUM19":true},"rewardClaimedMigrated":true},"stats":{},"unlocks":{},"notes":{}},"C":{"s":{"setup":true,"name":"合成丙","gender":"n","level":2,"xp":65,"streak":3,"hat":"","body":"🧑","item":"","bg":"🌿","title":"","items":[{"emoji":"🌿","name":"旅人的外衣","slot":"body","chapter":"starter"},{"emoji":"🏜️","name":"沒有劃給的地","slot":"bg","chapter":"NUM18"},{"emoji":"🧂","name":"永遠的鹽約","slot":"hand","chapter":"NUM18"},{"emoji":"🫙","name":"倒上活水","slot":"hand","chapter":"NUM19"},{"emoji":"👕","name":"灑水人的衣服","slot":"body","chapter":"NUM19"},{"emoji":"💭","name":"被聽見的哀求","slot":"hat","chapter":"NUM20"},{"emoji":"⛅","name":"會幕門口的榮光","slot":"bg","chapter":"NUM20"},{"emoji":"🥁","name":"井邊的歌","slot":"hand","chapter":"NUM21"}],"completed":{"NUM18":"2026-12-30","NUM19":"2026-12-31","NUM20":"2027-01-01","NUM21":"2027-01-01"},"rewardClaimed":{"NUM18":true,"NUM19":true,"NUM20":true,"NUM21":true},"rewardClaimedMigrated":true},"stats":{"totalDays":4,"reflectionCount":3,"readCount":2,"morningCount":4},"unlocks":{"first_step":"2026-12-30T00:30:00.000Z","first_read":"2026-12-30T00:30:00.000Z","first_reflection":"2026-12-30T00:30:00.000Z","streak_3":"2027-01-01T00:30:00.000Z"},"notes":{"NUM18":{"date":"2026-12-30","timeOfDay":"morning","choiceSelected":"B","hasReflection":true,"hasRead":true,"reflectionText":"（合成範例文字，非玩家默想）","aiResponse":"（合成範例）","aiIsFallback":true,"completedAt":"（伺服器時間戳記）"},"NUM19":{"date":"2026-12-31","timeOfDay":"morning","choiceSelected":"B","hasReflection":true,"hasRead":false,"reflectionText":"（合成範例文字，非玩家默想）","aiResponse":"（合成範例）","aiIsFallback":true,"completedAt":"（伺服器時間戳記）"},"NUM20":{"date":"2027-01-01","timeOfDay":"morning","choiceSelected":"B","hasReflection":true,"hasRead":true,"reflectionText":"（合成範例文字，非玩家默想）","aiResponse":"（合成範例）","aiIsFallback":true,"completedAt":"（伺服器時間戳記）"},"NUM21":{"date":"2027-01-01","timeOfDay":"morning","choiceSelected":"B","hasReflection":false,"hasRead":false,"completedAt":"（伺服器時間戳記）"}}},"D":{"s":{"setup":true,"name":"合成丁","gender":"n","level":1,"xp":30,"streak":1,"hat":"","body":"🧑","item":"","bg":"🌿","title":"啟程者","items":[{"emoji":"🌿","name":"旅人的外衣","slot":"body","chapter":"starter"},{"emoji":"✉️","name":"求情的書信","slot":"hand","chapter":"PHM1"},{"books":1,"emoji":"🥾","name":"啟程者","ref":"創 12:1","slot":"title","chapter":"title"}],"completed":{"PHM1":"2026-07-01"},"rewardClaimed":{"PHM1":true},"rewardClaimedMigrated":true},"stats":{},"unlocks":{},"notes":{}},"E":{"s":{"setup":true,"name":"合成戊","gender":"n","level":1,"xp":10,"streak":5,"hat":"👑","body":"🧑","item":"","bg":"🌿","items":[{"emoji":"🌿","name":"旅人的外衣","slot":"body","chapter":"starter"},{"emoji":"🪞","name":"誠實的鏡子","slot":"hat","chapter":"ROM2"},{"emoji":"⚖️","name":"審判的天秤","slot":"hand","chapter":"ROM2"},{"emoji":"👑","name":"亞基帕的王冠","slot":"hat","chapter":26},{"emoji":"👑","name":"難測的智慧","slot":"hat","chapter":"ROM11"}],"completed":{"ROM2":"2026-04-19","ACT26":"2026-04-16","ROM11":"2026-04-28"},"rewardClaimed":{},"rewardClaimedMigrated":true},"stats":{},"unlocks":{"first_step":"2026-04-16T13:00:00.000Z","streak_3":"2026-04-28T13:00:00.000Z","first_share":"2026-04-19T13:00:00.000Z"},"notes":{"ROM2":{"date":"2026-04-19","timeOfDay":"night","choiceSelected":"A","hasReflection":true,"hasRead":false,"completedAt":"（伺服器時間戳記）"}}},"F":{"s":{"setup":true,"name":"合成己","gender":"n","level":1,"xp":45,"streak":1,"hat":"","body":"🧑","item":"","bg":"🌿","title":"","items":[{"emoji":"🌿","name":"旅人的外衣","slot":"body","chapter":"starter"},{"emoji":"🫙","name":"倒上活水","slot":"hand","chapter":"NUM19"},{"emoji":"👕","name":"灑水人的衣服","slot":"body","chapter":"NUM19"}],"completed":{"NUM19":"2026-12-31"},"rewardClaimed":{"NUM19":true},"rewardClaimedMigrated":true},"stats":{},"unlocks":{},"notes":{}}}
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
function findCurrentItem(item) {
    if (!item || typeof item !== 'object') return null;
    const same = i => i && i.slot === item.slot && i.name === item.name && i.emoji === item.emoji;
    if (item.slot === 'title') {
      const t = item.chapter === 'title' && TITLE_LADDER.find(x => x.name === item.name);
      return t ? { desc: t.desc, id: '' } : null;
    }
    if (item.chapter === 'starter') {
      const s = [].concat(...Object.values(STARTER_ITEMS)).find(same);
      return s ? { desc: s.desc, id: '' } : null;
    }
    const c = item.chapter == null ? null : getChapter(item.chapter);
    if (!c) return null;
    for (const [field, data] of [['base', c.baseItem], ['bonus', c.bonusItem]]) {
      // 依性別給不同裝備的格式（resolveItem）目前沒有章節使用，仍一併查
      const hit = data && (data.default ? Object.values(data) : [data]).find(same);
      if (hit) return { desc: hit.desc, id: `${c.chapter}|${field}` };
    }
    return null;
  }
  const textOf = f => f && f.desc ? String(f.desc).trim() : '';
  // 畫面顯示用：這件裝備現在的經文；查不到來源回空字串
  function currentItemVerse(item) { return textOf(findCurrentItem(item)); }
  // 送 AI 用：再排除已知有出入的
