const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const target=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-seven-days-r4/',output=process.env.QA_OUTPUT||'checks',online=target.startsWith('https')
const mode=process.argv[2]||'week'
fs.mkdirSync(output,{recursive:true})
let browser,p,f,ctx,stats={},errors=[],network=[],broken='',width,height
const run=async t=>f.evaluate(t)
const get=a=>f.locator('[data-do="'+a+'"]').first()
const tap=async a=>get(a).click({timeout:4000})
const wait=async view=>f.locator('body[data-view="'+view+'"]').waitFor({timeout:5000})
const snap=async name=>{
 await f.evaluate(()=>Promise.all(Array.from(document.images).filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{}))))
 await p.screenshot({path:path.join(output,name+'.png')})
}
const go=async(query='',x=390,y=844,options={})=>{
 await ctx?.close()
 width=x;height=y
 ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,hasTouch:true,isMobile:true,...options})
 p=await ctx.newPage()
 ctx.setDefaultTimeout(4500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'&&!broken)errors.push(m.text().slice(0,160))})
 await ctx.route('**/*',async route=>{
  const req=route.request(),url=req.url()
  if(!url.startsWith(new URL(target).origin+'/')||req.method()!=='GET'||['fetch','xhr','ping','websocket'].includes(req.resourceType())){network.push(url.slice(0,75));return route.abort()}
  if((broken==='images'&&req.resourceType()==='image')||(broken==='books'&&url.includes('/books/'))||(broken==='webgl'&&url.endsWith('desk.js')))return route.abort()
  await route.continue()
 })
 await p.goto(target+query,{waitUntil:'domcontentloaded',timeout:25000})
 f=p.frames().find(frame=>frame.url().includes('/journey.html'))
 if(!f){await p.waitForTimeout(400);f=p.frames()[1]}
 await get('help').waitFor({timeout:18000})
}
async function guard(){
 const r=await run('({view:place,w:document.documentElement.scrollWidth-innerWidth,wide:[...document.querySelectorAll("button:not([hidden]),a,summary")].filter(el=>{const b=el.getBoundingClientRect();return b.width>0&&(b.left< -1||b.right>innerWidth+1||b.height<43)}).map(x=>x.dataset.do||x.tagName).slice(0,6)})')
 assert(r.w<2,JSON.stringify(r));assert(!r.wide.length,JSON.stringify(r))
}
async function help(){
 const view=await run('place')
 await guard()
 for(const level of [0,.5,1]){
  const pos=await f.evaluate(v=>{scrollTo(0,Math.round((document.documentElement.scrollHeight-innerHeight)*v));return scrollY},level)
  assert(await run('(()=>{const el=document.querySelector("[data-do=help]"),r=el.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))})()'),view)
  const r=await get('help').boundingBox()
  await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2)
  await f.locator('#voice[open]').waitFor()
  assert.equal(await f.locator('#call').innerText(),'曠野呼聲・求助與回饋')
  assert((await f.locator('#voice').innerText()).includes('不是即時服務'))
  assert.equal(await f.locator('#voice [aria-pressed=true]').count(),0)
  if(level===.5){await f.locator('#feedback').fill('QA-only');await tap('opt:identity:0');assert(await get('opt:reply:0').isDisabled())}
  await tap('close')
  await f.waitForFunction(()=>document.activeElement?.dataset.do==='help'&&!document.querySelector('#voice').childElementCount)
  assert.equal(await run('place'),view)
  assert(Math.abs(await run('scrollY')-pos)<3,view+' scroll '+level+' '+pos+' before '+await run('originalScroll')+' now '+await run('scrollY'))
 }
 ;(stats.views??=[]).push([width,view])
}
async function claim(check=false){
 await tap('claim')
 if(await run("place==='celebrate'")){
  if(check){await help();await snap('milestone-'+width)}
  await tap('after:prize')
 }
 await wait('prize')
}
async function complete(k,withNote){
 await tap('direct');await wait('read');await guard()
 assert.equal(await run('c.n'),k)
 await tap('mark')
 await tap('question')
 if(k==='EXO14'){
  await tap('hint')
  for(let i=0;i<6;i++)await tap('sort:'+i)
  await tap('compare')
 }else{
  assert.equal(await f.locator('.answer').count(),4)
  assert(await get('confirm').isDisabled());await tap('choice:A');await tap('choice:D')
  await wait('question');await tap('confirm')
 }
 await tap('reflect')
 if(withNote)await f.locator('#note').fill('SYNTHETIC-XYZ')
 const before=await run('days()')
 await tap('submit');await wait(withNote?'reply':'skipNote')
 assert.equal(await run('days()'),before)
 await claim()
 const each=await run('[days(),s.streak,byDate().length,account.stats.readCount,account.prize.loot.length,s.rewardClaimed[c.n]]')
 assert.equal(each[4],withNote?2:1);assert(each[5])
 stats.play.push([k,...each])
}
async function week(){
 await go();stats.play=[]
 await p.evaluate(()=>{localStorage.setItem('test-only-neighbor','intact')})
 await snap('start')
 let i=0
 for(const list of [['EXO14'],['LEV19'],['NUM9'],['NUM20','NUM21'],['NUM26'],['ROM11','ROM12'],['COL3']]){
  for(const key of list){
   await complete(key,i%2===0)
   if(key==='EXO14'){
    await tap('try:1');await tap('wear')
    assert.equal(await run('s.body'),'👘');await snap('try')
    await tap('prize');await tap('home');await tap('traveler');await tap('closet');await wait('locked');await tap('home')
   }else await tap('home')
   assert.equal(await run('days()'),i+1)
   assert(await run('lit()'))
  }
  if(i<6)await tap('advance')
  i++
 }
 assert.deepEqual(await run('[days(),s.streak,byDate().length,account.stats.readCount,Object.keys(account.notes).length,s.body]'),[7,7,9,9,0,'👘'])
 await tap('save');await tap('remember');await wait('home')
 const data=await p.evaluate(()=>({...localStorage}))
 assert.equal(data['test-only-neighbor'],'intact')
 assert.equal(Object.keys(data).length,2)
 assert(!JSON.stringify(data).includes('SYNTHETIC'))
 assert(await run('(()=>{try{void localStorage.length;return false}catch{return true}})()'))
 await p.reload({waitUntil:'load'});f=p.frames()[1];await wait('home')
 assert.equal(await run('days()'),0);await tap('resume');await tap('load');await wait('home')
 assert.deepEqual(await run('[days(),day,s.body,byDate().length]'),[7,6,'👘',9])
 await snap('end')
 await tap('week');await tap('recap');assert.equal(await f.locator('.rLeaf').count(),9);await tap('story:COL3');await tap('enter:COL3')
 assert.equal(await get('question').count(),0)
 await tap('home');await tap('players');await tap('who:E');await tap('traveler');await tap('closet');await tap('pick:3')
 assert.equal(await f.locator('.item').count(),2)
 await tap('pick:1');await tap('wear')
 assert.equal(await run('s.hat'),'🪞')
 await tap('story:ROM2');await tap('help')
 assert((await f.locator('#voice').innerText()).includes('第2章'));await tap('close')
 await tap('settings');await tap('size:lg');await f.locator('main [data-do="back"]').click()
 assert.equal(await run('c.n'),'ROM2')
 await tap('entry:ROM2');await f.locator('#choice h2').waitFor()
 assert((await f.locator('main').innerText()).includes('沒有留存文字'))
 await tap('home');await tap('players');await tap('who:guest')
 assert.deepEqual(await run('[days(),s.hat,s.body]'),[7,'','👘'])
 stats.resume=true
}
async function spaces(){
 for(const [x,y] of [[360,740],[390,844]]){
  await go('?size=lg&who=new',x,y);await help()
  await f.locator('#name').fill('十二字合成測試甲乙丙丁小明')
  await tap('gender:f');await tap('create');await help()
  for(const action of ['settings','calendar','week','recap','players','guide','traveler','closet','bag','awards','people','history','books','volume:ROM','story:ROM2','diary','painting:EXO14']){
   await run('act("'+action+'")');await help()
  }
  await tap('home');await tap('full');await help()
  await tap('readnow');await get('question').waitFor();await help()
  await tap('question');await help();await tap('skip');await help();await tap('reflect')
  await tap('submit');await help();await tap('reflect')
  await f.locator('#note').fill('DRAFT-XYZ');await help();assert.equal(await f.locator('#note').inputValue(),'DRAFT-XYZ')
  await tap('submit');await help();await claim(true);await help()
  await tap('try:2');await help()
  await tap('home');await tap('players');await tap('who:member');await tap('week');await tap('day:1');await tap('direct');await tap('question');await tap('choice:C');await help()
  assert.equal(await get('choice:C').getAttribute('aria-pressed'),'true')
  await tap('confirm');await tap('reflect');await tap('example');await tap('submit');await claim()
  await tap('home');await tap('history');await tap('diary');await tap('entry:LEV19');await f.locator('#choice h2').waitFor();await help()
  await tap('home');await tap('players');await tap('who:E');await tap('traveler');await tap('closet');await tap('pick:3');await help()
  await tap('home');await tap('players');await tap('who:guest');await tap('save');await help()
  await tap('remember');await wait('home');await tap('resume');await wait('resume');await help()
 }
}
async function matrix(){
 stats.shots=[]
 for(const [x,y] of [[390,844],[360,740],[320,568],[844,390],[1280,800]]){
  await go('',x,y)
  for(const size of (x===390||x===360?['sm','md','lg']:['lg'])){
   for(const night of [false,true]){
    for(const text of [false,true]){
     const suffix=[x,size,night?'night':'day',text?'text':'art'].join('-')
     await run('settings.size="'+size+'";settings.night='+night+';settings.text='+text+';day=2;chosen=today();home()')
     await guard()
     if(!text)await snap('home-'+suffix)
     await tap('direct');await get('question').waitFor();await guard();await snap('read-'+suffix)
     stats.shots.push(suffix)
    }
   }
  }
 }
 await go('?size=lg',360,740)
 for(const [who,view] of [['guest','home'],['member','home'],['guest','closet'],['done','home'],['all','history'],['A','traveler'],['B','traveler'],['C','history'],['D','traveler'],['E','awards'],['F','diary'],['7','traveler'],['30','traveler'],['100','traveler'],['300','traveler'],['return','home'],['catchup','closet']]){
  await run('choose("'+who+'");home();act("'+view+'")')
  await guard();await snap('state-'+who+'-'+view)
 }
 for(const k of await run('route.flat()')){
  await run('choose("guest",route.findIndex(a=>a.includes("'+k+'")));chosen="'+k+'";home()')
  await guard();await snap('plate-'+k);await tap('direct');await get('question').waitFor();await guard()
  await run('document.querySelectorAll("details").forEach(d=>d.open=true)');await guard()
 }
 await go('?who=volume');await tap('direct');await tap('question');await tap('choice:A');await tap('confirm');await tap('reflect');await tap('submit');await tap('claim')
 await wait('celebrate');assert.equal(await run('s.title'),'啟程者');await snap('volume')
}
async function edge(){
 for(const [fail,query] of [['images','?day=3'],['webgl','?v=A'],['books','?day=4']]){
  broken=fail;await go(query)
  if(fail==='webgl'){
   await tap('full');await f.locator('[data-engine=leaf]').waitFor();await tap('readnow')
  }else await tap('direct')
  if(fail==='books'){
   await f.getByText('重試導讀').waitFor();broken='';await tap('readnow')
  }
  await get('question').waitFor();assert((await f.locator('.verse').innerText()).length>15)
  await tap('question');await tap(fail==='webgl'?'skip':'choice:A')
  if(fail!=='webgl')await tap('confirm')
  await tap('reflect');await tap('submit');await claim()
  await snap('failure-'+fail)
 }
 await ctx.close();broken=''
 await go('?size=lg&ai=off&who=member&day=2',320,568,{reducedMotion:'reduce'})
 for(const pace of ['fast','full','direct']){
  await tap(pace);await wait('read');if(!await get('mark').isDisabled())await tap('mark');await tap('home')
 }
 assert.equal(await run('s.xp'),25)
 await tap('direct');await tap('question');await tap('choice:A');await tap('confirm');await tap('reflect')
 await f.locator('#note').fill('CANARY-777');await tap('submit');assert(await run('run.fail'));await claim()
 await tap('home');await tap('history');assert(!(await f.locator('body').innerText()).includes('CANARY-777'))
 await tap('diary');await tap('entry:LEV19');assert((await f.locator('main').innerText()).includes('CANARY-777'))
 await tap('help');await tap('opt:identity:1');await tap('opt:reply:0');await tap('opt:category:2');await tap('opt:mood:1')
 await f.locator('#feedback').fill('FEEDBACK-123');await tap('send');await tap('inbox');assert((await f.locator('#voice').innerText()).includes('FEEDBACK-123'))
 await tap('close');await tap('home');await tap('players');await tap('who:F');await tap('help');await tap('inbox')
 assert(!(await f.locator('body').innerText()).includes('FEEDBACK-123'));assert(!(await f.locator('body').innerText()).includes('CANARY-777'))
 await tap('close');await tap('players');await tap('who:guest')
 await tap('week');await tap('path:1');await tap('day:1');assert.deepEqual(await run('todayKeys()'),['NUM20','NUM21'])
 stats.cases=['images','webgl','books','reduced','readXp','fallback','private','switch','original']
}
;(async()=>{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  await ({week,spaces,matrix,edge})[mode]()
  assert.deepEqual(errors,[]);assert.deepEqual(network,[])
  fs.writeFileSync(path.join(output,mode+'.json'),JSON.stringify({mode,online,errors,network,...stats},null,2))
  console.log(mode,'OK',stats.views?.length||stats.shots?.length||stats.play?.length||stats.cases?.length)
 }catch(e){
  console.log(mode,'FAILED',await run('place').catch(()=>'-'),errors.slice(0,2),e.message.slice(0,290),e.stack.split('\n').filter(l=>l.includes('.cjs')).slice(0,3))
  await p.screenshot({path:path.join(output,'failure-'+mode+'.png')}).catch(()=>{})
  process.exitCode=1
 }finally{await browser.close()}
})()
