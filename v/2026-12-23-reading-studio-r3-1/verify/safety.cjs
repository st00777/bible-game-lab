const {run,out,site,save}=require('./proof.cjs'),assert=require('node:assert/strict')
const scripture='若是能行，總要盡力與眾人和睦（18 節）。不要自己伸冤，寧可讓步，聽憑主怒，因為主說「伸冤在我，我必報應。」仇敵餓了，就給他吃，渴了，就給他喝（19–20 節）。'
const note='如果有人正在傷害你，請先保護自己，找牧者或信任的人幫忙。'
run(async p=>{
 await p.goto(site+'?chapter=ROM12&mode=C')
 await p.locator('[data-do=start]').waitFor()
 const shots=[]
 for(const mode of 'ABCD'){
  await p.evaluate(async m=>{select('LEV19',m);await openRead()},mode)
  const outline=await p.locator('#extras details').first().textContent()
  assert(outline.includes('剩到第三天的要用火焚燒')&&!outline.includes('剩下的肉過了第三天'))
  await p.evaluate(async m=>{select('ROM12',m);await openRead()},mode)
  if('AB'.includes(mode)){
   assert.equal(await p.locator('.safety').count(),0)
   assert(!(await p.locator('.prose').innerText()).includes(scripture));continue
  }
  for(const w of [320,390])for(const size of ['md','lg']){
   await p.setViewportSize({width:w,height:w===320?568:844})
   await p.evaluate(async size=>{settings.size=size;await openRead();await document.fonts.ready},size)
   const text=p.locator(mode==='C'?'.context18 .scheme>div:last-child':'.context18>p:last-of-type')
   const safety=p.locator('.prose .safety')
   assert.equal((await text.innerText()).replace(/^面對仇敵\s*/,''),scripture)
   assert.equal(await safety.locator('p').innerText(),note)
   assert(await safety.isVisible()&&await text.isVisible())
   assert.equal(await p.locator('details[open],details .safety').count(),0)
   if(mode==='D')assert.equal(await p.locator('img,.scheme,.lineup').count(),0)
   const top=await text.boundingBox(),bottom=await safety.boundingBox()
   assert(bottom.y>=top.y+top.height-1&&bottom.y-top.y-top.height<70)
   const file='ROM12-'+mode+'-'+w+'-'+size+'.jpg'
   const clip={x:0,y:Math.floor(top.y)-8,width:w,height:Math.ceil(bottom.y+bottom.height-top.y)+18}
   await p.screenshot({path:out+'/'+file,clip,fullPage:true,type:'jpeg',quality:91})
   shots.push({mode,w,size,file,height:clip.height})
  }
 }
 save('safety',{scripture,note,shots})
 console.log('OK 8 views, AB unaffected, 4 LEV outlines')
})
