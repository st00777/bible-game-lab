require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap,click,sleep,calls,ctx})=>{
 const v=a=>click('#voiceBox [data-do="'+a+'"]'),o=(k,t)=>v('opt:'+k+':'+t),report=[]
 await go();await tap('voice');await snap('voice')
 assert.equal(await l('#voiceBox [aria-pressed=true]').count(),0)
 for(const [key,items] of Object.entries({mood:['平靜','有動力','有點累','經文太難','其他'],identity:['匿名填寫','具名留言'],reply:['我想收到回覆','不用回覆'],category:['靈性感受','遊戲體驗','我的異象','其他']})){
  assert.deepEqual(await l('#voiceBox [data-do^="opt:'+key+':"]').allTextContents(),items);report.push([key,...items])
 }
 for(const [k,val] of [['mood','其他'],['identity','named'],['reply','yes'],['category','我的異象']]){
  await v('voicePreview');assert((await l('#warn').textContent()).includes('請先選擇'));await o(k,val)
 }
 report.push('初始未選，四項依序檢核')
 await l('#message').fill('試'.repeat(310));assert.equal((await l('#message').inputValue()).length,300)
 await v('voicePreview');await snap('guest');await v('anonymous')
 assert.equal(await l('#voiceBox [data-do^="opt:reply:"]:disabled').count(),2)
 assert.equal(await l('[data-do="opt:reply:no"]').getAttribute('aria-pressed'),'true')
 assert.equal((await l('#message').inputValue()).length,300)
 await v('voicePreview');assert.equal(await ev(()=>demoThreads.length),2);await v('voiceClose')
 report.push('訪客具名提示，改匿名鎖定不用回覆，300 字上限、匿名不入列表')
 await tap('voice');await o('mood','平靜');await o('identity','named');await o('reply','yes');await o('category','靈性感受')
 await l('#message').fill('<i>測試</i>');await v('voicePreview');await v('mockMember');await v('voicePreview');await v('inbox');await snap('inbox')
 assert.equal(await l('#voiceBox .inside i').count(),0);await v('thread:1');await snap('thread');assert(!await ev(()=>demoThreads[1].unread))
 await l('#follow').fill('試填');await v('follow:1');assert.equal(await ev(()=>demoThreads[1].lines.length),1)
 await v('inbox');await v('thread:2');assert.equal(await l('#follow').count(),0);await snap('closed');await v('voiceClose')
 report.push('模擬會員具名、未讀轉已讀、跳脫文字、追問、已結案唯讀')
 await go('?as=member');await tap('voice');assert.equal(await ev(()=>demoThreads.length),2)
 report.push('重整清空，訪客與會員入口分開')
 fs.writeFileSync(dir+'feedback.json',JSON.stringify(report,null,2))
 console.log(report.length,'checks')
}).catch(e=>{console.error(e.stack.slice(0,700));process.exitCode=1})
