'use strict'
// All four histories are made from the same single-player rules, never persisted.
const query=new URLSearchParams(location.search)
const modes={first:'首次來訪',7:'已走 7 天',30:'累積 30 天',100:'累積 100 天',300:'累積 300 天',book:'走完一卷',return:'久別回來',done:'今天讀完',all:'全程讀完',volume:'完卷體驗'}
const tempos={full:'完整翻頁',fast:'快速翻頁',read:'直接閱讀'}
const settings={v:query.get('v')==='A'?'A':'B',pace:tempos[query.get('pace')]?query.get('pace'):'read',size:['sm','lg'].includes(query.get('size'))?query.get('size'):'md',reduce:false,night:query.get('light')==='night',guest:query.get('as')!=='member'}
const locales={NUM5:['camp','營裡的人'],NUM6:['blessing','祭司的祝福'],NUM9:['cloud','雲彩停住的地方'],NUM10:['march','起行的日子'],NUM13:['valley','谷中的果子'],NUM18:['offer','各人所得的分'],NUM19:['water','水與等候的日子'],NUM20:['rock','磐石旁的水'],NUM21:['bronze','路上的仰望'],NUM26:['census','名單之後的土地']}
const keys=Object.keys(SCHEDULE).sort()
const samples=['NUM9','NUM20','NUM21','NUM26']
const sampleKey=samples.includes(query.get('chapter'))?query.get('chapter'):'NUM20'
let startDate=findScheduleDate(sampleKey)
const scenes={
 NUM9:['cloud','雲彩停住的地方','雲彩停在帳幕上，旅人與營地一起等候。','會幕上的雲彩停留多久，以色列人就安營多久。雲彩升起，他們才起行。'],
 NUM20:['rock','磐石旁的水','旅人在溪邊停留，遠處的人來到磐石旁取水。','從旅人身邊的溪水往上看，水從哪裡流出來？讀這一章時，也留意摩西在磐石前做了什麼。'],
 NUM21:['bronze','路上的仰望','旅人望向山坡上的銅蛇。','跟著旅人的目光看向山坡。遇上火蛇的人，為什麼要抬起頭來？'],
 NUM22:['march','路上的停步','旅人看向山間的小路。','讀巴蘭的故事時，留意在同一條路上，誰先看見了使者。'],
 NUM23:['hero','從山上望去','旅人從高處望向帳棚。','從高處望向營地。巴勒想聽的話，和巴蘭說出口的話一樣嗎？'],
 NUM24:['cloud','帳棚與園子','旅人安靜望著平原上的帳棚。','留意巴蘭望見一座座帳棚時，用了哪些圖像來形容它們。'],
 NUM25:['camp','什亭的營地','旅人站在夜色裡，遠處是營地的燈光。','這一章寫到背離與死亡。可以先慢慢讀，遇到難懂的地方，再打開導讀。'],
 NUM26:['census','名單之後的土地','旅人看著記錄名單的人，背後是營地與山谷。','先看名單，再望向遠方的土地。這次數點的人數，和各支派將來怎麼分地有什麼關係？'],
 NUM27:['march','有人帶領','旅人望著前面行進的人群。','留意誰為家族的產業發聲，也看看摩西為這群百姓掛念什麼。']
}
const pictureInfo=p=>scenes[p.n]||[p.art,p.name,'旅人在路上停留。','這幅旅途插畫陪你翻開今天的經文。']
const symbolic=p=>!locales[p.n]

const numberDate=t=>t.slice(5).replace('-',' / '), dayLabel=t=>Number(t.slice(5,7))+' 月 '+Number(t.slice(-2))+' 日'
const kc=k=>chapterKey(getChapter(k).chapter)
const full=k=>chapterFull(getChapter(k).chapter), label=k=>chapterLabel(getChapter(k).chapter)
const asset=k=>k==='baseCamp'?'img/reader/num9-cloud-camp.webp':k==='rock'?'img/reader/num20-rock.webp':k==='census'?'img/reader/num26-census.webp':'art/'+k+(k.startsWith('seal-')?'.svg':'.webp'), sceneSrc=p=>asset(p.art)
const get=n=>{
 const d=getChapter(n);if(!d)return null
 const k=kc(n),book=bookOfChapter(d.chapter),a=scenes[k]||locales[k]
 return {n:k,book,d,name:a?.[1]||d.reflectionTitle||full(k),art:a?.[0]||({NUM14:'valley',NUM17:'offer',NUM16:'camp',NUM15:'march',NUM12:'camp',EXO38:'offer',EXO37:'camp',EXO35:'offer',EXO33:'rock',EXO17:'rock',EXO13:'cloud',COL3:'home-1'})[k]||'hero',scene:book.name+'　·　'+label(k),short:label(k),label:full(k),verse:[d.verse],ref:d.verseRef.replace(/^——\s*/,''),illustrated:!!a}
}
function pinArt(p){
 if(!p)return 'seal-star'
 if(locales[p.n])return 'pin'+p.n.slice(3)
 const special={NUM11:'tent',NUM12:'star',NUM14:'heart',NUM15:'loom',NUM16:'censer',NUM17:'rod',EXO38:'tool',EXO37:'flame',EXO36:'bowl',EXO35:'loom',EXO32:'book',EXO31:'tool'}
 const name=resolveItem(p.d.baseItem,s.gender).name
 const match=[[/布|衣|袍|繡|帕/,'loom'],[/杖/,'rod'],[/燈|火|光/,'flame'],[/營|帳|幕|家/,'tent'],[/器|水槽|糧|分/,'bowl'],[/書|念|話|教/,'book'],[/果|枝|田|草/,'branch'],[/山|地|路|石/,'hills'],[/愛|恩|祝福/,'heart']].find(([re])=>re.test(name))
 return 'seal-'+(special[p.n]||match?.[1]||['star','book','tent','hills','branch'][Number(p.n.match(/\d+$/)[0])%5])
}
const people=Object.values(CHARACTERS).flatMap(ch=>Object.values(ch.periods).map(p=>({...p,who:ch.name,k:kc(p.unlock)})))
const days=()=>totalDevotionDays(s.completed), completed=()=>Object.keys(s.completed).reverse()
const entitled=()=>Math.max(s.streak,days())>=3, lit=()=>Object.values(s.completed).includes(s.date)
const booksDone=()=>BOOKS.filter(b=>bookProgress(b,s.completed).complete).length
const today=()=>kc(todayChapterFor(s.date,s.completed)), todayKeys=()=>getScheduleChapters(s.date).map(kc)
const indexOfItem=item=>s.items.findIndex(i=>itemIdentity(item)===itemIdentity(i))
const gearFor=k=>s.items.filter(i=>getChapter(i.chapter)&&kc(i.chapter)===k)
const storyPeople=k=>people.filter(p=>p.k===k)
const worn=()=>s.items.filter(i=>s.equip[i.slot]===itemIdentity(i))
// Derived from existing equipment and completion only. No stored pin, bookmark or trail.
const featured=()=>worn().filter(i=>getChapter(i.chapter)&&s.completed[kc(i.chapter)]).at(-1)
const displayKey=()=>featured()?kc(featured().chapter):completed()[0]
const spotlight=()=>get(displayKey())
const reduced=()=>settings.reduce||matchMedia('(prefers-reduced-motion:reduce)').matches
const allAwards=()=>awardsFor({...s,hat:s.equip.hat,body:s.equip.body,item:s.equip.hand,bg:s.equip.bg},s.stats).filter(a=>!a.retired)
function newAwards(){
 const fresh=allAwards().filter(a=>!s.earned.includes(a.key)&&a.check())
 s.earned.push(...fresh.map(a=>a.key));return fresh
}
function wear(item){s.equip[item.slot]=itemIdentity(item)}
function add(item){if(item&&indexOfItem(item)<0)s.items.push(item)}
function starter(gender){
 s.gender=gender
 for(const it of s.items.filter(i=>i.chapter==='starter'))if(s.equip[it.slot]===itemIdentity(it))delete s.equip[it.slot]
 s.items=s.items.filter(i=>i.chapter!=='starter')
 for(const it of GENDER_ITEMS[gender]){const item={...it,chapter:'starter'};add(item);if(!s.equip[item.slot])wear(item)}
}
function mark(k){
 if(s.read[k]||s.completed[k])return
 s.read[k]=true;Object.assign(s,applyXp(s.xp,s.level,15));s.stats.readCount++
}
function complete(k,m={}){
 const d=getChapter(k),known=!!s.completed[k],bonus=!!m.note
 if(bonus)(s.notes[k]??=[]).push({date:s.date,text:m.note})
 if(known){
  if(bonus&&!s.records[k].hasReflection){s.stats.reflectionCount++;s.records[k].hasReflection=true}
  return {loot:[],badges:newAwards(),known}
 }
 const before=booksDone(),r=computeCompletion({data:d,chapter:d.chapter,hasBonus:bonus,gender:s.gender,xp:s.xp,level:s.level,completed:s.completed,dayChapters:getScheduleChapters(findScheduleDate(d.chapter)),today:s.date})
 s.completed[k]=s.date;s.rewardClaimed[k]=true;s.level=r.level;s.xp=r.xp;s.streak+=r.streakInc
 const loot=[r.newItem,r.bonusItem,...titlesUnlockedBetween(before,booksDone())].filter(Boolean)
 loot.forEach(add)
 for(const it of loot)if(it.slot==='title')wear(it)
 s.records[k]={hasReflection:bonus}
 if(m.choice)s.records[k].choice=m.choice
 if(m.mood)s.records[k].mood=m.mood
 if(m.interact)s.records[k].interact=m.interact
 if(bonus)s.stats.reflectionCount++
 const flags=statHourFlags(m.seedHour??(settings.night?22:8));for(const attr of ['morning','night'])if(flags[attr])s.stats[attr+'Count']=(s.stats[attr+'Count']||0)+1
 if(isMakeupChapterOn(d.chapter,s.date))s.stats.makeupCount++
 return {loot,badges:newAwards(),known,finishedBook:booksDone()>before}
}
function simulate(id){
 const state={id,date:startDate,completed:{},rewardClaimed:{},records:{},notes:{},read:{},items:[],equip:{},level:1,xp:0,streak:0,stats:{readCount:0,reflectionCount:0,makeupCount:0},earned:[],name:'旅人',drafts:{},created:id!=='first'}
 s=state;starter('n')
 const prior=keys.filter(d=>d<startDate),ends=id==='return'?prior.filter(d=>d<='2026-11-17'):prior
 // The trial has 290 schedule dates. Early reading and make-up days are
 // completion dates only. Never patch SCHEDULE, award fictitious chapters or add days.
 if(id==='300'||id==='100'||id==='book'){
  const queue=keys.flatMap(d=>SCHEDULE[d].map(kc)).filter(k=>!todayKeys().includes(k))
  const picked=id==='book'?['PHM1']:id==='100'?queue.filter(k=>findScheduleDate(k)<startDate).slice(-100):queue.slice(0,300)
  for(const [i,k] of picked.entries()){
   const date=new Date(startDate+'T00:00:00Z')
   date.setUTCDate(date.getUTCDate()-picked.length+i)
   s.date=date.toISOString().slice(0,10)
   complete(k,{seedHour:8})
  }
  s.date=startDate
  if(id!=='book')for(const [slot,priority] of Object.entries({body:['EXO39','NUM15'],hat:['EXO34','LEV2'],hand:['EXO37','NUM17'],bg:['NUM9','GEN15']})){
   const it=priority.map(k=>gearFor(k).find(i=>i.slot===slot)).find(Boolean)
   if(it)wear(it)
  }
  newAwards();return state
 }
 const dates=id==='all'?keys:id==='first'||id==='volume'?[]:id==='7'||id==='done'?prior.slice(-7):ends.filter((d,i)=>(ends.length-i)<=9||(ends.length-i)%2===0).slice(-30)
 for (const [i,date] of dates.entries()){
  s.date=date
  for (const raw of SCHEDULE[date]){
   const k=kc(raw)
   if(i%3===1)mark(k)
   complete(k,{seedHour:i%4===0?22:8,note:i%5===1?'（範例）讀完這裡，我想安靜坐一下。':'',choice:[1,3,5].includes(i)&&!['EXO14','EXO16','EXO18','LEV12','LEV15','LEV18','LEV20','NUM5'].includes(k)?'B':null})
  }
 }
 s.date=id==='all'?keys.at(-1):id==='volume'?findScheduleDate('PHM1'):startDate
 if(id==='done')for(const k of todayKeys())complete(k)
 if(dates.length){
  const sampleItem=id==='done'||id==='all'?completed()[0]:id==='7'&&s.completed.NUM14?'NUM14':id==='30'&&s.completed.NUM9?'NUM9':completed().find(k=>storyPeople(k).length)||completed()[0]
  wear(gearFor(sampleItem)[0]);if(id==='all'){for(const slot of ['body','hat','hand','bg','title']){const it=s.items.filter(x=>x.slot===slot).at(-1);if(it)wear(it)}}newAwards()
 }
 return state
}
let s
const histories=new Map()
function switchDay(id,reset=false){
 if(!Object.hasOwn(modes,id))id='first'
 const key=startDate+'/'+id
 if(!histories.has(key)||reset)histories.set(key,simulate(id))
 s=histories.get(key)
}
switchDay(query.get('day')||(query.has('view')?'30':'first'))
