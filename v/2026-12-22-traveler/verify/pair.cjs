require('./common.cjs')(async({p,base,dir,assert,fs})=>{
 await p.goto(base+'compare/index.html');const out=[]
 for(const w of [390,1024]){
  await p.setViewportSize({width:w,height:916})
  if(w===390)await p.locator('#day').selectOption('30')
  for(const f of p.frames().slice(1))await f.locator('.begin').waitFor()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.waitForTimeout(350)
  await p.screenshot({path:dir+'pair-'+w+'.png'})
  if(w===390){
   await p.locator('[data-side="A"]').tap()
   await p.frames()[1].locator('.begin').tap();await p.frames()[1].locator('.jr-quote').waitFor()
   await p.locator('[data-side="B"]').tap()
   await p.frames()[2].locator('[data-do=traveler]').tap();await p.frames()[2].locator('dialog[open]').waitFor()
   await p.locator('[data-side="A"]').tap()
   assert(await p.frames()[1].locator('.jr-quote').isVisible())
   await p.locator('#day').selectOption('100');await p.locator('[data-side=pair]').tap()
  }
  out.push(w)
 }
 assert.deepEqual(await Promise.all(p.frames().slice(1).map(f=>f.evaluate(()=>[settings.v,days()]))),[['A',100],['B',100]])
 fs.writeFileSync(dir+'pair.json',JSON.stringify(out))
}).catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
