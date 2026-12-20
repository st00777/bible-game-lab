require('./common.cjs')(async({go,wait,snap,tap,ev,l,click,p,assert,width,dir,fs,online,calls,sleep})=>{
 const out={screens:[],metrics:[]}
 async function check(name){
  await snap(name)
  const issues=await ev(()=>{
   let arr=[]
   if(document.documentElement.scrollWidth>innerWidth+1)arr.push('overflow')
   for(const el of (modal.open?modal:document).querySelectorAll('button')){
    const r=el.getBoundingClientRect()
    if(!r.width)continue
    if(r.width<43.8||r.height<43.8||r.x<-.5||r.right>innerWidth+1)arr.push(el.dataset.do+' '+[r.width,r.height,r.x].map(Math.round).join('x'))
   }
   return arr
  })
  if(issues.length)console.log('layout',name,issues.slice(0,4))
  out.screens.push({name,issues})
 }
 for(const v of ['A','B']){
  for(const night of [false,true]){
   const time=night?'night':'day'
   await go('?v='+v+'&day=30&light='+time)
   for (const [w,h] of [[360,740],[390,844]]){
    await width(w,h)
    for (const size of ['sm','md','lg']){
     await ev(id=>{settings.size=id;size()},size)
     await check([v,time,w,size].join('-'))
    }
   }
   if(night){
    await tap('start');await wait('.jr-night');await check(v+'-night-read');await click('[data-act=close]')
   }
  }
  await width(390,844)
  for (const id of ['first','7','30','return','done','all','volume']){
   await go('?v='+v+'&day='+id+'&as='+(id==='first'?'guest':'member'))
   await check(v+'-state-'+id)
   if(id==='first'||id==='30'){
    await tap('settings');await tap('account');await check(v+'-account-'+id);await tap('close')
   }
   if(id==='first'){await tap('gear');await check(v+'-locked');await tap('close')}
   if(id==='all'){
    assert.deepEqual(await ev(()=>[completed().length,days(),booksDone()]),[315,290,27])
    await tap('traveler');await check(v+'-fullgear');await tap('close')
   }
   if(id==='return'){await tap('progress');await check(v+'-returned');await tap('close')}
   if(id==='volume'){
    await tap('start');await wait('.jr-proceed');await click('.jr-proceed');await tap('choice:A');await tap('confirm');await tap('reflect');await tap('finish');await wait('.ceremony');await check(v+'-volume')
    assert.equal(await ev(()=>booksDone()),1);assert(await ev(()=>s.items.some(i=>i.slot==='title')))
   }
  }
  if(!online){
   await p.route(/\.(webp|svg)$/,r=>r.abort())
   await go('?v='+v+'&day=30');await check(v+'-fallback');await tap('start');await wait('.jr-quote');await check(v+'-failedreader')
   await p.unroute(/\.(webp|svg)$/)
  }
  console.log(v,'screens',out.screens.length)
 }
 fs.writeFileSync(dir+'states.json',JSON.stringify(out,null,2));assert.deepEqual(out.screens.filter(x=>x.issues.length).map(x=>x.name),[])
}).catch(e=>{console.log(e.stack.slice(0,360),e.stack.slice(-300));process.exitCode=1})
