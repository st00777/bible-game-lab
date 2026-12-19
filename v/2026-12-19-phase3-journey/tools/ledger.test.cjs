const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs')
const m=require('./context.cjs')(['verses','scenes','ledger'],{crypto}),r=m.run
const {fresh,restore,transact,acknowledge,finishChapter,pageFor,addNote,fixture}=m
const send=(d,cloud,ack=true)=>{transact(d,cloud,d.owner);if(ack)acknowledge(d,cloud)}
function finish(a,n='NUM20',id='example',date='2027-01-01'){
 if(id)addNote(a,n,id,'fiction '+id)
 return finishChapter(a,pageFor(n),{noteId:id,selected:'C'},date,6)
}
function counts(a,n=1){
 assert.deepEqual([Object.keys(a.completed).length,Object.keys(a.records).length,a.stats.totalDays,a.profileDays,Object.values(a.notes).length],[1,1,1,1,n])
}
test('H1 H2 · 315 records, 290 days, 25 double days, no date in scene overlays',()=>{
 assert.equal(r('CONTENT_CHECK.errors.length+validateScenes().length'),0)
 assert.deepEqual([r('CHAPTERS.length'),Object.keys(m.SCHEDULE).length,Object.values(m.SCHEDULE).filter(x=>x.length>1).length],[315,290,25])
 assert.equal(r('Object.keys(paintings).length'),10)
 assert.equal(r('new Set(Object.values(paintings).map(x=>x.art)).size'),10)
 for(const date in m.SCHEDULE)for(const ch of m.SCHEDULE[date]){
  const p=pageFor(ch);assert.ok(p.d.guide.focus&&p.d.guide.intro&&p.d.guide.outline.length&&p.verse[0])
  assert.ok(p.url.startsWith('https://rcuv.hkbs.org.hk/CUNP1/'))
  assert.ok(fs.existsSync('app/art/'+p.art+'.webp'))
  if(p.illustrated)assert.ok(fs.existsSync('app/art/'+p.pin+'.webp'))
  assert.ok(p.d.interact||p.d.choices.length===4)
 }
 assert.equal(pageFor('NUM6').verse[0],'願耶和華賜福給你，保護你。')
 assert.equal(r('validateScenes({NUM6:{...paintings.NUM6,spots:[]}}).length'),1)
 assert.equal(r('awardsFor(fresh("a"),{}).filter(t=>!t.retired).length'),24)
})
test('H1 · add an eleventh scene to an existing chapter through data only',()=>{
 assert.equal(r('pageFor("NUM7").illustrated'),false)
 assert.equal(r('paintings.NUM7={...paintings.NUM5,heading:"觀察",spots:[["一處",20,50,"一段","民 7:1","試讀"]]};validateScenes().length'),0)
 assert.equal(pageFor('NUM7').spots.length,1);r('delete paintings.NUM7')
})
test('A1 A2 A6 · all dates, default, independent rewards, actual days and schedule extension',()=>{
 for(const [date,chs] of Object.entries(m.SCHEDULE)){
  assert.equal(m.todayChapterFor(date,{}),chs[0])
  if(chs.length===2)assert.equal(m.todayChapterFor(date,{[m.chapterKey(chs[0])]:date}),chs[1])
 }
 for(const [a,b] of [['NUM18','NUM19'],['NUM20','NUM21']]){
  for(const separate of [false,true]){
   let s=fresh('x'),d=fresh('x')
   finish(s,a,null);finish(s,b,null,separate?'2027-01-02':'2027-01-01');send(s,d)
   assert.equal(s.items.length,2);assert.equal(m.totalDevotionDays(s.completed),separate?2:1);assert.equal(s.streak,separate?2:1);assert.equal(d.stats.totalDays,2)
   const date=m.findScheduleDate(a);assert.equal(m.todayChapterFor(date,s.completed),a)
   const snapshot=JSON.stringify(s.completed);m.SCHEDULE['2027-01-16']=['DEU1'];assert.equal(JSON.stringify(s.completed),snapshot);assert.equal(m.findScheduleDate(a),date);delete m.SCHEDULE['2027-01-16']
  }
 }
})
test('A3–5 · ACT numeric keys and old chapter fields',()=>{
 const a=fresh('a');finish(a,'ACT10',null)
 assert.equal(a.completed.ACT10,'2027-01-01');assert.equal(a.stats.makeupCount,1)
 for(const k of [10,'10','ACT10'])assert.equal(m.getChapter(k).chapter,10)
 assert.equal(m.bookProgress(r('BOOKS[0]'),a.completed).done,1)
 assert.equal(m.todayChapterFor('2027-01-01',{}),'NUM20')
})
test('A7 · synthetic cross-volume and leap-day long chapter',()=>{
 for(const [date,ks] of [['2027-08-01',['CH129','CH21']],['2028-02-29',['PS119','PS120']]]){
  m.SCHEDULE[date]=ks
  let a=fresh('a')
  for(const k of ks)finishChapter(a,{d:{...m.getChapter('NUM6'),chapter:k},n:k,book:{entries:ks}}, {},date,12)
  for(const ch of ks)assert.equal(m.bookProgress({entries:[ch]},a.completed).done,1)
  assert.equal(a.streak,1);assert.equal(m.totalDevotionDays(a.completed),1);assert.equal(m.bookProgress({entries:ks},a.completed).done,2)
  delete m.SCHEDULE[date]
 }
})
test('S1–2 · refused/offline persists, retry reconstructs one note from each source',()=>{
 for(const remoteFirst of [true,false]){
  let a=fresh('a'),d=fresh('a');finish(a)
  assert.equal(JSON.stringify(a.queue).includes('fiction'),false)
  if(remoteFirst){d.notes.example=m.asNote(a.pending[0]);a.pending=[]}
  const b=restore('a',JSON.parse(JSON.stringify(a)));send(b,d);counts(d)
  assert.equal(b.pending.length+b.queue.length,0);assert.equal(b.notes.example.reflectionText,'fiction example')
 }
})
test('S3 S7 · isolation, unknown owner fails closed, untouched retired badges',()=>{
 const a=fixture('a'),b=fresh('b')
 assert.throws(()=>transact(a,b,'b'));assert.throws(()=>restore('b',a))
 assert.throws(()=>transact(fresh('legacy'),fresh('legacy'),'legacy'))
 assert.throws(()=>transact(fresh('guest'),fresh('guest'),'guest'))
 assert.equal(m.ownerAction('guest','b'),'fromGuest');assert.equal(m.ownerAction('a','b'),'switch')
 assert.equal(m.ownerAction(null,'a'),'fromLegacy')
 assert.equal(Object.keys(b.completed).length,0)
 const clone=restore('a',JSON.parse(JSON.stringify(a)));assert.deepEqual(JSON.parse(JSON.stringify(clone)),JSON.parse(JSON.stringify(a)))
 assert.equal(clone.title,'啟程者');assert.equal(m.entitled(clone),true)
 assert.equal(clone.records.ACT10.choiceSelected,'B');assert.ok(clone.unlocked.first_share)
 assert.equal(m.bookProgress(r('BOOKS[0]'),a.completed).done,1)
})
test('S4 S5 S6 · clicks, lost acknowledgement, tabs, devices, no repeated items or stats',()=>{
 const a=fresh('a'),b=fresh('a'),d=fresh('a');finish(a);finish(b,'NUM20','second')
 const tab=structuredClone(a)
 for(const client of [a,tab,b,a,a])send(client,d,false)
 send(a,d);counts(d,2);assert.equal(d.stats.reflectionCount,1)
 assert.equal(d.items.length,2);assert.equal(a.items.length,2)
 const before=a.xp;assert.equal(finish(a,'NUM20',null).loot.length,0);assert.equal(a.xp,before)
})
test('S7b S8 · old writes, missing assets, no destructive reconciliation',()=>{
 const a=fixture('a'),d=structuredClone(a)
 const snap=JSON.stringify(d.records)
 assert.equal(finish(a,'ACT10',null).loot.length,0);send(a,d)
 assert.equal(JSON.stringify(d.records),snap)
 d.items=[];send(a,d);assert.equal(d.items.length,4)
 d.stats.totalDays=9;send(a,d);assert.equal(d.stats.totalDays,9)
})
test('S9 · stale owner cannot send',()=>{
 const a=fresh('a'),b=fresh('b'),d=fresh('a');finish(a)
 assert.throws(()=>transact(a,b,'b'))
 assert.equal(b.stats.totalDays,undefined);send(a,d);counts(d)
})
test('R4 · add one reflection later, preserve first choice and award status',()=>{
 const a=fresh('a'),d=fresh('a');finish(a,'NUM20',null);send(a,d)
 finish(a);send(a,d);counts(d);assert.equal(d.stats.reflectionCount,1)
 finish(a,'NUM20','again');send(a,d);counts(d,2);assert.equal(d.stats.reflectionCount,1)
 assert.equal(d.records.NUM20.choiceSelected,'C');assert.equal(d.items.length,1)
})
test('V7-9 · skip leaves no mood, arrangements or text in completion queue',()=>{
 const a=fresh('a');finishChapter(a,pageFor('NUM19'),{rows:[[4,1]],interact:{kind:'order',result:'skip',hintUsed:false}},'2026-12-31',22)
 const e=a.queue[0];assert.equal('mood' in e||'rows' in e||'reflectionText' in e,false);assert.equal(Object.keys(e.interact).length,3)
 for(let i=0;i<50;i++)addNote(a,'NUM19',String(i),'fiction')
 assert.throws(()=>addNote(a,'NUM19','extra','fiction'));assert.equal(a.pending.length,50)
})
test('E2 feedback 30-day boundary and terminal status',()=>{
 const a=fresh('a');a.threads=['new','awaiting_admin','awaiting_player','closed'].map(status=>({status,at:0}))
 m.closeExpired(a,30*86400000-1);assert.equal(a.threads[2].status,'awaiting_player')
 m.closeExpired(a,30*86400000);assert.equal(a.threads.map(t=>t.status).join(','),'new,awaiting_admin,closed,closed')
 assert.equal(m.canTransition('closed','new'),false)
})

test('V1–V13 · old main, nested history, pending shapes, stable aggregate and collision handling',()=>{
 const source=fixture('older')
 const snapshot={...source,completed:{10:'2026-04-03',PHM1:'2026-07-03'},achievements:{unlockedAt:source.unlocked},chapters:source.records,
  reflections:{ACT10:{a:{reflectionText:'fiction-a',submittedAt:1},b:{reflectionText:'fiction-b',submittedAt:2}}}}
 delete snapshot.records;delete snapshot.unlocked
 const out=restore('older',snapshot)
 assert.deepEqual([Object.keys(out.completed).length,out.items.length,out.title,Object.keys(out.unlocked).length,m.noteHistory(out,'ACT10').length],[2,4,'啟程者',3,2])
 assert.equal(out.records.ACT10.choiceSelected,'B')
 addNote(out,'NUM20','f','fiction-f');finishChapter(out,pageFor('NUM20'),{noteId:'f'},'2027-01-01',10)
 assert.equal(m.parseReflPending(JSON.stringify(out.pending)).length,1)
 assert.equal(m.parseChapterPending(JSON.stringify(out.queue)).length,1)
 assert.equal('reflectionText' in out.queue[0],false)
 const db=fixture('older');send(out,db);assert.equal(db.records.NUM20.reflectionText,'fiction-f')
 const another=fresh('older');another.completed.ACT10='2026-04-01';another.streak=18;another.level=8;send(another,db)
 assert.equal(db.completed.ACT10,'2026-04-01');assert.equal(db.streak,18);assert.equal(db.level,8);assert.equal(db.items.length,6)
})
test('C1–4 · every interaction layout, response summary and old choices',()=>{
 for(const c of r('CHAPTERS')){
  if(c.interact){
   const layout=m.interactLayout(c),ref=m.interactSummary(c)
   assert.equal((layout.items||layout.pairs).length,ref.lines.length)
   assert.deepEqual(m.interactLayout(c),layout)
   assert.ok(ref.lines.every(l=>l.text&&l.ref))
  }else assert.ok(c.choices.every(x=>c.responses[x.k]&&x.text))
 }
})
test('R3 · scope corruption, guest, upgrade compatibility and missing references',()=>{
 assert.throws(()=>restore('x',{owner:'y'}))
 assert.throws(()=>restore('x',{schema:99}))
 const a=fresh('x'),d=fresh('x')
 finish(a);a.pending=[];assert.throws(()=>send(a,d));assert.equal(Object.keys(d.records).length,0);assert.equal(a.queue.length,1)
 const g=fresh('guest')
 addNote(g,'NUM20','a','fiction');assert.equal(g.pending.length,0)
 finishChapter(g,pageFor('NUM20'),{guestNote:{reflectionText:'private-guest'},mood:'private-mood',selected:'D'},'2026-12-31',9)
 assert.equal(JSON.stringify(g).includes('private-'),false)
 assert.equal(g.queue.length,0);assert.equal(g.records.NUM20.choiceSelected,undefined)
})
