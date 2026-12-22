const {chromium}=require('playwright'),fs=require('fs'),path=require('path')
;(async()=>{
const b=await chromium.launch({channel:'chrome'})
const log=[]
try{
for(const [w,h,W,H] of [[390,844,320,568],[390,844,844,390],[844,390,390,844],[360,740,740,360],[740,360,360,740],[320,568,568,320],[568,320,320,568]]){
 const p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true})
 await p.goto('http://127.0.0.1:8073/v/2026-12-23-seven-days-r2/?day=4&size=sm')
 const f=p.frames()[1],click=a=>f.locator('[data-do="'+a+'"]').first().tap({timeout:2500})
 const r={from:[w,h],to:[W,H]}
 try{
  await click('choose:NUM21');await click('direct');await click('question')
  await p.setViewportSize({width:W,height:H});await p.waitForTimeout(400)
  await f.evaluate(()=>{window.hits=[];document.addEventListener('pointerdown',e=>hits.push(e.target.closest('button')?.dataset.do))})
  for(const c of ['D','A','B','C','confirm']){
   const id=c==='confirm'?c:'choice:'+c
   const prior=await f.evaluate(()=>hits.length)
   await click(id)
   if(prior===await f.evaluate(()=>hits.length)){
    r.missed=c
    if(await p.locator('#safe').count()){
     r.recovery=true;await click(id)
    }
   }
  }
  await p.waitForTimeout(150)
  r.hits=await f.evaluate(()=>hits)
  r.ok=await f.evaluate(()=>place==='response'&&run.choice==='C')
  if(!r.ok){
   await f.evaluate(()=>document.querySelector('[data-do=confirm]')?.scrollIntoView({block:'center'}))
   await click('confirm');r.afterScroll=await f.evaluate(()=>place==='response')
  }
 }catch(e){r.error=e.message.split('\n')[0]}
 log.push(r);await p.close()
}
fs.writeFileSync(path.join(process.env.QA_OUTPUT||'checks','rotate.json'),JSON.stringify(log,null,2))
console.log(log.map(x=>[x.to,x.ok,x.afterScroll,x.hits?.length,x.error]))
}finally{await b.close()}
})()
