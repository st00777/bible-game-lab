// Test the published lab only. Write the receipts outside the immutable release.
const fs=require('node:fs'),crypto=require('node:crypto'),{chromium}=require('playwright'),assert=require('node:assert/strict')
const site='https://st00777.github.io/bible-game-lab/',version='2026-12-19-phase3-journey'
const root=site+'v/'+version+'/',url=root+'app/'
async function publicFiles(){
 const list=fs.readFileSync('../'+version+'.files.sha256','utf8').trim().split('\n')
 let pos=0
 async function worker(){
  while(pos<list.length){
   const [hash,f]=list[pos++].split('  ')
   const res=await fetch(new URL(f,root),{signal:AbortSignal.timeout(30000)})
   assert.equal(res.status,200,f)
   assert.equal(crypto.createHash('sha256').update(Buffer.from(await res.arrayBuffer())).digest('hex'),hash,f)
  }
 }
 await Promise.all([worker(),worker(),worker(),worker()])
 console.log('all hashes verified',list.length)
}
async function smoke(){
 const b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']})
 try{
 const context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Taipei',locale:'zh-TW'})
 const p=await context.newPage(),errors=[]
 p.on('request',req=>{if(!req.url().startsWith(site)&&!req.url().startsWith('data:'))errors.push(req.url())})
 p.on('pageerror',err=>errors.push(err.message))
 p.setDefaultTimeout(16000)
 const click=a=>p.locator('[data-act="'+a+'"]:visible').last().click()
 await p.goto(site);await p.locator('a.primary').first().waitFor()
 const first=await p.locator('a.primary').first().getAttribute('href')
 assert.equal(new URL(first,site).href,url)
 await p.goto(site+'latest/');await p.waitForURL(url);await p.locator('.chapterline').waitFor()
 console.log('hub/latest',await p.locator('.chapterline').innerText())
 for(const [ch,pace] of [[20,'read'],[26,'fast'],[9,'full'],[18,'read'],[19,'fast']]){
  const start=Date.now()
  await p.goto(url+'?chapter='+ch+'&pace='+pace,{waitUntil:'domcontentloaded'})
  if(pace==='full'){await p.waitForSelector('[data-engine]');console.log('desk',await p.locator('#desk').getAttribute('data-engine'));await click('turn')}
  await p.waitForSelector('#verses')
  console.log(ch,pace,Date.now()-start,'ms to attached visible verse',await p.locator('.byline').innerText())
  if(ch===20){
   await click('question');await click('option:A');await click('respond');await click('mood');await click('feel:none')
   await p.fill('#ink','虛構的試讀紀錄');await click('submit');await p.waitForSelector('.response p')
  }
  if(ch===26){await p.locator('#scene .point').nth(1).click();assert.match(await p.locator('.explain').innerText(),/拈鬮/)}
  await click('finish');await p.waitForSelector('.endPage')
 }
 assert.deepEqual(await p.evaluate(()=>[Object.keys(s.completed).length,totalDevotionDays(s.completed),s.items.length]),[5,1,6])
 await click('journal');await click('journal:diary');await click('entry:NUM20')
 assert.match(await p.locator('dialog').innerText(),/虛構的試讀紀錄/)
 assert.deepEqual(errors,[]);console.log('live diary, 5 chapters, 6 items, 1 actual day, no unexpected requests OK')
 }finally{await b.close()}
}
;(async()=>{await smoke();await publicFiles()})().catch(e=>{console.error(e.stack?.slice(0,800));process.exitCode=1})
