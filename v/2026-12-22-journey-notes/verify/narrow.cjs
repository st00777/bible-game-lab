require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap,click,sleep,calls})=>{
 const rows=[],issues=[]
 const settle=async()=>{await sleep(140)}
 const check=async(name,sel,scroll=false)=>{
  await settle()
  if(scroll){await l(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await settle()}
  const row=await ev(({sel,name})=>{
   const box=$(sel),r=box.getBoundingClientRect(),b=$('.whisper')?.getBoundingClientRect(),skip=$('.skipCue'),help=$(modal.open?'#panel [data-do=voice]':'#app [data-do=voice],#app [data-act=feedback]'),back=$(modal.open?'#panel [data-do=close]':'#app [data-do=home],#app [data-act=close]')
   function hit(el){if(!el)return false;const r=el.getBoundingClientRect(),n=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return el.contains(n)||!!(n&&el.closest('button')&&n.closest('button')===el.closest('button'))}
   const overlap=b&&r.bottom>b.top&&b.bottom>r.top&&r.right>b.left&&r.left<b.right
   return {name,w:innerWidth,h:innerHeight,top:Math.round(r.top),guideY:Math.round(b?.top??-1),guideH:Math.round(b?.height??-1),help:hit(help),back:!back||hit(back),skip:hit(skip),lit:!!$('.lantern:not(.compact) .words'),target:hit(box),overlap:!!overlap,overflow:document.documentElement.scrollWidth>innerWidth+1}
  },{sel,name})
  rows.push(row)
  if(!row.target)console.log('miss',row);if(row.overflow||row.overlap||!row.skip||!row.back||!row.help||!row.target||!row.lit){issues.push(row);await snap('issue-'+row.w+name)}
  if(row.w===320&&['art','slot','wear','note','loot','start','gear','proceed'].includes(name))await snap('small-'+name)
 }
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const [w,h] of [[320,568],[360,740],[390,844],[768,1024],[568,320]]){
  await width(w,h)
  await go('?size=lg&light=night');await check('start','.begin')
  await tap('start');await wait('.jr-proceed');await check('proceed','.jr-proceed',true);await click('.jr-proceed')
  await tap('choice:D');await check('confirm','[data-do=confirm]',true);await tap('confirm');await wait('[data-do=reflect]');await settle();await check('response','[data-do=reflect]',true);await p.touchscreen.tap(...await l('[data-do=reflect]').evaluate(el=>{const r=el.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}));await wait('#note');await settle()
  await check('note','[data-do=finish]',true);await tap('finish');await wait('.ceremony');await check('ceremony','.ceremony .other');await tap('close');await check('loot','.loot .row')
  await go('?guide=art&size=lg&light=night');await check('openArt','.glass');await click('.glass');await check('art','#panel .point')
  await go('?guide=gear&size=lg&light=night');await check('gear','[data-do=gear]');await tap('gear');await check('slot','[data-slot=hat] summary')
  await click('[data-slot=hat] summary');await check('piece','[data-slot=hat] .row')
  await click('[data-slot=hat] .row');await check('wear','#panel [data-do^="wear:"]')
  await go('?guide=people&size=lg&light=night');await tap('people');await check('person','#panel [data-do^="person:"]')
  await click('#panel [data-do^="person:"]');await check('story','#panel [data-do^="story:"]')
  await go('?guide=path&size=lg&light=night');await tap('path');await check('path','#panel .stop')
  console.log(w,rows.length,issues.length)
  fs.writeFileSync(dir+'narrow.json',JSON.stringify({rows,issues},null,2))
 }
 assert.equal(issues.length,0)
}).catch(e=>{console.error(e.stack.slice(0,1300));process.exitCode=1})
