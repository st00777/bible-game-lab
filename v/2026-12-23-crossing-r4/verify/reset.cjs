const {chromium}=require('playwright'),assert=require('node:assert/strict')
const url=(process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-crossing-r4/')+'journey.html'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const t=async (...xs)=>{for(const k of xs)await p.locator('[data-do="'+k+'"]').first().tap()}
 await p.goto(url+'?who=visitor')
 const guest=()=>p.evaluate(()=>[s.name,s.gender,s.body,account.unlocks])
 await p.evaluate(()=>{s.body='🧥';account.unlocks.first_share='2026-12-23'})
 const before=await guest()
 await t('settings','reset','askReset:progress','resetNow:progress')
 assert.deepEqual(await guest(),before)
 assert.deepEqual(await p.evaluate(()=>[days(),s.items.length,s.level]),[0,0,1])
 await t('login','signIn:E','switchHome','dismiss','settings','size:lg','ask:off','profile')
 await p.selectOption('#field-group','青草地小組')
 await t('keepProfile','reset','askReset:all')
 const member=()=>p.evaluate(()=>[who,account.member,s,account.stats,account.notes,profiles.get(who)])
 const original=await member()
 await t('resetNow:all')
 assert.deepEqual(await member(),original)
 assert.deepEqual(await p.evaluate(()=>[settings.size,appointment().ask]),['md',true])
 for(const day of [1,2]){
  await p.goto(url+'?who=guest&day='+day)
  await t('direct','question')
  assert(await p.evaluate(()=>{
   run.confirmed=true
   const initial=JSON.stringify(s)
   if(finalize()!==null)return false
   response()
   return !run.confirmed&&['question','interact'].includes(place)&&JSON.stringify(s)===initial
  }))
 }
 assert.deepEqual(errors,[])
 console.log('OK guest / member / no answer cannot claim')
 }finally{await b.close()}
})()
