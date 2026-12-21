const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const home='https://st00777.github.io/bible-game-lab/',id='2026-12-21-guided-journey',base=home+'v/'+id+'/';
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--disable-background-networking']});
 try{
 const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await c.route('**/*',r=>r.request().url().startsWith(home)&&r.request().method()==='GET'?r.continue():r.abort());
 const p=await c.newPage();p.setDefaultTimeout(16000);
 await p.goto(home);const btn=p.locator('a[href="v/'+id+'/"]');await btn.waitFor()
 assert.equal(await p.locator('.latest .links a').count(),4)
 await btn.tap();await p.frameLocator('iframe').locator('.camp .begin').waitFor();assert.equal(p.url(),base);
 console.log('home + B tap: pass');
 await p.goto(home+'latest/');await p.waitForURL(base);await p.frameLocator('iframe').locator('.camp .begin').waitFor();console.log('latest: pass');
 await p.goto(base+'checks/');assert.equal(await p.locator('img').count(),45);console.log('screens: 45')
 for(const width of [320,390,1024]){
  await p.setViewportSize({width,height:844})
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 await p.locator('#study + p + details summary').tap()
 await p.locator('details[open] a').first().waitFor()
 await p.locator('header a.primary').tap()
 await p.frameLocator('#new iframe').frameLocator('iframe').locator('.begin').waitFor()
 console.log('report links, accordion and width: pass')
 const data=fs.readFileSync(__dirname+'/../../'+id+'.files.sha256','utf8').trim().split('\n');
 let idx=0
 async function worker(){
 while(idx<data.length){
  const [sha,file]=data[idx++].split('  ./')
  for(let attempt=0;attempt<3;attempt++){
   try{
    const res=await c.request.get(base+encodeURI(file),{timeout:20000})
    assert.equal(res.status(),200,file);assert.equal(crypto.createHash('sha256').update(await res.body()).digest('hex'),sha,file);await res.dispose();break
   }catch(e){if(attempt===2)throw e}
  }
 }
 }
 await Promise.all(Array.from({length:6},worker));console.log('public files verified',data.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
