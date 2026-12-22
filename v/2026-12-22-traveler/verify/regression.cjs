require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap,click,sleep})=>{
 const rows=[]
 const record=(topic,step,mode)=>{rows.push({topic,step,mode});fs.writeFileSync(dir+'regression.json',JSON.stringify(rows,null,2))}
 const settle=()=>sleep(190)
 async function quiet(k,where){
  await settle()
  const visible=await ev(()=>[...document.querySelectorAll('.lantern .words,.skipCue,.guidedResult,.readingHint')].filter(e=>e.getClientRects().length).map(e=>e.innerText))
  assert.deepEqual(visible,[],k+' '+where+' '+visible)
  record(k,where,'quiet')
 }
 async function lit(k,n,pattern){
  await wait('.lantern:not(.compact) .words')
  const words=await l('.words').first().innerText();assert.match(words,pattern)
  record(k,n,'cue')
 }
 const close=()=>tap('close')
 async function finish(){
  await tap('finish');await wait('.loot');await settle()
  if(await l('.ceremony').count())await close()
 }
 async function read(check=false){
  await tap('start');await wait('.jr-quote')
  if(check)await quiet('today','第二章閱讀')
  await click('.jr-proceed');await wait('.answer')
  if(check)await quiet('today','第二章情境')
  await tap('choice:D');await tap('confirm');await tap('reflect');await wait('#note')
  if(check)await quiet('today','第二章默想')
  await finish()
 }
 const cues={today:/今天的經文/,art:/場景/,gear:/衣櫃/,people:/人物冊/,path:/旅程/,reward:/讀經感想/}
 const open=async k=>{if(k==='art')await click('.glass');else await tap(k)}
 async function complete(k){
  if(k==='today')await read()
  else if(k==='reward'){await finish();await click('.loot .row')}
  else{
   await open(k)
   if(k==='art')await tap('spot:0')
   if(k==='gear'){await click('[data-slot=hat] summary');await click('[data-slot=hat] .row');await click('#panel [data-do^="wear:"]')}
   if(k==='people'){await click('#panel [data-do^="person:"]');await click('#panel [data-do^="story:"]')}
   if(k==='path')await click('.stop')
  }
  await wait('.guidedResult');record(k,'完成','result')
 }
 for(const k of Object.keys(cues)){
  await go('?guide='+k);await lit(k,'手動指定課程',cues[k])
  await complete(k)
  if(k==='today')await tap('home')
  else await close()
  await quiet(k,'完成後直接返回首頁')
  assert.equal(await ev(()=>!!practiceState),false)
  await tap('intro');await tap('practice:'+k);await lit(k,'完成後重看',cues[k])
  await click('.skipCue');await quiet(k,'重看中略過')
  await tap('pick:NUM21');await quiet(k,'略過後跨章')
  if(['today','reward'].includes(k)){
   await tap('start');await wait('.jr-quote');await quiet(k,'再次閱讀');await click('[data-act=close]')
  }else{await open(k);await quiet(k,'再進同功能');await close()}
  await tap('intro');await tap('practice:'+k);await lit(k,'略過後重看',cues[k])
  await click('.skipCue');await quiet(k,'再次結束')
 }
 await go()
 await tap('start');await wait('.readingHint')
 await lit('today','金句',/金句/)
 await click('.jr-proceed');await tap('choice:B');await tap('confirm')
 await tap('question');await quiet('today','返回已確認的選項')
 await tap('choice:D');await tap('confirm');await tap('reflect')
 await l('#note').fill('試玩用虛構內容');await tap('reply')
 await wait('#replyBox');assert.match(await l('#replyBox').innerText(),/固定範例/)
 await snap('reply-meaning');await l('#note').fill('');await finish()
 await lit('reward','首次出現',/哪一節/);await click('.loot .row');await wait('.guidedResult');await close()
 await quiet('reward','關閉已領裝備');await click('.loot .row');await quiet('reward','再看同一件');await close()
 await tap('home');await quiet('today','完成後首頁')
 await read(true);await quiet('reward','第二章領取');await tap('home');await quiet('today','兩章完成')
 assert.equal(await ev(()=>days()),1)
 await go();await tap('start');await wait('.readingHint');await click('.skipCue');await quiet('today','在金句略過')
 await click('[data-act=close]');await quiet('today','收起回首頁');await tap('pick:NUM21');await read(true);await quiet('reward','已略過仍正常領取')
 await go();await tap('intro');await tap('dismiss');await quiet('all','選單略過全部')
 await open('art');await quiet('art','全部略過後進入章畫');await close()
 for(const k of ['art','gear','people','path']){
  await go('?guide=on&day=7')
  await complete(k)
  if(k==='art')await p.keyboard.press('Escape')
  else await close()
  await quiet(k,'一般試玩完成後回首頁')
  await tap('pick:NUM21');await open(k);await quiet(k,'跨章再訪')
  await close();await quiet(k,'第二次回首頁')
 }
 await go('?guide=on&day=7');await tap('path');await click('.stop');await wait('.guidedResult')
 await tap('back');await quiet('path','上一步回到旅程列表')
 await click('.stop');await quiet('path','再開旅站')
 await go();await tap('start');await wait('.jr-quote');await click('[data-act=close]');await quiet('today','讀到一半收起')
 console.log('PASS',rows.length,rows.filter(r=>r.mode==='quiet').length,'quiet')
}).catch(e=>{console.error(e.stack.slice(0,850));process.exitCode=1})
