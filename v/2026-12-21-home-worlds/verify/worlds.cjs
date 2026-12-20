require('./common.cjs')(async({go,snap,tap,wait,ev,l,click,width,p,sleep,assert,online,dir,fs,calls})=>{
 const report={pictures:[],desk:[],modes:[],isolation:{}}
 const close=()=>tap('close'),leave=()=>click('[data-act=close]')
 const check=async n=>{
  const issues=await ev(()=>{
   const el=modal.open?modal:document.body
   const trouble=[...el.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&(r.width<43.9||r.height<43.9||r.left<-.5||r.right>innerWidth+.5)}).map(b=>b.dataset.do)
   if(document.documentElement.scrollWidth>innerWidth)trouble.push('overflow')
   return trouble
  })
  assert.deepEqual(issues,[],n+' '+issues)
 }
 for(const v of ['B','A']){
  for(const key of ['NUM20','NUM21','NUM9','NUM26']){
   await go('?v='+v+'&chapter='+key+'&day=30')
   await snap(v+'-'+key);await check(v+key)
   const source=await ev(()=>document.querySelector('.artBox img').getAttribute('src'))
   await tap('painting:'+key);await snap(v+'-full'+key);await check('zoom-'+key)
   assert.equal(await ev(()=>document.querySelector('#panel .artBox img').getAttribute('src')),source)
   if(key==='NUM20'){await tap('focus:NUM21');await wait('[data-do="paintRead:NUM21"]');await tap('focus:NUM20')}
   await tap('paintRead:'+key);await wait('.jr-quote');assert.equal(await ev(()=>c.n),key);await leave()
   report.pictures.push({v,key,source})
  }
  await go('?v='+v+'&day=30')
  await tap('pick:NUM21');await wait('[data-do="painting:NUM21"]');await tap('variant:'+(v==='A'?'B':'A'))
  assert.deepEqual(await ev(()=>[chosen,days(),today(),settings.pace]),['NUM21',30,'NUM20','read'])
  await tap('variant:'+v)
  await tap('sim');await tap('sample:NUM9');await wait('[data-do="painting:NUM9"]')
  await tap('sim');await tap('sample:NUM26');await wait('[data-do="painting:NUM26"]')
  await tap('sim');await tap('sample:NUM20');await tap('pace:fast');await tap('start');await wait('.turning');await wait('.jr-quote');await leave()
  assert(!calls.has('desk.js'))
  await tap('pace:full')
  if(v==='B'){
   await p.touchscreen.tap(59,331);await wait('dialog[open]');assert.equal(await l('#heading').innerText(),'旅人與行囊');await close()
   await tap('start');await wait('#desk[data-engine=folio]');await snap('folio');await check('folio')
   const x=await l('.folio').boundingBox();await p.mouse.move(x.x+x.width*.91,x.y+x.height*.42);await p.mouse.down()
   await p.mouse.move(x.x+x.width*.66,x.y+x.height*.42,{steps:14});await p.mouse.up()
   assert((await l('#scrub').inputValue())>200);await snap('fold');await tap('undo');await sleep(950);assert.equal(await l('#scrub').inputValue(),'0')
   await tap('turn');await wait('.jr-quote');await leave();assert(!calls.has('desk.js'))
   await p.emulateMedia({reducedMotion:'reduce'});await tap('start');await wait('.jr-quote');await leave();await p.emulateMedia({reducedMotion:'no-preference'})
   report.isolation.B='no engine during any pace'
  }else{
   await tap('pace:read');await tap('base');await wait('#desk[data-engine=live]');await check('desk')
   for(const [label,x,y] of [['notes',102,222],['bless',22,292],['progress',118,386],['painting:NUM20',285,393],['traveler',286,256]]){
    await p.touchscreen.tap(x,y);await sleep(140)
    const result=await ev(()=>route.at(-1))
    assert.equal(result,label,'desk '+label+' '+result);report.desk.push({label,x,y});await close()
   }
   await tap('readnow');await wait('.jr-quote');await leave()
  }
  for(const w of [320,360,390]){
   await width(w,w===320?568:w===360?740:844)
   await go('?v='+v+'&size=lg&day=30&pace=full&chapter=NUM9')
   await tap('start');await wait('#desk[data-engine='+(v==='A'?'live':'folio')+']')
   await check(v+' full '+w);if(w===360)await snap(v+'-cloudBook')
   await tap('readnow');await wait('.jr-cloud');await leave()
   await tap('painting:NUM9');await check(v+' zoom '+w);await close()
  }
  await width(390,844);report.modes.push(v);console.log('validated',v)
 }
 if(!online){
  await p.route('**/num20-rock.webp',r=>r.abort())
  await go('?v=B&pace=full');await tap('start');await wait('#desk[data-engine=leaf]');await tap('readnow');await wait('.jr-quote');await leave()
 }
 fs.writeFileSync(dir+'worlds.json',JSON.stringify(report,null,2))
}).catch(e=>{console.log(e.stack.slice(0,620));process.exitCode=1})
