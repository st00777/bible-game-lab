const {chromium}=require('playwright')
const fs=require('fs'),assert=require('node:assert/strict')
const online=process.argv.includes('online'),base=online?'https://st00777.github.io/bible-game-lab/v/2026-12-21-home-journey/':'http://127.0.0.1:7995/',dir=fs.mkdtempSync(require('path').join(require('os').tmpdir(),'journey-check-'))+(online?'/online/':'/local/')
fs.mkdirSync(dir,{recursive:true})
module.exports=async run=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-background-networking','--enable-unsafe-swiftshader']})
 const errors=[],calls=new Set()
 try{
 const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true})
 await ctx.route('**/*',async r=>{
  const req=r.request(),url=req.url()
  if(!url.startsWith(base)||req.method()!=='GET'){errors.push('network '+url);return r.abort()}
  calls.add(url.slice(base.length).split('?')[0])
  await r.continue()
 })
 const p=await ctx.newPage();p.setDefaultTimeout(online?14000:5200)
 p.on('pageerror',e=>{errors.push(e.message);console.log('pageerror',e.stack?.slice(0,285))})
 p.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){errors.push(m.text().slice(0,120));console.log('err',m.text().slice(0,120))}})
 let f
 const l=sel=>f.locator(sel),click=sel=>l(sel).first().tap(),tap=async a=>click((await l("dialog[open]").count()?"#panel ":"")+'[data-do="'+a+'"]'),wait=sel=>l(sel).first().waitFor(),ev=(fn,arg)=>f.evaluate(fn,arg),sleep=t=>p.waitForTimeout(t),width=(w,h)=>p.setViewportSize({width:w,height:h})
 async function go(q=''){const r=await p.goto(base+q,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200);await p.locator('iframe').waitFor();f=p.frames()[1];await wait('.begin')}
 async function snap(name){await ev(async()=>{await Promise.all(Array.from(document.images).map(i=>i.decode().catch(()=>{})));await document.fonts.ready});await sleep(120);await p.screenshot({path:dir+name+'.png'})}
 await run({ctx,p,base,dir,online,assert,fs,l,click,tap,wait,ev,sleep,width,go,snap,errors,calls})
 assert.deepEqual(errors,[])
 }finally{await b.close()}
}
