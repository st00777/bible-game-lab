const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict')
const site=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-reading-studio-r3-1/'
const out=process.env.QA_OUTPUT||'checks'
fs.mkdirSync(out,{recursive:true})
async function run(fn){
 const b=await chromium.launch({channel:'chrome'}),p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},reducedMotion:'reduce',colorScheme:'light'})
 const errors=[],requests=new Set()
 await p.route('**/*',route=>{
  const url=new URL(route.request().url())
  if(url.origin===new URL(site).origin){requests.add(url.pathname);return route.continue()}
  errors.push(url.href)
  return route.abort()
 })
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 p.setDefaultTimeout(12000)
 try{
  await fn(p,requests)
  assert.deepEqual(errors,[])
  assert(await p.evaluate(()=>!localStorage.length&&!sessionStorage.length))
  console.log('clean',requests.size)
 }finally{await b.close()}
}
function save(name,value){fs.writeFileSync(out+'/'+name+'.json',JSON.stringify(value,null,2)+'\n')}
module.exports={site,out,run:fn=>run(fn).catch(e=>{console.error(e);process.exitCode=1}),save}
