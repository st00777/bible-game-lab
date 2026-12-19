const path=require('node:path')
module.exports=async({browser,p,act,shot})=>{try{
 const base=p.url(),dest=name=>path.resolve(__dirname,'../checks/'+name+'.jpg')
 const snap=async(pg,n,ms=570)=>{await pg.waitForTimeout(ms);await pg.screenshot({path:dest(n),quality:90})}
 await shot('camp');await act('begin');await p.waitForSelector('#desk[data-engine=live]',{timeout:6000});await shot('desk');await act('turn');await p.waitForSelector('#page');await shot('six')
 await act('bless:1');await act('finish');await act('equip:6');await p.goto(base+'?chapter=10&pace=fast');await p.waitForSelector('.hike:not(:disabled)',{timeout:6500})
 await shot('ten');await act('journey');await shot('walking',1600);await act('walkpause')
 for(const t of [0,.053,.124,.27,.41,.57,.71,.86,1]){
  await p.evaluate(t=>caravan.show(t,true),t)
  await p.locator('.canvas').screenshot({path:dest('stride'+Math.round(100*t)),quality:92})
 }
 const m=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2});m.setDefaultTimeout(6000);m.on('pageerror',e=>console.log('ERROR',e.message))
 const tap=a=>m.locator('[data-act="'+a+'"]').first().tap()
 await m.goto(base);await snap(m,'mHome',750)
 for(const n of [6,9,10,13]){
  await m.goto(base+'?chapter='+n+'&pace=fast');await m.waitForSelector('#page');await snap(m,'m'+n)
  if(n===6){await tap('bless:2');await tap('finish');await tap('equip:6')}
  if(n===9){await tap('look:2');await snap(m,'mNight',1200);await tap('mark:2')}
  if(n===10){await tap('echo:9');await snap(m,'mBack');await tap('dismiss');await tap('journey');await snap(m,'mWalking',2200);await tap('walkpause');await tap('journal');await snap(m,'mJournal')}
 }
}finally{await browser.close()}}
