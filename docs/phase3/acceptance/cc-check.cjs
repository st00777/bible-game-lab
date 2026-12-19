const {chromium}=require(process.env.S+'/copy/node_modules/playwright')
const S=process.env.S,url='http://127.0.0.1:7893/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Taipei',locale:'zh-TW'})
 const p=await ctx.newPage();const sizes={};let total=0
 const cdp=await ctx.newCDPSession(p);await cdp.send('Network.enable')
 const reqs=new Map();cdp.on('Network.responseReceived',e=>reqs.set(e.requestId,e.response.url));cdp.on('Network.loadingFinished',e=>{const u=reqs.get(e.requestId);if(u){sizes[u.replace(url,'')]=e.encodedDataLength;total+=e.encodedDataLength}})
 await p.clock.setFixedTime(new Date('2026-12-20T01:00:00Z'))
 const t0=Date.now();await p.goto(url,{waitUntil:'load'});const tl=Date.now()-t0
 await p.waitForTimeout(800)
 console.log('home load ms',tl,'bytes',total);console.log(JSON.stringify(Object.entries(sizes).sort((a,b)=>b[1]-a[1]).slice(0,12)))
 // home: is there attendance / devotion days on home?
 const homeText=await p.locator('body').innerText();console.log('home has 累積',homeText.includes('累積'),'| 天',/\d+\s*天/.test(homeText))
 for(const [ch,pace] of [['ACT10','read'],['ROM8','fast'],['NUM6','read']]){
  await p.goto(url+'?chapter='+ch+'&pace='+pace);await p.waitForTimeout(1800)
  await p.screenshot({path:S+'/shots/cc/'+ch+'-'+pace+'.jpg',quality:70})
  console.log(ch,pace,JSON.stringify(await p.evaluate(()=>[c.ref,c.verse[0].slice(0,50),c.illustrated,c.spots.length,!!document.querySelector('#scene')])))
 }
 // inventory with suppressed desc: legacy fixture
 await p.goto(url);await p.evaluate(()=>changeAccount(freshCode(),true));await p.waitForTimeout(300)
 const inv=await p.evaluate(()=>{inventory();return document.querySelector('dialog').innerText})
 console.log('inventory:',inv.replace(/\n+/g,' | ').slice(0,600))
 await p.screenshot({path:S+'/shots/cc/inventory.jpg',quality:70})
 // reading-badge re-select behaviour
 const xp=await p.evaluate(()=>{const before=s.xp;begin('GEN1','read');recordRead('self');const a=s.xp;home();begin('GEN1','read');recordRead('self');return [before,a,s.xp]})
 console.log('readbadge xp before/after1/after-reselect',xp)
 // mood persistence: choose mood, finish, inspect queue/records
 const mood=await p.evaluate(()=>{begin('GEN2','read');memory.mood='想被陪一下';ending();return new Promise(r=>setTimeout(()=>r(JSON.stringify(s.records.GEN2||{})+' Q:'+JSON.stringify(s.queue.find(q=>q.key==='GEN2')||{})),600))})
 console.log('record after mood',mood)
 await b.close()
})().catch(e=>{console.error(e.stack);process.exitCode=1})
