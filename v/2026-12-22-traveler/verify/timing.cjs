const fs=require('fs'),assert=require('node:assert/strict'),{chromium}=require('playwright')
const online=process.argv.includes('online'),dir=(process.env.QA_OUTPUT||'/tmp/six-qa')+(online?'/online/':'/local/'),data={online,trials:[],summary:[]}
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 data.browser=b.version()
 for(const [w,h] of [[390,844],[360,740]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:true,hasTouch:true})
  const p=await ctx.newPage();let base
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await ctx.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort())
  for(let i=0;i<5;i++)for(const id of i%2?['new','old']:['old','new']){
   base=online?'https://st00777.github.io/bible-game-lab/v/2026-12-'+(id==='new'?'22-traveler':'22-journey-notes')+'/':'http://127.0.0.1:'+(id==='new'?8066:8067)+'/'
   await p.goto(base+'?v=B',{waitUntil:'domcontentloaded'});await p.locator('iframe').waitFor()
   const f=p.frames()[1],l=x=>f.locator(x)
   await l('.begin').waitFor()
   const btn=await l('.begin').boundingBox(),buttons=await l('button:visible').count()
   await l('.begin').tap();await l('.jr-quote').waitFor()
   const whole=await f.evaluate(async()=>{
    await Promise.all([...document.querySelectorAll('.jr-root img')].filter(x=>x.loading!=='lazy').map(x=>x.decode().catch(()=>{})))
    await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)))
    const el=document.querySelector('.jr-quote'),r=el.getBoundingClientRect()
    return el.textContent===c.d.verse&&r.top>=0&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.left+12,r.bottom-9))
   })
   const ms=await p.evaluate(()=>Math.round(performance.now()))
   assert(whole,id+' '+w);data.trials.push({id,w,h,ms,whole,btn,buttons})
  }
  await ctx.close();assert.deepEqual(errors,[])
  for(const id of ['old','new']){
   const a=data.trials.filter(t=>t.w===w&&t.id===id).sort((a,b)=>a.ms-b.ms)
   const row={...a[2],min:a[0].ms,max:a[4].ms}
   data.summary.push(row);console.log(id,w,row.ms,row.buttons)
  }
 }
 fs.writeFileSync(dir+'timing.json',JSON.stringify(data,null,2))
 }finally{await b.close()}
})().catch(e=>{console.log(e.message);process.exitCode=1})
