'use strict'
const BASE='../2026-12-22-traveler/', q=new URLSearchParams(location.search)
const settings={v:q.get('v')==='A'?'A':'B',size:['sm','lg'].includes(q.get('size'))?q.get('size'):'md',night:q.get('light')==='night'||(!q.has('light')&&matchMedia('(prefers-color-scheme: dark)').matches),reduce:false,text:false,fail:q.get('ai')==='off'}
const reduced=()=>settings.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches
const route=[['EXO14'],['LEV19'],['NUM9'],['NUM20','NUM21'],['NUM26'],['ROM11','ROM12'],['COL3']]
const visits=['2026-12-31','2027-01-01','2027-01-02','2027-01-03','2027-01-04','2027-01-05','2027-01-06']
const scenarios={visitor:'訪客・有完成紀錄',guest:'初次試玩',new:'建立新旅人',member:'模擬登入',7:'累積 7 天',30:'累積 30 天',100:'累積 100 天',300:'累積 300 天',return:'久別回來',done:'今天讀完',volume:'體驗完卷',all:'全部讀完',catchup:'一天補讀三章',A:'剛建角色',B:'首日完成',C:'合併日兩章',D:'已得稱號',E:'舊帽與同圖王冠',F:'訪客轉登入'}
const field={hat:'hat',body:'body',hand:'item',bg:'bg',title:'title'}
const empty={hat:'',body:'🧑',hand:'',bg:'🌿',title:''}
const slots={hat:'帽子',body:'衣服',hand:'手持',bg:'背景',title:'稱號'}
const keyOf=k=>chapterKey(getChapter(k)?.chapter??k), full=k=>getChapter(k)?chapterFull(getChapter(k).chapter):String(k)
const label=k=>getChapter(k)?chapterLabel(getChapter(k).chapter):String(k)
const order=Object.keys(SCHEDULE).sort().flatMap(d=>SCHEDULE[d].map(chapterKey))
const ranking=new Map(order.map((k,i)=>[k,i]))
const byDate=(state=s)=>Object.keys(state.completed).sort((a,b)=>state.completed[a].localeCompare(state.completed[b])||((ranking.get(a)??1e6)-(ranking.get(b)??1e6)))
const days=(state=s)=>totalDevotionDays(state.completed), unlocked=(state=s)=>Math.max(state.streak||0,days(state))>=3
const booksDone=(state=s)=>BOOKS.filter(b=>bookProgress(b,state.completed).complete).length
const eqValue=i=>i.slot==='title'?i.name:i.emoji
const candidates=(slot,state=s)=>state.items.filter(i=>i.slot===slot&&eqValue(i)===state[field[slot]])
const worn=(state=s)=>Object.fromEntries(Object.keys(field).map(slot=>{
 const values=candidates(slot,state),value=state[field[slot]]
 if(!value||value===empty[slot]||slot==='body'&&!values.length&&['🧔','👩'].includes(value))return [slot,null]
 // A legacy emoji may represent a face or NUM34. Do not infer which one was selected.
 if(slot==='body'&&value===({m:'🧔',f:'👩'})[state.gender])return [slot,{slot,emoji:value,name:'原本的外觀或同圖裝備',maybeFace:true}]
 return [slot,values.length===1?values[0]:{slot,emoji:value,name:value+' · '+values.length+' 件來源'}]
}))
function featured(){
 for(const slot of ['bg','hand','body','hat']){
  if(!worn()[slot]||worn()[slot].maybeFace)continue
  const a=candidates(slot)
  return a.length===1&&getChapter(a[0].chapter)&&s.completed[keyOf(a[0].chapter)]?keyOf(a[0].chapter):null
 }
 return null
}
const displayKey=()=>featured()||byDate().at(-1)
const sourceItems=k=>s.items.filter(i=>getChapter(i.chapter)&&keyOf(i.chapter)===k)
const itemText=i=>i.chapter==='starter'?'':currentItemVerse(i)
const clone=x=>JSON.parse(JSON.stringify(x))
const live=new Map(),statsFields=['readCount','reflectionCount','morningCount','nightCount','makeupCount']
let who,s,account,day,official,c,chosen,trial=null,run={}
const date=()=>visits[day],lit=()=>Object.values(s.completed).includes(date())
const todayKeys=()=>official?getScheduleChapters(date()).map(chapterKey):who==='volume'?['PHM1']:route[day]
const today=()=>official?keyOf(todayChapterFor(date(),s.completed)):todayKeys().find(k=>!s.completed[k])||todayKeys()[0]
const returning=()=>byDate().length>0&&Date.parse(date())-Date.parse(s.completed[byDate().at(-1)])>=14*86400000
function fresh(name='旅人',gender='n'){
 const state={setup:true,name,gender,level:1,xp:10,streak:0,hat:'',body:{m:'🧔',f:'👩',n:'🧑'}[gender],item:'',bg:'🌿',title:'',items:[],completed:{},rewardClaimed:{},rewardClaimedMigrated:true}
 for(const {slot,name,emoji} of GENDER_ITEMS[gender])if(!state.items.some(i=>i.emoji===emoji))state.items.push({slot,name,emoji,chapter:'starter'})
 return state
}
function init(state){
 state.title??='';state.rewardClaimed??={}
 if(!state.rewardClaimedMigrated){
  for(const k of Object.keys(state.completed))if(state.items.some(i=>getChapter(i.chapter)&&keyOf(i.chapter)===k))state.rewardClaimed[k]=true
  state.rewardClaimedMigrated=true
 }
 return state
}
function markRead(){
 if(run.read)return false
 run.read=true
 if(s.completed[c.n]||account.read.has(c.n))return false
 account.read.add(c.n)
 Object.assign(s,applyXp(s.xp,s.level,15))
 return true
}
function awardList(){
 return awardsFor({...s,feedback:account.feedback},account.stats).filter(a=>!a.retired||account.unlocks[a.key])
}
function checkAwards(){
 const badges=awardList().filter(a=>!a.retired&&!account.unlocks[a.key]&&a.check())
 for(const a of badges)account.unlocks[a.key]=date()+'T04:00:00.000Z'
 return badges
}
function finish(state,k,at,bonus){
 const d=getChapter(k),prior=booksDone(state)
 if(!d||state.completed[k])return null
 const r=computeCompletion({data:d,chapter:d.chapter,hasBonus:bonus,gender:state.gender,xp:state.xp,level:state.level,completed:state.completed,dayChapters:getScheduleChapters(findScheduleDate(d.chapter)),today:at})
 state.completed[r.completedKey]=at
 state.rewardClaimed[r.completedKey]=true
 state.level=r.level;state.xp=r.xp;state.streak+=r.streakInc
 const titles=titlesUnlockedBetween(prior,booksDone(state))
 const loot=[r.newItem,r.bonusItem,...titles].filter(Boolean)
 state.items.push(...loot)
 if(titles.length)state.title=titles.at(-1).name
 return {loot,volume:booksDone(state)>prior,bonus}
}
function hasResponse(){
 if(run.k!==c.n)return false
 const kind=interactKind(c.d)
 if(kind==='none')return !!c.d.choices?.some(x=>x.k===run.choice)
 return run.interact?.kind===kind&&['skip','done'].includes(run.interact.result)
}
function finalize(){
 if(s.completed[c.n]||!run.confirmed||!hasResponse())return null
 const has=!!run.note?.trim()
 if(has&&!run.responded)return null
 const result=finish(s,c.n,date(),has),hour=new Date().getHours(),flags=statHourFlags(hour)
 const statsInc={totalDays:1}
 if(flags.morning)statsInc.morningCount=1
 if(flags.night)statsInc.nightCount=1
 if(has)statsInc.reflectionCount=1
 if(run.read)statsInc.readCount=1
 if(isMakeupChapterOn(c.d.chapter,date()))statsInc.makeupCount=1
 const tx=planChapterWrite(account.notes[c.n],{date:date(),timeOfDay:timeOfDay(hour),choiceSelected:run.choice,hasRead:!!run.read,hasReflection:has,interact:run.interact,reflectionText:has?run.note.trim():null,aiResponse:run.reply,aiIsFallback:run.fail,statsInc})
 if(account.member&&tx.chapterData)account.notes[c.n]={...account.notes[c.n],...tx.chapterData}
 for(const [key,n] of Object.entries(tx.statsInc))account.stats[key]=(account.stats[key]||0)+n
 account.prize=result;result.k=c.n;result.badges=checkAwards()
 run={};return result
}
function fixture(id){
 const a=samples[id]?clone(samples[id]):{s:fresh(id==='guest'||id==='new'?'旅人':'以琳',id==='guest'?'n':'f'),stats:{},unlocks:{},notes:{}}
 init(a.s);a.member=!['guest','visitor','A','new'].includes(id);a.read=new Set();a.threads=[]
 if(id==='visitor')finish(a.s,'NUM19','2026-12-31',false)
 const count=({return:30,catchup:3,done:0,all:order.length})[id]||Number(id)||0
 const list=order.filter(k=>id==='all'||!route.flat().includes(k)).slice(id==='all'?0:-count)
 if(count)list.forEach((k,i)=>{
  const daysBack=id==='catchup'?1:list.length-i+(id==='return'?50:0)
  const at=id==='all'?findScheduleDate(getChapter(k).chapter):new Date(Date.parse(visits[0])-daysBack*86400000).toISOString().slice(0,10)
  finish(a.s,k,at,i%3!==1)
  if(i%3!==1)a.stats.reflectionCount=(a.stats.reflectionCount||0)+1
 })
 return a
}
function choose(id,index=0,real=false){
 if(typeof beforeAccountChange==='function')beforeAccountChange()
 who=Object.hasOwn(scenarios,id)?id:'guest'
 const first=!live.has(who)
 if(first)live.set(who,fixture(who))
 account=live.get(who);s=account.s;day=index;official=real
 if(first&&who==='done')finish(s,today(),date(),false)
 if(first&&!samples[who])checkAwards()
 chosen=today();trial=null;run={}
}
// Optional resume of the synthetic guest only. Indexes refer to this frozen catalog.
// A bookmark captures no name, notes, choices, mood, personal text or page state.
const catalogItems=CHAPTERS.flatMap(d=>[d.baseItem,d.bonusItem].map(i=>({...i,chapter:d.chapter}))).concat(titlesForBooks(66))
function pack(){
 const items=s.items.filter(i=>i.chapter!=='starter').map(i=>catalogItems.findIndex(x=>itemIdentity(x)===itemIdentity(i)))
 return [7,day,+official,s.xp,s.level,s.streak,...Object.keys(field).map(k=>s.items.indexOf(candidates(k)[0])+1),...statsFields.map(k=>account.stats[k]||0),...awardsFor(s,{}).map(a=>account.unlocks[a.key]?visits.indexOf(account.unlocks[a.key].slice(0,10))+1:0),items.length,...items,...byDate().flatMap(k=>[order.indexOf(k),visits.indexOf(s.completed[k])])]
}
function unpack(a){
 if(a[0]!==7||a[1]>6||a[2]>1||a[3]>=100||!a[4])throw Error('version')
 const guest=fixture('guest'),state=guest.s
 let i=3
 ;[state.xp,state.level,state.streak]=a.slice(i,i+3);i+=3
 const gear=a.slice(i,i+5);i+=5
 statsFields.forEach(k=>guest.stats[k]=a[i++])
 for(const award of awardsFor(state,{})){
  const when=a[i++]
  if(when>visits.length)throw Error('award')
  const at=visits[when-1];if(at)guest.unlocks[award.key]=at+'T04:00:00.000Z'
 }
 const n=a[i++]
 if(!Number.isInteger(n)||n>catalogItems.length||a.length<i+n||(a.length-i-n)%2)throw Error('size')
 for(let j=0;j<n;j++)state.items.push({...catalogItems[a[i++]]})
 Object.keys(field).forEach((slot,j)=>{
  const it=state.items[gear[j]-1]
  if(gear[j]&&it?.slot!==slot)throw Error('slot')
  if(it)state[field[slot]]=eqValue(it)
 })
 while(i<a.length){
  const k=order[a[i++]],at=visits[a[i++]]
  if(!k||!at||state.completed[k])throw Error('record')
  state.completed[k]=at;state.rewardClaimed[k]=true
 }
 guest.stats.totalDays=Object.keys(state.completed).length
 if(state.items.some(x=>!x.name))throw Error('item')
 return guest
}
