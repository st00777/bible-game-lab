const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),url='http://127.0.0.1:7864/'
const {pathToFileURL}=require('url')
module.exports=async({browser,p,shot,act})=>{
const result={timestamp:new Date().toISOString(),chrome:browser.version(),cases:[],network:[],errors:[],overflows:[],seconds:{},rubric:[]}
p.on('pageerror',e=>result.errors.push(e.message));p.on('response',r=>{if(r.status()>=400)result.errors.push(r.status()+' '+r.url())})
p.on('request',r=>{if(r.url().startsWith('http')&&!r.url().startsWith(url)&&!r.url().includes(':7864/'))result.network.push(r.url())})
let tick
const click=async a=>{await p.locator('[data-do="'+a+'"]').first().evaluate(e=>e.click())}
const q=s=>p.locator(s)
const over=async k=>{const n=await p.evaluate(()=>document.body.scrollWidth-innerWidth);if(n>1)result.overflows.push([k,n])}
const scrub=t=>q('#turn').evaluate((el,v)=>{el.value=v;el.dispatchEvent(new Event('input'))},t)
const ready=()=>p.waitForFunction(()=>document.querySelector('#table canvas')&&!document.getElementById('turn').disabled,null,{timeout:12000})
try{
await p.goto(url, {waitUntil:'networkidle'});await shot('home',900)
const phone=await p.context().request.get(url+'phone');assert.equal(phone.status(),200);assert.match(await phone.text(),/qr.svg/);assert.equal((await p.context().request.get(url+'qr.svg')).status(),200)
assert.equal((await p.context().request.get(url+'tools/serve.cjs')).status(),404)
assert.equal((await p.context().request.post(url+'test',{data:'fake'})).status(),405)
result.rubric.push('Read-only root, QR page & blocked POST')
const lan=Object.values(require('node:os').networkInterfaces()).flat().find(i=>i.family==='IPv4'&&!i.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address))?.address;if(lan){await p.goto('http://'+lan+':7864/');await p.waitForSelector('.tile');result.rubric.push('LAN address from host')}
await p.goto(url+'?v=B');await act('go:6');await act('step:1');await act('note');await p.fill('#draft','測試甲');await act('close')
await act('modes');await act('mode:A');await act('note');assert.equal(await q('#draft').inputValue(),'測試甲');await act('saveNote');await act('pin');await act('finish');await act('wear:6');await act('go:9');await act('echo');assert.match(await q('dialog').innerText(),/保護你/);await act('close')
await act('modes');await act('mode:B');await shot('cloud-land',750);await act('discover:0');await shot('rise',2150);await act('discover:0')
assert.equal(await q('.scene').getAttribute('data-point'),'0');await act('finish');await act('go:10');await act('discover:2');await shot('flag',1500);await act('question');await act('answer:1');await act('answer:3');await act('confirm:3');await act('finish');await act('home');await p.reload();await act('journal')
assert.equal(await q('.item .token').count(),3);await shot('restored');await act('notes:6');assert.match(await q('dialog').innerText(),/測試甲/);await act('close')
result.rubric.push('Draft retained through mode switch, equips and recalls, three completions, revision of choice, journal recovery')
for(const [width,height] of [[360,740],[390,844],[430,932],[768,1024],[1360,840]]){
 await p.setViewportSize({width,height})
 await p.goto(url+'?v=A');await over('camp'+width);if(width===390)await shot('home-phone',1000)
 for(const n of [6,9,10]){
 await click('go:'+n);await over(n+'-'+width)
 if(width===360&&n===6)await shot('small',540)
 await click('size');await over(n+'-'+width+'big');await click('size')
 await click('modes');await click('method:fixed');await click('question');await click('answer:3');await click('confirm:3');assert.equal(await q('.response').count(),1);await click('modes');await click('method:passage')
 await click('finish');await over(n+'-'+width+'finish');await click('home')
 }
}
result.rubric.push('5 viewport sizes, normal and large text, P1 alternate question and closure')
await p.emulateMedia({reducedMotion:'reduce'})
await p.setViewportSize({width:390,height:844})
for(const m of ['A','B','C','D'])for(const n of [6,9,10]){
 await p.goto(url+'?v='+m)
 tick=Date.now();await click('go:'+n)
 if(m==='C'||m==='D'){
 await ready();result.seconds[m+n]=(Date.now()-tick)/1000
 if(m==='D'){await click('turn');await p.waitForSelector('.artbox')}
 if(m==='C'){for(let v of [250,680,430,1000,0])await scrub(v);await click('switch')}
 }
 for(let i=0;i<10;i++){await click('view:1');await click('view:0')}
 await click('step:0');await click('finish');assert.equal(await q('.ending').count(),1)
 await over(m+n);await click('home');result.cases.push(m+n)
}
await p.goto(url+'?v=C');await click('go:9');await ready()
for(const engine of ['live','film','still','godot']){
 if(engine!=='live'){await click('engines');await click('engine:'+engine)}
 if(engine==='godot')await p.waitForFunction(()=>document.querySelector('iframe')?.contentWindow?.bookReady,null,{timeout:30000})
 for(let i=0;i<20;i++)await scrub(i%2?175:825)
 await scrub(500);await shot('bench-'+engine,420);await scrub(0)
}
result.rubric.push('Twenty reversals per desk renderer including Godot, chapter IX')
await p.goto(pathToFileURL(path.resolve(__dirname,'../曠野行記-離線版.html')).href+'?v=C')
await p.context().setOffline(true);await click('go:10');await ready();await scrub(445);await shot('offline',450);await click('engines');await click('engine:film');await scrub(220);await click('finish');await click('home')
await p.context().setOffline(false)
result.rubric.push('Standalone file with network disabled, live and precomputed turn')
await p.goto(url+'?v=B');await p.evaluate(()=>localStorage.clear());await p.reload()
await click('go:6');await click('note');await p.fill('#draft','寫入失敗樣本');await p.evaluate(()=>{Storage.prototype.setItem=function(){throw new Error('quota')}});await click('saveNote');assert.equal(await q('#draft').inputValue(),'寫入失敗樣本');assert.match(await q('#status').innerText(),/沒有存入/);result.rubric.push('Quota error leaves text editable')
await p.goto(url+'?v=C');await p.route('**/desk.js',route=>route.abort());await click('go:6');await p.waitForSelector('.retry',{timeout:5000});await click('finish');result.rubric.push('Engine load failure labelled, fallback can finish')
await require('./mobile.cjs')(browser);assert.deepEqual(result.network,[]);assert.deepEqual(result.overflows,[]);assert.deepEqual(result.errors,[]);result.pass=true
}finally{fs.writeFileSync(path.resolve(__dirname,'../checks/accept.json'),JSON.stringify(result,null,2));console.log(JSON.stringify(result));await browser.close()}}

