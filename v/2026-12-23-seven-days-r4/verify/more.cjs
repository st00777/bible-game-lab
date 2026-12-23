const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const target=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-seven-days-r4/',output=process.env.QA_OUTPUT||'checks'
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
 const result={online:target.startsWith('https'),engine:[],framing:[],narrow:[],errors:[],network:[]}
 try{
  const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
  let p=await ctx.newPage()
  p.on('pageerror',e=>result.errors.push(e.message))
  p.on('request',r=>{if(!r.url().startsWith(new URL(target).origin+'/')||r.method()!=='GET')result.network.push(r.resourceType())})
  await p.goto(target+'?v=A',{waitUntil:'load',timeout:30000})
  let f=p.frames()[1],run=t=>f.evaluate(t),click=v=>f.locator('[data-do="'+v+'"]').first().click({timeout:7500})
  const snap=n=>p.screenshot({path:path.join(output,n+'.png')})
  await f.locator('[data-do="full"]').waitFor()
  for(const key of await run('route.flat()')){
   await run('day=route.findIndex(list=>list.includes("'+key+'"));chosen="'+key+'";home()')
   await click('full')
   await f.locator('#desk[data-engine]').waitFor({timeout:7000})
   const engine=await run('document.querySelector("#desk").dataset.engine')
   result.engine.push([key,engine])
   if(key==='EXO14')await snap('desk')
   await click(key==='EXO14'?'turn':'readnow')
   await f.locator('[data-do="question"]').waitFor()
   await click('home')
  }
  await run("settings.v='B';choose('guest');home()")
  await click('guide');await click('lead')
  await click('full')
  await f.locator('[data-engine=folio]').waitFor();await p.waitForTimeout(200);await snap('folio')
  await click('turn');await f.locator('#cue').waitFor()
  await click('dismiss');await click('home')
  await click('fast');await f.locator('[data-do=question]').waitFor()
  await click('home')
  for(const [id,k] of Object.entries({A:'NUM9',B:'LEV19',C:'NUM26',D:'ROM12',E:'NUM20',F:'COL3'})){
   await run("choose('"+id+"',route.findIndex(t=>t.includes('"+k+"')));chosen='"+k+"';home()")
   await click('direct');await f.locator('#guide h2').waitFor()
   await click('help');assert((await f.locator('#voice').innerText()).includes(await run('c.label')))
   await click('close');await click('home');await click('traveler');await click('bag')
   assert.equal(await run('s.name'),'合成'+({A:'甲',B:'乙',C:'丙',D:'丁',E:'戊',F:'己'})[id])
   result.framing.push([id,await run('[days(),s.items.length,unlocked(),account.member]')])
  }
  for(const [w,h] of [[320,568],[360,740],[390,844],[844,390],[1280,800]]){
   await p.close()
   p=await b.newPage({viewport:{width:w,height:h},isMobile:true,hasTouch:true})
   p.on('pageerror',e=>result.errors.push(e.message))
   await p.goto(target,{waitUntil:'load',timeout:30000})
   f=p.frames()[1]
   for(const size of ['sm','md','lg']){
    await run('settings.size="'+size+'";live.delete("guest");choose("guest",3);home()')
    await click('choose:NUM21');await click('direct')
    await click('question')
    for(const q of ['D','A','B','C'])await click('choice:'+q)
    assert.equal(await run('run.choice'),'C')
    await click('confirm');if(await run('place')!=='response'){console.log('debug',w,h,size,await run('[place,run.choice,document.activeElement?.dataset.do,scrollY]'),result.errors);await snap('debug')}await click('reflect')
    await f.locator('#note').fill('demo')
    await click('settings');await click('theme');await f.locator('main [data-do="back"]').click()
    assert.equal(await f.locator('#note').inputValue(),'demo')
    assert(await run('innerWidth===document.documentElement.scrollWidth'))
    result.narrow.push([w,h,size])
   }
  }
  await p.close()
  p=await ctx.newPage()
  await p.goto(target,{waitUntil:'load',timeout:30000})
  f=p.frames()[1]
  await run("settings.size='md';settings.night=false;choose('E');home()")
  await click('traveler');await click('closet');await snap('crowns')
  await click('pick:1');await click('story:ROM2')
  await click('settings');await click('size:lg');await f.locator('main [data-do="back"]').click()
  assert.equal(await run('c.n'),'ROM2')
  await click('help');await snap('help');await click('close')
  await click('entry:ROM2');await f.locator('#choice h2').waitFor()
  assert.deepEqual(result.errors,[]);assert.deepEqual(result.network,[])
  fs.writeFileSync(path.join(output,'more.json'),JSON.stringify(result,null,2))
  console.log('A',result.engine.map(i=>i[1]).join(','),'fixtures',result.framing.length,'widths',result.narrow.length)
 }finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,250),e.stack.split('\n').filter(x=>x.includes('more.cjs')).slice(0,2));process.exitCode=1})
