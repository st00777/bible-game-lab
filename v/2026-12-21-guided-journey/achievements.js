function awardsFor(state, cachedStats){
 const completedCount=()=>Object.keys(state.completed).length,devotionDays=()=>totalDevotionDays(state.completed),itemCount=()=>state.items.length,booksCompleted=()=>BOOKS.filter(b=>bookProgress(b,state.completed).complete).length
const ACHIEVEMENTS = [
  // ── 恆心 ──
  {key:'first_step',name:'踏上旅程',desc:'完成第1次靈修',emoji:'👣',tier:'bronze',
   check:()=>completedCount()>=1,progress:()=>`${Math.min(completedCount(),1)}/1`},
  {key:'streak_3',name:'三日起步',desc:'累積靈修3天',emoji:'🔥',tier:'bronze',
   check:()=>devotionDays()>=3,progress:()=>`${Math.min(devotionDays(),3)}/3`},
  {key:'total_10',name:'十日旅人',desc:'累計完成10天靈修',emoji:'🗺️',tier:'bronze',
   check:()=>completedCount()>=10,progress:()=>`${Math.min(completedCount(),10)}/10`},
  {key:'streak_7',name:'一週堅持',desc:'累積靈修7天',emoji:'🌟',tier:'silver',
   check:()=>devotionDays()>=7,progress:()=>`${Math.min(devotionDays(),7)}/7`},
  {key:'streak_14',name:'兩週同行',desc:'累積靈修14天',emoji:'🌈',tier:'silver',
   check:()=>devotionDays()>=14,progress:()=>`${Math.min(devotionDays(),14)}/14`},
  {key:'total_30',name:'月行者',desc:'累計完成30天靈修',emoji:'⛰️',tier:'silver',
   check:()=>completedCount()>=30,progress:()=>`${Math.min(completedCount(),30)}/30`},
  {key:'streak_30',name:'三十日挑戰',desc:'累積靈修30天',emoji:'💎',tier:'gold',
   check:()=>devotionDays()>=30,progress:()=>`${Math.min(devotionDays(),30)}/30`},
  {key:'total_100',name:'百日門徒',desc:'累計完成100天靈修',emoji:'👑',tier:'gold',
   check:()=>completedCount()>=100,progress:()=>`${Math.min(completedCount(),100)}/100`},
  {key:'comeback',name:'重回羊圈',desc:'第1次補讀',emoji:'🐑',tier:'bronze',
   check:()=>(cachedStats.makeupCount||0)>=1},
  // ── 深度 ──
  {key:'first_read',name:'認真讀經',desc:'第1次點閱讀完整章節',emoji:'📖',tier:'bronze',
   check:()=>(cachedStats.readCount||0)>=1},
  {key:'first_reflection',name:'初次默想',desc:'第1次填寫默想',emoji:'💭',tier:'bronze',
   check:()=>(cachedStats.reflectionCount||0)>=1},
  {key:'read_10',name:'讀經達人',desc:'累計閱讀完整章節10次',emoji:'📚',tier:'silver',
   check:()=>(cachedStats.readCount||0)>=10,progress:()=>`${Math.min(cachedStats.readCount||0,10)}/10`},
  {key:'reflect_10',name:'默想成習',desc:'累計填寫默想10次',emoji:'🙏',tier:'silver',
   check:()=>(cachedStats.reflectionCount||0)>=10,progress:()=>`${Math.min(cachedStats.reflectionCount||0,10)}/10`},
  {key:'read_30',name:'聖經行者',desc:'累計閱讀完整章節30次',emoji:'🏅',tier:'gold',
   check:()=>(cachedStats.readCount||0)>=30,progress:()=>`${Math.min(cachedStats.readCount||0,30)}/30`},
  {key:'reflect_30',name:'默想深耕',desc:'累計填寫默想30次',emoji:'🌾',tier:'gold',
   check:()=>(cachedStats.reflectionCount||0)>=30,progress:()=>`${Math.min(cachedStats.reflectionCount||0,30)}/30`},
  // ── 時段 ──
  {key:'early_bird',name:'晨間靈修',desc:'累計5次清晨靈修',emoji:'🌅',tier:'silver',
   check:()=>(cachedStats.morningCount||0)>=5,progress:()=>`${Math.min(cachedStats.morningCount||0,5)}/5`},
  {key:'night_owl',name:'夜間守望',desc:'累計5次深夜靈修',emoji:'🌙',tier:'silver',
   check:()=>(cachedStats.nightCount||0)>=5,progress:()=>`${Math.min(cachedStats.nightCount||0,5)}/5`},
  // ── 收集 ──
  {key:'full_outfit',name:'全副武裝',desc:'同時裝備帽衣手背4部位',emoji:'🛡️',tier:'bronze',
   check:()=>!!(state.hat&&state.body&&state.item&&state.bg)},
  {key:'wardrobe_20',name:'裝備收集家',desc:'收集20件裝備',emoji:'🎒',tier:'silver',
   check:()=>itemCount()>=20,progress:()=>`${Math.min(itemCount(),20)}/20`},
  {key:'wardrobe_50',name:'聖經博物館',desc:'收集50件裝備',emoji:'🏛️',tier:'gold',
   check:()=>itemCount()>=50,progress:()=>`${Math.min(itemCount(),50)}/50`},
  {key:'wardrobe_80',name:'全裝甲勇士',desc:'收集80件裝備',emoji:'⚔️',tier:'gold',
   check:()=>itemCount()>=80,progress:()=>`${Math.min(itemCount(),80)}/80`},
  // ── 社群 ──
  // 2026-08-27 PR ①：分享類成就下架（retired）——不再新發、已得者保留紀錄與展示
  {key:'first_share',retired:true,name:'分享祝福',desc:'第1次分享給小組',emoji:'📤',tier:'bronze'},   // retired：check 閉包已移除（renderBadges 對未解鎖 retired 一律過濾）
  {key:'share_10',retired:true,name:'福音使者',desc:'累計分享10次',emoji:'📢',tier:'silver'},   // retired：check/progress 閉包已移除（同上）
  {key:'first_feedback',name:'曠野之聲',desc:'第1次填寫回饋',emoji:'🏜️',tier:'bronze',
   check:()=>!!state.feedback},
  // ── 書架 ──
  {key:'library_1',name:'書架初亮',desc:'完走第1本書卷',emoji:'📕',tier:'silver',
   check:()=>booksCompleted()>=1,progress:()=>`${Math.min(booksCompleted(),1)}/1`},
  {key:'library_3',name:'三卷行者',desc:'完走3本書卷',emoji:'📚',tier:'gold',
   check:()=>booksCompleted()>=3,progress:()=>`${Math.min(booksCompleted(),3)}/3`},
];

return ACHIEVEMENTS
}
