const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const base=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-seven-days-r4/'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'}),out={online:base.startsWith('https'),created:[]}
 try{
  const p=await b.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
  for(let i=0;i<5;i++)for(const gender of ['m','f','n']){
   await p.goto(base+'?who=new',{waitUntil:'load',timeout:45000})
   const f=p.frames()[1],button=a=>f.locator('[data-do="'+a+'"]')
   await f.locator('#name').fill('合成')
   await button('gender:'+gender).tap()
   assert.equal(await button('gender:'+gender).getAttribute('aria-pressed'),'true')
   await button('create').tap()
   await f.locator('body[data-view="home"]').waitFor({timeout:5000})
   assert.deepEqual(await f.evaluate(()=>[s.gender,s.xp,s.items.length>0,Object.values(worn()).filter(Boolean).length]),[gender,10,true,0])
   out.created.push(gender)
  }
  fs.writeFileSync(path.join(process.env.QA_OUTPUT||'checks','setup.json'),JSON.stringify(out))
  console.log('new player',out.created.length)
 }finally{await b.close()}
})()
