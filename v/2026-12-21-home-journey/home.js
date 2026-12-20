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
let timer,epoch=0,dispose=()=>{},place='home',c=null,route=[],campView=settings.night?2:0,chosen='',run={}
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
 if(!modal.open)route=[]
 if(replace)route.pop()
 if(route.at(-1)!==action)route.push(action)
 modal.innerHTML='<div class="topSheet">'+(route.length>1?icon('back','上一頁','left'):'')+'<h2 id="heading">'+title+'</h2>'+(action==='voice'?'':button('voice','曠野呼聲','help'))+icon('close','關閉','x')+'</div><div class="inside">'+content+'</div>'
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;$('.inside',modal).scrollTop=0;$('.topSheet button',modal).focus({preventScroll:true})
}
modal.addEventListener('cancel',e=>{e.preventDefault();back()})
modal.addEventListener('click',e=>{if(e.target===modal&&e.clientY<modal.getBoundingClientRect().top)closeSheet()})
function back(){route.pop();const last=route.pop();if(last)act(last);else closeSheet()}
function navigation(){return '<div class="nav">'+button('home',ic('left')+' 首頁')+button('voice','曠野呼聲')+icon('settings','設定','settings')+'</div>'}
function attendance(){
 return button('progress','<i class="light '+(lit()?'on':'')+'">'+ic('lamp',20)+'</i>'+(lit()?'今日已亮':'累積')+' '+days()+' 天','attendance','aria-label="出席燈'+(lit()?'已亮':'')+'，累積 '+days()+' 天，查看靈修進度"')
}
function labBar(){
 return '<aside class="lab"><div>'+button('variant:A','A 書桌','', 'aria-pressed="'+(settings.v==='A')+'"')+button('variant:B','B 營地','','aria-pressed="'+(settings.v==='B')+'"')+'</div>'+button('sim','試玩 · '+modes[s.id]+ic('down',16),'sim')+'</aside>'
}
function portrait(){
 const thing=spotlight()
 return button('traveler','<span class="walnut">'+ic('compass',28)+image('avatar','portrait','紅圍巾旅人的肖像')+'</span>'+(thing?image(pinArt(thing),'brooch'):'')+'<span class="plateName">'+E(s.name)+'的行囊</span>','picture')
}
const activeItem=()=>featured()||gearFor(displayKey())[0]
function openVolume(page){
 return button('start','<span class="leftPage"><small>'+dayLabel(s.date)+'</small><strong>'+page.book.name+'</strong><em>第 '+page.n.slice(3)+' 章</em><i>'+ic('leaf',20)+'</i></span><span class="rightPage">'+image(page.art,'etch','今日章節插畫')+'<b>'+E(page.name)+'</b></span><i class="ribbon"></i>','volume','aria-label="開始今天的靈修，'+page.label+'"')
}
function welcome(done){
 if(s.id==='all')return '這段讀經旅程已走完，隨時可以重讀。'
 if(done)return '今天的這一段，留在手記裡了。'
 if(settings.night)return '今晚，從這一頁安靜讀起。'
 if(s.id==='return'&&!lit())return '歡迎回來，從今天這一頁開始。'
 if(s.id==='first'&&!days())return '初次來到這裡？從今天這一章開始。'
 return settings.v==='A'?'書攤好了，今天讀到這裡。':s.date===startDate&&!lit()?'帶著行囊，來到加低斯。':'和旅人一起，翻開今天這一頁。'
}
function entry(page,done){
 const caption=done?'重讀今日章節':s.drafts[page.n]?.stage?'繼續今天的靈修':lit()?'開始下一章':'開始今日靈修'
 const day=todayKeys()
 return '<div class="entry">'+button('start',ic('book',23)+'<strong>'+caption+'</strong>'+ic('right',22),'begin')+
 '<div class="tempos" role="group" aria-label="開始時的翻頁方式">'+Object.entries(tempos).map(([k,name])=>button('pace:'+k,name,'','aria-pressed="'+(settings.pace===k)+'"')).join('')+'</div>'+
 (day.length>1?'<div class="siblings"><span>今日共兩章</span>'+day.map(k=>button('pick:'+k,(s.completed[k]?ic('check',16):'')+label(k),k===page.n?'selected':'')).join('')+'</div>':'')+'</div>'
}
function shelf(){
 return '<nav class="shelf" aria-label="我的旅程">'+[['library','book','書卷'],['people','layers','人物冊'],['notes','journal','旅人手記'],['gear','bag','裝備'],['bless','pin','祝福']].map(([action,i,t])=>button(action,ic(i,23)+t)).join('')+'</nav>'
}
function pastLine(){
 const p=spotlight()
 if(!p)return menuRow('intro','認識這趟旅程','從一段經文到第一件裝備','compass')
 const it=activeItem()
 return menuRow('story:'+p.n,'留在桌上的一頁',label(p.n)+'　'+E(it?.name||p.name),image(pinArt(p),'coin'))
}
function desktop(p,done){
 return '<section class="workspace">'+portrait()+(days()?button('drawer',ic('journal',17)+' 書籤','drawerTab'):'')+button('gear',ic('bag',17)+' 我的衣櫃','hook')+openVolume(p)+'</section>'+
 '<section class="paper"><p class="hello">'+welcome(done)+'</p>'+entry(p,done)+shelf()+'<div class="after">'+pastLine()+'</div></section>'
}
function campArt(){return ['dawn','hero','camp'][campView]}
function camp(p,done){
 const old=spotlight()
 const actions=[['traveler','旅人與行囊','bag'],['path','沿路足跡','map'],['bless','燈下祝福','lamp']]
 const a=actions[campView]
 return '<section class="landscape scene'+campView+'">'+image(campArt(),'panorama',['旅人在桌邊迎接晨光','旅人眺望曠野營地','帳篷裡的燈火'][campView])+
 '<div class="horizon">'+icon('view:-1','上一處風景','left')+button(a[0],ic(a[2],17)+a[1]+arrow,'hot')+icon('view:1','下一處風景','chevron')+'</div>'+
 '<div class="dots" aria-hidden="true">'+actions.map((_,i)=>'<i class="'+(i===campView?'here':'')+'"></i>').join('')+'</div>'+
 '<div class="destination"><div class="station">'+ic('compass',18)+'今日靈修　'+p.label+'</div><h1>'+E(p.name)+'</h1><p>'+welcome(done)+'</p></div></section>'+
 '<section class="midnight">'+entry(p,done)+'<div class="routeLine">'+button(old?'revisit:'+old.n:'intro',old?image(pinArt(old),'coin')+'<span><small>隨身帶著 · '+label(old.n)+'</small><b>'+E(activeItem()?.name||old.name)+'</b></span>':image('avatar','coin')+'<span><small>初到營地</small><b>旅人指南</b></span>','byfire')+button('path',ic('map',22)+' 走過的路 '+arrow,'journey')+'</div>'+shelf()+'</section>'
}
function home(){
 activate('home')
 const focus=todayKeys().includes(chosen)?chosen:today(),p=get(focus)
 const a=settings.v==='A'
 root.innerHTML='<div class="base '+(a?'study':'camp')+'"><header class="mast">'+button('intro',crest+'<b>靈修冒險</b>','brand')+attendance()+button('voice','曠野呼聲','voice')+icon('settings','更多與設定','settings')+'</header>'+
 (a?desktop(p,!!s.completed[focus]):camp(p,!!s.completed[focus]))+
 '<p class="demo">'+(settings.guest?'訪客示意':'已登入示意')+' · 模擬日期 '+s.date+' · 重整後復原</p></div>'+labBar()
 if(!a){
  let origin
  const area=$('.landscape')
  area.onpointerdown=e=>{if(!e.target.closest('button'))origin=[e.clientX,e.clientY]}
  area.onpointercancel=()=>origin=null
  area.onpointerup=e=>{if(origin&&Math.abs(e.clientX-origin[0])>50&&Math.abs(e.clientY-origin[1])<45)act('view:'+(e.clientX<origin[0]?1:-1));origin=null}
 }
}
function settingsPanel(){
 sheet('更多與設定',
 menuRow('font','文字大小','小、中、大字','text')+menuRow('motion',settings.reduce?'減少動態已開啟':'減少動態','系統偏好會優先套用','fast')+
 menuRow('traveler','我的旅人','暱稱、初始裝備、衣櫃與稱號','bag')+menuRow('awards','我的成就','走過的里程碑','star')+
 menuRow('calendar','讀經日曆','補讀、提前讀與合併日','map')+menuRow('account','帳號與保存','試玩不連接任何帳號','lock')+
 menuRow('voice','曠野呼聲','意見與求助','lamp')+menuRow('intro','玩法說明','兩種入口、三種翻頁節奏','book')+menuRow('sim','試玩設定','切換旅程，查看本版說明','settings'),'settings')
}
function sim(){
 sheet('切換試玩情境','<div class="simtools">'+other('light',ic(settings.night?'sun':'moon')+(settings.night?'切到白天':'切到夜間'))+other('as',settings.guest?'看登入示意':'看訪客示意')+'</div>'+fine('主要四組使用同一天、同一章。A 和 B 共用各情境的試玩紀錄。切換情境可以來回看，重新整理才會清空。')+
 [['first','首次來訪','還沒有完成紀錄'],['7','已走 7 天','從民 12 到民 19，含合併日'],['30','累積 30 天','跨書卷，帶著雲彩停住的地方'],['return','久別回來','走過 30 天，隔一段時間再回來'],['done','今天讀完','兩章都已讀，可回顧'],['volume','完卷體驗','腓利門書，全卷一章'],['all','全部讀完','本次樣本的 27 卷、315 章']].map(([id,t,d])=>menuRow('simday:'+id,t,d,id===s.id?'check':'leaf')).join('')+
 heading('模擬日期 · '+s.date)+other('advance','到下一個讀經日')+other('reset','重置這個情境')+
 fine('本版只在記憶體內試玩。不上傳、無真實登入、AI 或留言服務。請勿輸入個人資訊。'),'sim')
}
function intro(){
 sheet('歡迎來到靈修冒險',image('hero','wide')+heading('今天，先讀一章')+
 '<p>跟著教會的進度，從今天的經文開始。可以先讀整章，再回來看金句和導讀。選一個貼近自己的情境，默想可以寫，也可以留白。</p>'+
 heading('想怎麼翻開？')+'<p>完整翻頁能用手拖曳立體書，也能按一下翻頁。快速翻頁會自動翻開一頁。直接閱讀會跳過書桌。三種方式都能自由切換。</p>'+
 heading('把走過的路帶在身邊')+'<p>完成後，從裝備回到當天的經文，或在人物冊找曾經遇過的人。只在自己翻開時才顯示手記裡的文字。回來時，隨時從當天讀起。</p>'+
 primary('close','知道了')+menuRow('profile','設定我的旅人','也可以稍後再選','bag'),'intro')
}
function act(a){
 const [kind,v]=a.split(':')
 switch(kind){
 case 'back':return back()
 case 'close':return closeSheet()
 case 'home':chosen='';return home()
 case 'variant':settings.v=v;return home()
 case 'pace':settings.pace=v;home();return
 case 'pick':chosen=v;return home()
 case 'view':campView=(campView+Number(v)+3)%3;return home()
 case 'intro':return intro()
 case 'sim':return sim()
 case 'light':settings.night=!settings.night;campView=settings.night?2:0;return home()
 case 'as':settings.guest=!settings.guest;return home()
 case 'simday':switchDay(v);chosen='';campView=settings.night?2:0;return home()
 case 'advance':{const n=keys[keys.indexOf(s.date)+1];if(!n)return sheet('到這一頁為止',fine('這份排程到 2027 年 1 月 15 日。')+other('close','回到試玩'),'limit');s.date=n;chosen='';campView=settings.night?2:0;return home()}
 case 'reset':return sheet('重置這個試玩情境？',fine('只重置目前的假進度，也會清除本情境的試寫文字。')+primary('confirmreset','重置模擬進度')+other('back','保留'),'reset')
 case 'confirmreset':switchDay(s.id,true);chosen='';campView=settings.night?2:0;return home()
 case 'settings':return settingsPanel()
 case 'motion':settings.reduce=!settings.reduce;size();if(place==='book'&&reduced())return read();return settingsPanel()
 case 'font':return sheet('文字大小',[['sm','小字'],['md','中字'],['lg','大字']].map(([id,t])=>menuRow('size:'+id,t,'靈修冒險，從今天開始',settings.size===id?'check':'text')).join(''),'font')
 case 'size':settings.size=v;size();return closeSheet()
 case 'account':return sheet('帳號與保存',heading(settings.guest?'訪客畫面示意':'登入後畫面示意')+fine('這是獨立試玩，所有資料只在本頁的記憶體。正式版的 Google、LINE 登入、訪客與跨裝置保存都由原系統處理。這裡不接受帳號或密碼。')+other('close','繼續試玩'),'account')
 case 'voice':return sheet('曠野呼聲',fine('預覽版不會真的送出。只示範流程，請填虛構內容。')+'<label>今天的感覺<select><option>平靜</option><option>有動力</option><option>有點累</option><option>經文太難</option><option>其他</option></select></label><label>想說的是<select><option>靈性感受</option><option>遊戲體驗</option><option>我的異象</option><option>其他</option></select></label><label>試寫留言<textarea id="message" maxlength="300" rows="3" autocomplete="off"></textarea></label>'+primary('voicePreview','模擬送出，不會傳送')+other('back','返回試玩'),'voice')
 case 'voicePreview':recorder.push({type:'feedback-preview'});return sheet('曠野呼聲',fine('已完成試填，文字已清除，沒有送出。')+primary('close','回到試玩'),'voice',true)
 default:if(!collection(kind,v,a))flow(kind,v)
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(b&&!b.disabled)act(b.dataset.do)
})
document.addEventListener('error',e=>{
 const img=e.target
 if(img instanceof HTMLImageElement&&img.closest('.base,#panel,.journeyPage')){img.hidden=true;img.parentElement.classList.add('missingArt')}
},true)
