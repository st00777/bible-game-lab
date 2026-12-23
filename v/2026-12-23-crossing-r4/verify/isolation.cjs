const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const base=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-crossing-r4/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  p.setDefaultTimeout(12500)
  const tap=async k=>p.locator('[data-do="'+k+'"]').first().tap()
  const seen=async id=>p.evaluate(id=>localMark('read',id),id)
  async function open(version){
   await p.goto(new URL('../2026-12-23-crossing-'+version+'/journey.html?who=visitor&view=welcome',base).href)
   await tap('switchHome')
   await p.waitForFunction(()=>place==='home')
  }
  await open('r3');await tap('dismiss');assert(await seen('visitor'))
  await open('r4');await p.locator('#tourSheet').waitFor()
  assert.equal(await seen('visitor'),false)
  await tap('dismiss');await tap('login');await tap('signIn:E')
  await tap('switchHome');await p.locator('#tourSheet').waitFor()
  assert.equal(await seen('E'),false)
  await tap('dismiss')
  assert(await seen('E'));assert(await seen('visitor'))
  await tap('settings');await tap('reset');await tap('askReset:all');await tap('resetNow:all')
  assert.equal(await seen('E'),false);assert(await seen('visitor'))
  await tap('switchHome');await p.waitForFunction(()=>place==='home')
  await p.locator('#tourSheet').waitFor();assert.equal(await p.evaluate(()=>who),'E')
  await open('r3');assert(await seen('visitor'));assert.equal(await p.locator('#tourSheet').count(),0)
  const results={independentVersions:true,guestMarkerNotTransferred:true,resetLimitedToSelectedAccount:true}
  if(!process.env.SITE)fs.writeFileSync('checks/isolation.json',JSON.stringify(results,null,2)+'\n')
  console.log(results)
 }finally{await b.close()}
})()
