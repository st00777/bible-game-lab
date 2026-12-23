const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const target=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-seven-days-r4/',output=process.env.QA_OUTPUT||'checks'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const report={online:target.startsWith('https'),blocked:false,truncated:false,unrelated:false,gallery:[]}
 try{
  for(const blocked of [false,true]){
   const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
   if(blocked)await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Blocked','SecurityError')}}))
   await p.goto(target,{waitUntil:'load',timeout:45000})
   const f=p.frames()[1],click=a=>f.locator('[data-do="'+a+'"]').first().tap({timeout:10000})
   if(blocked){
    await click('save');await click('remember')
    await f.locator('#toast').filter({hasText:'本機儲存不可用'}).waitFor({timeout:3500})
    await click('home');await click('resume')
    await f.locator('#toast').filter({hasText:'本機儲存不可用'}).waitFor({timeout:3500})
    report.blocked=true
   }else{
    await p.evaluate(()=>{localStorage.setItem('test-only-neighbor','intact');localStorage.setItem('jr1:lab.seven.20261223.guest.v4','[7,1,1,10,1,0,0,0,0,0]')})
    await click('resume')
    await f.locator('#toast').filter({hasText:'進度不完整'}).waitFor({timeout:3500})
    assert.deepEqual(await f.evaluate(()=>[day,days(),place]),[0,0,'home'])
    assert.equal(await p.evaluate(()=>localStorage.getItem('test-only-neighbor')),'intact')
    report.truncated=report.unrelated=true
   }
   await click('direct')
   await f.locator('body[data-view="read"]').waitFor()
   await p.close()
  }
  const p=await b.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
  await p.goto(target+'checks/',{waitUntil:'load',timeout:45000})
  for(const width of [320,390,844,1280]){
   await p.setViewportSize({width,height:740})
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   report.gallery.push(width)
  }
  assert.equal(await p.evaluate(async()=>{const list=[...document.images];await Promise.all(list.map(i=>{i.loading='eager';return i.decode()}));return list.length}),30)
  fs.writeFileSync(path.join(output,'storage.json'),JSON.stringify(report,null,2))
  console.log(report)
 }finally{await b.close()}
})()
