const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
module.exports=async({browser,p})=>{
 const base=p.url(),dir=path.resolve(__dirname,'../checks'),passes=[],errors=[],origins=new Set()
 const check=(name,v)=>{assert.ok(v,name);passes.push(name)}
 const config={viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}
 const a=await browser.newContext(config)
 const bind=q=>{
  q.setDefaultTimeout(9800)
  q.on('pageerror',e=>errors.push(e.message))
  q.on('request',r=>{if(/^https?:/.test(r.url()))origins.add(new URL(r.url()).origin)})
 }
 const q=await a.newPage();bind(q)
 const go=(n,v)=>q.goto(base+'?chapter='+n+'&pace='+v,{waitUntil:'domcontentloaded'})
 const tap=k=>q.locator('[data-act="'+k+'"]:visible').first().tap()
 const sleep=ms=>q.waitForTimeout(ms),state=()=>q.evaluate(()=>JSON.parse(localStorage.getItem('wilderness.lab.yunqi.r2.20261219')))
 const read=()=>q.waitForSelector('#page'),saved=async()=>q.evaluate(()=>[c.n,s.blessing,document.activeElement.id,document.querySelector('.verse')?.textContent].join('|'))
 const shot=async(k,delay=520)=>{await sleep(delay);await q.screenshot({path:path.join(dir,k+'.jpg'),quality:89})}
 const hide=async flag=>q.evaluate(flag=>{Object.defineProperty(document,'hidden',{value:flag,configurable:true});document.dispatchEvent(new Event('visibilitychange'))},flag)
 try{
 await q.addInitScript(()=>{
  const own='wilderness.lab.yunqi.r2.20261219';window.foreign=[]
  for(const name of ['getItem','setItem','removeItem','clear','key']){const orig=Storage.prototype[name]
   Storage.prototype[name]=function(...args){if(args[0]!==own)window.foreign.push(name);return orig.apply(this,args)}
  }
 })
 await go(6,'read');await read();await tap('bless:2');await go(6,'read');await read()
 const benchmark=await saved()
 await go(6,'fast');await read();check('快速入畫與直接閱讀的經文、留句、焦點一致',benchmark===await saved())
 check('快翻沒有下載書桌與逐格圖集',await q.evaluate(()=>!performance.getEntriesByType('resource').some(e=>/desk\.js|\/flip\//.test(e.name))))
 await go(6,'full');await q.waitForSelector('#desk[data-engine=live]');await tap('turn');await sleep(210);await hide(true);const hold=await q.inputValue('#scrub');await sleep(300);await hide(false)
 check('翻頁背景中斷後停留原位置',hold===await q.inputValue('#scrub')&&Number(hold)>0&&Number(hold)<1000)
 await tap('undo');await q.waitForFunction(()=>document.querySelector('#scrub').value==='0')
 await tap('turn');await read();check('完整翻頁與直接閱讀的經文、留句、焦點一致',benchmark===await saved())
 await q.evaluate(()=>document.querySelector('[data-act="finish"]').click());await tap('equip:6');await tap('home')
 await go(9,'fast');await read();await tap('echo:6');check('承接玩家選留的平安',/賜你平安/.test(await q.innerText('dialog blockquote')));await tap('dismiss')
 await tap('look:0');await tap('mark:0');await tap('look:2');check('後續探索不會覆寫自己挑的留景',(await state()).marks[9].spot===0)
 await go(10,'fast');await read();await q.waitForSelector('.hike:enabled');await tap('stepday:1')
 const y=await q.evaluate(()=>scrollY);await tap('echo:9');check('民 10 回望民 9 的安營',(await q.innerText('dialog')).includes('我留下的「安營」'))
 await tap('dismiss');check('回到原本的章、位置、行軍日',await q.evaluate(y=>Math.abs(scrollY-y)<1&&c.n===10&&$('.convoy').dataset.day==='2',y))
 await tap('journey');await sleep(780);await hide(true);const t=await q.evaluate(()=>memory.march);await sleep(340);await hide(false)
 check('切出時暫停行軍',t===await q.evaluate(()=>memory.march));await tap('journey');await sleep(310);await tap('walkpause');check('行軍從停下處繼續',t<await q.evaluate(()=>memory.march))
 await tap('question');await tap('option:2');await tap('respond:2');check('預設不留私人選項',!(await state()).notes[10])
 await tap('privateChoice');await tap('journal');await tap('journal:shelf');check('公開足跡與留頁不攤開私人文字',!(await q.innerText('dialog')).includes('有點想留下'))
 await tap('notes:10');check('本人主動開啟才見選項',(await q.innerText('dialog')).includes('有點想留下'));await tap('verseDemo:10');check('回應示例明示未送出',/沒有呼叫 AI/.test(await q.innerText('dialog')));await tap('dismiss')
 await tap('home');await tap('settings');await tap('shared');await tap('dismiss');await tap('journal');await tap('journal:shelf');check('共用裝置不顯示既有文字',await q.locator('[data-act="notes:10"]').count()===0);await tap('dismiss')
 await go(13,'fast');await read();await tap('look:2');await q.locator('.sceneFoot [data-act="voice:1"]').tap();check('兩處報告同步',await q.locator('.witness [aria-pressed="true"][data-act="voice:1"]').count()===2)
 await tap('settings');await tap('reset');await tap('clearAll');check('重設全程僅觸及本版鍵',await q.evaluate(()=>window.foreign.length===0))
 await go(10,'read');await read();check('跳章直讀有當章背景，無虛構回憶',await q.isVisible('.where')&&!await q.isVisible('.echoRow'))
 await tap('write');await q.fill('#ink','示範文字');await tap('saveNote');await tap('finish')
 check('零探索仍可默想及收尾',await q.isVisible('.endPage')&&Object.keys((await state()).found).length===0)
 await q.emulateMedia({reducedMotion:'reduce'})
 for(const v of ['full','fast','read']){await go(10,v);await read();check('系統減少動態直達經文 '+v,await q.locator('#desk,.swift').count()===0)}
 await tap('mode');await q.waitForSelector('.hike:enabled');await tap('journey');const low=await q.evaluate(()=>memory.march);await sleep(230);check('減少動態可逐日靜看',low>0&&low===await q.evaluate(()=>memory.march))
 await q.emulateMedia({reducedMotion:'no-preference'})
 await q.route('**/art/valley.webp',r=>r.abort())
 await go(13,'fast');await q.waitForSelector('.textOnly');check('場景圖失敗仍可直接讀',await q.isVisible('.verse'));await q.unroute('**/art/valley.webp')
 await go(9,'fast');await q.waitForSelector('.swift');await hide(true);await sleep(700);check('快翻背景不偷跑',await q.isVisible('.swift'));await hide(false);await read()
 await go(9,'full');await q.waitForSelector('#desk[data-engine=live]');await q.evaluate(()=>{const b=document.querySelector('[data-act=turn]');b.click();b.click()});await sleep(350);check('連點不跳兩章',await q.locator('#desk').count()===1)
 await tap('readnow');await read();await sleep(800);check('略過後不會被舊的動畫取代',await q.isVisible('.textOnly')&&await q.locator('.reading').count()===1)
 await q.route('**/desk.js',async r=>{await new Promise(ok=>setTimeout(ok,1150));await r.continue().catch(()=>{})})
 await go(6,'full');await tap('turn');await q.waitForSelector('#desk[data-engine=live]');await read();check('慢載時預先點擊仍使用即時書桌',await q.isVisible('.n6'))
 await q.unroute('**/desk.js')
 const cdp=await a.newCDPSession(q)
 await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:180,downloadThroughput:192*1024,uploadThroughput:128*1024,connectionType:'cellular3g'})
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
 const measures=[]
 for(const pace of ['fast','read']){
  const start=Date.now();await go(9,pace);await read()
  const words=Date.now()-start
  await q.evaluate(()=>Promise.all(Array.from(document.images,x=>x.decode().catch(()=>{}))))
  measures.push({pace,words,images:Date.now()-start,bytes:await q.evaluate(()=>performance.getEntriesByType('resource').reduce((sum,r)=>sum+r.encodedBodySize,0))})
  check('慢網與四倍 CPU 降速仍可開啟 '+pace,await q.isVisible('.verse'))
 }
 check('只送出同源請求',origins.size===1&&origins.has(new URL(base).origin));check('精修驗證無未捕捉例外',errors.length===0)
 fs.writeFileSync(path.join(dir,'polish.json'),JSON.stringify({testedAt:new Date().toISOString(),device:'Chrome 390 × 844 @2 emulated; visibility events simulated',passes,weakNetwork:{latency:180,KiBps:192,cpuSlowdown:4,coldDocument:measures}},null,2))
 console.log('polish PASS',passes.length,measures)
 }catch(e){console.log('last',passes.at(-1),errors.slice(0,3));throw e}finally{await browser.close()}
}
