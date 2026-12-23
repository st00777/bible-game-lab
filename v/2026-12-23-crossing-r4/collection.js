'use strict'
let slot='body',picked=-1,browse=false
const firstSlot=()=>Object.keys(field).find(k=>s.items.some(i=>i.slot===k))||'body'
const portrait=gear=>'<div class="portrait">'+painting(c,gear,true)+'</div>'
function traveler(){
 const trail=byDate(),last=displayKey(),n=days()
 show('traveler',kicker(account.member?'模擬登入':'訪客')+'<h1>'+E(s.name)+(s.title?' · '+E(s.title):'')+'</h1>'+portrait(worn())+
 '<p class="center">累積 '+n+' 天　等級 '+s.level+'　'+s.xp+' / 100 XP</p>'+
 fine(n>=300?'包上多了一束流蘇，織帶和布片都還在。':n>=100?'織帶旁縫上了一塊花布。':n>=30?'背包繫上了織帶，兩枚章印還在。':n>=7?'第一站和最近一站的章印，掛在同一只背包上。':n?'最近一站的章印，掛在背包上。':'完成第一章後，回來看看背包上的章印。')+
 '<div class="two">'+primary('closet','我的衣櫃')+other('bag','全部收藏 · '+s.items.length)+'</div>'+
 (last?row('story:'+last,featured()?'帶著這一頁':'最近讀過',full(last),'journal'):'')+
 row('history','旅程回顧',trail.length+' 章 · 完走 '+booksDone()+' 卷','map')+row('awards','我的成就',Object.keys(account.unlocks).length+' 項','star')+row('people','人物冊','按相遇的章節翻閱','eye')+(account.member?row('diary','我的日記','點開才顯示內容','pen'):'')+other('home','回到今天'))
}
function groups(slot){
 const result=new Map()
 s.items.forEach((i,id)=>{
  if(i.slot!==slot)return
  const key=eqValue(i)
  if(!result.has(key))result.set(key,[])
  result.get(key).push(id)
 })
 return [...result.values()].reverse()
}
function wardrobe(mode='wardrobe',focus=-1){
 if(mode==='wardrobe'&&!unlocked())return show('locked','<h1>我的衣櫃</h1>'+portrait(worn())+'<p>累積靈修三天就能從這裡換裝。從第一天起，每次領獎時都可以直接試穿、穿上新裝備。</p>'+primary('bag','先看看我的收藏')+other('traveler','回到旅人'))
 if(mode==='trial'&&!account.prize)return traveler()
 trial={...worn()};browse=mode==='bag';picked=focus
 slot=focus>=0?s.items[focus].slot:firstSlot()
 if(focus>=0)trial[slot]=s.items[focus]
 dress(mode)
}
function dress(mode,keep=false){
 const group=groups(slot),it=s.items[picked],origins=it?group.find(g=>g.includes(picked)):[]
 const value=trial[slot]&&eqValue(trial[slot]),mark=it&&s[field[slot]]===eqValue(it)
 const cards=group.map(g=>{
  const i=s.items[g[0]],selected=value===eqValue(i),on=s[field[slot]]===eqValue(i)
  return button('pick:'+g[0],jewel(i)+'<span>'+E(g.length===1?i.name:i.emoji+' 共用外觀')+'<small>'+(g.length>1?g.length+' 件來源':bookStamp(i))+(on?' · '+(g.length===1&&!worn()[slot]?.maybeFace?'穿戴中':'使用這個圖示'):'')+'</small></span>','gear','aria-pressed="'+(selected&&!browse||g.includes(picked))+'"')
 }).join('')
 const info=(i,id)=>{
  const starter=i.chapter==='starter',title=i.slot==='title',quote=itemText(i),key=keyOf(i.chapter)
  return '<section class="item">'+kicker(starter?'初始裝備':title?'稱號':full(key)+(quote?'':' · 舊收藏'))+'<h3>'+E(i.emoji)+' '+E(i.name)+'</h3>'+
  (quote?'<p>'+E(quote)+'</p>':'')+
  (title?fine(E(TITLE_LADDER.find(t=>t.name===i.name)?.ref||'')):!starter&&getChapter(i.chapter)?other('story:'+key,'回到這一章 · '+label(key)):'')+'</section>'
 }
 const detail=it?'<section id="detail">'+(mark&&worn()[slot]?.maybeFace?fine('這件裝備與原來的角色使用同一個圖示，舊紀錄無法分辨。'):'')+(origins.length>1?'<p>'+E(it.emoji)+' 對應 '+origins.length+' 件收藏，共用同一外觀。以下是所有可能的來源。</p>':'')+
 (!browse?primary('wear',mark?'目前使用這個外觀':'穿上這個外觀',!!mark):'')+origins.map(id=>info(s.items[id],id)).join('')+'</section>':''
 show(mode,'<div class="closet">'+kicker(browse?'收藏依原章保留':mode==='trial'?'領獎試穿':'預覽後再穿上')+'<h1>'+(browse?'我的收藏':'我的衣櫃')+'</h1>'+
 (browse?'':portrait(trial))+'<div class="tabs">'+Object.keys(field).map(k=>toggle('slot:'+k,slots[k],k===slot)).join('')+'</div>'+
 (!browse&&trial[slot]?other('remove','卸下'+slots[slot]):'')+
 detail+'<div class="gearGrid">'+cards+'</div>'+(cards?'':fine('這個部位還沒有收藏。'))+
 other(mode==='trial'?'prize':'traveler',mode==='trial'?'回到領獎':'回到旅人')+'</div>',keep)
}
function wear(remove=false){
 if(place!=='trial'&&!unlocked()||place==='trial'&&!account.prize||browse)return
 const it=s.items[picked]
 if(!remove&&(!it||it.slot!==slot))return
 s[field[slot]]=remove?empty[slot]:eqValue(it)
 trial=worn();if(remove)picked=-1
 const mode=place,badges=checkAwards()
 if(badges.length)return celebrate(badges,false,mode)
 dress(mode);flash(remove?'已卸下，收藏都還在':'已穿上，回到章畫也看得到')
}
function celebrate(badges,volume=false,after='prize'){
 const confetti=Array.from({length:24},(_,i)=>'<i style="--i:'+i+';left:'+((i*13)%99)+'%;background:'+['#efc471','#dd996a','#8dccb8'][i%3]+'"></i>').join('')
 show('celebrate','<div class="celebration"><div aria-hidden="true" class="rain">'+confetti+'</div>'+kicker(volume?'一卷的終點':'旅途紀念')+
 '<h1>'+(volume?'走完了'+E(c.book.name):'旅程有了新記號')+'</h1>'+portrait(worn())+badges.map(b=>'<h2>'+E(b.emoji)+' '+E(b.name)+'</h2>').join('')+
 (volume&&s.title?'<p>現在的稱號 · '+E(s.title)+'</p>':'')+primary('after:'+after,after==='prize'?'看看今天的收藏':'回到衣櫃')+'</div>')
}
function prize(){
 const a=account.prize
 if(!a)return home()
 c=get(a.k)
 const otherChapter=(a.calendar?dayInfo(a.calendar).keys:todayKeys()).find(k=>!s.completed[k])
 const id=s.items.findIndex(i=>itemIdentity(i)===itemIdentity(a.loot[0]))
 show('prize',steps(3)+kicker(c.label)+'<h1>今天的收藏</h1>'+
 '<div class="stamp">'+picture(asset(pinArt(c)),'章印')+'<div>已完成靈修<br>累積 '+days()+' 天 · +'+(a.bonus?35:20)+' XP</div></div>'+
 a.loot.map(i=>'<div class="loot">'+jewel(i)+'<div>'+kicker(i.slot==='title'?'新稱號 · 已掛上':slots[i.slot]+' · 已入袋')+'<h3>'+E(i.name)+'</h3>'+fine(E(itemText(i)))+'</div></div>').join('')+
 (id>=0?primary('try:'+id,'試穿新裝備'):'')+
 '<div id="tomorrowBox">'+tomorrowBox()+'</div>'+
 (otherChapter?other((a.calendar?'calendarRead:':'enter:')+otherChapter,'同日另一章 · '+full(otherChapter)):'')+
 (a.calendar?other('calendarBack:'+a.calendar,'回到月曆 · '+compactDate(a.calendar)):day<6&&who!=='volume'?other('advance','試玩下一天 · 第 '+(day+2)+' 天'):(who==='volume'?other('history','翻開旅程回顧'):other('recap','回看這七天')))+other('home','回到今天'))
}
function awards(){
 const list=awardList().sort((a,b)=>Number(!!account.unlocks[b.key])-Number(!!account.unlocks[a.key]))
 show('awards','<h1>我的成就</h1>'+list.map(a=>'<div class="award"><b>'+a.emoji+' '+E(a.name)+'</b>'+fine(account.unlocks[a.key]?'已獲得 · '+E(account.unlocks[a.key].slice(0,10))+(a.retired?' · 舊版紀念':''):E(a.desc))+'</div>').join('')+other('traveler','回到旅人'))
}
function recap(){
 const trail=byDate().filter(k=>visits.includes(s.completed[k])&&getChapter(k))
 const daysSeen=new Set(trail.map(k=>s.completed[k]))
 const tiles=visits.map((at,i)=>{
  const keys=trail.filter(k=>s.completed[k]===at)
  if(!keys.length)return ''
  return '<section class="rDay"><h2>第 '+(i+1)+' 天　'+at.slice(5).replace('-',' / ')+'</h2>'+keys.map(k=>{
   const p=get(k)
   return '<div class="rLeaf">'+(p.illustrated&&!settings.text?'<div class="land">'+painting(p)+'</div>':'')+row('story:'+k,p.label,sourceItems(k).map(i=>E(i.name)).join('、')||E(p.name),'journal')+'</div>'
  }).join('')+'</section>'
 }).join('')
 show('recap',kicker('試玩期間 · '+daysSeen.size+' 天，'+trail.length+' 章')+'<h1>這七天走過的路</h1>'+fine('這裡只依完成日期排出章畫，旅人穿的是此刻的衣服。點章名就能回到那一頁。')+(tiles||fine('這幾天還沒有完成紀錄。其他日子都留在旅程回顧裡。'))+primary('history','翻看全部旅程')+other('home','回到今天'))
}
function historyPage(){
 const list=byDate().reverse(),known=list.filter(k=>getChapter(k))
 const choices=known.map(k=>'<option value="'+k+'">'+full(k)+' · '+s.completed[k]+'</option>').join('')
 const pagePicker=n=>'<label>第'+n+'頁<select class="pagePick"><option value="">選擇讀過的章節</option>'+choices+'</select></label>'
 show('history',kicker(days()+' 天 · '+list.length+' 章 · '+booksDone()+' 卷')+'<h1>一路走來</h1>'+
 (known.length>1?'<details class="parallel"><summary>自己挑兩頁並讀</summary>'+pagePicker('一')+pagePicker('二')+'<div id="twoPages" aria-live="polite"></div></details>':'')+
 row('diary','我的日記',account.member?'點開才顯示內容':'登入後可用','pen')+row('books','書卷進度','從卷名找章節','book')+
 '<h2>走過的日子</h2>'+(list.length?list.map(k=>row('story:'+k,E(full(k)),s.completed[k],'journal')).join(''):fine('完成第一章後，這裡會多一頁。'))+other('calendar','打開月曆補讀')+other('week','七日試玩工具'))
 const pickers=[...root.querySelectorAll('.pagePick')]
 for(const pick of pickers)pick.onchange=()=>{
  const keys=pickers.map(el=>el.value)
  for(const el of pickers)for(const option of el.options)option.disabled=!!option.value&&option.value===pickers.find(other=>other!==el).value
  $('#twoPages').innerHTML=keys.every(k=>known.includes(k))&&keys[0]!==keys[1]?keys.map(k=>'<section>'+verse(getChapter(k))+other('story:'+k,'回到 '+full(k))+'</section>').join(''):''
 }
}
function books(){
 show('books','<h1>書卷進度</h1>'+BOOKS.map(b=>row('volume:'+b.key,b.name,b.entries.filter(k=>s.completed[keyOf(k)]).length+' / '+b.entries.length,'book')).join(''))
}
function volume(key){
 const b=BOOKS.find(b=>b.key===key)
 show('volume','<h1>'+b.name+'</h1>'+b.entries.map(k=>row('story:'+keyOf(k),full(k),s.completed[keyOf(k)]||'翻開這一章','book')).join('')+other('books','回書卷'))
}
function people(){
 const list=Object.values(CHARACTERS).flatMap(ch=>Object.values(ch.periods).map(p=>({...p,who:ch.name,k:keyOf(p.unlock)})))
 show('people',kicker(list.filter(p=>s.completed[p.k]).length+' / '+list.length+' 段相遇')+'<h1>人物冊</h1>'+
 (list.some(p=>s.completed[p.k])?list.filter(p=>s.completed[p.k]).map(p=>'<details><summary>'+E(p.who)+' · '+E(p.title)+'</summary><p>'+E(p.desc)+'</p>'+other('story:'+p.k,'回到 '+full(p.k))+'</details>').join(''):fine('完成相遇的章節後，就能在這裡重溫人物的故事。'))+other('traveler','回到旅人'))
}
function story(k){
 const p=get(k)
 if(!p)return show('story','<h1>昔日的旅程</h1>'+fine(s.completed[k]||'')+other('history','回顧其他章節'))
 c=p
 const list=byDate(),pos=list.indexOf(k),items=sourceItems(k),at=s.completed[k]
 show('story',kicker(at?'原章完成於 '+at:'章節預覽')+'<h1>'+p.label+'</h1>'+(p.illustrated&&!settings.text?'<div class="land">'+painting(p)+'</div>':'')+verse(p.d)+
 items.map(i=>'<div class="loot">'+jewel(i)+'<div><b>'+E(i.name)+'</b>'+fine(E(itemText(i)))+'</div></div>').join('')+
 (account.member&&account.notes[k]?.hasReflection?other('entry:'+k,'打開這篇日記'):'')+
 primary('enter:'+k,at?'重讀這一章':'閱讀這一章')+
 (pos>=0?'<div class="two">'+(pos>0?other('story:'+list[pos-1],'上一站'):'')+(pos<list.length-1?other('story:'+list[pos+1],'下一站'):'')+'</div>':'')+other('history','回到旅程')+other('home','回到今天'))
}
function diary(){
 if(!account.member)return show('diary','<h1>我的日記</h1><p>登入後才能使用日記。訪客不會留下默想原文。</p>'+primary('login','登入')+other('history','回旅程回顧'))
 const list=account.member?byDate().reverse().filter(k=>account.notes[k]?.hasReflection):[]
 show('diary','<h1>我的日記</h1>'+(list.length?list.map(k=>row('entry:'+k,full(k),s.completed[k],'pen')).join(''):fine(account.member?'目前沒有可開啟的日記。':'訪客不保留默想原文。要體驗日記，請選擇模擬登入的旅人。'))+other('history','旅程回顧'))
}
async function entry(k){
 const n=account.notes[k],p=get(k)
 if(!account.member||!n?.hasReflection)return diary()
 if(p)c=p
 show('entry',kicker(s.completed[k])+'<h1>'+full(k)+'</h1><div id="choice"></div><h2>我的默想</h2><p class="lines">'+E(n.reflectionText||'當時有寫下默想，沒有留存文字。')+'</p>'+(n.aiResponse?'<h2>陪伴範例</h2><p>'+E(n.aiResponse)+'</p>':'')+other('diary','回日記')+other('story:'+k,'回原章'))
 const ticket=epoch
 if(!p)return
 try{
  await loadContent(p)
  if(ticket!==epoch)return
  const ch=p.d.choices?.find(i=>i.k===n.choiceSelected)
  if(ch)$('#choice').innerHTML='<h2>當時的選擇</h2><p>'+E(ch.k)+'　'+E(ch.text)+'</p>'+fine(E(p.d.responses[ch.k]))
  if(n.interact&&interactSummary(p.d))$('#choice').innerHTML=sequence(interactSummary(p.d).lines.map(i=>[i.ref,i.text]))
 }catch{if(ticket===epoch)$('#choice').textContent='本章選項暫時無法載入。'}
}
