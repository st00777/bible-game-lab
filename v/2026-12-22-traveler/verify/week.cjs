require('./common.cjs')(async({go,wait,tap,ev,l,click,p,assert,width,dir,fs,online,calls,sleep,snap})=>{
 const samples={}
 for(const v of ['B']){
  await go('?v='+v+'&day=first')
  const progression=[]
  for(let i=0;i<7;i++){
   const targets=await ev(()=>todayKeys())
   for(const [j,key] of targets.entries()){
    assert.equal(await ev(()=>today()),key)
    await tap('start');await wait('.jr-proceed');await click('.jr-proceed')
    if(await l('[data-do=hint]').count()){
     if(await l('[data-do^="sort:"]').count()){
       const n=await l('[data-do^="sort:"]').count()
       for(let idx=0;idx<n;idx++)await tap('sort:'+idx)
     }else{
       const n=await l('[data-do^="left:"]').count()
       for(let idx=0;idx<n;idx++){await l('[data-do^="left:"]').nth(idx).tap();await l('[data-do^="right:"]').nth(idx).tap()}
     }
     await tap('compare')
    }else{
     await tap('choice:A');await tap('confirm')
    }
    await tap('reflect');await tap('finish')
    if(await l('.ceremony').count())await tap('close')
    await tap('home')
    const info=await ev(()=>({date:s.date,key:completed()[0],days:days(),lit:lit(),entitled:entitled(),earned:s.earned.length,items:s.items.length,xp:s.xp,level:s.level}))
    assert.equal(info.key,key);assert.equal(info.days,i+1);assert.equal(info.entitled,i>=2);assert.ok(info.lit);progression.push(info)
   }
   if(i<6){await tap('settings');await tap('sim');await tap('advance');assert(!(await ev(()=>lit())))}
  }
  samples[v]=progression
  await snap(v+'-afterweek')
  await tap('settings');await tap('sim');await tap('simday:return')
  assert.equal(await ev(()=>days()),30);assert.equal(await ev(()=>s.completed[completed()[0]]),'2026-11-17')
  await tap('start');await wait('.jr-proceed');await click('.jr-proceed');await tap('choice:C');await tap('confirm');await tap('reflect');await tap('finish')
  if(await l('.ceremony').count())await tap('close')
  await tap('home')
  assert.equal(await ev(()=>days()),31);assert.equal(await ev(()=>today()),'NUM21')
  assert(!await ev(()=>/斷簽|連續|再 ?[0-9]+ ?天/.test(document.body.innerText)))
  console.log(v,'week + return',progression.length)
 }
 fs.writeFileSync(dir+'week.json',JSON.stringify(samples,null,2))
}).catch(e=>{console.log(e.stack.slice(0,360),e.stack.slice(-320));process.exitCode=1})
