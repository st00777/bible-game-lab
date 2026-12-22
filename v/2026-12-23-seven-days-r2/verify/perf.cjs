const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict')
const target='http://127.0.0.1:8073/v/2026-12-23-seven-days-r2/',output=process.env.QA_OUTPUT||'checks'
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const measurements=[]
  for(const slow of [false,false,false,true,true]){
   const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
   const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p)
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
   await p.addInitScript(()=>{window.blocks=[];new PerformanceObserver(list=>blocks.push(...list.getEntries().map(i=>Math.round(i.duration)))).observe({type:'longtask',buffered:true})})
   const requests=[]
   let next=0
   await ctx.route('**/*',async r=>{
    const url=new URL(r.request().url())
    assert.equal(url.origin,new URL(target).origin)
    const name=url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname
    const file=path.join(__dirname,'../../..',name)
    const size=fs.statSync(file).size
    requests.push({name:path.basename(file),size})
    if(!slow)return r.continue()
    next=Math.max(next,Date.now()+180)+Math.ceil(size*1000/131072)
    await sleep(next-Date.now())
    await r.fulfill({path:file,headers:{'Access-Control-Allow-Origin':'*'}}).catch(()=>{})
   })
   const start=Date.now()
   await p.goto(target,{waitUntil:'domcontentloaded'})
   await p.frameLocator('iframe').locator('[data-do=direct]').waitFor({timeout:20000})
   const f=p.frames()[1],homeMs=Date.now()-start
   const before=Date.now()
   await f.locator('[data-do=direct]').click({timeout:6000})
   await f.locator('.verse').waitFor()
   const verseMs=Date.now()-start,onTap=Date.now()-before
   await f.locator('[data-do=question]').waitFor({timeout:18000})
   const guideMs=Date.now()-start
   await sleep(150)
   const blocks=await f.evaluate(()=>window.blocks)
   measurements.push({slow,homeMs,verseMs,onTap,guideMs,blocks,bodyBytes:requests.reduce((n,i)=>n+i.size,0),files:requests.length})
   await ctx.close()
  }
  fs.writeFileSync(path.join(output,'performance.json'),JSON.stringify({chrome:b.version(),cpu:4,rate:131072,latency:180,measurements},null,2));console.log(measurements.map(i=>[i.homeMs,i.verseMs,i.onTap,i.guideMs,i.blocks]))
 }finally{await b.close()}
})()
