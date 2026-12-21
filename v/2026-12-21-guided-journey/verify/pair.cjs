const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const online=process.argv.includes('online'),dir=__dirname+(online?'/online/':'/local/'),base=online?'https://st00777.github.io/bible-game-lab/v/':'http://127.0.0.1:8028/',url=base+'2026-12-21-guided-journey/compare/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),err=[],tested=[]
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base)&&r.request().method()==='GET')return r.continue();err.push(u);return r.abort()})
 const p=await c.newPage();p.setDefaultTimeout(online?25000:6500)
 p.on('pageerror',e=>err.push(e.message))
 const side=s=>p.frameLocator('#'+s+' iframe').frameLocator('iframe')
 const shot=async n=>{await p.waitForTimeout(500);await p.screenshot({path:dir+'pair-'+n+'.png'})}
 await p.goto(url)
 await side('new').locator('.begin').tap()
 await side('new').locator('.jr-header').waitFor()
 await p.locator('[data-side=old]').tap()
 await side('old').locator('.begin').tap()
 await side('old').locator('.jr-header').waitFor()
 await p.locator('[data-side=new]').tap()
 await side('new').locator('.jr-header').waitFor()
 await p.locator('#reset').tap();await side('new').locator('.skipCue').waitFor()
 await shot('mobile')
 for(const k of ['gear','art','people','path','reward','off','today']){
  await p.locator('select').selectOption(k)
  await p.waitForTimeout(390)
  await side('new').locator(k==='reward'?'#note':'.begin').waitFor()
  if(k!=='off')await side('new').locator('.skipCue').waitFor()
  await p.locator('[data-side=old]').tap()
  await side('old').locator(['today','off'].includes(k)?'.begin':'#panel[open]').waitFor()
  if(k==='gear')await shot('old')
  await p.locator('[data-side=new]').tap()
  if(k==='gear'){
   await side('new').locator('[data-do=gear]').tap()
   await side('new').locator('[data-slot=hat] summary').tap()
   await side('new').locator('[data-slot=hat] .row').first().tap()
   await side('new').locator('[data-do^="wear:"]').tap()
   await side('new').locator('.guidedResult').waitFor();await shot('worn')
  }
  tested.push(k)
 }
 await p.setViewportSize({width:1160,height:920});await side('old').locator('.begin').waitFor();await shot('wide')
 for(const w of [320,360,390,820,1024]){await p.setViewportSize({width:w,height:740});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
 assert.deepEqual(err,[]);console.log(tested);fs.writeFileSync(dir+'pair.json',JSON.stringify({tested,err,oldNewStateRetained:true,widths:[320,360,390,820,1024]}))
 }finally{await b.close()}
})().catch(e=>{console.log(e.stack.slice(-620));process.exitCode=1})
