'use strict'
if(process.argv.includes('online'))throw Error('Local only')
require('./common.cjs')(async({go,tap,wait,ev,l,sleep,assert,fs,calls,click,p,errors})=>{
 const dir=(process.env.QA_OUTPUT||'/tmp/six-qa')+'/local/p17/',rows=[],fails=[],requests=[]
 fs.mkdirSync(dir,{recursive:true})
 p.setDefaultTimeout(4000)
 p.on('response',r=>{if(!r.ok())fails.push([r.status(),r.url().split('/').at(-1)])})
 p.on('console',m=>{if(m.type()==='error')fails.push([m.type(),m.text().slice(0,60)])})
 p.on('request',r=>requests.push(r.method()+' '+new URL(r.url()).pathname))
 const shot=async name=>{await sleep(170);await p.screenshot({path:dir+name+'.png'})}
 const row=(item,state,details)=>{rows.push('| '+(rows.length+1)+' | '+item+' | '+state+' | '+details+' |');console.log(item,state,details)}
 const yes=(item,details)=>row(item,'通過',details)
 const text=async sel=>(await l(sel).first().innerText()).trim()
 const has=async(sel,s)=>assert.ok((await text(sel)).includes(s),sel+' should include '+s)
 const check=async()=>{assert.equal(await ev(()=>document.documentElement.scrollWidth<=innerWidth+1),true)}
 const openCal=async()=>{await tap('library');await tap('calendar')}
 const k=async()=>await ev(()=>c.n)
 try{
 await go('?guide=off');await check();assert.ok(await ev(()=>settings.guest&&window.origin==='null'&&innerWidth===390&&innerHeight===844&&days()===0));await shot('01-start');yes('開站','390 × 844，隔離訪客，無正式版公告或版號。')
 for (const [id,g1,g2] of [['m','先知的斗篷','屬靈的寶劍'],['f','服事的外袍','代禱的燈台']]){
 if(id==='f')await go('?guide=off')
 await tap('traveler');await tap('profile');await l('#name').fill('試玩旅人');await l('#gender').selectOption(id);await tap('setprofile');await has('#panel','試玩旅人');await has('#panel',g1);await has('#panel',g2);await shot('02-profile-'+id);await tap('close')
 }
 yes('初次設定','兩種起始裝備與暱稱顯示正確。')
 await tap('start');await wait('.jr-verse');assert.equal(await k(),'NUM20');assert.ok(await ev(()=>todayKeys().includes(c.n)&&document.querySelector('.jr-quote').textContent===c.d.verse&&document.querySelector('.jr-verse cite').textContent===c.d.verseRef));await shot('03-verse');yes('今日章節','模擬 2027/1/1，民 20 章標題、金句與出處齊全。')
 await click('.jr-panel summary');assert.ok((await text('.jr-intro')).length>0&&(await text('.jr-focus')).length>0&&(await text('.jr-panel[open] .jr-detail')).length>0);assert.equal(new URL(await l('.jr-link').getAttribute('href')).hostname,'www.bible.com');await shot('04-guide');await click('.jr-link');await has('#panel','www.bible.com');await shot('04-link');await tap('close');yes('導讀','導言、焦點、段落大綱、整章網址可看，未連外。')
 await click('[data-act=already]');await has('#toast','+15 XP');await has('.jr-reading','已讀');assert.equal(await ev(()=>s.xp),15);await shot('05-read');yes('已讀','+15 XP 並改為已讀。')
 await click('[data-act=proceed]');await wait('.answer');assert.equal(await l('.answer').count(),4)
 await click('.answer');await wait('.answer[aria-pressed=true]');await shot('06-choice');await tap('confirm');await wait('[data-do=reflect]');assert.ok(await ev(()=>document.querySelector('.paperBody').textContent.includes(c.d.responses[run.choice])));await shot('06-reply');yes('情境題','四選一，點選後按確認才看見回應。')
 await tap('reflect');await l('#note').fill('這是本機測試文字，明天繼續試讀下一章。');await tap('reply');await has('#replyBox','固定範例');await shot('07-note');row('默想','模擬通過','預覽固定文字，未送出或呼叫 AI。')
 await tap('finish');await wait('.paperBody');if(await l('#panel[open]').count()){await shot('08-milestone');await tap('close')}await shot('08-reward');assert.equal(await ev(()=>gearFor('NUM20').length),2);const exp=await ev(()=>[s.level,s.xp]);assert.ok(exp[0]>1||exp[1]>15);await tap('home');await has('.attendance','今日已亮');await shot('08-home');await openCal();assert.ok(await ev(()=>!!document.querySelector('[data-do="open:NUM20"] svg')));await shot('08-cal');yes('完成領裝備','兩件裝備，等級 '+exp[0]+'、'+exp[1]+' XP，首頁亮燈、日曆打勾。')
 await tap('calendar:2026-12');await tap('open:NUM19');await wait('.jr-verse');assert.equal(await k(),'NUM19');await shot('09-past');await click('[data-act=close]');await openCal();await tap('open:NUM22');await wait('.jr-verse');assert.equal(await k(),'NUM22');await shot('09-future');await click('[data-act=close]');yes('日曆補讀','可開過去民 19 與未來民 22。')
 await tap('pick:NUM20');await has('.chapterTitle','磐石');await tap('pick:NUM21');await has('.chapterTitle','路上');await shot('10-merged');yes('合併日','首頁可切民 20、21，兩個章節分開顯示。')
 await tap('gear');await has('#panel','再靈修 2 天');await shot('11-lock');await tap('close');yes('衣櫃','第一天提示再靈修 2 天。')
 await tap('progress');await tap('awards');await has('#panel','初次默想');assert.ok(await ev(()=>s.earned.includes('first_reflection')));await shot('12-badge');await tap('close');yes('成就','已解鎖初次默想。真實登入日記未驗。')
 await tap('voice');await wait('#voiceBox[open]');assert.equal(await l('#voiceBox fieldset').count(),4);await shot('13-voice');await click('#voiceBox [data-do=voiceClose]');yes('曠野呼聲','打開四組選項後關閉，未送出。')
 for(const size of ['lg','sm']){await tap('settings');await tap('font');await tap('size:'+size);await check();await shot('14-'+size);assert.equal(await ev(()=>settings.size),size)}
 yes('字級','大、小字首頁無水平溢位。')
 row('新約終點儀式','不適用','本輪未包含該限時儀式。')
 row('網路','隔離通過','僅本機 GET，正式分析與 AI 未驗。')
 await p.reload({waitUntil:'domcontentloaded'});await p.locator('iframe').waitFor();await p.frames()[1].locator('.begin').waitFor();assert.ok(await p.frames()[1].evaluate(()=>!days()&&!s.created&&!s.notes.NUM20));await shot('17-reload');yes('重新整理','假進度、暱稱與手記均復原。未驗正式保存。')
 await go('?day=7');await tap('gear');await click('#panel details[open] [data-do^="item:"]');const before=await ev(()=>JSON.stringify(s.equip));await click('#panel [data-do^="wear:"]');assert.notEqual(await ev(()=>JSON.stringify(s.equip)),before);await shot('11-wear');rows[10]=rows[10].replace('2 天。','2 天。七日情境可更換穿戴。')
 assert.deepEqual(fails,[]);assert.deepEqual(errors,[])
 fs.writeFileSync(dir+'results.md',['# B 版獨立試玩站 · 17 項對照走查','','2026-12-22　Chrome 觸控模擬 390 × 844 · 全新隔離訪客 · 本機版。通過僅指實驗功能，真機與正式服務均未測。','','| # | 項目 | 結果 | 觀察 |','|---|---|---|---|',...rows,'','瀏覽器及腳本錯誤 0 筆。共 '+requests.length+' 次本機 GET，未要求對外送出。',''].join('\n'))
 fs.writeFileSync(dir+'requests.json',JSON.stringify({errors,fails,requests},null,2))
 }catch(e){console.error(e.stack.slice(0,650));console.log((await p.frames()[1].locator('body').innerText()).slice(-290));await shot('failed');throw e}
}).catch(()=>{process.exitCode=1})
