'use strict'
const AI_FALLBACK_TEXT = '謝謝你願意把心裡的話帶到神面前。祂看見了。';
const recorder=[]
const $=(q,r=document)=>r.querySelector(q), root=$('#app'),modal=$('#panel'),toast=$('#toast')
const E=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const button=(a,html,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+E(a)+'" '+attrs+'>'+html+'</button>'
const icon=(a,name,k,cls='')=>button(a,ic(k,22),'icon '+cls,'aria-label="'+E(name)+'" title="'+E(name)+'"')
const image=(a,cls='',alt='')=>'<img alt="'+E(alt)+'" class="'+cls+'" src="'+asset(a)+'">'
const arrow=ic('chevron',17), fine=t=>'<p class="fine">'+t+'</p>', heading=t=>'<h3>'+t+'</h3>'
const menuRow=(action,title,caption='',glyph='book')=>button(action,(glyph.startsWith('<')?glyph:ic(glyph,25))+'<span><b>'+title+'</b>'+(caption?'<small>'+caption+'</small>':'')+'</span>'+arrow,'row')
const primary=(a,t)=>button(a,t,'primary'), other=(a,t)=>button(a,t,'other')
const divider='<div class="divider">'+ic('star',15)+'</div>'
let timer,epoch=0,dispose=()=>{},place='home',c=null,route=[],chosen=query.has('chapter')&&todayKeys().includes(sampleKey)?sampleKey:'',run={}
const Music={play(){}}
function flash(t){clearTimeout(timer);toast.textContent=t;toast.classList.add('show');timer=setTimeout(()=>toast.classList.remove('show'),2600)}
function size(){document.body.classList.toggle('night',settings.night);document.documentElement.dataset.size=settings.size;document.body.classList.toggle('still',reduced())}
function activate(k){
 dispose();dispose=()=>{};epoch++;place=k;size();document.body.dataset.place=k;closeSheet()
 window.scrollTo(0,0);root.innerHTML=''
}
function closeSheet(){route=[];if(modal.open)modal.close();modal.replaceChildren()}
function sheet(title,content,action,replace=false){
 if(place==='book')stopTurn()
 modal.dataset.screen=action.split(':')[0]
 if(!modal.open)route=[]
 if(replace)route.pop()
 if(route.at(-1)!==action)route.push(action)
 modal.innerHTML='<div class="topSheet">'+(route.length>1?icon('back','上一頁','left'):'')+'<h2 id="heading">'+title+'</h2>'+(action==='voice'?'':voiceLink())+icon('close','關閉','x')+'</div><div class="inside">'+content+'</div>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('.inside',modal).scrollTop=0;$('.topSheet button',modal).focus({preventScroll:true})
}
modal.addEventListener('cancel',e=>{e.preventDefault();back()})
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientY<modal.getBoundingClientRect().top)closeSheet()})
function back(){route.pop();const last=route.pop();if(last)act(last);else closeSheet()}
function voiceLink(){
 return button('voice',ic('speak',20)+'<span>求助</span>','voice help','aria-label="求助與回饋，曠野呼聲" title="曠野呼聲 · 求助與回饋"')
}
function navigation(){return '<div class="nav">'+button('home',ic('left')+' 首頁')+'<span class="spacer"></span>'+icon('settings','設定','settings')+voiceLink()+'</div>'}
function attendance(){
 return button('progress','<i class="light '+(lit()?'on':'')+'">'+ic('lamp',20)+'</i>'+(lit()?'今日已亮':'累積')+' '+days()+' 天','attendance','aria-label="出席燈'+(lit()?'已亮':'')+'，累積 '+days()+' 天，查看靈修進度"')
}
const activeItem=()=>featured()||gearFor(displayKey())[0]
function flatPainting(p){
 const right=['hero','blessing'].includes(p.art),stand=['march','water'].includes(p.art)
 const pos=({rock:10,census:12,bronze:4,cloud:39,valley:3,hero:71,blessing:69,camp:4,offer:6})[p.art]??50
 return '<span class="artBox '+(right?'east':'')+'" style="--pos:'+pos+'%"><span class="artLayer">'+image(p.art,'panorama',pictureInfo(p)[2])+
 (p.n==='NUM9'?'<img alt="" class="column" src="img/reader/num9-cloud-pillar.webp">':'')+
 (stand?image('traveler','onroad'):'')+'</span></span>'
}
function welcome(done){
 if(s.id==='all')return '這段讀經旅程已走完，隨時可以重讀。'
 if(done)return '今天讀過了，想再看時隨時能翻開。'

 if(s.id==='return'&&!lit())return '歡迎回來，從今天這一頁開始。'
 if(lit()&&todayKeys().length>1)return '今天已讀一章，另一章也可以慢慢讀。'
 if(s.id==='first'&&!days())return '和旅人一起，從今天這一章開始。'
 return settings.night?'今晚，從這一頁安靜讀起。':settings.v==='A'?'書攤好了，今天讀到這裡。':'和旅人一起，從這一幕讀起。'
}
function chapters(page){
 const day=todayKeys(),world=settings.v==='B',same=day.every(k=>get(k).book.key===page.book.key)
 if(day.length<2)return world?'<div class="station">'+ic('compass',18)+'今日靈修　'+page.label+'</div>':''
 return '<div class="siblings"><span>'+(world&&same?'今日兩章':'今日共兩章')+'</span>'+day.map(k=>button('pick:'+k,(s.completed[k]?ic('check',16):'')+(world&&same?'第 '+k.match(/\d+$/)[0]+' 章':label(k)),k===page.n?'selected':'','aria-label="'+full(k)+(s.completed[k]?'，已讀完':'')+'" aria-pressed="'+(k===page.n)+'"')).join('')+'</div>'
}
function entry(page,done){
 const caption=s.drafts[page.n]?.stage?'繼續今天的靈修':done?'重讀今日章節':lit()?'開始下一章':'開始今日靈修'
 return '<div class="entry">'+button('start',ic('book',23)+'<strong>'+caption+'</strong>'+ic('right',22),'begin')+'</div>'
}
function shelf(){
 const links=[['library','book','書卷日曆'],['gear','bag','衣櫃'],['people','layers','人物冊'],['path','map','旅程回顧']]
 return '<nav class="shelf" aria-label="探索旅程">'+links.map(([a,i,t])=>button(a,ic(i,24)+t)).join('')+'</nav>'
}
function home(){
 activate('home')
 const k=todayKeys().includes(chosen)?chosen:today(),p=get(k),old=days()?get(byDate().at(-1)):null,done=!!s.completed[k]
 if(settings.v==='A')return deskHome(p,done)
 root.innerHTML='<div class="base camp"><header class="mast"><span class="brand">'+crest+'<b>靈修冒險</b></span><span class="spacer"></span>'+attendance()+icon('settings','設定與文字大小','settings')+voiceLink()+'</header>'+
 '<section class="landscape" aria-label="今日章畫"><div class="chapterTitle"><span>'+E(p.label)+'</span><h1>'+E(p.name)+'</h1></div>'+button('painting:'+k,painting(p)+'<span class="glass">'+ic('expand',17)+' 探索章畫</span>','painting','aria-label="探索章畫，'+E(pictureInfo(p)[2])+'"')+
 button('traveler',(old?image(pinArt(old),'carried'):image('avatar','carried'))+'<span>'+E(s.name==='旅人'?'我的旅人':s.name)+'</span>'+arrow,'inWorld')+'</section>'+
 '<section class="midnight"><div class="destination">'+(todayKeys().length>1?chapters(p):'<div class="station">'+ic('compass',18)+dayLabel(s.date)+'　今日靈修</div>')+
 (['return','all'].includes(s.id)||lit()?'<p>'+welcome(done)+'</p>':'')+'</div>'+
 entry(p,done)+shelf()+
 '<div class="trailFoot">'+button('intro',ic('compass',20)+' 旅人帶路・教學','guideEntry')+
 button('sim',dayLabel(s.date)+' · 試玩 '+ic('down',14),'simEntry')+'</div></section></div>'
}
function settingsPanel(){
 sheet('設定',menuRow('font','文字大小','小、中、大字','text')+
 menuRow('tempo','翻頁方式',tempos[settings.pace],'book')+
 menuRow('motion','減少動態',reduced()?'已開啟':'已關閉','fast')+
 menuRow('account','帳號與保存','試玩不連接帳號','lock')+
 menuRow('intro','旅人帶路','重新練習六種操作','compass')+
 menuRow('sim','試玩設定',modes[s.id]+' · 換章、日夜與進度','settings'),'settings')
}
function sim(){
 sheet('切換試玩情境',labLinks()+'<div class="simtools">'+other('light',ic(settings.night?'sun':'moon')+(settings.night?'切到白天':'切到夜間'))+other('as',settings.guest?'看登入示意':'看訪客示意')+'</div>'+heading('試看不同章畫')+'<div class="samples">'+samples.map(k=>button('sample:'+k,label(k),'other','aria-pressed="'+((chosen||today())===k)+'"')).join('')+'</div>'+fine('切換章畫會載入對應日期的模擬進度。重整即復原。')+
 [['first','首次來訪','還沒有完成紀錄'],['7','已走 7 天','已走過前七個讀經日'],['30','累積 30 天','從隨身裝備回到曾讀過的章節'],['100','累積 100 天','衣角與行囊留下旅途痕跡'],['300','累積 300 天','含分日完成的合併章'],['book','完卷後','走完腓利門書，回到今天'],['return','久別回來','走過 30 天，隔一段時間再回來'],['done','今天讀完','今天的進度已讀，可回顧'],['volume','完卷體驗','腓利門書，全卷一章'],['all','全部讀完','本次樣本的 27 卷、315 章']].map(([id,t,d])=>menuRow('simday:'+id,t,d,id===s.id?'check':'leaf')).join('')+
 heading('模擬日期 · '+s.date)+other('advance','到下一個讀經日')+other('reset','重置這個情境')+
 fine('本版只在記憶體內試玩。不上傳、無真實登入、AI 或留言服務。請勿輸入個人資訊。'),'sim')
}
function act(a){
 const [kind,v]=a.split(':')
 switch(kind){
 case 'back':return back()
 case 'close':return closeSheet()
 case 'home':chosen=c&&todayKeys().includes(c.n)&&s.drafts[c.n]?.stage?c.n:'';return home()
 case 'tempo':return sheet('翻頁方式',Object.entries(tempos).map(([id,name])=>menuRow('pace:'+id,name,{read:'點開始就看經文',fast:'短暫翻頁後自動進入',full:'拖曳畫頁或按翻頁按鈕'}[id],settings.pace===id?'check':'book')).join('')+fine('開啟減少動態時，一律直接閱讀。'),'tempo')
 case 'pace':settings.pace=v;return back()
 case 'pick':chosen=v;home();$('[data-do="pick:'+v+'"]')?.focus({preventScroll:true});return
 case 'painting':return enlarge(get(v))
 case 'paintRead':closeSheet();if(place==='book'&&v===c.n)return read();return enter(v,'read')
 case 'sample':{
  if(!samples.includes(v))return
  startDate=findScheduleDate(v);switchDay(['all','volume','done'].includes(s.id)?'first':s.id)
  if(!todayKeys().includes(v)){const id=s.id,key='sample/'+startDate+'/'+id;if(!histories.has(key)||!getScheduleChapters(histories.get(key).date).map(kc).includes(v)){const preview=simulate(id);histories.set(key,preview)}s=histories.get(key)}
  chosen=v;return home()
 }
 case 'intro':return intro()
 case 'sim':return sim()
 case 'light':settings.night=!settings.night;return home()
 case 'as':settings.guest=!settings.guest;resetThreads();return home()
 case 'simday':switchDay(v);chosen='';return home()
 case 'advance':{const n=keys[keys.indexOf(s.date)+1];if(!n)return sheet('到這一頁為止',fine('這份排程到 2027 年 1 月 15 日。')+other('close','回到試玩'),'limit');s.date=n;chosen='';return home()}
 case 'reset':return sheet('重置這個試玩情境？',fine('只重置目前的假進度，也會清除本情境的試寫文字。')+primary('confirmreset','重置模擬進度')+other('back','保留'),'reset')
 case 'confirmreset':resetThreads();switchDay(s.id,true);chosen='';return home()
 case 'settings':return settingsPanel()
 case 'motion':settings.reduce=!settings.reduce;size();if(place==='book'&&reduced())return read();return settingsPanel()
 case 'font':return sheet('文字大小',[['sm','小字'],['md','中字'],['lg','大字']].map(([id,t])=>menuRow('size:'+id,t,'靈修冒險，從今天開始',settings.size===id?'check':'text')).join(''),'font')
 case 'size':settings.size=v;size();return closeSheet()
 case 'account':return sheet('帳號與保存',heading(settings.guest?'訪客畫面示意':'登入後畫面示意')+fine('這是獨立試玩，所有資料只在本頁的記憶體。正式版的 Google、LINE 登入、訪客與跨裝置保存都由原系統處理。這裡不接受帳號或密碼。')+other('close','繼續試玩'),'account')
 case 'voice':return openVoice()
 case 'spot':return reveal(+v)
 case 'dismiss':return skipGuide()
 case 'practice':return practice(v)
 case 'lesson':return practice(v)
 case 'again':return practice('today')
 case 'lessons':return endPractice(true)
 case 'exitPractice':return endPractice(false)
 default:if(!visitAtelier(kind,v,a)&&!collection(kind,v,a))flow(kind,v)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b&&!b.disabled){
  const fromScreen=modal.open?modal.dataset.screen:''
  act(b.dataset.do)
  guideEvent(b.dataset.do,fromScreen)
 }
})
document.addEventListener('error',e=>{
 const img=e.target
 if(img instanceof HTMLImageElement&&img.closest('.actor')){
  img.hidden=true
  const person=img.closest('.actor')
  if(img.classList.contains('figure'))person.classList.add('noFigure')
  if(img.matches('.ornament,.garment,.prop'))person.classList.add('incomplete')
  return
 }
 if(img instanceof HTMLImageElement&&img.closest('.base,#panel,.journeyPage')){img.hidden=true;img.parentElement.classList.add('missingArt')}
},true)
