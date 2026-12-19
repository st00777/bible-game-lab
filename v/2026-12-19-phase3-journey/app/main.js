'use strict'
const $=(q,r=document)=>r.querySelector(q), all=(q,r=document)=>Array.from(r.querySelectorAll(q))
const root=$('#app'),modal=$('#modal'),message=$('#status')
const asset=k=>window.PACK?.[k]||'art/'+k+'.webp'
const get=n=>n?pageFor(n):null,escapeText=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const sceneSrc=c=>asset(c.art)
const icon=(a,name,k,cls='round')=>button(a,ic(k),'icon '+cls,'aria-label="'+name+'" title="'+name+'"')
const button=(a,label,cls='',attrs='')=>'<button type="button" data-act="'+a+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
const badge=(n,cls='')=>'<img class="badge '+cls+'" src="'+asset(pinArt(get(n)))+'" alt="'+get(n).treasure+'">'
const date=t=>new Date(t).toLocaleDateString('zh-TW',{month:'long',day:'numeric'})
const tempos={full:['完整翻頁','desk','坐到書桌前，親手翻過立體書頁。'],fast:['快速翻頁','fast','一拍翻過插畫，自動進入畫中。'],read:['直接閱讀','book','直接到經文。想看風景時，再走進畫中。']}
const reduced=()=>s.reduce||matchMedia('(prefers-reduced-motion:reduce)').matches
const line=()=>'<div class="rule" aria-hidden="true"><i></i>'+ic('star',14)+'<i></i></div>'
let c=null, place='home',view='scene',siteIndex=-1,choice=-1,overlay='',memory={},epoch=0,dispose=()=>{},tm,backup={},jump=null
const params=new URLSearchParams(location.search)
let preference=['full','fast','read'].includes(params.get('pace'))?params.get('pace'):s.pace
function flash(text){clearTimeout(tm);message.textContent=text;message.classList.add('show');tm=setTimeout(()=>message.classList.remove('show'),3200)}
function save(change){let ok=commit(change);if(!ok)flash('瀏覽器未能保存，請勿關閉未存文字。');return ok}
function leave(){stopMarch();message.classList.remove('show');++epoch;$('.canvas')?._clearTrace?.();dispose();dispose=()=>{};document.body.classList.remove('panorama')}
function activate(k){place=k;document.body.dataset.screen=k;document.documentElement.dataset.size=s.size;document.body.classList.toggle('still',s.reduce);document.title=(k==='home'?'水與曠野':c.name)+' · 曠野行記';window.scrollTo(0,0)}
function openSheet(label,body,kind='',back=''){
 if(place==='book')stopTurn();if(place==='read')stopMarch()
 overlay=kind;modal.className='sheet '+kind
 modal.innerHTML='<div class="modalHead">'+(back?icon(back,'返回','left'):'')+'<h2 id="heading">'+label+'</h2>'+(kind==='voice'?'':button('help','曠野呼聲','help'))+icon('dismiss','關閉','x')+'</div><div class="sheetBody">'+body+'</div>'
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function closeSheet(){overlay='';if(modal.open)modal.close()}
modal.addEventListener('cancel',e=>{e.preventDefault();closeSheet()})
modal.addEventListener('click',e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeSheet()}})
function tempoPicker(){
 openSheet('你想怎麼開始？','<p class="muted">選好後，這次和下一次都用這個節奏。每一條路都能看見金句、導讀和收藏。</p><div class="methods">'+Object.entries(tempos).map(([k,[t,sym,desc]])=>button('pace:'+k,ic(sym,26)+'<span><b>'+t+'</b><small>'+desc+'</small></span>'+(preference===k?ic('check'):' '),'method','aria-pressed="'+(preference===k)+'"')).join('')+'</div>','pace')
}
const pinArt=p=>p.pin||p.art
const B=button,E=escapeText
const quiet=(a,t)=>B(a,t,'quiet'),solid=(a,t)=>B(a,t,'solid full'),outline=(a,t)=>B(a,t,'outline full')
const seg=(key,pairs,val)=>'<div class="seg">'+pairs.map(([k,t])=>B(key+':'+k,t,'','aria-pressed="'+(val===k)+'"')).join('')+'</div>'
const rule=(a,t,v='')=>B(a,'<b>'+t+'</b><em>'+v+' '+ic('chevron',15)+'</em>','setting')
const fine=t=>'<small class="fine">'+t+'</small>'
const tag=(p)=>chapterLabel(p.d.chapter)
const chapterLink=(p,t='讀整章')=>'<a class="external" href="'+p.url+'" target="_blank" rel="noopener noreferrer" data-act="external">'+t+ic('external',15)+'</a>'
const md=d=>Number(d.slice(5,7))+' 月 '+Number(d.slice(-2))+' 日'
let today=dateStr(new Date()),selectedDay=today,month=today.slice(0,7),todayKeys=[]
function refreshDay(){const day=dateStr(new Date());if(day===today)return;today=day;if(place==='home'&&!modal.open)home()}
setInterval(refreshDay,60000)
const keysAt=d=>getScheduleChapters(d).filter(getChapter).map(chapterKey)
function navigation(start=false){
 const who=uid==='guest'?'訪客':'模擬帳號'
 return '<header class="nav">'+(start?B('account',crest+'<span>靈修冒險<small>'+who+' · 試玩</small></span>','brand'):B('home',ic('left',16)+'營地','return'))+'<div class="tools">'+B('help','曠野呼聲'+(s.threads.some(t=>t.unreadByPlayer)?' •':''),'help')+B('journal',ic('journal',21)+'<span>旅人手記</span>','nav-journal','aria-label="旅人手記"')+icon('settings','閱讀與入書設定','settings')+'</div></header>'
}
function homeContent(){
 const same=selectedDay===today,group=keysAt(selectedDay)
 const status=!todayKeys.length&&same?'今日進度準備中 · 選讀':same?'今日讀經':selectedDay<today?'補讀':'提前讀'
 const dateLine=(same?'':md(selectedDay)+' · ')+status+'　'+c.label
 const swap=group.length>1?'<div class="twins">'+group.map(k=>B('choose:'+k,(s.completed[k]?'✓ ':'')+get(k).label,'','aria-pressed="'+(k===c.n)+'"')).join('')+'</div>':''
 const go=s.completed[c.n]?'重訪這一章':preference==='full'?'翻開手記':tempos[preference][0]
 return '<div class="chapterline"><i></i><span>'+dateLine+'</span><i></i></div><h2>'+(c.illustrated?c.name:c.book.name+'的旅程')+'</h2><p>'+c.quote+'</p>'+swap+'<div class="enterRow">'+B('begin',ic(tempos[preference][1],23)+go+ic('arrow',20),'gold begin')+B('tempo',ic('down',17),'gold tempo','aria-label="選擇入書節奏"')+'</div>'+Object.entries(tempos).filter(([k])=>k!==preference).map(([k,[t]])=>B('start:'+k,t,'bypass')).join('')+B('guide','先看導讀','bypass')+(s.keep?B('goto:'+s.keep,ic('pin',14)+tag(get(s.keep)),'bypass kept'):'')
}
function home(pick){
 try{sessionStorage.removeItem(NS+'resume')}catch{}
 closeSheet();leave();today=dateStr(new Date());todayKeys=keysAt(today)
 const fallback=Object.keys(paintings)[new Date().getDate()%Object.keys(paintings).length]
 c=get(pick)||get(todayKeys.length?todayChapterFor(today,s.completed):fallback)
 selectedDay=pick?findScheduleDate(c.d.chapter):today
 month=(SCHEDULE[selectedDay]?selectedDay:findScheduleDate(c.d.chapter)).slice(0,7)
 activate('home');memory={};backup={};siteIndex=-1
 const stops=[['calendar','calendar','讀經日曆',md(today)],['gallery','icon-rock','插畫選章','曠野 '+Object.keys(paintings).length+' 景'],['books','icon-census','書卷人物','書架與成就'],['journal','avatar','旅人手記','裝備與日記']]
 root.innerHTML=`<div class="landing"><div class="horizon"><img class="dawn" src="${asset('dawn')}" fetchpriority="high" alt=""><div class="haze"></div>${s.wear?B('recall',badge(s.wear),'hero-pin'):''}</div>
 ${navigation(true)}<main class="welcome"><div class="logotype"><h1><img src="${asset('wordmark')}" alt="曠野行記"></h1><div class="volume">水 與 曠 野</div></div>
 <section class="invitation" aria-live="polite">${homeContent()}</section></main>
 <div class="trailhead"><nav class="road" aria-label="營地"><div class="pathline"></div>${stops.map(([a,img,title,sub])=>B(a,'<span class="land"><img src="'+asset(img==='calendar'?'icon-cloud':img)+'" alt=""></span><span class="coord"><span>'+sub+'</span><strong>'+title+'</strong></span>','station')).join('')}</nav></div></div>`
 if(blocked)flash('瀏覽器無法儲存，請先複製想留的文字。')
}
function begin(n,pace=preference,resume=false){
 closeSheet();leave();c=get(n)||c;choice=-1;siteIndex=-1;memory={};backup={};Music.prime()
 if(!resume)save(a=>a.last=c.n)
 if(pace==='read')return read('text')
 if(reduced())return read(c.illustrated?'scene':'text')
 if(pace==='fast')return briefTurn()
 openBook(false)
}
function calendar(){
 const [y,m]=month.split('-').map(Number),first=new Date(y,m-1,1),rows=[]
 for(let i=0;i<first.getDay();i++)rows.push('<i></i>')
 for(let day=1;day<=new Date(y,m,0).getDate();day++){
  const when=calDateStr(y,m-1,day),ks=keysAt(when),count=ks.filter(k=>s.completed[k]).length
  const labels=ks.map(k=>tag(get(k))).join('、')
  rows.push(B('day:'+when,'<b>'+day+'</b><small>'+(ks.length>1?count+'/'+ks.length:ks.length?labels:'準備中')+'</small>',(count===ks.length&&count?'finished ':'')+(when===today?'current':''),'aria-label="'+when+' '+labels+'" '+(!ks.length?'disabled':'')))
 }
 const move=i=>dateStr(new Date(y,m-1+i,1)).slice(0,7)
 openSheet('讀經日曆',`<div class="month">${icon('month:'+move(-1),'上個月','left')}<b>${y} 年 ${m} 月</b>${icon('month:'+move(1),'下個月','right')}</div><div class="grid">${[...'日一二三四五六'].map(t=>'<span>'+t+'</span>').join('')}${rows.join('')}</div>${fine('綠底為已讀完的進度。合併日分章領取，同一天的出席只記一次。')}${outline('home','回到今天')}${rule('day:2026-12-31','合併日 · 民 18、19','12 月 31 日')}${rule('day:2027-01-01','合併日 · 民 20、21','1 月 1 日')}`,'calendar')
}
function gallery(){
 openSheet('曠野的插畫','<p class="muted">選一幅畫走進經文。每一章都可補讀、提前讀。</p><div class="gallery">'+Object.keys(paintings).sort((a,b)=>get(a).num-get(b).num).map(k=>{
 const p=get(k)
 return B('pick:'+k,'<img src="'+sceneSrc(p)+'" alt=""><span><small>'+md(findScheduleDate(p.d.chapter))+'　'+tag(p)+'</small>'+(p.name.length>7?p.short:p.name)+(s.completed[k]?' ✓':'')+'</span>','plate')
 }).join('')+'</div>'+outline('calendar','全部讀經進度'),'gallerySheet')
}
function settings(){
 openSheet('閱讀與入書',rule('account',uid==='guest'?'訪客 · 切換帳號':'模擬帳號與補送',E(s.name))+
 rule('tempo','入書方式',tempos[preference][0])+'<div class="setting"><b>經文字級</b>'+seg('font',[[1,'標準'],[2,'大'],[3,'特大']],s.size)+'</div>'+
 rule('reduce','減少動態',reduced()?'開啟':'關閉')+rule('sound','環境與樂音',s.sound?'開啟':'關閉')+rule('lab','模擬服務','AI 與網路')+rule('instructions','使用說明與更新公告')+fine('試玩只用虛構資料。共用裝置請先登出。未加密，請勿輸入私密內容。'),'settings')
}
function account(){
 openSheet('模擬帳號',`<p class="summary">${uid==='guest'?'訪客 · 默想不保存':'旅人 '+E(s.name)+' · 本機模擬'}</p><p class="muted">只用虛構內容。所有資料都在這個瀏覽器，沒有網路帳號。關閉分頁前記下旅人碼，下次可在同一瀏覽器接續。請勿分享旅人碼。</p>
 ${uid!=='guest'?'<p class="code">'+uid+'</p>'+rule('rename','名字與外型',E(s.name))+rule('remember','在私人裝置記住旅人',remembered()?'已開啟':'關閉')+fine('共用裝置請保持關閉。登出會取消記住，並登出同瀏覽器其他開著的分頁。')+outline('logout','登出 · 回到訪客'):''}
 <p id="syncStatus" class="fine"></p>${rule('lab','模擬服務與補送')}${line()}
 <label>接續旅人碼<input autocomplete="off" placeholder="16 位旅人碼" id="code" maxlength="16"></label>${solid('login','接續這位旅人')}<div id="loginError" role="status"></div>
 ${rule('new','建立新的模擬旅人')}${rule('legacy','體驗虛構舊玩家','含舊日記和衣櫃')}${fine('各帳號、訪客和舊版試玩彼此獨立，不會帶入其他人的紀錄。')}`,'account','settings')
 syncStatus()
}
function laboratory(){
 openSheet('模擬服務','<p>只在本機模擬 AI、網路和收件匣。這些設定只影響當前分頁。</p><h3>AI 回覆</h3>'+seg('ai',[['normal','一般'],['timeout','逾時'],['fail','失敗']],mode)+'<h3>章節與默想</h3>'+seg('net',[['online','連線'],['offline','離線'],['reject','拒寫'],['slow','慢速'],['lost','遺失確認']],network)+fine('慢速延遲四秒。遺失確認會模擬已送達，但裝置未收到確認。還原連線會重送。')+'<p class="muted">等待補送　默想 '+s.pending.length+' 篇 · 章節 '+s.queue.length+' 筆</p>'+outline('flush','現在補送'),'lab','settings')
}
