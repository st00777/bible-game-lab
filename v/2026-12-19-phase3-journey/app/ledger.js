'use strict'
// The mock database and each device are separate. All callers provide a scope.
const defaults=()=>({setup:true,name:'晨曦',gender:'n',level:1,xp:0,streak:0,items:[],completed:{},rewardClaimed:{},rewardClaimedMigrated:false,hat:'',body:'',item:'',bg:'',title:'',fontSize:1})
const fields=Object.keys(defaults())
const fresh=owner=>({...defaults(),owner,schema:3,found:{},marks:{},drafts:{},read:{},notes:{},records:{},replies:{},threads:[],unlocked:{},stats:{},queue:[],pending:[],wear:'',pace:'full',size:1,reduce:false,sound:false})
function restore(owner,raw={}){
 if(raw.owner!==undefined&&raw.owner!==owner||raw.schema&&raw.schema!==3)throw Error('scope')
 const a={...fresh(owner),...raw}
 // Old fixtures may keep the achievements and reflection collections separate.
 if(raw.achievements?.unlockedAt)a.unlocked={...raw.achievements.unlockedAt,...a.unlocked}
 if(raw.chapters)a.records={...raw.chapters,...a.records}
 if(raw.reflections)for(const [key,entries] of Object.entries(raw.reflections)){
  for(const [id,r] of Object.entries(entries))a.notes[id]??={...r,id,key}
 }
 if(!Array.isArray(a.items)||!Array.isArray(a.queue)||!Array.isArray(a.pending)||!a.completed||!a.rewardClaimed)throw Error('format')
 for(const map of [a.completed,a.rewardClaimed,a.records]){
  for(const k of Object.keys(map))if(/^\d+$/.test(k)&&getChapter(k)){
   const id=chapterKey(getChapter(k).chapter)
   if(!map[id]||map===a.completed&&map[k]<map[id])map[id]=map[k]
   delete map[k]
  }
 }
 a.size=Number(raw.size||raw.fontSize)||1
 for(const i of a.items)if(i.chapter!=null&&i.slot!=='title'&&getChapter(i.chapter))a.rewardClaimed[chapterKey(getChapter(i.chapter).chapter)]=true
 for(const t of titlesForBooks(booksDone(a)))if(!a.items.some(i=>i.slot==='title'&&i.name===t.name))a.items.push(t)
 return a
}
function fixture(owner){
 const a=fresh(owner),b=BOOKS.find(b=>b.key==='PHM')
 const old=getChapter(10)
 const items=[{...old.baseItem,chapter:10},{...old.bonusItem,chapter:10},{...getChapter(b.entries[0]).baseItem,chapter:b.entries[0]},...titlesForBooks(1)]
 return restore(owner,{...a,name:'以琳',gender:'f',streak:7,level:4,xp:50,item:items[0].emoji,title:items.at(-1).name,items,completed:{10:'2026-04-03',PHM1:'2026-07-03'},rewardClaimed:{ACT10:true,PHM1:true},unlocked:{first_step:1,first_share:1,library_1:1},records:{ACT10:{date:'2026-04-03',choiceSelected:'B',hasReflection:true,reflectionText:'虛構舊手記，今天留意到彼得走進了屋子。',aiResponse:'虛構舊回覆，先停在進門的那一步。'},PHM1:{date:'2026-07-03'}},stats:{totalDays:2,reflectionCount:1}})
}
const uuid=()=>crypto.randomUUID?.()||Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16)).join('-')
const entitled=a=>Math.max(totalDevotionDays(a.completed),a.streak)>=3
const inc=(o,p)=>{for(const [k,v] of Object.entries(p))o[k]=(o[k]||0)+v}
const booksDone=a=>BOOKS.filter(b=>bookProgress(b,a.completed).complete).length
function uniqueItem(a,item){
 if(item&&!a.items.some(i=>itemIdentity(i)===itemIdentity(item)))a.items.push(item)
}
function unlock(a){
 const out=[]
 for(const v of awardsFor(a,a.stats))if(!v.retired&&!a.unlocked[v.key]&&v.check()){a.unlocked[v.key]=Date.now();out.push(v)}
 return out
}
function markRead(a,key,method){
 if(a.read[key]||a.completed[key])return
 a.read[key]=method
 Object.assign(a,applyXp(a.xp,a.level,15))
}
function addNote(a,key,id,text){
 if(a.owner==='guest')return
 if(a.pending.length>=50)throw Error('full')
 a.pending=addReflPending(a.pending,{key,id,text,ts:Date.now()})
 delete a.drafts[key]
}
function asNote(p){return p.text!==undefined?{id:p.id,key:p.key,reflectionText:p.text,submittedAt:p.ts}:p}
function noteHistory(a,key){
 return [...new Map([...Object.values(a.notes),...a.pending.map(asNote)].filter(x=>x.key===key).map(o=>[o.id,o])).values()].sort((x,y)=>y.submittedAt-x.submittedAt)
}
function writePlan(target,e){
 const plan=planChapterWrite(target.records[e.key],e)
 if(plan.op!=='noop'){
  target.records[e.key]={...target.records[e.key],...plan.chapterData}
  inc(target.stats,plan.statsInc)
  target.profileDays=(target.profileDays||0)+plan.profileInc
 }
 return plan.op
}
function finishChapter(a,page,m,today,hour){
 const {n:key,d,book}=page,guest=a.owner==='guest',known=!!a.completed[key],had=!!a.rewardClaimed[key]
 const note=guest?m.guestNote:noteHistory(a,key).find(x=>x.id===m.noteId)||noteHistory(a,key)[0]
 const hasBonus=!!note,unlocked=[],loot=[]
 const add=i=>{if(i){uniqueItem(a,i);loot.push(i)}}
 const already=bookProgress(book,a.completed).complete
 if(!known){
  const prev=booksDone(a)
  const r=computeCompletion({data:d,chapter:d.chapter,hasBonus,gender:a.gender,xp:a.xp,level:a.level,completed:a.completed,dayChapters:getScheduleChapters(findScheduleDate(d.chapter)),today})
  a.completed[key]=today;a.streak+=r.streakInc
  a.level=r.level;a.xp=r.xp
  if(!had){add(r.newItem);add(r.bonusItem)}
  for(const t of titlesUnlockedBetween(prev,booksDone(a))){add(t);a.title=t.name}
 }else if(!had){
  add({...resolveItem(d.baseItem,a.gender),chapter:d.chapter})
  if(a.records[key]?.hasReflection)add({...resolveItem(d.bonusItem,a.gender),chapter:d.chapter})
 }
 a.rewardClaimed[key]=true
 const flags=statHourFlags(hour)
 if(!known||hasBonus&&!a.records[key]?.hasReflection){
  const e={key,opId:uuid(),ts:Date.now(),tries:0,date:a.completed[key],timeOfDay:timeOfDay(hour),hasReflection:hasBonus,hasRead:!!a.read[key],statsInc:{totalDays:1,reflectionCount:+hasBonus,readCount:+!!a.read[key],makeupCount:+isMakeupChapterOn(d.chapter,today),morningCount:+flags.morning,nightCount:+flags.night}}
  if(!guest){
   if(m.selected)e.choiceSelected=m.selected
   if(m.interact)e.interact=m.interact
   if(note){
    e.reflId=note.id
    const reply=a.replies[note.id]
    if(reply)Object.assign(e,{aiResponse:reply.text,aiIsFallback:reply.fallback})
   }
   if(a.queue.length>=200&&!a.queue.some(p=>p.key===key))throw Error('full')
   a.queue=upsertChapterPending(a.queue,e)
  }
  writePlan(a,e)
  if(!guest&&note)a.records[key].reflId=note.id
 }
 unlocked.push(...unlock(a))
 return {known,loot,unlocked,book:!already&&bookProgress(book,a.completed).complete}
}
// This function is shared by the browser, the two-device fake and emulator tests.
function transact(device,remote,uid){
 if(!uid||uid==='guest'||uid==='legacy'||device.owner!==uid||remote.owner!==uid)throw Error('scope')
 for(const p of device.pending)remote.notes[p.id]??=asNote(p)
 for(const e of device.queue){
  if(e.hasReflection&&(!e.reflId||remote.notes[e.reflId]?.key!==e.key))throw Error('note pending')
  const op=writePlan(remote,e.reflId?{...e,reflectionText:remote.notes[e.reflId].reflectionText}:e)
  if(op!=='noop'&&e.reflId)remote.records[e.key].reflId=e.reflId
 }
 // Local edits to apparel carry a revision. Increasing fields use the original union/max rules.
 const older=(device.changedAt||0)<(remote.changedAt||0)
 const merged=mergeSyncState(device,remote,older?fields:[])
 for(const f of fields)remote[f]=merged.state[f]
 remote.changedAt=Math.max(device.changedAt||0,remote.changedAt||0)
 Object.assign(remote.unlocked,device.unlocked)
 Object.assign(remote.replies,device.replies)
 for(const rec of Object.values(remote.records)){
  const reply=remote.replies[rec.reflId]
  if(reply){rec.aiResponse=reply.text;rec.aiIsFallback=reply.fallback}
 }
 return remote
}
function acknowledge(a,remote){
 if(a.owner!==remote.owner||a.owner==='guest')throw Error('scope')
 const merged=mergeSyncState(a,remote,fields).state
 for(const f of fields)a[f]=merged[f]
 Object.assign(a.notes,remote.notes);Object.assign(a.replies,remote.replies);Object.assign(a.unlocked,remote.unlocked)
 a.records={...a.records,...remote.records};a.stats={...remote.stats};a.size=Number(a.fontSize)||1
 a.queue=a.queue.filter(p=>!remote.records[p.key]||p.hasReflection&&!remote.records[p.key].hasReflection)
 a.pending=a.pending.filter(p=>!remote.notes[p.id])
}
function closeExpired(a,now){
 for(const t of a.threads)if(t.status==='awaiting_player'&&now-t.at>=30*86400000)Object.assign(t,autoCloseUpdate({serverTimestamp:now}))
}
