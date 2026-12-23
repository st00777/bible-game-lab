const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs')
const site=process.env.SITE||'http://127.0.0.1:8079/v/2026-12-23-reading-studio/',out=process.env.QA_OUTPUT
if(!out)throw Error('Need QA_OUTPUT outside site')
const report={online:site.startsWith('https'),rows:{},errors:[],outside:[]}
const clean=str=>str.replace(/\s+/gu,'')
function repeat(pages){
 let seen=[],n=0
 for(const p of pages){
  const indices=new Set()
  for(let i=0;i<=p.length-6;i++)if(seen.some(prev=>prev.includes(p.slice(i,i+6))))for(let j=0;j<6;j++)indices.add(i+j)
  n+=indices.size;seen.push(p)
 }
 return n
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 const ctx=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const p=await ctx.newPage()
 p.setDefaultTimeout(6500)
 p.on('pageerror',e=>{report.errors.push(e.message);console.error(e.message.slice(0,130))})
 p.on('request',r=>{if(r.method()!=='GET'||!r.url().startsWith(new URL(site).origin+'/'))report.outside.push(r.resourceType())})
 p.on('response',r=>{if(r.status()>=400)report.errors.push(r.url().split('/').at(-1))})
 const get=a=>p.locator('[data-do="'+a+'"]').first(),tap=a=>get(a).tap(),view=a=>p.locator('body[data-view="'+a+'"]').waitFor()
 const snap=async name=>{await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode().catch(()=>{}))));await p.screenshot({path:out+'/'+name+'.png'})}
 try{
 for(const k of process.argv.slice(2)){
  const rows=report.rows[k]=[]
  await p.goto(site+'?mode=A&chapter='+k)
  let baseline
  for(const m of 'ABC'){
   const parts=[]
   const take=async sel=>parts.push(clean((await p.locator(sel).allTextContents()).join('')))
   if(m!=='A')await tap('mode:'+m)
   await view('home')
   if(m==='C')await snap(k)
   const start=Date.now()
   await tap('start');await view('read')
   await take('.page>p,.page>figure figcaption,.page>.opera,.page>.caravan,.page>.caravan+.fine,.page>.focus,.page>.verse,.page>.atlas')
   if(m==='C'){
    assert(await p.locator('#extras details').count()>=2)
    if(k==='NUM10'){
     await tap('sound:1');assert((await p.locator('#signal').innerText()).includes('南營'));await tap('sound:0')
     await snap('horns')
    }
   }
   await tap('question');await view('question');await take('.page>p,.page>h2,.answer span')
   await tap('choice:A');await tap('confirm');await view('response');await take('.page>p')
   await tap('reflect');await take('.page>h1,.lines');await tap('example');await tap('submit');await view('reply');await take('.focus p')
   await tap('claim');assert.equal(await p.evaluate(()=>place),'celebrate');await tap('after:prize')
   await view('prize');const ms=Date.now()-start
   await take('.closeNote,.loot h3,.page>.fine')
   const words=parts.map(x=>[...x].length)
   assert(words.every((n,i)=>i===2||n>0))
   const reward=await p.evaluate(()=>[days(),s.xp,account.prize.loot.map(i=>i.name)])
   assert.deepEqual(reward.slice(0,2),[1,45]);assert.equal(reward[2].length,2)
   if(m==='A')baseline=parts
   if(m==='B')assert.deepEqual(parts,baseline)
   rows.push({mode:m,words,total:words.reduce((a,b)=>a+b),repeat:repeat(parts),ms,reward})
   await p.locator('[data-do^="try:"]').tap();await tap('wear');if(await p.evaluate(()=>place==='celebrate'))await tap('after:trial')
   await tap('prize');await tap('survey')
   for(let i=0;i<3;i++)await tap('test:'+i+':2')
   await tap('check');await tap('results');await view('results')
  }
  console.log(k,rows.map(x=>[x.total,x.repeat,x.ms]))
 }
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.outside,[])
 fs.writeFileSync(out+'/flow.json',JSON.stringify(report,null,2))
 }catch(e){console.error(e.message.slice(0,260),e.stack.split('\n').filter(x=>x.includes('.cjs')).slice(-2));await snap('failure');process.exitCode=1}
 finally{await browser.close()}
})()
