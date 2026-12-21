require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap,click,sleep,calls,ctx})=>{
 const results={help:[],checks:[],targets:[],screens:[]}
 const check=t=>{results.checks.push(t);console.log(t)}
 const capture=async t=>{await snap(t);results.screens.push(t)}
 const voice='#voiceBox',vt=a=>click(voice+' [data-do="'+a+'"]'),close=()=>tap('close')
 const help='[data-do=voice]:visible,[data-act=feedback]:visible'
 async function probe(name){
  const node=l(help)
  assert.equal(await node.count(),1,name)
  const b=await node.boundingBox()
  assert(b.width>=44&&b.height>=44&&b.y>=-1&&b.y+b.height<=p.viewportSize().height+1,name+JSON.stringify(b))
  const old=await ev(()=>[place,route.join(),s.xp,document.querySelector('#note')?.value,modal.scrollTop,scrollY])
  await p.touchscreen.tap(b.x+b.width/2,b.y+b.height/2);await wait('#message')
  assert.equal(await l(help).count(),0)
  await vt('voiceClose')
  await sleep(105)
  const after=await ev(()=>[place,route.join(),s.xp,document.querySelector('#note')?.value,modal.scrollTop,scrollY])
  assert.deepEqual(after,old,name)
  results.help.push({name,steps:1,visible:1,returned:true,b})
 }
 const noCue=async()=>assert.equal(await l('.cue').count(),0)
 const next=()=>click('[data-act=proceed]')
 await go();await capture('new');await probe('首頁')
 await tap('settings');await capture('settings');await probe('設定');await tap('font');await probe('字級');await close()
 await tap('dismiss');await noCue();await sleep(2700);await capture('skip')
 await tap('painting:NUM20');await noCue();await probe('章畫');await close()
 await tap('start');await wait('.jr-quote');await capture('verse');await probe('閱讀頁首')
 await ev(()=>scrollTo(0,document.body.scrollHeight));await sleep(120);await probe('閱讀頁尾');await capture('reader-end')
 await next();await probe('情境');await tap('choice:A');await tap('choice:B');await tap('confirm');await probe('情境回應')
 await tap('reflect');await probe('默想');await tap('finish');await wait('.ceremony');await probe('成就儀式');await close()
 await noCue();await probe('完成與領裝備');await capture('finish-skip')
 const blank=await ev(()=>[days(),s.xp,s.items.length,!!s.notes.NUM20,!!s.completed.NUM20])
 assert.deepEqual(blank,[1,20,2,false,true])
 await tap('home');await noCue();for(const a of ['gear','people','path']){await tap(a);await noCue();await close()}
 check('略過全部，無教學完成民20，默想留白，初次裝備與累計天數正確')
 await tap('intro');await probe('指南');await capture('index')
 for(const k of ['today','art','reward','gear','people','path']){
  if(!await l('#panel[open]').count())await tap('intro')
  await tap('lesson:'+k);await probe('重看 '+k);await tap('practice:'+k)
  await wait(k==='today'?'.cue':'#panel .cue')
  if(k==='today'){await tap('dismiss');continue}
  await capture('lesson-'+k);await close()
 }
 await tap('intro');await tap('again');await wait('.cue');await tap('start');await wait('.jr-quote');await click('[data-act=close]')
 check('略過後逐項重看六課及重新開啟')
 await go('?guide=reward');await click('.example summary');await capture('sample');assert.deepEqual(await ev(()=>[days(),s.xp,s.items.length]),[0,0,1]);await close()
 await tap('start');await wait('.jr-quote');await next();await tap('choice:C');await tap('confirm');await tap('reflect')
 await l('#note').fill('虛構試寫');await probe('默想草稿');await tap('finish');await wait('.ceremony');await close();await wait('.cue');await capture('loot')
 await click('.paperBody [data-do^="item:"]');await probe('物品出處');await tap('gear');await wait('#panel .cue');await capture('locked');assert.equal(await l('[data-do^="wear:"]').count(),0)
 await close();await tap('home');await tap('path');await probe('旅程回顧');await tap('revisit:NUM20');await probe('重遊');assert(!(await l('#panel').innerText()).includes('虛構試寫'));await tap('note:NUM20');await wait('.private');await probe('單篇手記');await close()
 check('樣品不發獎，首次獎勵可查出處，衣櫃未解鎖，手記主動翻開才顯示')
 await go('?day=7');await tap('traveler');await probe('旅人');await capture('traveler');await close()
 await tap('library');await probe('書卷');await tap('calendar');await probe('日曆');await close()
 await tap('progress');await probe('進度');await tap('awards');await probe('成就');await close()
 await tap('people');await probe('人物冊');await capture('people');await click('#panel [data-do^="person:"]');await probe('人物故事');await capture('person');await close()
 await tap('gear');await probe('衣櫃');await capture('wardrobe')
 await click('#panel details[open] [data-do^="item:"]');const prev=await ev(()=>JSON.stringify(s.equip));await click('#panel [data-do^="wear:"]')
 assert.notEqual(await ev(()=>JSON.stringify(s.equip)),prev);await close()
 await tap('path');await tap('bless');await probe('祝福');await close();await tap('path');await tap('notes');await probe('手記列表');await close()
 check('已解鎖換裝、人物故事、進度、日曆、手記、祝福皆可到達')
 for(const k of ['NUM20','NUM21','NUM9','NUM26']){
  await go('?chapter='+k);await tap('painting:'+k);await capture(k+'-look')
  const count=await l('.point').count();assert.equal(count,k==='NUM26'?3:2)
  for(let i=0;i<count;i++){
   await tap('spot:'+i);assert.equal(await l('.point[aria-pressed=true]').count(),1);assert((await l('.find').innerText()).length>10)
  }
  await capture(k+'-detail');await tap('paintRead:'+k);await wait('.jr-quote');assert.equal(await ev(()=>c.n),k)
 }
 check('四張章畫共九個觀察點，從圖進入同章')
 await go('?pace=full');await tap('start');await wait('#desk[data-engine=folio]');await probe('完整翻頁');await tap('turn');await wait('.jr-quote')
 await go('?pace=fast');await tap('start');await tap('voice');await sleep(850);await vt('voiceClose');await wait('.jr-quote')
 await p.emulateMedia({reducedMotion:'reduce'});await go('?pace=full');await tap('start');await wait('.jr-quote');assert.equal(await l('#desk').count(),0)
 check('完整及快速翻頁中求助、減少動態直讀')
 results.requests=[...calls];fs.writeFileSync(dir+'flows.json',JSON.stringify(results,null,2));console.log(results.help.length)
}).catch(e=>{console.error(e.stack.slice(0,710));process.exitCode=1})
