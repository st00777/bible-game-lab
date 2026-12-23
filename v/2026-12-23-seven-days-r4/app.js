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
const artNote='想像示意，細節以經文為準。'
let place,epoch=0,dispose=()=>{},toastTimer,returnTo=null,saved=null,setupGender='n',guiding=false
const actions={home,calendar,week,recap,travel:traveler,traveler,history:historyPage,settings:prefs,players,guide:tutorial,bag:()=>wardrobe('bag'),closet:()=>wardrobe(),awards,books,people,diary,read:read,readnow:read,question,response,reflect,prize,setup,interact}
function flash(msg){
 clearTimeout(toastTimer);$('#toast').textContent=msg
 toastTimer=setTimeout(()=>$('#toast').textContent='',2600)
}
function drawBar(){
 bar.innerHTML='<div class="barInner">'+(place==='home'?'<span class="brand">'+crest+'靈修冒險</span>':icon('back','返回上一頁','left')+icon('home','回到首頁','home'))+
 '<span class="space"></span>'+button('history',ic('lamp',20)+days()+' 天','lampBtn'+(lit()?' lit':''),'aria-label="累積 '+days()+' 天，今天'+(lit()?'已點燈':'尚未點燈')+'，旅程回顧"')+icon('settings','設定與字級','settings')+button('help',ic('speak',19)+'求助','help')+'</div>'
}
const hints={home:'想慢慢翻頁就按「翻開今日章畫」。也能直接閱讀，兩條路都讀同一章。',read:'金句下方可開啟整章，讀完再回來。往下有背景、段落和下一步。',question:'選最接近自己的一項。確認前都能改選。',interact:'照記得的順序點選。也可以先跳過，看看經文裡的順序。',response:'先停在剛才的回應。接下來可以寫默想，也可以不用寫。',reflect:'試試虛構範例，或留白直接完成。這次試玩不傳出文字。',reply:'按下領取才會點亮今天的燈，收藏會放進行囊。',prize:'今天就能試穿。穿上後回到旅人的畫面看一看。'}
function cue(){
 $('#cue')?.remove()
 if(!guiding||!hints[place])return
 const target=$('.folioText')||$('.page')
 if(!target)return
 target.insertAdjacentHTML('afterbegin','<aside id="cue">'+ic('compass',21)+'<span>'+hints[place]+'</span>'+button('dismiss',place==='prize'?'知道了':'結束帶路')+'</aside>')
 if(place==='prize')guiding=false
}
function activate(view){
 if(place==='settings'&&view!=='settings')returnTo=null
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
 '<div class="titleBlock">'+kicker((done?'已完成':official&&!todayKeys().some(k=>getChapter(k))?'最近可讀章節':official?'今日靈修':who==='volume'?'完卷試玩':'今日選讀')+'　'+c.label)+'<h1>'+E(c.name)+'</h1><p>'+text+'</p></div>'+
 (done?primary('story:'+chosen,'回顧這一章')+(others.length?other('choose:'+others[0],'同日另一章 · '+full(others[0])):day<6&&who!=='volume'?other('advance','試玩下一天'):'')+(day===6?other('recap','回看這七天'):'')+other('enter:'+chosen,'直接重讀'):
 (resume?primary('continue','繼續剛才的靈修'):'')+
 primary('full',ic('book',23)+(a?'從書桌翻開':official&&!todayKeys().some(k=>getChapter(k))?'翻開章畫':'翻開今日章畫')+ic('arrow',20))+
 '<div class="two modes">'+button('fast',ic('fast',19)+'快速翻頁')+button('direct',ic('journal',18)+'直接閱讀')+'</div>')+
 '<nav class="dock">'+[['week','map','七日試玩'],['traveler','bag','我的旅人'],['history','journal','旅程回顧'],['guide','compass','帶我走']].map(([a,i,t])=>button(a,ic(i,22)+t)).join('')+'</nav>'+
 '<div class="lab">'+button('players','換旅人試玩')+(who==='guest'?button('save','留下試玩進度'):'')+button('resume','繼續上次試玩')+'</div>'+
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
 [['從這裡開始',['guest','new','member','volume']],['走過不同的日子',['7','30','100','300','return','done','all','catchup']],['CC 的六位合成玩家',['A','B','C','D','E','F']]].map(([h,ids])=>'<h2>'+h+'</h2><div class="two">'+ids.map(id=>toggle('who:'+id,(samples[id]?id+' · ':'')+scenarios[id],id===who)).join('')+'</div>').join('')+
 other('resume','繼續上次留下的訪客進度')+other('home','回到今天'))
}
function setup(){
 setupGender='n'
 show('setup','<h1>和旅人見面</h1>'+fine('這是獨立試玩，不必提供真名。')+'<label>旅人暱稱（最多 12 字）<input maxlength="12" autocomplete="off" id="name" placeholder="例如 小禾"></label><div class="wrap">'+['m','f','n'].map((k,i)=>toggle('gender:'+k,['弟兄','姐妹','不設定'][i],i===2)).join('')+'</div><p id="starter">旅人的外衣會放進行囊。</p>'+primary('create','開始旅程')+other('players','回到玩家選擇'))
}
function tutorial(){
 show('guide','<h1>一起翻開第一頁</h1>'+sequence([['選一種讀法','完整翻頁可以往左拖、往右收。趕時間就用快速翻頁，也可以直接讀。'],['讀一節，再看全章','先安靜讀金句。從「讀整章」打開 Bible.com，回來後往下看背景、段落和難處。'],['回應經文','排序題可以先跳過。遇到情境題，選最貼近你的一項，再按確認。'],['留一點時間','可以不寫默想。試玩只用虛構文字，AI 回應是預寫示例。'],['領取收藏','領取時才算完成。第一天就可以從領獎頁試穿。']])+primary('lead','陪我走一遍')+other('direct','直接閱讀今天這章')+other('home','自己走走'))
}
function prefs(keep=false){
 show('settings','<h1>閱讀設定</h1><h2>字級</h2><div class="wrap">'+['sm','md','lg'].map((k,i)=>toggle('size:'+k,['小','中','大'][i],settings.size===k)).join('')+'</div><h2>閱讀方式</h2><div class="wrap">'+
 toggle('theme','夜間紙色',settings.night)+toggle('reduce','減少動態',reduced())+toggle('text','文字導讀',settings.text)+'</div>'+fine('開啟減少動態或系統減動時，三種入口都直接閱讀。')+
 '<h2>完整體驗</h2><div class="two">'+toggle('variant:B','B 經文章畫',settings.v==='B')+toggle('variant:A','A 立體書桌',settings.v==='A')+'</div><h2>試玩工具</h2>'+toggle('fail','模擬 AI 無法連線',settings.fail)+row('players','換旅人試玩','新玩家、回歸、CC 範例','bag')+(who==='guest'?other('save','留下訪客試玩進度'):'')+primary('back','回到剛才的畫面'),keep)
}
function artPage(k){
 c=get(k)
 show('art',kicker(c.label)+'<h1>'+E(c.name)+'</h1><div class="land">'+painting(c)+'</div>'+fine(E(c.alt))+fine(artNote)+'<p>'+E(c.caption)+'</p>'+verse(c.d)+primary('enter:'+k,'直接閱讀')+other('home','回今天'))
}
// The confirmed choice belongs to this synthetic account and chapter only.
// Never include it in the bookmark or retain reflection text across accounts.
const confirmedChoices=new WeakMap()
function confirmations(){
 if(!confirmedChoices.has(account))confirmedChoices.set(account,new Map())
 return confirmedChoices.get(account)
}
function enter(k,pace='read',origin=''){
 if(!getChapter(k))return
 c=get(k)
 if(run.k!==c.n)run={k:c.n}
 run.calendar=origin
 const choice=confirmations().get(c.n)
 if(choice&&!s.completed[c.n])Object.assign(run,{choice,confirmed:true})
 if(pace==='read'||reduced())return read()
 if(pace==='fast'&&Element.prototype.animate)return briefTurn()
 openBook(false)
}
function resumeRun(){
 if(run.note||run.confirmed)return reflect()
 if(run.choice||run.seq)return question()
 read()
}
function back(){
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
addEventListener('message',e=>{
 if(e.source!==parent||parent===window)return
 if('stored' in (e.data||{})){if(e.data.stored)home();return flash(e.data.stored?'已留下訪客試玩進度':'本機儲存不可用，仍可在本頁試玩')}
 if(!Array.isArray(e.data?.resume))return flash('這個瀏覽器還沒有試玩存檔')
 try{
  const a=e.data.resume
  saved={guest:unpack(a),day:a[1],official:!!a[2]}
  show('resume','<h1>上次走到第 '+(saved.day+1)+' 天</h1>'+fine('累積 '+days(saved.guest.s)+' 天。載入將取代本頁訪客進度，草稿會清除。')+primary('load','接著走')+other('home','先不載入'))
 }catch{flash('這份試玩進度不完整，未套用')}
})
function act(action,el){
 const [a,v,z]=action.split(':')
 switch(a){
 case 'help':return openFeedback(el)
 case 'back':return back()
 case 'settings':{
  if(place==='settings')return back()
  const old=place,y=scrollY,keep=document.createDocumentFragment()
  if(old!=='book')while(root.firstChild)keep.append(root.firstChild)
  returnTo=()=>{
   if(old==='book')return enter(c.n,'full')
   if(old==='read'&&!keep.querySelector('[data-do="question"],[data-do^="story:"]')){read();scrollTo(0,y);return}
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
 case 'lead':guiding=true;return home()
 case 'dismiss':guiding=false;return $('#cue')?.remove()
 case 'who':guiding=false;choose(v,v==='C'?1:0,v==='C');return v==='new'&&!account.created?setup():home()
 case 'gender':setupGender=v;document.querySelectorAll('[data-do^="gender:"]').forEach(b=>b.setAttribute('aria-pressed',b===el));$('#starter').textContent=GENDER_ITEMS[v].map(i=>i.name).join('、')+'會放進行囊。';return
 case 'create':if(!$('#name').value.trim())return flash('請填一個虛構暱稱');s=account.s=fresh($('#name').value.trim().slice(0,12),setupGender);account.created=true;return home()
 case 'save':if(who==='guest')save();return
 case 'remember':if(who==='guest')parent.postMessage({type:'remember',value:pack()},'*');return
 case 'resume':return parent.postMessage({type:'resume'},'*')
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
 case 'choice':if(place!=='question'||run.confirmed||confirmations().has(c.n))return
  run.choice=v;$('[data-do="confirm"]').disabled=false;break
 case 'confirm':if(place==='question'&&run.choice&&!run.confirmed){confirmations().set(c.n,run.choice);response()}return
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
  if(!r)return home()
  r.calendar=origin;confirmations().delete(r.k)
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
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!voiceBox.open&&place!=='home')back()})
choose(q.get('who'),Math.max(0,Math.min(6,(Number(q.get('day'))||1)-1)),q.get('schedule')==='on')
home()
if(q.get('view')==='read')enter(chosen)
else if(q.get('view')==='wardrobe')wardrobe()
else if(['calendar','week','history','players'].includes(q.get('view')))actions[q.get('view')]()
else if(who==='new')setup()
