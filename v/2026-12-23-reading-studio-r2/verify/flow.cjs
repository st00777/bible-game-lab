const {run,out,site,save}=require('./proof.cjs'),assert=require('node:assert/strict')
run(async p=>{
 const id=a=>p.locator('[data-do="'+a+'"]').first()
 const tap=async a=>{await id(a).tap();await p.waitForTimeout(24)}
 const snap=async (name,fullPage=false)=>{await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));await p.screenshot({path:out+'/'+name+'.jpg',type:'jpeg',quality:82,fullPage})}
 const page=async v=>p.locator('body[data-view="'+v+'"]').waitFor()
 const widths=[],issues=[]
 async function width(name){
  const x=await p.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,bounds:document.querySelector('[data-do=help]').getBoundingClientRect().right}))
  if(x.w!==x.scroll||x.bounds>x.w+1)issues.push([name,x])
  widths.push([name,x.w])
 }
 const go=async (chapter,mode,q='')=>{
  await p.goto(site+'?chapter='+chapter+'&mode='+mode+q)
  await page('home');assert.equal(await id('mode:'+mode).getAttribute('aria-pressed'),'true')
 }
 const keys=['NUM10','LEV19','NUM26','ROM12']
 for(const key of keys)for(const m of 'CD'){
  await go(key,m);await width('home')
  if(key==='NUM10')await snap('start-'+m)
  await tap('start');await page('read')
  await width('read')
  await snap(key+'-'+m,true)
  if(m==='C'){
   await tap('zoom');assert.equal(await id('zoom').getAttribute('aria-expanded'),'true');await tap('zoom')
   await tap('prefs');await tap('set:text');await tap('back')
   assert.equal(await p.locator('.scheme,.plate,.lineup').count(),0)
   await tap('prefs');await tap('set:text');await tap('back')
  }else assert.equal(await p.locator('.page img,.scheme,.plate,.lineup,figure,.sequence,.flow,.diagram').count(),0)
  await tap('question');await page('question');await tap('choice:A');await tap('choice:D');await tap('confirm')
  await page('response');await tap('reflect');await page('reflect');await tap('help')
  await p.locator('#voice').waitFor();await tap('close')
  if(m==='C')await tap('example')
  await tap('submit');await tap('claim')
  if(await id('after:prize').isVisible())await tap('after:prize')
  await page('invitation');assert.equal(await p.locator('.loot,.closeNote').count(),0);await tap('recap');await page('recap')
  assert.equal(await p.locator('fieldset').count(),0)
  await p.fill('#own','試讀 <h2>自述</h2> 一句話')
  await tap('prefs');await tap('back')
  assert.equal(await p.inputValue('#own'),'試讀 <h2>自述</h2> 一句話')
  if(key==='ROM12'&&m==='D')await snap('free')
  await tap('begin');await tap('test:0:3');await tap('test:1:2')
  assert(await id('check').isDisabled())
  await tap('test:2:0');await tap('effort:1')
  if(key==='ROM12'&&m==='C')await snap('recall',true)
  await tap('check')
  assert.equal(await p.locator('.explain').count(),3)
  assert.equal(await p.locator('details h2').count(),0)
  await tap('prize');await page('prize');await width('prize')
  if(m==='C'){await p.locator('[data-do^="try:"]').first().tap();await page('trial');await tap('back');await page('prize')}
  await tap('results');await page('results');await width('results')
  if(key==='ROM12'&&m==='C')await snap('compare',true)
  await tap('mode:'+(m==='C'?'D':'C'));await page('home');await tap('start');await page('read')
  assert(!(await p.locator('body').innerText()).includes('自述'))
  await p.reload();await page('home');assert.equal(await p.evaluate(()=>[...sessions.values()].some(t=>t.own||t.done||t.started)),false)
  console.log(key,m,'OK')
 }
 for(const [w,h] of [[320,568],[390,844],[844,390],[1280,820]]){
  await p.setViewportSize({width:w,height:h})
  for(const size of ['md','lg']){
   await go('NUM10','C','&size='+size+'&light='+(size==='lg'?'night':'day'))
   for(const k of keys)for(const m of 'ABCD'){
    await p.evaluate(([k,m])=>select(k,m),[k,m]);await width('home '+k+m+size)
    await p.evaluate(()=>openRead());await page('read');await width('read '+k+m+size)
    if(size==='lg'&&k==='ROM12'&&m==='D'&&w===320)await snap('dark',true)
    await p.evaluate(()=>{root.querySelectorAll('details').forEach(x=>x.open=true)})
    await width('extras '+k+m+size)
    for(const view of ['question','survey','results']){
     await p.evaluate(v=>page(v),view);await width(view+' '+k+m+size)
    }
   }
  }
  console.log(w,issues.length)
 }
 await p.setViewportSize({width:390,height:844});await go('NUM10','A')
 await p.selectOption('#chapter','LEV19');await tap('mode:B');await tap('start');await page('read')
 assert.equal(await p.locator('.plate').count(),1)
 await p.route('**/art/num*.webp',route=>route.abort())
 await go('NUM10','C');await tap('start');await page('read')
 await p.getByText(/插畫未能載入/).first().waitFor()
 assert((await p.locator('.prose').innerText()).includes('眾首領要'))
 await p.unroute('**/art/num*.webp')
 await p.route('**/books/NUM.js',route=>route.abort())
 await go('NUM10','D');await tap('start')
 await p.getByText('重新載入',{exact:true}).waitFor()
 await p.unroute('**/books/NUM.js');await tap('start');await page('read')
 save('layout',{count:widths.length,issues})
 assert.deepEqual(issues.slice(0,4),[])
 console.log(widths.length,'dimensions, art + book recovery OK')
})
