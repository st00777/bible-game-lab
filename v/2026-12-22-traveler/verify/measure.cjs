require('./common.cjs')(async({go,wait,snap,ev,l,tap,dir,fs,calls,assert,online,p,width})=>{
 const metrics=[]
 for(const v of ['B']){
  for(const key of ['NUM20','NUM21','NUM9','NUM26']){
   calls.clear();await go('?v='+v+'&chapter='+key);await ev(async()=>Promise.all([...document.images].map(i=>i.decode())));await p.waitForLoadState('load')
   const files=[...calls].filter(p=>p.endsWith('webp')||p.endsWith('svg')).sort()
   assert(!calls.has('desk.js'));assert(![...calls].some(q=>q.startsWith('books/')||q.startsWith('ui/')))
   const out={v,key,files}
   if(!online)out.artBytes=files.reduce((x,name)=>x+fs.statSync(__dirname+'/../'+name).size,0)
   metrics.push(out)
   if(key==='NUM20'){
    const color=await ev(()=>getComputedStyle(document.querySelector('.artBox img')).filter)
    await tap('settings');await tap('sim');await tap('light');assert.equal(await ev(()=>getComputedStyle(document.querySelector('.artBox img')).filter),color)
    await tap('settings');await tap('sim');await tap('light')
    await tap('traveler');assert((await l('#panel').innerText()).includes('稱號'));await tap('close')
    await tap('gear');assert.equal(await l('#heading').innerText(),'我的衣櫃');await tap('close')
    await tap('progress');await tap('awards');assert((await l('#panel').innerText()).includes('完卷稱號'));await tap('close')
   }
  }
  await go('?v='+v+'&day=30');await tap('start');await wait('.jr-quote')
  await l('.jr-proceed').tap();await tap('choice:C');await tap('confirm');await tap('reflect');await tap('finish')
  if(await l('.ceremony').count())await tap('close')
  await tap('home');await wait('[data-do="pick:NUM21"][aria-pressed=true]');await snap(v+'-one')
  assert.equal(await ev(()=>days()),31)
  await tap('settings');await tap('sim');await tap('advance');await snap(v+'-next')
  assert.equal(await ev(()=>today()),'NUM22')
  await tap('settings');await tap('sim');await tap('sample:NUM9');await tap('settings');await tap('sim');await tap('simday:7')
  assert.equal(await ev(()=>days()),7)
  console.log(v,'passed')
 }
 fs.writeFileSync(dir+'measure.json',JSON.stringify(metrics,null,2))
}).catch(e=>{console.log(e.stack.slice(0,620));process.exitCode=1})
