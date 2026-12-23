const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const url='http://127.0.0.1:8079/v/2026-12-23-reading-studio/',out=process.env.QA_OUTPUT
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 p.setDefaultTimeout(6000)
 const get=a=>p.locator('[data-do="'+a+'"]').first(),tap=a=>get(a).tap()
 const runs={},order=['ABC','BCA','CAB','ACB','CBA','BAC']
 try{
 // Warm the browser. Each recorded trial navigates to a clean in-memory visit.
 for(const m of 'ABC'){await p.goto(url+'?mode='+m);await tap('start');await get('question').waitFor()}
 for(const seq of order)for(const m of seq){
  await p.goto(url+'?mode='+m)
  const h=[]
  const measure=async()=>h.push(await p.evaluate(()=>Math.max(0,document.documentElement.scrollHeight-innerHeight)))
  const before=Date.now()
  await tap('start');await get('question').waitFor()
  await measure();await tap('question');await measure()
  await tap('choice:A');await tap('confirm');await measure()
  await tap('reflect');await measure();await tap('example');await tap('submit');await measure()
  await tap('claim')
  if(await p.evaluate(()=>place==='celebrate'))await tap('after:prize')
  await get('survey').waitFor()
  const ms=Date.now()-before
  await measure()
  assert(await p.evaluate(()=>visit.done&&account.prize.bonus))
  ;(runs[m]??=[]).push({ms,overflow:h,pixels:h.reduce((a,b)=>a+b)})
 }
 const median=x=>{const v=x.sort((a,b)=>a-b);return Math.round((v[2]+v[3])/2)}
 const summary=Object.entries(runs).map(([m,r])=>[m,median(r.map(x=>x.ms)),median(r.map(x=>x.pixels)),r[0].overflow])
 console.log(summary)
 fs.writeFileSync(out+'/time.json',JSON.stringify({width:390,height:844,order,summary,runs},null,2))
 }finally{await b.close()}
})()
