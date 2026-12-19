const fs=require('node:fs'),path=require('node:path')
module.exports=async({browser,p,shot})=>{
 const base=p.url(),proof={browser:browser.version(),environment:'Desktop Chrome, touch is emulated. Not a measured phone.'}
 try{
  p.setDefaultTimeout(15000)
  await p.goto(base+'probe.html')
  await p.click('#go');await p.waitForSelector('#desk[data-complete]')
  proof.desktopDesk=await p.locator('#tip').innerText()
  const sample=async(touch,pace)=>{
   const q=await browser.newPage(touch?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2}:{viewport:{width:1360,height:840}})
   q.setDefaultTimeout(11000)
   await q.goto(base);await q.click('[data-act=tempo]');await q.click('[data-act="pace:'+pace+'"]')
   await q.evaluate(()=>{performance.clearResourceTimings();document.addEventListener('click',()=>{window.t0=performance.now()},{capture:true,once:true})})
   await q.click('[data-act=begin]')
   let ready=null
   if(pace==='full'){
    await q.waitForSelector('[data-engine=live]')
    ready=await q.evaluate(()=>Math.round(performance.now()-window.t0))
    await q.evaluate(()=>{window.deltas=[];let old;function onFrame(t){if(old)deltas.push(t-old);old=t;if(document.querySelector('#desk'))requestAnimationFrame(onFrame)}requestAnimationFrame(onFrame)})
    await q.click('[data-act=turn]')
   }
   await q.waitForSelector('#page')
   const stats=await q.evaluate(async()=>{
    await Promise.all(Array.from(document.images,m=>m.decode().catch(()=>{})))
    const a=(window.deltas||[]).sort((x,y)=>x-y)
    return {untilPage:Math.round(performance.now()-t0),encodedKB:Math.round(performance.getEntriesByType('resource').reduce((a,r)=>a+r.encodedBodySize,0)/1024),
      ...(a.length?{samples:a.length,p95:Math.round(a[Math.ceil(a.length*.95)-1]*10)/10,over50:a.filter(x=>x>50).length}:{})}
   })
   await q.close()
   return {size:touch?'390×844 @2, emulated':'1360×840',pace,ready,...stats}
  }
  proof.entries=[]
  for(const emulated of [true,false])for(const pace of ['full','fast','read'])proof.entries.push(await sample(emulated,pace))
  console.log(proof.desktopDesk,proof.entries.map(x=>[x.pace,x.untilPage,x.p95]))
  fs.writeFileSync(path.resolve(__dirname,'../checks/timing.json'),JSON.stringify(proof,null,2))
 }finally{await browser.close()}
}
