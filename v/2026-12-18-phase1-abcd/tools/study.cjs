const fs=require('fs'),assert=require('node:assert/strict'),url='http://127.0.0.1:7864/'
module.exports=async({p,shot,act,browser})=>{
let errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))})
p.on('requestfailed',r=>{if(!r.url().includes('blob:'))console.log('failed',r.url().slice(-50))})
try{
await p.goto(url+'?v=C');await act('go:6')
await p.waitForSelector('#table canvas',{timeout:8000});await shot('live',400)
const scrub=t=>p.locator('#turn').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},t)
await scrub(441);await shot('live-turn',180)
await act('engines');await act('engine:film');await scrub(789);await shot('film',220)
await act('engines');await act('engine:godot')
let ok=true
try{await p.waitForFunction(()=>document.querySelector('iframe')?.contentWindow?.bookReady,null,{timeout:16500})}catch{ok=false}
await shot('godot',550);console.log('Godot',ok);if(ok){await scrub(0);await shot('godot-open',400);await scrub(490);await shot('godot-turn',500);await scrub(1000);await shot('godot-close',500)}
await act('modes');await act('mode:B');await act('view:1');await shot('near',1350)
await act('home');await act('go:9');await act('step:1');await shot('moving',1350)
await act('home');await act('go:10');await act('step:2');await shot('path',1350)
await act('question');await act('answer:2');await act('confirm:2');await act('note');await p.fill('textarea','範例甲 · 停在山腳');await act('saveNote');await act('finish');await shot('finish',850)
await act('wear:10');await act('journal');await shot('wear');await act('close');await act('home');await act('modes');await act('mode:D');await p.setViewportSize({width:390,height:844});await act('go:6');await p.waitForSelector('canvas');await shot('phone-live',750);await act('turn');await shot('phone-after',1300);console.log('D entered',await p.locator('.artbox').count())
await p.reload();await act('journal');await act('notes:10');assert.match(await p.locator('.entry').innerText(),/範例甲/)
console.log('Notes restored.');console.log('Errors:',errors.slice(0,6))
}finally{await browser.close()}}

