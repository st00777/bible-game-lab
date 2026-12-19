const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs')
const url=process.argv[2]||'http://127.0.0.1:7893/',checks=process.env.CHECK_DIR||'checks'
let b
;(async()=>{
 b=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-networking']})
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,timezoneId:'Asia/Taipei',locale:'zh-TW'})
 const p=await ctx.newPage(),errors=[],requests=[]
 p.setDefaultTimeout(5400)
 p.on('pageerror',e=>{console.log('error',e.stack?.slice(0,360));errors.push(e.message)})
 p.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:'))requests.push(r.url())})
 p.on('console',e=>{if(e.type()==='error')console.log(e.text().slice(0,140))})
 const click=async a=>{const q=p.locator('[data-act="'+a+'"]:visible').last();await q.click()}
 const shot=async name=>{await p.waitForTimeout(530);await p.screenshot({path:checks+'/'+name+'.jpg',quality:82})}
 const state=js=>p.evaluate(js)
 const wait=q=>p.locator(q).first().waitFor()
 const go=async(query='')=>{await p.goto(url+query,{waitUntil:'domcontentloaded'});await wait('header')}
 const close=()=>click('dismiss')
 const reach=async ch=>{await go('?chapter='+ch+'&pace=fast');await wait('#scene')}
 await go();await shot('home');console.log(await state('[today,c.n,document.body.scrollWidth]'))
 await click('gallery');await shot('gallery');await click('pick:NUM20')
 await click('start:fast');await wait('#scene');await shot('rock')
 await click('look:0');await shot('discover');await click('mark:0')
 await click('hard');await shot('hard');await close()
 await click('question');await shot('choice');await click('option:B');await click('respond');await click('mood');await click('feel:1');await shot('write')
 await p.fill('#ink','這是虛構默想，今天留意到水流。');await click('submit');await wait('.response p');await shot('response');await click('finish');await wait('.endPage');await shot('end')
 console.log('end',await state('[s.stats,s.queue.length,s.pending.length,s.items.length,s.owner===uid]'))
 await click('journal');await click('journal:diary');await click('entry:NUM20');await shot('entry')
 assert.match(await p.locator('dialog').innerText(),/虛構默想/)
 await close();await click('home');await click('calendar');await shot('calendar')
 await reach(26);await shot('list');await click('look:1');await shot('land')
 await go('?chapter=10&pace=full');await p.waitForFunction(()=>document.querySelector('#desk')?.dataset.engine,null,{timeout:12000});await shot('desk')
 console.log('engine',await state('document.querySelector("#desk").dataset.engine'));await click('turn');await wait('#scene');await click('journey');await shot('road')
 await p.setViewportSize({width:1350,height:840});await reach(26);await shot('wide')
 console.log('requests',requests,'errors',errors)
 assert.equal(errors.length+requests.length,0)
})().catch(e=>{console.error(String(e).slice(0,850));process.exitCode=1}).finally(()=>b?.close())
