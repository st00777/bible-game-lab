'use strict'
const slots={hat:'頭飾',body:'衣裳',hand:'手持',bg:'背景',title:'稱號'}
const titleFor=k=>E(get(k).name)
const itemGlyph=i=>'<span class="glyph" aria-hidden="true">'+E(i.emoji)+'</span>'
const pill=(t,active)=>'<span class="chip '+(active?'active':'')+'">'+E(t)+'</span>'
const verseCard=d=>'<blockquote class="verseCard">'+E(d.verse)+'<cite>'+E(d.verseRef)+'</cite></blockquote>'
const personRow=p=>menuRow('person:'+people.indexOf(p),E(p.who)+' · '+E(p.title),E(p.ref),'layers')
const itemRow=i=>menuRow('item:'+indexOfItem(i),E(i.name),[slots[i.slot],getChapter(i.chapter)?label(i.chapter):i.chapter==='starter'?'出發時':'完卷',worn().includes(i)?'穿戴中':''].filter(Boolean).join(' · '),itemGlyph(i))
const thumb=k=>image(get(k).art,'tilePic')
const storyRow=k=>menuRow('story:'+k,full(k),E(gearFor(k)[0]?.name||get(k).name),thumb(k))
const empty=t=>'<div class="empty">'+ic('leaf',32)+'<p>'+t+'</p>'+other('home','回到今日')+'</div>'
const bookBy=key=>BOOKS.find(b=>b.key===key)
const leadArt=(key,text)=>'<div class="plate">'+image(key)+'<b>'+text+'</b></div>'
const gearList=items=>items.map(itemRow).join('')
function journeyPath(){
 const stops=completed()
 const cards=stops.filter((k,i)=>i===0||i===stops.length-1||storyPeople(k).length||locales[k]||displayKey()===k)
 return leadArt('hero','從這裡望回去')+
 (stops.length?'<div class="trail">'+cards.map(k=>{
  const names=storyPeople(k).map(p=>p.who)
  const meta=[label(k),names.length?'遇見'+names.join('、'):E(gearFor(k)[0]?.name)].join(' · ')
  return button('revisit:'+k,'<i></i>'+thumb(k)+'<span><small>'+dayLabel(s.completed[k])+'</small><b>'+titleFor(k)+'</b><small>'+meta+'</small></span>','stop')
 }).join('')+'</div>':empty('第一站就在今天。讀完後，這裡會留下當天的風景。'))
}
function chapterCard(k){
 const p=get(k),fig=storyPeople(k)
 return leadArt(p.art,p.label)+fine(dayLabel(s.completed[k])+'　在這裡停留過')+verseCard(p.d)+
 other('revisit:'+k,'和旅人重回這一站')+heading('這一章的裝備')+gearList(gearFor(k))+(fig.length?heading('曾經遇見')+fig.map(personRow).join(''):'')+
 divider+menuRow('note:'+k,'翻開這篇手記','只有打開後才顯示內容','journal')+
 other('go:'+k,'重讀這章')+primary('home',settings.v==='A'?'回到書桌':'回到章畫')
}
function journal(k){
 const rec=s.records[k],p=get(k)
 const choice=p.d.choices?.find(x=>x.k===rec.choice)
 const interactions=rec.interact?interactSummary(p.d):null
 return fine(s.completed[k]+'　'+p.label)+verseCard(p.d)+
 (rec.mood?heading('當時的心情')+fine(E(rec.mood)):'')+
 (choice?heading('當時選擇')+'<p>'+E(choice.text)+'</p><details><summary>當時的回應</summary><p>'+E(p.d.responses[choice.k])+'</p></details>':'')+
 (interactions?heading(interactions.title)+interactions.lines.map(i=>fine(E(i.text)+' '+E(i.ref))).join(''):'')+
 heading('寫給自己的話')+((s.notes[k]||[]).map(r=>fine(r.date)+'<p class="private">'+E(r.text)+'</p>').join('')||fine('這頁留白。'))+
 other('write:'+k,'再寫一則')+other('go:'+k,'重讀經文')
}
function closet(){
 const tabs=Object.entries(slots).map(([k,t])=>'<details data-slot="'+k+'" '+(k==='body'?'open':'')+'><summary>'+t+'　'+E(worn().find(i=>i.slot===k)?.name||'')+'</summary>'+
 (gearList(s.items.filter(i=>i.slot===k).reverse())||fine(k==='title'?'走完一卷會有稱號。':'還沒有這個部位的裝備。'))+'</details>').join('')
 return (entitled()?'':fine('現在可以看每件裝備的來處。再靈修 '+(3-days())+' 天，就能換裝。'))+tabs+heading('按經文找回')+completed().map(storyRow).join('')
}
function traveler(){
 const it=activeItem()
 return '<div class="portraitScene">'+image(s.equip.bg&&worn().find(i=>i.slot==='bg'&&getChapter(i.chapter))?get(worn().find(i=>i.slot==='bg').chapter).art:'baseCamp','placeArt')+
 '<span class="silhouette">'+image('traveler','personArt')+(spotlight()?image(pinArt(spotlight()),'packPin'):'')+'</span><div><h3>'+E(s.name)+'</h3>'+Object.entries(slots).map(([id,slot])=>{const i=worn().find(x=>x.slot===id);return i?button('item:'+indexOfItem(i),'<span>'+slot+'</span>'+itemGlyph(i)+E(i.name),'equipped'):'<div class="equipped"><span>'+slot+'</span>未穿戴</div>'}).join('')+'</div></div>'+
 fine('畫中旅人是示意，實際穿戴請看上方清單。圖章連回身上裝備的原章，沒穿章節裝備時則回到最近讀完的一章。')+
 (it?menuRow('story:'+displayKey(),'帶著這一頁',E(it.name),image(pinArt(spotlight()),'coin')):'')+
 menuRow('profile',s.created?'編輯旅人':'設定我的旅人','暱稱與出發時的裝備','pen')+menuRow('gear','我的衣櫃','查看裝備和經文','bag')+
 menuRow('awards','等級 '+s.level+'　'+s.xp+' XP','稱號與成就','star')
}
function collection(kind,v,a){
 const b=bookBy(v)
 let title,body,replace=false
 switch(kind){
 case 'progress':
  title='靈修進度'
  body=leadArt('valley',days()?'一起走過 '+days()+' 天':'今天，從這裡出發')+
   fine(lit()?'今天的出席燈亮了。':'完成今天的靈修，出席燈就會亮起。')+
   menuRow('calendar','讀經日曆',s.date+'　'+todayKeys().map(label).join('、'),'map')+

   menuRow('awards','成就與稱號','等級 '+s.level+'　'+s.xp+' XP','star')+
   heading('讀過的書卷')+(BOOKS.filter(x=>bookProgress(x,s.completed).done).reverse().map(bookRow).join('')||fine('完成後就能在這裡回顧。'))
  break
 case 'calendar':{
  const month=v||s.date.slice(0,7),months=[...new Set(keys.map(d=>d.slice(0,7)))],n=months.indexOf(month)
  const dates=keys.filter(d=>d.startsWith(month)),past=month<s.date.slice(0,7)
  if(past)dates.reverse()
  title='讀經日曆'
  body='<div class="month">'+(n?icon('calendar:'+months[n-1],'上個月','left'):'<i></i>')+month+(n<months.length-1?icon('calendar:'+months[n+1],'下個月','chevron'):'<i></i>')+'</div>'+
   fine((past?'從月底往前看。':'依教會排程。')+'勾號表示讀過這章，實際完成日留在手記。')+
   dates.map(d=>'<div class="cal '+(s.date===d?'now':'')+'"><span>'+(s.date===d?'今天':dayLabel(d))+'</span>'+
   SCHEDULE[d].map(ch=>button('open:'+kc(ch),(s.completed[kc(ch)]?ic('check',16):'')+label(ch))).join('')+'</div>').join('')
  replace=route.at(-1)?.startsWith('calendar');break}
 case 'library':
  title='書卷與日曆'
  body=menuRow('calendar','讀經日曆','依日期找章節','map')+BOOKS.slice().reverse().map(bookRow).join('');break
 case 'book':
  title=b.name
  body='<p>'+E(BOOK_INTRO[v].summary)+'</p><details><summary>書卷介紹與分段</summary>'+['author','time','place','theme','audience','tip','structure'].map(k=>BOOK_INTRO[v][k]?fine(E([BOOK_INTRO[v][k]].flat().join('　'))):'').join('')+'</details>'+
   heading('選一章閱讀')+'<div class="chapters">'+b.entries.map(ch=>button('open:'+kc(ch),label(ch)+(s.completed[kc(ch)]?ic('check',16):''),todayKeys().includes(kc(ch))?'now':'')).join('')+'</div>'+
   heading('書卷裝備')+b.entries.map(ch=>s.completed[kc(ch)]?gearList(gearFor(kc(ch))):'').join('');break
 case 'open':act((s.completed[v]?'story:':'go:')+v);return true
 case 'path':title='旅程回顧';body='<div class="archive">'+button('notes',ic('journal')+' 旅人手記')+button('bless',ic('pin')+' 過往祝福')+'</div>'+journeyPath();break
 case 'story':title='那一天的風景';body=chapterCard(v);break
 case 'drawer':title='桌上的書籤';body=bookmarks();break
 case 'revisit':title='和旅人再走一段';body=rewalk(v);replace=route.at(-1)?.startsWith('revisit:');break
 case 'people':{
  title='人物冊'
  const seen=people.filter(p=>s.completed[p.k]).sort((x,y)=>s.completed[y.k].localeCompare(s.completed[x.k]))
  body=leadArt('blessing','曾在路上遇見的人')+(seen.length?seen.map(personRow).join(''):fine('讀到他們的故事，這裡就會留下那一幕。'))+
   '<details '+(!seen.length?'open':'')+'><summary>從書卷找人物</summary>'+Object.values(CHARACTERS).map(ch=>heading(E(ch.name))+Object.values(ch.periods).map(p=>menuRow('open:'+kc(p.unlock),full(p.unlock),s.completed[kc(p.unlock)]?E(p.title):'翻到這章','book')).join('')).join('')+'</details>';break}
 case 'person':{
  const p=people[+v];title=p.who
  body=leadArt(get(p.k).art,E(p.title))+'<p>'+E(p.desc)+'</p>'+fine(E(p.ref))+
  menuRow('story:'+p.k,'回到相遇的那天',dayLabel(s.completed[p.k])+'　'+full(p.k),'journal')+gearList(gearFor(p.k))+
  people.filter(x=>x.who===p.who&&x!==p&&s.completed[x.k]).map(personRow).join('');break}
 case 'notes':
  title='旅人手記';body=fine('試玩手記只留在這一頁。關閉或重新整理後，試寫文字會消失。')+
  (completed().map(k=>menuRow('note:'+k,full(k),s.completed[k]+'　'+titleFor(k),'journal')).join('')||empty('第一篇手記會從你完成的章節開始。'));break
 case 'note':{
  const ticket=epoch
  sheet('旅人手記',fine('正翻到這一頁…'),a)
  loadContent(v).then(()=>{if(ticket===epoch&&route.at(-1)===a)sheet('旅人手記',journal(v),a)}).catch(()=>{if(route.at(-1)===a)sheet('旅人手記',fine('目前無法載入。')+other(a,'重試'),a)})
  return true}
 case 'bless':
  title='過往祝福';body=(completed().length?fine('只收錄走過的經文。點一張，回到那天的章節與裝備。')+completed().map(k=>button('story:'+k,image(get(k).art,'strip')+'<span>'+E(get(k).d.verse)+'<small>'+E(get(k).ref)+'</small></span>','blessing')).join(''):empty('每完成一章，就能回到這裡重讀那天的金句。'));break
 case 'profile':
  title='設定我的旅人';body=fine('試玩請使用虛構暱稱。')+'<label>旅人暱稱<input id="name" maxlength="10" autocomplete="off" value="'+E(s.name)+'"></label>'+
   (s.created?fine('出發時選擇的裝備會跟著你。'):'<label>初始裝備<select id="gender"><option value="n">不設定 · 旅人的外衣</option><option value="m">弟兄 · 先知的斗篷</option><option value="f">姐妹 · 服事的外袍</option></select></label>')+primary('setprofile','用這個名字出發');break
 case 'setprofile':s.name=$('#name').value.trim()||'旅人';if(!s.created)starter($('#gender').value);s.created=true;home();act('traveler');return true
 case 'traveler':title='旅人與行囊';body=traveler();break
 case 'gear':title='我的衣櫃';body=closet();break
 case 'item':{
  const i=s.items[+v],k=getChapter(i.chapter)&&kc(i.chapter)
  title=i.name;body='<div class="object">'+itemGlyph(i)+'</div>'+fine(slots[i.slot]+(k?'　·　'+full(k):'')+(k&&s.completed[k]?'　原章完成於 '+s.completed[k]:''))+'<p>'+E(i.desc||'走完一卷，回望走過的路。')+'</p>'+
   (entitled()?primary('wear:'+v,worn().includes(i)?'收回衣櫃':'讓旅人穿戴'):fine('再靈修 '+(3-days())+' 天就能換裝。'))+
   (k?menuRow('story:'+k,'看看這一章',titleFor(k),'book'):'')+
   (!route.includes('gear')?menuRow('gear','去衣櫃','依部位查看收藏','bag'):'');break}
 case 'wear':{
  if(!entitled())return true
  const i=s.items[+v]
  const puttingOn=!worn().includes(i)
  if(!puttingOn)delete s.equip[i.slot]
  else wear(i)
  const badges=newAwards()
  home();act('traveler')
  if(puttingOn){
   const equipped=modal.querySelector('.equipped[data-do="item:'+v+'"]')
   if(equipped){equipped.classList.add('justWorn');equipped.insertAdjacentHTML('beforeend','<small>✓ 已穿戴</small>')}
  }
  if(badges.length)celebrate(badges);return true}
 case 'awards':
  title='成就與稱號'
  body=heading('走過的足跡')+allAwards().filter(x=>s.earned.includes(x.key)).map(x=>'<p>'+E(x.emoji+' '+x.name)+'</p>').join('')+
  '<details><summary>成就說明</summary>'+allAwards().map(x=>heading(E(x.name))+fine(E(x.desc))).join('')+'</details>'+heading('完卷稱號')+TITLE_LADDER.map(t=>fine((t.books<=booksDone()?'✦ ':'')+t.name+'　·　'+t.books+' 卷')).join('');break
 default:return false
 }
 sheet(title,body,a,replace);return true
}
function bookRow(b){
 const p=bookProgress(b,s.completed)
 return menuRow('book:'+b.key,b.name,p.done?p.done+' / '+p.total+' 章':'書卷介紹與章節',p.complete?'check':'book')
}
function bookmarks(){
 return fine('翻一張書籤，回到當時的經文。書籤依完成紀錄排列。桌上優先顯示穿戴中裝備的出處。')+
  '<div class="album">'+completed().map(k=>button('story:'+k,image(pinArt(get(k)),'coin')+
    '<b>'+E(gearFor(k)[0]?.name||label(k))+'</b><small>'+label(k)+(displayKey()===k?' · 桌上':'')+'</small>','slip')).join('')+'</div>'
}
function rewalk(k){
 const seq=completed().reverse(),n=seq.indexOf(k),p=get(k),peeps=storyPeople(k),it=gearFor(k)[0]
 const nav=(idx,word,i)=>seq[idx]?button('revisit:'+seq[idx],ic(i,17)+word,''):'<span></span>'
 return '<div class="revisit">'+painting(p)+
 '<div>'+image(pinArt(p),'coin')+'<span>'+p.label+'<strong>'+E(it?.name||p.name)+'</strong></span></div></div>'+
 '<div class="between">'+(n?nav(n-1,'上一站','left'):button('path',ic('map')+' 路線'))+fine(numberDate(s.completed[k]))+nav(n+1,'下一站','chevron')+'</div>'+
 verseCard(p.d)+(peeps.length?peeps.map(personRow).join(''):'')+
 (it?itemRow(it):'')+menuRow('note:'+k,'打開當天手記','只在翻開後顯示','journal')+
 primary('home',settings.v==='B'?'回到章畫':'回到書桌')+other('go:'+k,'再讀這章')
}
function detailedReward(out,k){
 if(out.known)return ''
 return (storyPeople(k).length?heading('在這裡碰見')+storyPeople(k).map(personRow).join(''):'')+
 (c.d.type==='node'?heading('旅途中的一個記號'):'')
}
function celebrate(badges){
 sheet('解鎖成就','<div class="ceremony">'+image('hero','vista')+image(pinArt(c||spotlight()),'coin')+
 badges.map(b=>heading(E(b.name))+fine(E(b.desc))).join('')+other('close',place==='step'&&$('.loot')?'查看已領裝備':'回到這一頁')+'</div>','milestone')
 if(!settings.night&&!reduced()&&Element.prototype.animate){
  const stage=$('.ceremony')
  for(let i=0;i<20;i++){
   const fleck=document.createElement('i')
   stage.append(fleck)
   fleck.style.left=(i*37%100)+'%'
   fleck.animate([{transform:'translateY(-1em) rotate(0)',opacity:0},{opacity:.9,offset:.12},{transform:'translateY(41vh) rotate('+(180+i*37)+'deg)',opacity:0}],{duration:880+30*(i%6),delay:(i*29)%250,easing:'ease-out'})
  }
 }
}
