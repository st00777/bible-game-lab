const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto')
module.exports=async({browser})=>{
 const base='https://st00777.github.io/bible-game-lab/',id='2026-12-19-phase2-yunqi-r2',version=base+'v/'+id+'/',app=version+'app/'
 const errors=[],visited=[],checked=[],stamp=Date.now()
 try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 const http=context.request
 const see=async url=>{const r=await http.get(url,{failOnStatusCode:false,timeout:17000});assert(r.ok(),r.status()+' '+url);return r}
 let entries
 for(let i=0;i<26;i++){
   const res=await see(base+'versions.json?v='+stamp+'-'+i)
   entries=await res.json()
   if(entries.versions[0].id===id)break
   if(i===0)console.log('Awaiting Pages publication')
   await new Promise(r=>setTimeout(r,7000))
 }
 assert.equal(entries.versions[0].id,id);assert.equal(entries.versions.filter(x=>x.latest).length,1)
 const tab=await context.newPage()
 tab.on('pageerror',e=>errors.push(e.message))
 tab.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(base))errors.push('outside lab: '+new URL(r.url()).origin)})
 tab.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 tab.setDefaultTimeout(18000)
 const tap=k=>tab.locator('[data-act="'+k+'"]:visible').first().tap()
 const open=async url=>{await tab.goto(url,{waitUntil:'domcontentloaded',timeout:30000});visited.push(url.replace(base,''))}
 await open(base);await tab.waitForSelector('.card.latest');assert((await tab.getAttribute('.card.latest a','href')).includes(id))
 await tab.locator('.card.latest a').first().tap()
 await tab.waitForSelector('.landing')
 await open(base+'latest/');await tab.waitForSelector('.station');assert(tab.url().startsWith(app))
 await tap('begin');await tab.waitForSelector('#desk[data-engine=live]');await tap('turn');await tab.waitForSelector('#page');await tap('bless:2');await tap('finish');await tap('equip:6')
 await open(app+'?chapter=9&pace=fast');await tab.waitForSelector('.n9');await tap('echo:6');assert((await tab.innerText('dialog')).includes('賜你平安'));await tap('dismiss');await tap('look:2');await tap('mark:2')
 await open(app+'?chapter=10&pace=fast');await tab.waitForSelector('.hike:enabled');await tap('journey');await tab.waitForSelector('.convoy[data-day="2"]');await tap('walkpause');await tap('echo:9');assert((await tab.innerText('dialog')).includes('夜間如火'));await tap('dismiss');await tap('stepday:2');await tap('question');await tap('option:2');await tap('respond:2')
 await tap('write');await tab.fill('#ink','示例');await tap('saveNote');await tap('journal');await tap('journal:shelf');await tap('notes:10');await tap('verseDemo:10');assert((await tab.innerText('dialog')).includes('沒有呼叫 AI'));await tap('dismiss');await tap('finish')
 await open(app+'?chapter=13&pace=read');await tab.waitForSelector('.textOnly');await tap('mode');await tap('look:2');await tab.locator('.sceneFoot [data-act="voice:1"]').tap();await tap('finish');await tap('home');await tab.reload()
 assert.equal(await tab.locator('.achieved').count(),3)
 await open(version+'compare.html#10');await tab.waitForSelector('video');await tab.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())));assert.equal(await tab.locator('figure img').count(),2)
 await tab.evaluate(()=>document.querySelector('video').play());await tab.waitForFunction(()=>document.querySelector('video').currentTime>.35)
 await open(app+'probe.html');await tab.tap('#go');await tab.waitForSelector('#desk[data-complete]');assert.equal(await tab.locator('#send').count(),0)
 const desktop=await browser.newPage({viewport:{width:1360,height:840}});await desktop.goto(app);await desktop.click('[data-act="readnow"]');await desktop.waitForSelector('#page');assert.equal(await desktop.locator('.textOnly').count(),1);await desktop.close()
 console.log('public flow passed, verifying bytes')
 const root=path.resolve(__dirname,'../app')
 const names=fs.readdirSync(root,{recursive:true}).filter(f=>fs.statSync(path.join(root,f)).isFile())
 const hash=b=>crypto.createHash('sha256').update(b).digest('hex')
 let next=0
 async function verify(){while(next<names.length){
  const name=names[next++]
  let ok=false
  for(let retry=0;retry<3&&!ok;retry++){try{
   const res=await see(app+name+(retry?'?recheck='+retry:''))
   ok=hash(await res.body())===hash(fs.readFileSync(path.join(root,name)));await res.dispose()
  }catch(e){if(retry===2)throw e}}
  assert(ok,'byte mismatch '+name);checked.push(name)
 }}
 await Promise.all(Array.from({length:6},verify))
 for(const k of ['2026-12-18-phase1-abcd','2026-12-19-phase2-yunqi'])await see(base+'v/'+k+'/app/')
 assert.deepEqual(errors,[])
 console.log(JSON.stringify({version:id,filesMatching:checked.length,desktop:'1360x840',touch:'390x844 emulated',requestsOutsideLab:0,errors,recordedAt:new Date().toISOString()}))
 }catch(e){console.log('last',visited.at(-1),errors.slice(0,4));throw e}finally{await browser.close()}
}
