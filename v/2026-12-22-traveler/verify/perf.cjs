const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict'),path=require('path')
const dir=(process.env.QA_OUTPUT||'/tmp/six-qa')+'/local/',log={samples:[],summaries:[],load:[],limits:{rate:131072,latency:180,cpu:4}},delay=n=>new Promise(r=>setTimeout(r,n))
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 log.browser=b.version()
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true})
 const p=await ctx.newPage(),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const cdp=await ctx.newCDPSession(p)
 await cdp.send('Network.enable')
 await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
 await p.addInitScript(()=>{window.blocks=[];new PerformanceObserver(x=>blocks.push(...x.getEntries().map(t=>Math.round(t.duration)))).observe({type:'longtask',buffered:true})})
 let base,files,slow=false,available=0
 await ctx.route('**/*',async r=>{
  const u=r.request().url()
  if(!u.startsWith(base)||r.request().method()!=='GET'){errors.push('unexpected origin');return r.abort()}
  const name=u.slice(base.length).split('?')[0]||'index.html'
  const root=base.endsWith('8067/')?'../../2026-12-22-journey-notes':'..'
  const input=path.join(__dirname,root,name)
  const size=fs.statSync(input).size
  files.set(name,size)
  if(!slow)return r.continue()
  // A single shared FIFO. Hold each full uncompressed response for its wire time.
  available=Math.max(Date.now()+log.limits.latency,available)+Math.ceil(size*1000/log.limits.rate)
  await delay(available-Date.now())
  await r.fulfill({path:input,headers:{'Access-Control-Allow-Origin':'*'}}).catch(()=>{})
 })
 async function sample(variant,width,height,gear='first'){
  files=new Map();available=0;await p.setViewportSize({width,height})
  base='http://127.0.0.1:'+(variant==='old'?8067:8066)+'/'
  await p.goto(base+'?guide=off&v='+variant+'&day='+gear,{waitUntil:'domcontentloaded'});await p.locator('iframe').waitFor()
  const f=p.frames()[1],start=f.locator('.begin')
  await start.waitFor()
  const clock=()=>p.evaluate(()=>Math.round(performance.now()))
  const btn=await start.boundingBox(),ready=await clock()
  await f.evaluate(async()=>{await Promise.all([...document.images].map(x=>x.decode()));await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
  const painted=await clock(),homeFiles=[...files],sum=q=>q.reduce((a,[,n])=>a+n,0)
  await start.tap();await f.locator('.jr-quote').waitFor()
  assert(await f.evaluate(()=>{const el=document.querySelector('.jr-quote'),box=el.getBoundingClientRect();return el.textContent===c.d.verse&&box.top>=0&&box.bottom<=innerHeight}))
  const verse=await clock()
  const data={variant,width,height,gear,btn,ready,painted,verse,home:sum(homeFiles),images:sum(homeFiles.filter(([f])=>/webp|svg/.test(f))),files:homeFiles.length}
  if(slow){
   await f.locator('.jr-proceed').waitFor()
   data.longTasks=await f.evaluate(()=>blocks);data.resources=homeFiles
   assert(painted>=data.home*1000/log.limits.rate-40)
   await p.screenshot({path:dir+'six-paced.png'})
  }
  return data
 }
 for(const [w,h] of [[360,740],[390,844]]){
  for(let i=0;i<5;i++)for(const v of i%2?['A','old','B']:['B','old','A'])log.samples.push(await sample(v,w,h))
  for(const v of ['A','B','old']){
   const runs=log.samples.filter(r=>r.variant===v&&r.width===w).sort((a,b)=>a.verse-b.verse)
   log.summaries.push({...runs[2],min:runs[0].verse,max:runs[4].verse})
  }
 }
 for(const v of ['A','B'])log.load.push(await sample(v,390,844,'100'))
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
 await p.emulateMedia({reducedMotion:'reduce'})
 slow=true;log.slow=await sample('B',390,844,'100')
 assert.deepEqual(errors,[])
 fs.writeFileSync(dir+'perf.json',JSON.stringify(log,null,2));console.log('30 samples',log.slow.painted,log.slow.verse,log.slow.longTasks)
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,620));process.exitCode=1})
