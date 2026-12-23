const {chromium}=require('playwright'),fs=require('fs'),assert=require('node:assert/strict')
const url=process.env.SITE||'http://127.0.0.1:8079/v/2026-12-23-reading-studio/',out=process.env.QA_OUTPUT
const report={online:url.startsWith('https'),errors:[],views:[],network:[],blocked:[],storage:false}
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const p=await b.newPage({isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(6000)
 p.on('pageerror',e=>report.errors.push(e.message))
 p.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(new URL(url).origin+'/')||['fetch','xhr','ping'].includes(r.resourceType()))report.network.push(r.resourceType())})
 const get=x=>p.locator('[data-do="'+x+'"]').first(),tap=a=>get(a).tap(),view=a=>p.locator('body[data-view="'+a+'"]').waitFor()
 const snap=async name=>{await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));await p.screenshot({path:out+'/'+name+'.png'})}
 const guard=async()=>{
  const r=await p.evaluate(()=>[place,innerWidth,document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('button,summary,select,a')].filter(x=>{const r=x.getBoundingClientRect();return r.height&&(r.height<43.9||r.width<43.9||r.left<-.5||r.right>innerWidth+.5)}).map(x=>x.dataset.do||x.tagName)])
  assert(r[2]<1&&!r[3].length,JSON.stringify(r));report.views.push(r.slice(0,2))
 }
 try{
 for(const [width,height,k] of [[320,568,'NUM10'],[360,740,'NUM26'],[390,844,'LEV19'],[568,320,'ROM12'],[844,390,'NUM10'],[1280,800,'NUM10']]){
  await p.setViewportSize({width,height});await p.goto(url+'?size=lg&chapter='+k);await view('home');await guard()
  await snap('home'+width)
  await tap('start');await view('read');await guard()
  if(k==='NUM10'){await tap('zoom:0');assert.equal(await get('zoom:0').getAttribute('aria-expanded'),'true');await tap('zoom:0')}
  await tap(k==='NUM10'?'sound:1':'study:1');await guard()
  if(k!=='NUM10')await snap('interactive'+k)
  await p.locator('#extras summary').first().tap()
  assert(await p.locator('#extras details[open] p').first().isVisible())
  await tap('mark');await tap('question');await tap('choice:B');await tap('choice:D');await guard()
  await tap('confirm');await tap('read');await tap('question')
  assert.equal(await p.evaluate(()=>run.choice),'D');assert.equal(await get('choice:A').count(),0)
  await tap('reflect');await guard();await p.locator('#note').fill('synthetic-private')
  await tap('help');await p.locator('#careLine').waitFor()
  assert(await p.evaluate(()=>{const a=document.querySelector('#careLine').getBoundingClientRect();return a.bottom<innerHeight&&a.top>0}))
  await tap('close');assert.equal(await p.locator('#note').inputValue(),'synthetic-private')
  await tap('prefs');await tap('set:night');await tap('back')
  assert.equal(await p.locator('#note').inputValue(),'synthetic-private')
  await p.locator('#note').fill('');await tap('submit');await tap('claim')
  if(await p.evaluate(()=>place==='celebrate'))await tap('after:prize')
  await guard();assert.deepEqual(await p.evaluate(()=>[days(),s.xp,account.prize.loot.length]),[1,45,1])
  await tap('survey');await guard();await tap('results');await guard()
  assert.deepEqual(await p.evaluate(()=>[localStorage.length,sessionStorage.length]),[0,0])
 }
 report.storage=true
 await p.route('**/*',r=>r.request().resourceType()==='image'?r.abort():r.continue())
 await p.goto(url+'?ai=off');await view('home')
 await tap('start');await view('read');await tap('question');await tap('choice:C');await tap('confirm');await tap('reflect')
 await tap('example');await tap('submit');assert(await p.evaluate(()=>run.fail));await tap('claim');assert(await p.evaluate(()=>!!account.prize))
 report.blocked.push('art','AI')
 await p.goto(url);await tap('prefs');await tap('set:text');await tap('back');await tap('start');await view('read')
 assert.equal(await p.locator('main img').count(),0);await tap('sound:1');report.blocked.push('text')
 await p.unroute('**/*')
 await p.route('**/books/NUM.js',r=>r.abort());await p.goto(url);await tap('start');await get('start').waitFor()
 assert(await p.locator('.verse').count());await p.unroute('**/books/NUM.js');await tap('start');await view('read')
 report.blocked.push('book-retry')
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.network,[])
 fs.writeFileSync(out+'/layout.json',JSON.stringify(report,null,2));console.log(report.views.length,report.blocked)
 }catch(e){console.error(e.message.slice(0,240),e.stack.split('\n').filter(x=>x.includes('.cjs')).slice(-2));await snap('failure2');process.exitCode=1}
 finally{await b.close()}
})()
