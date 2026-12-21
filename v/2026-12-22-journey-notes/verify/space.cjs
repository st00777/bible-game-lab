require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap,click,sleep})=>{
 const results=[]
 for(const [w,h,size] of [[360,740,'md'],[320,568,'lg'],[390,844,'lg'],[568,320,'lg'],[768,1024,'lg']]){
  await width(w,h);await go('?size='+size);await tap('start');await wait('.jr-intro')
  await l('.jr-focus').first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
  await wait('.readerSkip');await sleep(250)
  const row=await ev(()=>{
   const skip=$('.readerSkip'),b=skip.getBoundingClientRect(),bar=$('.jr-tools').getBoundingClientRect()
   const hit=e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
   return {w:innerWidth,h:innerHeight,barH:bar.height,inside:b.y>=bar.y&&b.bottom<=bar.bottom,hit:[...$('.jr-tools').children].every(hit),count:document.querySelectorAll('.skipCue').length,overflow:document.documentElement.scrollWidth-innerWidth}
  })
  await snap('docked-'+w)
  assert(row.inside&&row.hit&&row.count===1&&row.overflow<=1,JSON.stringify(row))
  await click('[data-act=feedback]');await wait('#message');await click('#voiceBox [data-do=voiceClose]');await wait('.readerSkip')
  await click('.jr-proceed');await wait('.answers.guidedPad');await tap('choice:B')
  for(const name of ['confirm','reflect','finish']){
   const control=l('[data-do="'+name+'"].guidedPad')
   await control.waitFor()
   await control.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}))
   await sleep(270)
   await snap('center-'+w+'-'+name)
   assert(await control.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}),w+' '+name)
   const box=await control.boundingBox()
   await p.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
   await sleep(300)
   if(name==='reflect')await wait('#note')
  }
  await wait('.ceremony .guidedPad');await sleep(220)
  const r=await ev(()=>{
   const b=$('.ceremony p:last-of-type').getBoundingClientRect(),a=$('.whisper').getBoundingClientRect(),btn=$('.ceremony .other').getBoundingClientRect()
   return {textEnd:Math.round(b.bottom),tipTop:Math.round(a.top),tipBottom:Math.round(a.bottom),buttonTop:Math.round(btn.top),lit:!$('.lantern.compact'),shown:btn.bottom<=innerHeight+1}
  })
  await snap('medal-'+w);results.push({...row,...r})
  fs.writeFileSync(dir+'space.json',JSON.stringify(results,null,2))
  assert(r.textEnd<=r.tipTop&&r.tipBottom<=r.buttonTop&&r.lit&&r.shown,JSON.stringify(results.at(-1)))
 }
 console.log('space',results.length)
}).catch(e=>{console.log(e.stack.slice(0,600));process.exitCode=1})
