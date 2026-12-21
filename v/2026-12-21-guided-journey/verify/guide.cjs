require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap,click,sleep,calls,ctx})=>{
 p.setDefaultTimeout(online?26000:4500)
 const results={targets:[],replays:[],help:[],skips:[],issues:[]}
 const stable=async()=>{await ev(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok)))));await sleep(60)}
 const press=async sel=>{const b=await l(sel).first().boundingBox();assert(b,sel);await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await stable()}
 const focus='.lantern:not(.compact) .words b',arrow='.lantern .pointer svg'
 const help='[data-do=voice]:visible,[data-act=feedback]:visible'
 const target='[aria-describedby=instruction]'
 async function probe(name){
  const node=l(help)
  assert.equal(await node.count(),1,name)
  const old=await ev(()=>[place,route.join(),s.xp,$('#note')?.value,modal.scrollTop,scrollY,sessionLesson,guidedResult])
  await press(help);await wait('#message');await stable()
  assert.equal(await l('.lantern').count(),0)
  await press('#voiceBox [data-do=voiceClose]');await stable()
  const after=await ev(()=>[place,route.join(),s.xp,$('#note')?.value,modal.scrollTop,scrollY,sessionLesson,guidedResult])
  if(JSON.stringify(after)!==JSON.stringify(old))results.issues.push([name,'help return',old,after])
  results.help.push(name)
 }
 async function inspect(name,sel,helpTest=true){
  await stable()
  if(!(await l(focus).count())&&sel){await l(sel).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await stable()}
  const r=await ev(()=>{
   const t=currentTarget,card=$('.whisper'),skip=$('.skipCue'),arrow=$('.pointer svg')
   const test=(el)=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
    const hit=document.elementFromPoint(x,y)
    return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),hit:!!(hit&&(el.contains(hit)||hit.contains(el)||hit.closest('button')===el.closest('button')&&!!el.closest('button')))}}
   return {w:innerWidth,tip:$('.words b')?.textContent,hidden:!card||lantern.classList.contains('compact'),target:t?test(t):null,skip:skip&&test(skip),card:card&&test(card),motion:arrow&&getComputedStyle(arrow).animationName,overflow:document.documentElement.scrollWidth-innerWidth}
  })
  results.targets.push({name,...r})
  if(r.hidden||r.overflow>1||!r.skip?.hit||r.skip.h<44||r.skip.w<44||!r.target?.hit||r.card.x<0||r.card.x+r.card.w>r.w+1)results.issues.push([name,r])
  await snap('guide-'+name)
  if(helpTest)await probe(name)
 }
 async function hit(sel){await press(sel||target)}
 await go();await inspect('start','.begin');await hit();await wait('.jr-quote');await stable();await snap('guide-read');await probe('reading')
 await ev(()=>scrollTo(0,document.body.scrollHeight));await inspect('proceed','.jr-proceed');await hit()
 await stable();await snap('guide-neutral')
 assert.equal(await l('.answer[aria-pressed=true]').count(),0)
 assert.equal(await l('.answer[aria-describedby]').count(),0)
 assert(await l('[data-do=confirm]').isDisabled())
 await probe('neutral')
 await tap('choice:B');await inspect('confirm','[data-do=confirm]')
 await tap('choice:D');await stable();assert.equal(await ev(()=>run.choice),'D')
 await hit('[data-do=confirm]');await inspect('respond','[data-do=reflect]');await hit()
 await inspect('finish','[data-do=finish]');await hit();await wait('.ceremony')
 await inspect('milestone','.ceremony .other');await hit()
 await inspect('loot','.loot .row');await hit()
 await wait('.guidedResult');await snap('guide-got');await probe('received')
 assert.deepEqual(await ev(()=>[s.completed.NUM20,days(),s.items.length,s.xp,!!s.notes.NUM20]),['2027-01-01',1,2,20,false])
 await tap('close');await tap('home');const before=await ev(()=>JSON.stringify(s))
 for(const k of ['art','gear','people','path','reward','today']){
  await tap('intro');await wait('.atlas');if(k==='art')await snap('guide-map')
  await tap('practice:'+k);if(k==='reward')await wait('#note')
  if(k==='today'){await inspect('review','.begin');await hit('.skipCue')}
  else{
   await inspect(k,k==='reward'?'#note + p ~ .primary':k==='art'?'.glass':'[data-do='+k+']')
   await hit()
   if(k==='art'){await inspect('spots','.point');await tap('spot:1');assert.equal(await l('.point[aria-pressed=true]').count(),1)}
   if(k==='gear'){
    await inspect('slot','[data-slot] summary');await hit()
    await inspect('piece','details[open] .row');await hit()
    await inspect('wear','[data-do^="wear:"]');await hit()
    if(await l('.ceremony').count())await tap('close')
    assert(await ev(()=>worn().includes(s.items[gearIndex])))
   }
   if(k==='people'){await inspect('person','[data-do^="person:"]');await hit();await inspect('origin','[data-do^="story:"]');await hit()}
   if(k==='path'){await inspect('stop','.stop');await hit()}
   if(k==='reward'){
    if(await l('.ceremony').count())await tap('close')
    await inspect('sample','.loot .row');await hit()
   }
   await wait('.guidedResult');await snap('result-'+k);await probe('end-'+k)
   await tap('exitPractice')
  }
  assert.equal(await ev(()=>JSON.stringify(s)),before);results.replays.push(k)
 }
 await go('?guide=off');await tap('start');await wait('.jr-quote');await click('.jr-proceed');await tap('choice:A');await tap('confirm');await tap('reflect')
 await l('#note').fill('虛構練習文字');await probe('draft');await tap('finish')
 if(await l('.ceremony').count())await tap('close')
 assert.equal(await l('.lantern').count(),0);assert.equal(await ev(()=>s.items.length),3)
 assert.equal(await ev(()=>days()),1)
 await go();await click('.skipCue');await tap('start');await wait('.jr-quote');await click('.jr-proceed');await tap('choice:C');await tap('confirm');await tap('reflect');await tap('finish');await tap('close')
 assert.equal(await l('.lantern').count(),0);assert.equal(await ev(()=>days()),1)
 await p.emulateMedia({reducedMotion:'reduce'})
 for(const k of ['today','art','gear','people','path','reward']){
  await go('?guide='+k+'&size=lg&light=night')
  await stable()
  if(k==='reward')await l('[data-do=finish]').evaluate(el=>el.scrollIntoView({block:'center'}))
  await stable();assert.equal(await l(arrow).evaluate(el=>getComputedStyle(el).animationName),'none')
  await click('.skipCue');await stable()
  assert.deepEqual(await ev(()=>[days(),!!practiceState,guideOn]),[0,false,false])
  results.skips.push(k)
 }
 fs.writeFileSync(dir+'guide.json',JSON.stringify(results,null,2))
 console.log('probes',results.targets.length,results.help.length,'issues',results.issues.length,JSON.stringify(results.issues.slice(0,3)));assert.equal(results.issues.length,0)
}).catch(e=>{console.error(e.stack.slice(0,710));process.exitCode=1})
