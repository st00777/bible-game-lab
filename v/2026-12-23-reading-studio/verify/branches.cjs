const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const site=process.env.SITE||'http://127.0.0.1:8079/v/2026-12-23-reading-studio/',out=process.env.QA_OUTPUT
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 const results={online:site.startsWith('https'),branches:0,letters:{},errors:[]}
 p.on('pageerror',e=>results.errors.push(e.message))
 try{
 for(const choice of 'ABCD'){
  await p.goto(site)
  await p.locator('[data-do=start]').waitFor({timeout:8000})
  results.letters[choice]=await p.evaluate(async letter=>{
   const click=a=>{const el=document.querySelector('[data-do="'+a+'"]');if(!el||el.disabled)throw Error(place+' missing '+a);el.click()}
   const words=sel=>[...document.querySelectorAll(sel)].map(el=>el.textContent.replace(/\s+/gu,'')).join('')
   const totals=[]
   for(const k of Object.keys(library))for(const m of 'ABC'){
    select(k,m)
    if(days()!==0||run.note)throw Error('leak')
    await openRead()
    const add=(t)=>[...t].length
    let n=add(words('.page>p,.page>figure figcaption,.page>.opera,.page>.caravan,.page>.caravan+.fine,.page>.focus,.page>.verse'))
    click('question');n+=add(words('.page>p,.page>h2,.answer span'))
    click('choice:'+letter);click('confirm');n+=add(words('.page>p'))
    click('reflect');n+=add(words('.page>h1,.lines'))
    click('example');click('submit');n+=add(words('.focus p'))
    click('claim');if(place==='celebrate')click('after:prize')
    n+=add(words('.closeNote,.loot h3,.page>.fine'))
    if(letter==='A'&&n!==measured[k]['ABC'.indexOf(m)].total)throw Error(k+m+' stale count')
    if(days()!==1||s.xp!==45||account.prize.loot.length!==2||run.note||finalize()!==null)throw Error(k+m+' reward')
    totals.push(n)
   }
   return totals
  },choice)
  results.branches+=results.letters[choice].length
 }
 assert.deepEqual(results.errors,[])
 for(const a of Object.values(results.letters))for(let i=0;i<a.length;i+=3){assert.equal(a[i],a[i+1]);assert(a[i]>a[i+2])}
 await p.goto(site+'checks/')
 for(const width of [320,390,844,1280]){
  await p.setViewportSize({width,height:740})
  await p.locator('#review details').first().waitFor({state:'attached',timeout:4000})
  assert(await p.evaluate(()=>{document.querySelectorAll('details').forEach(e=>e.open=true);return document.documentElement.scrollWidth===innerWidth}))
 }
 fs.writeFileSync(out+'/branches.json',JSON.stringify(results,null,2));console.log(results.branches,'branches')
 }finally{await b.close()}
})()
