const {chromium}=require('playwright'), assert=require('node:assert/strict'), fs=require('fs');
const origin=process.env.ROOT||'http://127.0.0.1:8073',url=origin+'/v/2026-12-23-crossing-r2/journey.html';
(async()=>{
const browser=await chromium.launch({channel:'chrome'}),ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage();
const log=[],errors=[],outside=[],statuses=[]
await ctx.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():(outside.push(r.request().url()),r.abort()))
p.on('pageerror',e=>errors.push(e.message));p.on('console',e=>{if(e.type()==='error')errors.push(e.text())})
p.on('response',r=>{if(r.status()>=400)statuses.push([r.status(),r.url()])})
p.setDefaultTimeout(2900)
const at=a=>p.locator('[data-do="'+a+'"]').first(),tap=async a=>{await at(a).tap();await p.waitForTimeout(45);log.push(a)},body=()=>p.locator('body').innerText(),snap=async name=>{if(!process.env.ROOT)await p.screenshot({path:'checks/flow-'+name+'.jpg',type:'jpeg',quality:88})}, check=async x=>assert.match(await body(),x),help=async()=>{await tap('help');await check(/急需有人陪/);await tap('close')};
try{
 await p.goto(url);await help();await tap('who:new');await help();await p.locator('#name').fill('測試小米');await tap('gender:m');await check(/先知的斗篷、屬靈的寶劍/);await tap('create');await snap('new');await check(/首次靈修/);assert.doesNotMatch(await body(),/畫面換新/);
 await tap('startTour');await check(/從今天的經文開始/);await tap('direct');await at('question').waitFor();const verse=await p.locator('.verse').innerText(),href=await at('external').getAttribute('href');assert.match(href,/bible\.com/i);assert.match(verse,/14/);log.push(href);await tap('mark');await check(/15 XP/);await snap('read');
 await tap('question');if(await p.locator('[data-do^="sort:"]').count()){
 const keys=await p.locator('[data-do^="sort:"]').evaluateAll(els=>els.map(el=>el.dataset.do));for(const k of keys)await tap(k);await tap('compare')
 }else if(await at('skip').count())await tap('skip');else {await tap('choice:A');await tap('confirm')}
 await tap('reflect');const note='（虛構）小熊早晨到河邊散步。';await p.locator('#note').fill(note);await help();assert.equal(await p.locator('#note').inputValue(),note);
 await tap('settings');await tap('size:lg');await tap('back');assert.equal(await p.locator('#note').inputValue(),note);await tap('submit');await check(/AI 陪伴 · 模擬/);await tap('claim');
 if(await at('after:prize').count())await tap('after:prize');await check(/累積 1 天/);assert.equal(await p.locator('.loot').count(),2);await snap('reward');await tap('home');await check(/已完成/);await tap('traveler');await tap('closet');await check(/累積靈修三天/);await tap('home');await tap('welcome');await tap('switchHome');assert.equal(await p.locator('#tourSheet').count(),0);await check(/已完成/);
 await tap('players');await tap('who:E');await tap('switchHome');await check(/走過的路都帶過來了/);await tap('dismiss');await tap('calendar');await check(/月曆與補讀/);await tap('pickDate:2026-12-31');await check(/民數記|民 18/);await snap('calendar');
 await tap('home');await tap('traveler');await tap('awards');await check(/我的成就/);await tap('home');await tap('history');await tap('diary');await tap('entry:ROM2');await check(/我的默想/);await snap('diary');
 await tap('home');await tap('week');await tap('day:3');await tap('choose:NUM21');await tap('direct');await tap('question');if(await at('choice:A').count()){assert.equal(await p.locator('.options .answer').count(),4);await tap('choice:A');await tap('choice:B');await tap('confirm');await at('reflect').waitFor()}
 await p.reload();await tap('players');await tap('who:E');await tap('switchHome');assert.equal(await p.locator('#tourSheet').count(),0);await check(/旅程回顧/);
 assert.deepEqual([errors,statuses,outside],[[],[],[]]);console.log('PASS',log.join('/'))
}catch(e){await snap('error');console.log('FAILED',e.message,log.join('/'),(await body()).slice(0,250));process.exitCode=1}
finally{console.log({errors,statuses,outside});if(!process.env.ROOT)fs.writeFileSync('checks/flow.json',JSON.stringify({log,errors,statuses,outside}));await browser.close()}
})()
