require('./common.cjs')(async({go,tap,wait,l,p,width,assert,online,dir,fs,snap,click,sleep,ev})=>{
 const results=[]
 for(const [w,h] of [[360,740],[320,568],[390,844]]){
  await width(w,h);await go('?day=7&guide=off&size=lg');await tap('library');await tap('calendar')
  assert.match(await l('.cal').first().innerText(),/今天/)
  await tap('calendar:2026-12')
  const dates=await l('.cal>span').allInnerTexts()
  assert.match(dates[0],/31/);assert.match(dates[1],/30/);assert.equal(dates.length,31)
  const hit=await ev(()=>{const el=$('[data-do="open:NUM17"]'),r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})
  assert(hit);if(w===360)await snap('calendar')
  await tap('open:NUM17');await wait('.verseCard')
  await tap('voice');await wait('#message');await click('#voiceBox [data-do=voiceClose]');await wait('.verseCard')
  await click('#panel [data-do^="item:"]');const text=await l('#panel').innerText()
  assert(text.includes('原章完成於 2026-12-30'),text)
  if(w===360)await snap('itemdate')
  await tap('back');await tap('back');await tap('calendar:2027-01')
  assert.match(await l('.cal').first().innerText(),/今天/)
  results.push({w,h,hit,previousMonth:dates.slice(0,2),completion:'2026-12-30',helpReturn:true})
 }
 fs.writeFileSync(dir+'calendar.json',JSON.stringify(results,null,2));console.log('calendar',results.length)
}).catch(e=>{console.log(e.stack.slice(0,550));process.exitCode=1})
