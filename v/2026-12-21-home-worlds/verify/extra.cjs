require('./common.cjs')(async({go,wait,tap,ev,l,click,p,assert,width,dir,fs,online,calls,sleep,snap})=>{
 const out=[]
 for (const v of ['A','B']){
  await go('?v='+v)
  await tap('traveler');await tap('profile');await l('#gender').selectOption('m');await tap('setprofile');assert.deepEqual(await ev(()=>s.items.map(i=>i.emoji)),['🧥','⚔️']);await tap('close')
  await tap('start');await wait('.jr-quote')
  const info=await ev(()=>({key:c.n,title:document.querySelector('.jr-chapter').innerText,outline:document.querySelector('.jr-panel').innerText,link:document.querySelector('.jr-link').href,intro:!!document.querySelector('.jr-intro').innerText,focus:!!document.querySelector('.jr-focus').innerText}))
  assert(info.title.includes('20')&&info.outline&&info.intro&&info.focus&&info.link.includes('NUM.20.'))
  await click('.jr-panel summary');await wait('.jr-detail');await click('.jr-proceed');assert.equal(await l('.answer').count(),4)
  await tap('choice:A');await wait('[data-do=confirm]');await tap('confirm');await tap('reflect');await tap('finish');await tap('close');await tap('home')
  await tap('progress');await tap('calendar');assert.equal(await l('.cal.now button svg').count(),1)
  await tap('open:NUM22');await wait('.jr-quote');assert.equal(await ev(()=>c.n),'NUM22');await click('[data-act=close]')
  await p.reload();await p.frameLocator('iframe').locator('.begin').waitFor()
  assert.equal(await p.frames()[1].evaluate(()=>days()),0)
  await go('?v='+v+'&day=30&pace=full&light=night');await tap('start');await wait(v==='A'?'#desk[data-engine=live]':'#desk[data-engine=folio]');await tap('readnow');await wait('.jr-night')
  await click('[data-act=close]');await tap('sim');await tap('light');await tap('sim');await tap('as');assert.deepEqual(await ev(()=>[settings.night,settings.guest]),[false,false])
  await tap('settings');await tap('motion');await tap('close');await tap('start');await wait('.jr-quote');await click('[data-act=close]')
  await tap('gear');await p.keyboard.press('Escape');await l('dialog').waitFor({state:'hidden'})
  out.push({v,profile:'m',focus:true,guide:true,calendar:true,ahead:true,cleared:true,night:true,escape:true})
  console.log('extra',v)
 }
 fs.writeFileSync(dir+'extra.json',JSON.stringify(out,null,2))
}).catch(e=>{console.log(e.stack.slice(0,350),e.stack.slice(-260));process.exitCode=1})
