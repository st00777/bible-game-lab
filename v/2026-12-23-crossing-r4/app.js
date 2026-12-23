'use strict'
const $=(sel,scope=document)=>scope.querySelector(sel),root=$('#app'),bar=$('#bar'),modal={open:false}
const E=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button=(a,t,cls='',attr='')=>'<button type="button" data-do="'+E(a)+'" class="'+cls+'" '+attr+'>'+t+'</button>'
const toggle=(a,t,on)=>button(a,t,'opt','aria-pressed="'+on+'"')
const icon=(a,t,id,cls='')=>button(a,ic(id,21),'round '+cls,'aria-label="'+t+'"')
const primary=(a,t,disabled=false)=>button(a,t,'primary',disabled?'disabled':'')
const other=(a,t)=>button(a,t,'other')
const fine=t=>'<div class="fine">'+t+'</div>'
const kicker=t=>'<div class="kicker">'+t+'</div>'
const row=(a,t,d,id)=>button(a,ic(id,23)+'<span>'+t+'<small>'+d+'</small></span>'+ic('chevron',18),'row')
const verse=d=>'<blockquote class="verse">'+E(d.verse)+'<cite>'+E(d.verseRef)+'</cite></blockquote>'
const steps=i=>'<ol class="steps">'+['閱讀','回應','默想','收藏'].map((t,j)=>'<li '+(i===j?'aria-current="step"':'')+'>'+t+'</li>').join('')+'</ol>'
const navigation=()=>''
const artNote='圖為想像示意，細節以經文為準。'
let place,epoch=0,dispose=()=>{},toastTimer,returnTo=null,saved=null,setupGender='n',guiding=false
const actions={home,calendar,week,recap,travel:traveler,traveler,history:historyPage,settings:prefs,players,guide:openGuide,bag:()=>wardrobe('bag'),closet:()=>wardrobe(),awards,books,people,diary,read:read,readnow:read,question,response,reflect,prize,setup,interact}
function flash(msg){
 clearTimeout(toastTimer);$('#toast').textContent=msg
 toastTimer=setTimeout(()=>$('#toast').textContent='',2600)
}
function drawBar(){
 const front=place==='home'||place==='welcome'
 const brand='<span class="brand">'+crest+'靈修冒險</span>'
 const back=icon('back','返回上一頁','left')+(place==='setup'?'':icon('home','回到首頁','home'))
 const help=button('help',ic('speak',19)+'求助','help'+(unread()?' unseen':''),unread()?'aria-label="求助，有未讀留言"':'')
 const accountButton=!account.member&&front?button('login','登入','login'):''
 const dayButton=place==='home'?button('history',ic('lamp',20)+days()+' 天','lampBtn'+(lit()?' lit':''),'aria-label="累積 '+days()+' 天，旅程回顧"'):''
 const controls=place==='setup'?'':place==='settings'?button('settings','完成'):button('settings',ic('settings',19)+'設定','settingsBtn')
 const signedName=samples[who]?guideName():E(s.name)
 const name=place==='home'&&account.member?'<span class="brand accountName" aria-label="模擬登入帳號 '+signedName+'">'+mentor()+'<span>'+signedName+'</span></span>':brand
 const nav=tour?button('tourBack',ic('left',18)+'返回')+'<span class="space"></span>'+button('players','換旅人')+(account.member?'':button('login','登入','login')):
  (front?name:back)+'<span class="space"></span>'+dayButton+accountButton+controls
 bar.innerHTML='<div class="barInner">'+nav+help+'</div>'
}
function activate(view){
 if(!settingsPages.has(view))returnTo=null
 if(tour)cancelGuide()
 dispose();dispose=()=>{};epoch++
 place=view;document.body.dataset.view=view
 document.documentElement.className='fs-'+settings.size+(settings.night?' night':'')+(reduced()?' reduce':'')
 drawBar()
 scrollTo(0,0)
 if(navigator.userActivation?.isActive)root.focus({preventScroll:true})
}
function show(view,html,keep=false){
 const y=scrollY,focus=document.activeElement?.dataset.do
 activate(view)
 root.innerHTML='<div class="page">'+html+'</div>';cue()
 if(keep){if(focus)$('[data-do="'+focus+'"]')?.focus({preventScroll:true});scrollTo(0,y)}
}
function home(){
 activate('home')
 if(!todayKeys().includes(chosen))chosen=today()
 c=get(chosen)
 const done=!!s.completed[c.n],others=todayKeys().filter(k=>!s.completed[k])
 const resume=run.k===c.n&&!done&&(run.note||run.choice||run.confirmed)
 const text=returning()?'歡迎回來，'+E(s.name)+'。從今天這一頁開始就好。':done?'你在 '+s.completed[c.n]+' 走過這一章。':c.caption
 const a=settings.v==='A'
 root.innerHTML='<div class="spread"><section class="cover '+(a?'tabletop':'')+'">'+
 (a?'<div class="bookCover"><div>'+E(c.book.name)+'<b>'+c.short+'</b></div>'+painting(c)+'</div>':painting(c))+
 '<div class="coverTag">'+ic(a?'desk':'book',17)+(a?'立體書桌':chapters[c.n]?.[4]||'旅途意象')+'</div>'+button('painting:'+c.n,ic('expand',18)+' 看畫','inspect')+'</section>'+
 '<section class="folioText">'+
 '<div class="homeTop"><span>最近七天　'+compactDate(date())+'</span>'+button('calendar',calendarIcon+'月曆補讀','link')+'</div>'+recentDays()+
 (todayKeys().length>1?'<div class="siblings">'+todayKeys().map(k=>toggle('choose:'+k,label(k)+(s.completed[k]?' 已讀':''),k===chosen)).join('')+'</div>':'')+
 groupLabel()+'<div class="titleBlock">'+kicker((done?'已完成':official&&!todayKeys().some(k=>getChapter(k))?'最近可讀章節':official?'今日靈修':who==='volume'?'完卷試玩':'今日選讀')+'　'+c.label)+'<h1>'+E(c.name)+'</h1><p>'+text+'</p></div>'+
 (done?primary('story:'+chosen,'回顧這一章')+(others.length?other('choose:'+others[0],'同日另一章 · '+full(others[0])):day<6&&who!=='volume'?other('advance','試玩下一天'):'')+(day===6?other('recap','回看這七天'):'')+other('enter:'+chosen,'直接重讀'):
 (resume?primary('continue','繼續剛才的靈修'):'')+
 '<div class="readingWays">'+primary('full',ic('book',23)+(a?'從書桌翻開':official&&!todayKeys().some(k=>getChapter(k))?'翻開章畫':'翻開今日章畫')+ic('arrow',20))+
 '<div class="two modes">'+button('fast',ic('fast',19)+'快速翻頁')+button('direct',ic('journal',18)+'直接閱讀')+'</div></div>')+
 (!done?'<div class="sameVerse">同一章、同一節金句，換個讀法</div>':'')+'<nav class="dock">'+[['week','map','七日試玩'],['traveler','bag','我的旅人'],['history','journal','旅程回顧'],['guide','compass','帶我走']].map(([a,i,t])=>button(a,ic(i,22)+t)).join('')+'</nav>'+
 '<div class="lab">'+button('welcome','回切換頁')+button('players','換旅人試玩')+(who==='guest'?button('save','留下試玩進度'):'')+button('resume','繼續上次試玩')+'</div>'+
 fine('獨立實驗站 · 請使用虛構內容。'+(who==='guest'?'進度可手動留在本機。':'重整回到起點。'))+'</section></div>'
 cue()
}
function week(){
 show('week',kicker('獨立實驗站 · 試玩工具')+'<h1>七日試玩</h1><div class="two">'+toggle('path:0','跨卷選讀',!official)+toggle('path:1','原排程',official)+'</div>'+
 row('recap','回看這七天','按實際完成日翻看收藏','journal')+fine('點下方日期可切換試玩日。跨卷選讀與教會原排程共用進度。想補讀而不換日，請用首頁的月曆。')+
 visits.map((v,i)=>{
  const keys=official?getScheduleChapters(v).map(chapterKey):route[i]
  return '<div class="dayrow">'+button('day:'+i,'<span class="daynum">'+(i+1)+'</span><span>'+keys.map(k=>label(k)+(s.completed[k]?' ✓':'')).join('、')+'<small>'+v.slice(5).replace('-','/')+'　'+keys.map(k=>chapters[k]?.[4]||get(k).name).join('、')+'</small></span>'+ic('chevron',17),'row',day===i?'aria-current="date"':'')+'</div>'
 }).join('')+row('calendar','月曆補讀','依教會日期找章節，不改今天','map')+row('books','補讀或提前讀','不換日期，從書卷選章','book')+row('players','切換試玩玩家','保留各自本次試玩的進度','bag')+other('home','回到今天'))
}
function players(){
 show('players',kicker('獨立實驗站')+'<h1>選一位旅人</h1>'+fine('全部是合成資料。切換時會清除未送出的文字，不會連接真實帳號。')+
 [['新版過渡',['C','D','E','F','300','visitor','A','new']],['其他試玩',['guest','member','volume','B']],['走過不同的日子',['7','30','100','return','done','all','catchup']]].map(([h,ids])=>'<h2>'+h+'</h2><div class="two">'+ids.map(id=>toggle('who:'+id,(samples[id]?id+' · ':'')+scenarios[id],id===who)).join('')+'</div>').join('')+
 other('resume','繼續上次留下的訪客進度')+other('home','回到今天'))
}
function setup(){
 setupGender='n'
 show('setup','<h1>和旅人見面</h1>'+fine('這是獨立試玩，不必提供真名。')+'<label>旅人暱稱（最多 12 字）<input maxlength="12" autocomplete="off" id="name" placeholder="例如 小禾"></label><div class="wrap">'+['m','f','n'].map((k,i)=>toggle('gender:'+k,['弟兄','姐妹','不設定'][i],i===2)).join('')+'</div><p id="starter">旅人的外衣會放進行囊。</p>'+primary('create','開始旅程')+other('players','回到玩家選擇'))
}
function artPage(k){
 c=get(k)
 show('art',kicker(c.label)+'<h1>'+E(c.name)+'</h1><div class="land">'+painting(c)+'</div>'+fine(E(c.alt))+fine(artNote)+'<p>'+E(c.caption)+'</p>'+verse(c.d)+primary('enter:'+k,'直接閱讀')+other('home','回今天'))
}
// Confirmation is scoped to this opening. Back/continue reuse run; a fresh entry unlocks it.
function enter(k,pace='read',origin=''){
 if(!getChapter(k))return
 c=get(k)
 if(run.k!==c.n)run={k:c.n}
 run.calendar=origin
 if(!s.completed[c.n]){
  for(const key of ['confirmed','choice','interact','seq','hint','pairs','left','responded','reply'])delete run[key]
 }
 if(pace==='read'||reduced())return read()
 if(pace==='fast'&&Element.prototype.animate)return briefTurn()
 openBook(false)
}
function resumeRun(){
 if(run.confirmed&&hasResponse())return reflect()
 if(run.note||run.choice||run.seq||run.pairs||run.confirmed)return question()
 read()
}
function back(){
 if(tour)return guideBack()
 if(place==='players')return welcome()
 if(place==='welcome')return
 if(settingsPages.has(place)&&place!=='settings')return settingsBack()

 if(place==='settings'&&returnTo){
  const f=returnTo;returnTo=null;return f()
 }
 if(place==='read'&&run.calendar)return calendar(run.calendar)
 const map={question:read,interact:read,response:run.choice?read:question,reflect:response,skipNote:reflect,reply:reflect,trial:prize,entry:diary,story:historyPage,locked:traveler,wardrobe:traveler,bag:traveler,people:traveler,awards:traveler,volume:books,diary:historyPage,setup:players,celebrate:prize}
 ;(map[place]||home)()
}
function save(){
 show('save','<h1>留下試玩進度</h1><p>這個瀏覽器可以記住一位試玩訪客的日期、完成章節、成就、統計和穿搭。收藏可能看出哪些章節有寫默想。</p>'+fine('不記錄姓名、選項、心情、默想、求助文字或 AI 回應。共用裝置可不儲存。若已存過，會取代上次進度。下次從首頁點「繼續上次試玩」。')+primary('remember','儲存這次的進度')+other('home','這次不存'))
}
function bookmarkReply(data){
 if('stored' in (data||{})){if(data.stored)home();return flash(data.stored?'已留下訪客試玩進度':'本機儲存不可用，仍可在本頁試玩')}
 if(!Array.isArray(data?.resume))return flash('這個瀏覽器還沒有試玩存檔')
 try{
  const a=data.resume
  saved={guest:unpack(a),day:a[1],official:!!a[2]}
  show('resume','<h1>上次走到第 '+(saved.day+1)+' 天</h1>'+fine('累積 '+days(saved.guest.s)+' 天。載入將取代本頁訪客進度，草稿會清除。')+primary('load','接著走')+other('home','先不載入'))
 }catch{flash('這份試玩進度不完整，未套用')}
}
addEventListener('message',e=>{
 if(parent!==window&&e.source===parent&&e.origin===new URL(location.href).origin&&e.data?.type!=='marker')bookmarkReply(e.data)
})
function act(action,el){
 if(guideAction(action,el)||settingsAction(action,el))return

 const [a,v,z]=action.split(':')
 switch(a){
 case 'help':return openFeedback(el)
 case 'back':return back()
 case 'settings':{
  if(settingsPages.has(place))return exitSettings()
  const old=place,y=scrollY,keep=document.createDocumentFragment()
  if(old!=='book')while(root.firstChild)keep.append(root.firstChild)
  returnTo=()=>{
   if(old==='book')return enter(c.n,'full')
   if(old==='prize'){prize();scrollTo(0,y);return}
   if(old==='read'&&!keep.querySelector('[data-do="question"],[data-do^="story:"]')){read();scrollTo(0,y);return}
   if(old==='home'||old==='welcome'){old==='home'?home():welcome();scrollTo(0,y);return}
   activate(old);root.replaceChildren(keep);scrollTo(0,y)
   if(old==='read'&&!!keepText!==settings.text){read();scrollTo(0,y)}
  }
  const keepText=settings.text
  return prefs()
 }
 case 'size':settings.size=v;return prefs(true)
 case 'variant':settings.v=v;return prefs(true)
 case 'theme':settings.night=!settings.night;return prefs(true)
 case 'reduce':case 'text':case 'fail':settings[a]=!settings[a];return prefs(true)
 case 'who':{
  const fromPicker=place==='players'||place==='welcome'
  choose(v)
  if(v==='new'&&!account.created)return setup()
  return fromPicker?welcome():home()
 }
 case 'gender':setupGender=v;document.querySelectorAll('[data-do^="gender:"]').forEach(b=>b.setAttribute('aria-pressed',b===el));$('#starter').textContent=GENDER_ITEMS[v].map(i=>i.name).join('、')+'會放進行囊。';return
 case 'create':if(!$('#name').value.trim())return flash('請填一個虛構暱稱');s=account.s=fresh($('#name').value.trim().slice(0,12),setupGender);account.created=true;return switchHome()
 case 'save':if(who==='guest')save();return
 case 'remember':if(who==='guest')bookmark('remember',pack());return
 case 'resume':return bookmark('resume')
 case 'load':live.set('guest',saved.guest);choose('guest',saved.day,saved.official);saved=null;return home()
 case 'path':if(who==='volume')choose('guest',day);official=!!+v;chosen=today();return week()
 case 'pickDate':return calendar(v,action)
 case 'calToday':return calendar()
 case 'month':return shiftMonth(+v)
 case 'calendarRead':return fromCalendar(v)
 case 'calendarBack':return calendar(v)
 case 'day':if(place!=='week')return
 case 'advance':if(who==='volume')choose('guest',day);day=a==='day'?+v:Math.min(day+1,6);chosen=today();run={};return home()
 case 'choose':chosen=v;return home()
 case 'painting':return artPage(v)
 case 'full':case 'fast':case 'direct':return enter(chosen,a==='direct'?'read':a)
 case 'enter':return enter(v)
 case 'continue':return resumeRun()
 case 'turn':return turnDesk()
 case 'undo':return deskSet(0)
 case 'notes':return diary()
 case 'bless':return artPage(c.n)
 case 'progress':return historyPage()
 case 'cloud':$('#sky')?.classList.toggle('rise',!!+v);$('#cloudText').textContent=+v?'雲彩從帳幕上升起，百姓收拾營地，沿著路出發。':'雲彩停在帳幕上，百姓在原地安營。';break
 case 'feel':if(+v===5)delete run.mood;else run.mood=+v;break
 case 'mark':case 'external':{
  const gain=markRead()
  const btn=$('[data-do="mark"]');btn.disabled=true;btn.textContent='已記下閱讀'
  $('#readingNote').textContent=gain?'閱讀勳章 · +15 XP':'這次不重複加經驗值。';return
 }
 case 'choice':if(place!=='question'||run.confirmed||s.completed[c.n])return
  run.choice=v;$('[data-do="confirm"]').disabled=false;break
 case 'confirm':if(place==='question'&&run.choice&&!run.confirmed){response()}return
 case 'sort':{const i=+v,j=run.seq.indexOf(i);if(j>=0)run.seq.splice(j,1);else run.seq.push(i);return interact(true)}
 case 'hint':run.hint=true;return interact(true)
 case 'retry':run.seq=[];run.pairs=[];run.left=null;return interact(true)
 case 'left':run.pairs=run.pairs.filter(p=>p[0]!==v);run.left=run.left===v?null:v;return interact(true)
 case 'right':if(!run.left&&!run.pairs.some(p=>p[1]===v))return flash('先點左邊的線索');run.pairs=run.pairs.filter(p=>p[1]!==v);if(run.left)run.pairs.push([run.left,v]);run.left=null;return interact(true)
 case 'compare':case 'skip':run.interact={kind:interactKind(c.d),result:a==='skip'?'skip':'done',hintUsed:!!run.hint};return response()
 case 'example':$('#note').value='（虛構範例）今天和朋友散步，想起剛才讀到的那一幕。';$('#note').dispatchEvent(new Event('input'));return
 case 'submit':return submit()
 case 'claim':{
  const origin=run.calendar
  const r=finalize()
  if(!r){
   if(!s.completed[c.n]&&run.k===c.n)return run.confirmed&&hasResponse()?reflect():question()
   return home()
  }
  r.calendar=origin
  chosen=today()
  return r.badges.length||r.volume?celebrate(r.badges,r.volume):prize()
 }
 case 'after':return v==='prize'?prize():dress(v)
 case 'try':return wardrobe('trial',+v)
 case 'slot':slot=v;trial=worn();picked=-1;return dress(place)
 case 'pick':picked=+v;trial=worn();if(!browse)trial[slot]=s.items[picked];dress(place);return
 case 'wear':case 'remove':return wear(a==='remove')
 case 'story':return story(v)
 case 'entry':return entry(v)
 case 'volume':return volume(v)
 default:if(typeof actions[a]==='function')actions[a]();return
 }
 document.querySelectorAll('[data-do^="'+a+':"]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)))
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(!el||el.disabled||voiceBox.open)return
 act(el.dataset.do,el)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!voiceBox.open&&(tour||place!=='home'))back()})
const startAtGate=q.get('view')==='welcome'||!['who','view','day','schedule','v'].some(k=>q.has(k))
choose(q.get('who')||(startAtGate?'C':'guest'),Math.max(0,Math.min(6,(Number(q.get('day'))||1)-1)),q.get('schedule')==='on')
if(startAtGate)welcome()
else{
 home()
 if(q.get('view')==='read')enter(chosen)
 else if(q.get('view')==='wardrobe')wardrobe()
 else if(['calendar','week','history','players'].includes(q.get('view')))actions[q.get('view')]()
 else if(who==='new')setup()
}
