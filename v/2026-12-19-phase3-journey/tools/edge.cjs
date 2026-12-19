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

 const eq=assert.equal
 await p.clock.setFixedTime(new Date('2026-12-31T03:05:01Z'))
 await go();eq(await state('c.n'),'NUM18')
 await click('start:read');await click('finish');await wait('.endPage')
 await click('home');eq(await state('c.n'),'NUM19')
 await click('start:read');await click('finish');await wait('.endPage')
 await click('home');eq(await state('c.n'),'NUM18');eq(await state('s.streak'),1);eq(await state('totalDevotionDays(s.completed)'),1)
 await p.clock.setFixedTime(new Date('2027-01-01T03:05:01Z'))
 await go();eq(await state('c.n'),'NUM20')
 await click('start:read')
 const link=await p.locator('a.external').first().getAttribute('href')
 eq(link,'https://rcuv.hkbs.org.hk/CUNP1/NUM/20/')
 const pageResponse=ctx.waitForEvent('response',response=>response.url()===link)
 const [tab]=await Promise.all([ctx.waitForEvent('page'),click('external')])
 await tab.waitForLoadState('domcontentloaded')
 eq(tab.url(),link)
 const res=await pageResponse
 const raw=await res.text()
 console.log('external',res.status(),raw.length,raw.includes('CUNP1|新標點和合本(神)'),(await tab.title()).slice(0,30))
 assert.ok(raw.includes('CUNP1|新標點和合本(神)'));await tab.close()
 await p.reload();await wait('#verses');eq(await state('c.n'),'NUM20')
 await click('write');await p.fill('#ink','fiction-draft');await close();await p.reload();await wait('header')
 await click('start:read');await click('write');eq(await p.locator('#ink').inputValue(),'fiction-draft')
 await close();await click('settings');await click('lab');await click('net:reject');await close()
 await click('write');await click('submit');await click('finish');await wait('.endPage')
 eq(await state('s.queue.length+s.pending.length'),2)
 await p.reload();await p.waitForFunction(()=>s.queue.length+s.pending.length===0);eq(await state('Object.keys(load(uid,true).notes).length'),1)
 await p.clock.setFixedTime(new Date('2027-01-16T03:05:01Z'));await go()
 assert.ok((await p.locator('.chapterline').innerText()).includes('準備中'))
 console.log('date priority, external CUNP1 and reload, draft, reject/recover, end of schedule OK')
 await go('?chapter=26&pace=read');await click('write');await p.fill('#ink','fiction-quota')
 await p.evaluate(()=>{const old=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.startsWith(NS))throw Error('quota');return old.call(this,k,v)}})
 await click('submit');await p.waitForFunction(()=>document.querySelector('#draftState')?.textContent.includes('沒有存入'));eq(await p.locator('#ink').inputValue(),'fiction-quota');await close();await click('finish');await wait('dialog.error')
 eq(await state('s.completed.NUM26'),undefined)
 await p.route('**/desk.js',r=>r.abort())
 await go('?chapter=19&pace=full');await wait('[data-engine=leaf]');await click('turn');await wait('#scene')
 await p.unroute('**/desk.js');await go('?chapter=6&pace=fast');await wait('.verse')
 await click('help');await close();await click('question');await click('help');await close()
 await click('finish');await wait('.endPage');await click('share');await shot('share')
 const publicText=await p.locator('#publicText').innerText()
 assert.ok(publicText.includes('民數記')&&!/fiction|今天|天數|心情/.test(publicText))
 await close()
 console.log('quota, 3D fallback, help, share OK')
 await p.clock.setFixedTime(new Date('2026-12-19T15:01:01Z'))
 await go('?chapter=20&pace=read')
 await click('write');await p.fill('#ink','fiction-night');await click('submit');await wait('.response p');await shot('night')
 await close()
 const info=await p.evaluate(()=>{
 const samples=[]
 for(const d of CHAPTERS){
  c=pageFor(d.chapter);memory={};siteIndex=-1;choice=-1
  const text=chapterBody()
  if(!text||text.includes('undefined'))samples.push(c.n)
 }
 return samples
 })
 eq(info.length,0)
 eq(errors.length,0);eq(requests.length,0)
 console.log('315 chapter body templates and night OK')
})().catch(e=>{console.error(e.stack?.slice(0,900));process.exitCode=1}).finally(()=>b?.close())
