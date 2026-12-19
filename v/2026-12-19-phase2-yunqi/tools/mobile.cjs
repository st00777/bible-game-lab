const path=require('path')
module.exports=async({p,browser,shot,act})=>{try{
const base=p.url();await act('begin');await p.waitForSelector('#desk[data-engine=live]',{timeout:9000});await shot('desk2')
let phone=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2});phone.setDefaultTimeout(4900)
phone.on('pageerror',e=>console.log(e.message))
const tap=a=>phone.locator('[data-act="'+a+'"]').first().tap(),look=async(n,t=440)=>{await phone.waitForTimeout(t);await phone.screenshot({path:path.resolve(__dirname,'../checks/'+n+'.jpg'),quality:88})}
await phone.goto(base);await look('mhome',750);await tap('tempo');await look('mtempo');await tap('dismiss');await tap('begin');await phone.waitForSelector('#desk[data-engine=live]');await look('mdesk');await tap('turn');await phone.waitForSelector('#page');await look('m6');await tap('bless:2');await tap('look:0');await look('mlight',800);await tap('finish');await look('mend',900);await tap('equip:6');await tap('home');await look('mpin',800)
for(let n of [9,10,13]){await phone.goto(base+'?chapter='+n+'&pace=fast');await phone.waitForSelector('#page');await look('m'+n);await tap('look:2');await look('mf'+n,1200)}
await tap('journal');await look('mjournal');await tap('journal:kit');await look('mkit');await phone.setViewportSize({width:360,height:667});await phone.goto(base);await look('small',670)
}finally{await browser.close()}}
