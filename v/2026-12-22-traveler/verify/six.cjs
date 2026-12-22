require('./common.cjs')(async({go,ev,l,click,tap,wait,width,snap,sleep,ctx,p,base,errors,dir,assert,fs,online})=>{
 const result={screens:[],gear:[],ages:[],failures:[],comparison:[],ordinary:[],widths:[],art:[]}
 const imageReady=()=>ev(async()=>{await Promise.all([...document.images].filter(x=>x.loading!=='lazy').map(x=>x.decode().catch(()=>null)))})
 async function capture(name,shot=true){
  await imageReady()
  const issue=await ev(()=>{
   const container=modal.open?modal:root,err=[]
   if(document.documentElement.scrollWidth>innerWidth+1||container.scrollWidth>container.clientWidth+1)err.push('overflow')
   for(const b of container.querySelectorAll('button')){
    const r=b.getBoundingClientRect();if(!r.width||getComputedStyle(b).visibility==='hidden')continue
    if(r.width<43.8||r.height<43.8||r.left<-.6||r.right>innerWidth+.6||b.scrollWidth>b.clientWidth+2)err.push([b.dataset.do,Math.round(r.x),Math.round(r.width),Math.round(r.height),b.scrollWidth-b.clientWidth])
   }
   for(const i of container.querySelectorAll('img:not([loading="lazy"])'))if(i.complete&&!i.naturalWidth)err.push(i.getAttribute('src'))
   return err
  })
  if(issue.length)result.failures.push([name,issue.slice(0,4)])
  if(shot)await snap('six-'+name)
  result.screens.push(name)
 }
 const snapshot=()=>ev(()=>({xp:s.xp,level:s.level,days:days(),claimed:Object.keys(s.rewardClaimed),items:s.items.map(itemIdentity),notes:s.notes,done:s.completed}))
 const kit=()=>ev(()=>gearNames(dresser()))
 const checkLayer=async selector=>{
  const expected=await kit()
  await wait(selector+' .actor')
  assert.equal(await l(selector+' .actor').first().getAttribute('data-kit'),expected)
 }
 await go('?day=100&guide=off');const before=await snapshot()
 await tap('gear');await tap('outfit')
 for(const [id,text] of [['hat','初熟的新穗子'],['body','常赦免的大慈愛'],['hand','存在面前的杖'],['bg','會幕門口']]){
  await tap('slot:'+id)
  const idx=await ev(str=>s.items.findIndex(i=>i.name===str),text)
  assert(idx>=0,text)
  await tap('dress:'+idx)
  assert((await kit()).includes(text));result.gear.push(await kit());await checkLayer('#panel .sceneFrame')
  await capture('gear-'+id)
 }
 await tap('face:1');await tap('framing');await capture('short');await tap('framing')
 await tap('home');await checkLayer('.landscape');await capture('changed-home')
 await tap('painting:NUM20');await checkLayer('.artFull');await tap('close')
 await tap('gear');await checkLayer('.personPanel');await tap('close')
 await tap('path');await checkLayer('.memoryCover');await click('.stop');await checkLayer('.revisit');await tap('close')
 await tap('start');await wait('.jr-quote');await checkLayer('.jr-figure');await click('[data-act=close]')
 assert.deepEqual(await snapshot(),before)
 result.match=['首頁','章畫','衣櫃','旅程','重訪','閱讀']
 await tap('path');await tap('resonance');await capture('echo');assert.equal(await l('.matchCard').count(),2);await tap('close')
 await tap('traveler');await tap('growth')
 for(const [id,n] of [['first',0],['7',7],['30',30],['100',100],['300',300],['book',1],['return',30]]){
  await tap('age:'+id);await capture('age-'+id)
  const r=await ev(()=>({days:days(),completed:completed().length,books:booksDone(),count:s.items.length,id:s.id,first:stitch().first,last:stitch().last,bands:stitch().bands,echo:echoPair(stitch())}))
  assert.equal(r.days,n);if(id==='book')assert.equal(r.books,1)
  result.ages.push(r)
  if(id==='30'){await l('.echoBook').evaluate(e=>e.scrollIntoView({block:'center'}));await snap('six-journal')}
 }
 await tap('age:100');assert.equal(await kit(),result.gear.at(-1));await tap('close')
 await go('?day=30&guide=off')
 const ordinary=()=>ev(()=>({date:s.date,days:days(),last:stitch().last,echo:echoPair(stitch()),first:stitch().first}))
 result.ordinary.push(await ordinary())
 await tap('start');await wait('.jr-quote');await click('.jr-proceed');await tap('choice:A');await tap('confirm');await tap('reflect');await tap('finish')
 if(await l('.ceremony').count())await tap('close')
 await tap('home');result.ordinary.push(await ordinary());assert.equal(result.ordinary[1].days,31);assert.notEqual(result.ordinary[0].last,result.ordinary[1].last)
 await go('?view=gallery&day=100')
 for(const k of ['GEN37','NUM26','LEV19','ROM12','PSA23','EXO14']){
  await tap('exhibit:'+k);await capture('art-'+k);result.art.push([k,await l('#panel .liveArt').getAttribute('data-scene')])
 }
 await tap('artCompare');assert.equal(await l('.proofStrip article').count(),3)
 await width(1150,820);await capture('three')
 await tap('outfit');await tap('face:1');await tap('back');assert.equal(await ev(()=>modal.dataset.screen),'artCompare')
 await tap('close')
 for(const w of online?[360,390]:[320,360,390,430,568,768]){
  const h=w===320?568:w===360?740:w===568?320:844
  await width(w,h)
  for(const v of ['A','B']){
   await go('?day=30&light=night&size=lg&v='+v)
   await capture(v+'-large-'+w,w===360||w===390)
   await tap('traveler');await capture(v+'-profile-'+w,false)
   await tap('outfit');await capture(v+'-outfit-'+w,w===320||w===390)
   await tap('gallery');await capture(v+'-gallery-'+w,false)
   await tap('close');await tap('path');await tap('growth');await capture(v+'-growth-'+w,w===360)
   await tap('close')
  }
  result.widths.push([w,h])
 }
 const extras=await ev(()=>{
  switchDay('30',true)
  const a=stitch(),inv=s.items.map(itemIdentity),kit=gearNames(dresser())
  s.notes={NUM19:[{text:'private:do-not-project'}]};s.records.NUM19.mood='secret:do-not-project'
  const panel=keepsakes(stitch())+openJournal(stitch())+painting(get('NUM20'))+memoryCover()
  const safe=!panel.includes('do-not-project')&&JSON.stringify(a)===JSON.stringify(stitch())
  s.streak=0
  const retained=gearNames(dresser())===kit&&entitled()&&JSON.stringify(inv)===JSON.stringify(s.items.map(itemIdentity))
  const id=stitch().last;delete s.completed[id];s.completed.NUM20='2026-12-31'
  return {safe,retained,sameDayCountDifferentChapter:days()===30&&stitch().last!==id}
 })
 result.boundaries=extras;assert(Object.values(extras).every(Boolean))
 result.errors=errors;fs.writeFileSync(dir+'six.json',JSON.stringify(result,null,2))
 console.log(result.screens.length,'screens',result.failures.slice(0,7));assert.deepEqual(result.failures,[])
}).catch(e=>{console.error(e.stack.slice(0,1000));process.exitCode=1})
