// Usage: node verify/transition.cjs <dev checkout>. Set SITE to the version's directory to replay online.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const cc=path.resolve(process.argv[2]),read=file=>fs.readFileSync(path.join(cc,file),'utf8')
;(0,eval)(read('schedule.js'))
Object.assign(globalThis,new Function(read('content.js')+';return {CHAPTERS,BOOKS,CHARACTERS}')())
require(path.join(cc,'core.js')).resetChapterIndex()
const {buildHomeView}=require(path.join(cc,'tools/phase7/view-model.js'))
const fixtures=JSON.parse(read('docs/integration/phase6-examples/players.json')).玩家
const site=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-crossing-r4/'
const base=site+'journey.html'
const record={players:[],sizes:[],interrupt:[],checks:[],errors:[]}
let b,p
const size=(width=390,height=844)=>({width,height})
const pause=()=>p.waitForTimeout(95)
const by=a=>p.locator('[data-do="'+a+'"]').first()
const tap=async a=>{await by(a).tap({timeout:process.env.SITE?15000:3500});await p.waitForTimeout(32)}
const text=sel=>p.locator(sel).innerText({timeout:2000})
const state=()=>p.evaluate(()=>JSON.stringify([account,run,day,chosen],(_,v)=>v instanceof Set?[...v]:v))
const seen=id=>p.evaluate(async id=>{
 const db=await openMarks()
 const store=['guest','visitor','new','A'].includes(id)?id:'members'
 const key='jr1:guide:'+(store==='members'?id:'guest')
 return new Promise((ok,fail)=>{
  const r=db.transaction(store).objectStore(store).get(key)
  r.onsuccess=()=>ok(r.result??null);r.onerror=()=>fail(r.error)
 })
},id)
const step=()=>p.evaluate(()=>tour?.step)
const events=()=>p.evaluate(()=>window.probes)
const save=async name=>{
 if(process.env.SITE||process.env.NO_SHOTS)return
 await pause()
 await p.screenshot({path:'checks/'+name+'.jpg',quality:89,type:'jpeg'})
}
async function fresh(link=base){
 if(p)await p.context().close()
 p=await b.newPage({viewport:size(),isMobile:true,hasTouch:true,reducedMotion:'reduce',colorScheme:'light'})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>record.errors.push(e.message))
 p.on('request',r=>{if(!r.url().startsWith(new URL(site).origin+'/')&&!/^(data|blob):/.test(r.url()))record.errors.push(r.url())})
 p.on('response',r=>{if(r.status()>=400)record.errors.push(r.url()+' '+r.status())})
 await p.addInitScript(()=>{
  window.probes=[]
  for(const name of ['tutorial_open','tutorial_close'])document.addEventListener(name,e=>probes.push([e.type,e.detail.source,who]))
 })
 await p.goto(link)
}
async function checkTarget(i){
 await pause()
 const check=await p.evaluate(()=>{
  const box=el=>el.getBoundingClientRect(),visible=el=>{
   const r=box(el)
   return r.height>=44&&r.top>=0&&r.bottom<=innerHeight+.5&&r.left>=0&&r.right<=innerWidth+.5&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }
  const a=box(currentTarget),b=box(card),top=box(bar).bottom
  const name=currentTarget.querySelector('button')?.dataset.do||currentTarget.dataset.do
  return {name,active:tour.step,overlap:a.top<b.bottom&&a.bottom>b.top&&a.left<b.right&&a.right>b.left,
   target:a.top>=top&&a.bottom<=innerHeight&&a.left>=0&&a.right<=innerWidth&&[...currentTarget.matches('button')?[currentTarget]:currentTarget.querySelectorAll('button')].every(visible),
   controls:['help','tourBack','dismiss','nextTour'].every(key=>visible(document.querySelector('[data-do="'+key+'"]'))),
   cue:b.top>=top&&b.bottom<=innerHeight&&box(card.lastElementChild).bottom<=b.bottom&&box(card.firstElementChild).top>=b.top&&card.scrollWidth<=card.clientWidth+1,
   width:document.documentElement.scrollWidth<=innerWidth,still:document.getAnimations().length===0,
   speech:!!document.getElementById(currentTarget.getAttribute('aria-describedby'))?.innerText,
   geometry:[a.x,a.y,a.width,a.height,b.x,b.y,b.width,b.height].map(Math.round)}
 })
 assert.equal(check.active,i)
 assert.equal(check.name,['full','calendar','traveler','history'][i])
 assert(!check.overlap&&check.target&&check.controls&&check.cue&&check.width&&check.still&&check.speech,JSON.stringify([p.viewportSize(),check]))
 const tree=await p.locator('.lantern').ariaSnapshot()
 assert(tree.includes(await text('#instruction p')),tree)
}
async function person(id){
 await fresh(base+'?view=welcome&who='+id)
 const before=await state(),data=await p.evaluate(()=>({s,day:date(),guest:!account.member}))
 const fixture=Object.entries(fixtures).find(([key])=>key[0]===id)?.[1].state
 const reference=buildHomeView(fixture||data.s,{today:data.day,isGuest:data.guest})
 const counts=[reference.days,reference.chaptersDone,reference.items.length]
 if(id==='300')assert.equal(counts[0],300)
 if(id==='visitor')assert(data.guest&&counts[1]>0)
 if(id==='C')await save('welcome')
 await tap('switchHome')
 if(id==='A'){
  const t=await text('#tourSheet')
  assert(!/換新|搬到|新舊對照/.test(t)&&/首次靈修/.test(t))
  assert(t.includes('合成甲'));await save('A-first');await tap('startTour')
  assert.match(await text('#cue'),/今日靈修/)
  await tap('dismiss');await tap('welcome');await tap('switchHome')
  assert.equal(await step(),undefined);assert.equal(await state(),before)
  record.players.push({id,counts,first:true});return
 }
 const t=await text('#tourSheet')
 assert(t.includes(data.guest?'這支手機上的進度還在。':'走過的路都帶過來了。')&&!t.includes('首次靈修'))
 assert.deepEqual(await p.locator('.counts b').evaluateAll(nodes=>nodes.map(n=>+n.textContent)),counts)
 await save(id+'-card');await tap('dismiss')
 assert.equal(await state(),before);assert.equal(await seen(id),'1')
 await save(id+'-skip')
 await tap('calendar');assert.match(await text('h1'),/月曆/);await tap('back')
 await tap('traveler');await tap('closet');assert(['wardrobe','locked'].includes(await p.evaluate(()=>place)));await tap('back')
 await tap('awards');await tap('back');await tap('people');await tap('home')
 await tap('history');assert.equal(await by('diary').count(),1);if(data.guest)assert.match(await by('diary').innerText(),/登入後可用/)
 await tap('books');await tap('home')
 await tap('direct');await by('question').waitFor();await tap('home')
 await tap('welcome');await tap('switchHome');assert.equal(await step(),undefined)
 await tap('guide');assert.match(await text('#tourSheet'),/常用的地方在這裡[\s\S]*帶我看一遍/);await save(id+'-again')
 await tap('compare')
 const table=await text('#tourSheet')
 for(const term of ['重置','更新公告','個人資料','登入','求助','字體大小','衣櫃','月曆','書卷進度'])assert(table.includes(term),term)
 if(data.guest)assert(!/雲端|日記|我的留言|備份/.test(t+table))
 else assert(/日記/.test(table)&&/我的留言/.test(table))
 await p.setViewportSize(size(390,1540));await save(id+'-table');await p.setViewportSize(size())
 await tap('tourBack')
 const preTour=await state()
 await tap('startTour')
 for(let i=0;i<4;i++){
  await checkTarget(i)
  if(data.guest)assert(!/日記|備份|雲端/.test(await text('#instruction')))
  await save(id+'-'+(i+1))
  await tap('nextTour')
 }
 assert.equal(await step(),undefined)
 assert.equal(await state(),preTour)
 assert.deepEqual(await events(),[...Array(2)].flatMap(()=>[['tutorial_open','upgrade',id],['tutorial_close','upgrade',id]]))
 await p.reload();await tap('switchHome');assert.equal(await step(),undefined)
 record.players.push({id,counts,steps:4,storage:'1',unchanged:true})
}
async function layout(){
 await fresh(base+'?size=lg&view=welcome&who=visitor')
 await tap('switchHome');await tap('startTour')
 for(const [w,h] of [[390,844],[360,740],[320,568],[844,390],[740,360],[568,320],[390,844]]){
  await p.setViewportSize(size(w,h))
  for(let i=0;i<4;i++){
   await checkTarget(i)
   if(w===320||w===844)await save('size-'+w+'-'+i)
   await tap('help')
   assert(await p.evaluate(()=>voiceBox.open&&root.inert&&bar.inert&&lantern.inert))
   await tap('close');await checkTarget(i)
   if(i!==3)await tap('nextTour')
  }
  await tap('tourBack');await tap('tourBack');await tap('tourBack')
  record.sizes.push([w,h,4])
 }
 await tap('dismiss')
 for(let i=0;i<4;i++){
  await tap('guide');await tap('startTour')
  for(let j=0;j<i;j++)await tap('nextTour')
  await tap('dismiss');assert.equal(await step(),undefined)
 }
}
async function isolation(){
 await fresh()
 await tap('switchHome');await tap('startTour');await tap('players')
 assert.equal(await seen('C'),null);assert.deepEqual(await events(),[])
 await tap('who:E');await tap('switchHome');await tap('startTour')
 await p.evaluate(()=>{choose('F');home()})
 assert.equal(await step(),undefined);assert.equal(await seen('E'),null);assert.deepEqual(await events(),[])
 await tap('players');await tap('who:visitor');await tap('switchHome');await tap('startTour');await tap('login')
 assert.equal(await seen('visitor'),null);assert.deepEqual(await events(),[])
 await tap('signIn:E');assert.equal(await step(),undefined)
 for(const id of ['C','E','visitor','C']){
  await tap('players');await tap('who:'+id);await tap('switchHome')
  const visible=await step()===-1
  record.interrupt.push([id,visible]);await save('switch-'+record.interrupt.length)
  if(visible)await tap('dismiss')
 }
 assert.deepEqual(record.interrupt,[['C',true],['E',true],['visitor',true],['C',false]])
 assert.deepEqual(await events(),['C','E','visitor'].flatMap(id=>[['tutorial_open','upgrade',id],['tutorial_close','upgrade',id]]))
 await tap('guide');await tap('startTour')
 await p.locator('.homeTop [data-do="calendar"]').evaluate(e=>e.remove())
 await tap('nextTour');await checkTarget(2)
 await tap('traveler');assert.equal(await p.evaluate(()=>place),'traveler')
 await tap('home');await tap('guide');await tap('startTour');await tap('nextTour');await tap('calendar')
 assert.equal(await p.evaluate(()=>place),'calendar')
 record.checks.push('換人、登入中止無事件與記號','甲乙訪客甲','略過缺少的目標，點擊真實入口')
 await fresh()
 await p.evaluate(()=>{switchHome();choose('E');home()});await pause()
 assert.equal(await step(),undefined);assert.deepEqual(await events(),[])
 await p.evaluate(()=>{indexedDB.open=()=>{throw Error('unavailable')}})
 await tap('welcome');await tap('switchHome');await tap('dismiss');await tap('welcome');await tap('switchHome')
 assert.equal(await step(),undefined)
 record.checks.push('延遲讀取後換人','儲存不可用時本頁免重教')
}
async function settingsTest(){
 await fresh()
 await tap('help');assert(await by('inbox').count());await tap('close')
 await tap('switchHome');await tap('dismiss')
 await tap('help');await save('help');await tap('inbox');await save('inbox');await tap('close')
 assert(!await by('help').evaluate(el=>el.classList.contains('unseen')))
 await tap('settings');await save('settings');await tap('profile');await p.selectOption('#field-group','晨光小組')
 await save('profile');await tap('keepProfile');await tap('news');await save('news');await tap('back')
 await tap('reset');assert.equal(await by('askReset:progress').count(),0);await save('reset-member')
 await tap('askReset:all');await tap('back');await tap('back');await tap('back')
 assert((await text('#app')).includes('晨光小組'))
 await tap('settings');await tap('logout');await tap('signOut');await tap('switchHome')
 assert.match(await text('#tourSheet'),/手機/);await tap('dismiss');await save('visitor-home')
 await tap('help');assert.equal(await by('inbox').count(),0);await tap('close')
 await tap('login');await save('login');await tap('signIn:F');await tap('switchHome');await tap('dismiss')
 await tap('settings');await tap('reset');await tap('askReset:all');await tap('resetNow:all')
 assert.equal(await seen('F'),null);assert.equal(await seen('C'),'1');assert.equal(await seen('visitor'),'1')
 assert.deepEqual(await p.evaluate(()=>[who,account.member,settings.size]),['F',true,'md'])
 await tap('switchHome');await tap('dismiss');await tap('settings');await tap('logout');await tap('signOut')
 await tap('switchHome');assert.equal(await step(),undefined)
 await tap('settings');await tap('reset');await save('reset-guest');await tap('askReset:progress');await tap('resetNow:progress')
 assert.equal(await p.evaluate(()=>days()),0);assert.equal(await seen('visitor'),'1')
 await tap('settings');await tap('reset');await tap('askReset:all');await tap('resetNow:all')
 assert.equal(await seen('visitor'),null);assert.equal(await seen('C'),'1')
 record.checks.push('求助與未讀紅點','帳號區、個人資料、小組及公告','訪客與登入重置分流')
}
async function copy(){
 await fresh(base+'?who=guest&day=4')
 assert.match(await text('.titleBlock'),/磐石出了水，會眾和牲畜都喝了。先聽水聲，再聽接下來的話。/)
 await tap('choose:NUM21');await tap('direct')
 const intro=await text('#background')
 assert(intro.includes('死了許多人。百姓認罪，摩西為他們禱告，又照神的吩咐舉起銅蛇。被咬的人一望這銅蛇，就活了。')&&intro.includes('圖為想像示意，細節以經文為準。'))
 await tap('question');assert.equal(await text('h1'),'今日情境')
 assert((await text('#app')).includes('確認前可以改選。確認後，這一次就先定下來。'))
 await tap('choice:A');await tap('confirm');await tap('reflect');await tap('submit')
 assert((await text('#app')).includes('想寫的話，領取前都可以回到默想。'))
 await tap('home');await tap('calendar');await tap('month:-1');await tap('pickDate:2026-12-31');await tap('calendarRead:NUM19')
 await by('question').waitFor();await tap('home')
 await tap('week');await tap('path:1');await tap('day:0');await tap('choose:NUM19');await tap('painting:NUM19')
 assert((await text('#app')).includes('這章談到有人過世之後的事。若你正思念一個人，可以先在這幅畫前停一會兒，慢慢讀。'))
 record.checks.push('第四版五處必改與兩處選做文字')
}
async function evidence(){
 record.settings=[]
 for(const id of ['visitor','C'])for(const font of ['md','lg'])for(const [w,h] of [[320,568],[390,844],[844,390]]){
  await fresh(base+'?who='+id+'&size='+font)
  await p.setViewportSize(size(w,h))
  const visible=async key=>assert(await by(key).evaluate(el=>{
   const b=el.getBoundingClientRect()
   return b.height>=44&&b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth&&el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))
  }),key+' '+id+font+w)
  await visible('help');await visible('settings')
  if(id==='visitor')await visible('login')
  else assert((await text('#bar')).includes('合成丙'))
  await tap('settings')
  await visible('help');await visible(id==='visitor'?'login':'logout')
  assert.equal(await p.evaluate(()=>scrollY),0)
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w)
  await save('prefs-'+id+'-'+font+'-'+w)
  assert.equal(await p.locator('#app button').last().getAttribute('data-do'),'reset')
  assert.equal(await p.locator('#app h2').first().innerText(),'字體大小')
  await tap('ask:off');assert.equal(await by('ask:off').getAttribute('aria-pressed'),'true')
  await tap('back');await tap('settings');assert.equal(await by('ask:off').getAttribute('aria-pressed'),'true')
  if(id==='visitor'){
   assert.match(await by('profile').innerText(),/登入後可填/)
   await tap('profile');assert.equal(await p.locator('#field-age').count(),0)
   await tap('login')
   assert.match(await text('#app'),/LINE/);assert.match(await text('#app'),/Google/)
  }
  record.settings.push([id,font,w,h])
 }
 await fresh(base+'?who=E&day=4')
 await tap('choose:NUM21');await tap('direct');await tap('question');await tap('choice:B');await tap('confirm')
 await tap('readnow');await tap('question');assert.equal(await p.evaluate(()=>place),'response')
 await tap('home');await tap('direct');await tap('question')
 assert.equal(await p.evaluate(()=>place),'question')
 await tap('choice:A');await tap('confirm');await tap('reflect');await tap('submit');await tap('claim')
 if(await by('after:prize').count())await tap('after:prize')
 assert.equal(await p.evaluate(()=>account.notes.NUM21.choiceSelected),'A')
 await tap('when:3');assert.match(await text('#tomorrowBox'),/睡前/)
 await tap('home');await tap('calendar');await tap('month:-1')
 assert.match(await by('pickDate:2026-12-31').innerText(),/合併日/)
 assert.match(await by('pickDate:2026-12-30').innerText(),/民17/)
 await save('calendar-detail')
 record.checks.push('12 組設定第一屏','訪客需登入才可填個人資料','明天約定可開關及選時段','月曆格章名和合併日','同一趟確認後鎖定，重開可重選，完成保存最後選擇')
}

async function frameTest(){
 await fresh(site)
 const f=p.frames()[1],press=async key=>{await f.locator('[data-do="'+key+'"]').first().tap();await pause()}
 await press('switchHome');await press('dismiss');assert.equal(await seen('C'),'1')
 await press('welcome');await press('switchHome');assert.equal(await f.locator('#tourSheet').count(),0)
 record.checks.push('隔離外框的跨頁記號')
}
;(async()=>{
 b=await chromium.launch({channel:'chrome'})
 try{
  for(const id of ['C','D','E','F','300','visitor','A']){await person(id);console.log('ok',id)}
  await layout();await isolation();await settingsTest();await copy();await frameTest();await evidence()
  assert.deepEqual(record.errors,[])
  if(!process.env.SITE&&!process.env.NO_SHOTS)fs.writeFileSync('checks/result.json',JSON.stringify(record,null,2)+'\n')
  console.log('通過',record.players.length,record.sizes.length,record.checks.length)
 }catch(e){
  console.log('failed',p.url(),await p.evaluate(()=>[place,who,tour?.step]),record.errors.slice(0,3))
  if(process.env.DEBUG_SHOT)await p.screenshot({path:process.env.DEBUG_SHOT})
  throw e
 }finally{await b.close()}
})()
