const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
module.exports=async browser=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
 const p=await ctx.newPage(),cdp=await ctx.newCDPSession(p)
 const m={device:'Chrome touch emulation · 390x844 DPR 2 · not a physical phone',network:'10 Mbps down, 5 Mbps up, 80 ms latency',open:[],errors:[]}
 p.on('pageerror',e=>m.errors.push(e.message))
 await cdp.send('Network.enable');await cdp.send('Network.clearBrowserCache')
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:80,downloadThroughput:1250000,uploadThroughput:625000,connectionType:'cellular4g'})
 const hit=s=>p.locator('[data-do="'+s+'"]').first().tap({timeout:9000})
 const waitDesk=async()=>{await p.waitForFunction(()=>document.querySelector('#table canvas')&&!document.getElementById('turn').disabled,null,{timeout:14000})}
 const t=()=>Date.now()
 try{
 for(let i=0;i<3;i++){
 const st=t();await p.goto('http://127.0.0.1:7864/?v=C',{waitUntil:'domcontentloaded'})
 await p.locator('.hero').evaluate(el=>el.decode());const home=t()-st
 const enter=t();await hit('go:6');await p.locator('.scripture').waitFor();const verse=t()-enter;await waitDesk()
 m.open.push({cache:i?'repeat':'cold',homeImageMs:home,verseAfterTapMs:verse,deskAfterTapMs:t()-enter,bytes:await p.evaluate(()=>performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)+performance.getEntriesByType('navigation')[0].transferSize)})
 }
 m.gpu=await p.evaluate(()=>{const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unavailable'})
 const vp=await p.locator('#table').boundingBox()
 async function touch(type,x){await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:vp.x+vp.width*x,y:vp.y+vp.height*.54}]})}
 await touch('touchStart',.8);await touch('touchMove',.37);await touch('touchMove',.26)
 let a=await p.locator('#turn').inputValue();await touch('touchMove',.61);await touch('touchEnd');let b=await p.locator('#turn').inputValue()
 m.drag=[a,b];assert(+a>+b&&+b>0)
 m.frames=await p.evaluate(async()=>{let d=[],t=performance.now(),s=document.querySelector('#turn');for(let i=0;i<46;i++){await new Promise(requestAnimationFrame);let j=performance.now();if(i>4)d.push(j-t);t=j;s.value=(i%21)*50;s.dispatchEvent(new Event('input'))}d.sort((x,y)=>x-y);return {samples:d.length,p50ms:+d[20].toFixed(1),p95ms:+d[38].toFixed(1)}})
 await hit('modes');await hit('mode:B');await hit('home');await hit('go:9');await hit('discover:0');await p.waitForTimeout(2100);assert.equal(await p.locator('.scene').getAttribute('data-point'),'1')
 await hit('finish');await hit('wear:9');await hit('go:10');await hit('question');await hit('answer:2');await hit('confirm:2');await hit('note');await p.fill('#draft','虛構練習');await hit('saveNote');await hit('finish')
 assert.equal(await p.locator('.ending').count(),1);m.pass=true
 }finally{fs.writeFileSync(path.resolve(__dirname,'../checks/mobile.json'),JSON.stringify(m,null,2));console.log(m);await ctx.close()}
}
