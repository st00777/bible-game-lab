const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const target=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-seven-days-r4/',out=process.env.QA_OUTPUT||'checks'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const report={online:target.startsWith('https'),modes:[],errors:[]}
 try{
  for(const mode of ['art','reduced','text','missing']){
   const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:mode==='reduced'?'reduce':'no-preference'})
   const urls=[]
   p.on('pageerror',e=>report.errors.push(e.message))
   p.on('request',r=>urls.push(r.url()))
   if(mode==='missing')await p.route('**/art/march.webp',r=>r.abort())
   await p.goto(target+'?day=3',{timeout:45000})
   const f=p.frames()[1],tap=id=>f.locator('[data-do="'+id+'"]').first().tap({timeout:12000})
   if(mode==='text'){
    await tap('settings');await tap('text');await f.locator('main [data-do="back"]').tap()
   }
   await tap('direct');await f.locator('#guide h2').waitFor()
   await f.locator('#background').evaluate(el=>scrollTo(0,scrollY+el.getBoundingClientRect().top-70))
   await f.evaluate(()=>Promise.all([...document.querySelectorAll('#sky img')].map(i=>i.decode().catch(()=>{}))))
   const sky=f.locator('#sky')
   if(mode==='text')assert.equal(await sky.count(),0)
   if(mode==='missing')await sky.waitFor({state:'hidden'})
   for(const rise of [false,true,false]){
    await tap('cloud:'+Number(rise))
    assert.equal(await f.locator('[data-do="cloud:'+Number(rise)+'"]').getAttribute('aria-pressed'),'true')
    assert((await f.locator('#cloudText').innerText()).includes(rise?'出發':'安營'))
    if(mode==='art'||mode==='reduced'){
     assert(await sky.isVisible())
     const panel=await sky.evaluate(el=>[...el.querySelectorAll('img')].map(i=>[i.src.split('/').at(-1),i.naturalWidth,i.naturalHeight,getComputedStyle(i).opacity,getComputedStyle(i).transitionDuration]))
     assert.equal(panel[1][0],'march.webp')
     assert(panel[1][1]/panel[1][2]<1.8&&panel[1][1]/panel[1][2]>1.25)
     assert.equal(panel[1][3],rise?'1':'0')
     if(mode==='reduced')assert.equal(panel[2][4],'0s')
     if(mode==='art'){
      await p.waitForTimeout(650)
      await p.screenshot({path:path.join(out,rise?'journey.png':'camp.png')})
     }
    }
   }
   assert(!urls.some(v=>v.includes('num9-cloud-journey')))
   await tap('question');await f.locator('[data-do="choice:A"]').waitFor()
   report.modes.push(mode)
   await p.close()
  }
  assert.deepEqual(report.errors,[])
  fs.writeFileSync(path.join(out,'cloud.json'),JSON.stringify(report,null,2));console.log(report)
 }finally{await b.close()}
})()
