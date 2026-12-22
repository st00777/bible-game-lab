const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const target=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-seven-days-r2/',output=process.env.QA_OUTPUT||'checks',online=target.startsWith('https')
const mode='calendar'
fs.mkdirSync(output,{recursive:true})
let browser,p,f,ctx,stats={},errors=[],network=[],broken='',width,height
const run=async t=>f.evaluate(t)
const get=a=>f.locator('[data-do="'+a+'"]').first()
const tap=async a=>get(a).click({timeout:14000})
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
  await f.locator('dialog[open]').waitFor()
  assert.equal(await f.locator('#call').innerText(),'曠野呼聲・求助與回饋')
  assert((await f.locator('dialog').innerText()).includes('不是即時服務'))
  assert.equal(await f.locator('dialog [aria-pressed=true]').count(),0)
  if(level===.5){await f.locator('#feedback').fill('QA-only');await tap('opt:identity:0');assert(await get('opt:reply:0').isDisabled())}
  await tap('close')
  await f.waitForFunction(()=>document.activeElement?.dataset.do==='help'&&!document.querySelector('dialog').childElementCount)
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
 if(await run('place')==='interact'){
  await tap('skip')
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
 await go('?schedule=on&day=1',360,740,{reducedMotion:'reduce'})
 stats.play=[]
 let i=0
 for(const list of [['NUM18','NUM19'],['NUM20','NUM21'],['NUM22'],['NUM23'],['NUM24'],['NUM25'],['NUM26']]){
  for(const key of list){
   await complete(key,i%2===0)
   await tap('home')
   assert.equal(await run('days()'),i+1)
   assert(await run('lit()'))
  }
  if(i<6)await tap('advance')
  i++
 }
 assert.deepEqual(await run('[days(),s.streak,byDate().length,account.stats.readCount,Object.keys(account.notes).length]'),[7,7,9,9,0])
 await tap('save');await tap('remember');await wait('home')
 await p.reload({waitUntil:'load'});f=p.frames()[1];await wait('home')
 await tap('resume');await tap('load');await wait('home')
 assert.deepEqual(await run('[official,days(),day,byDate().length]'),[true,7,6,9])
 await tap('recap');assert.equal(await f.locator('.rLeaf').count(),9)
 await go('?who=E&view=wardrobe');await tap('pick:3')
 assert.equal(await f.locator('.item').count(),2)
 for(const id of ['7','30','100','300','return']){
  await go('?who='+id)
  if(id==='return')assert((await f.locator('main').innerText()).includes('歡迎回來'))
  else assert.equal(await run('days()'),+id)
  await tap('traveler');await tap('closet');await wait('wardrobe')
 }
 stats.resume=true
}
;(async()=>{
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader']})
 try{
  await week()
  assert.deepEqual(errors,[]);assert.deepEqual(network,[])
  fs.writeFileSync(path.join(output,'calendar.json'),JSON.stringify({mode,online,errors,network,...stats},null,2))
  console.log(mode,'OK',stats.views?.length||stats.shots?.length||stats.play?.length||stats.cases?.length)
 }catch(e){
  console.log(mode,'FAILED',await run('place').catch(()=>'-'),errors.slice(0,2),e.message.slice(0,290),e.stack.split('\n').filter(l=>l.includes('.cjs')).slice(0,3))
  await p.screenshot({path:path.join(output,'failure-'+mode+'.png')}).catch(()=>{})
  process.exitCode=1
 }finally{await browser.close()}
})()
