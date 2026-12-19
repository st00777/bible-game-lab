'use strict'
const $=(q,r=document)=>r.querySelector(q), all=(q,r=document)=>Array.from(r.querySelectorAll(q))
const root=$('#app'),modal=$('#modal'),message=$('#status')
const asset=k=>window.PACK?.[k]||'art/'+k+'.webp'
const get=n=>chapters.find(c=>c.n===Number(n)),escapeText=t=>String(t??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
const sceneSrc=c=>asset(c.art)
const icon=(a,name,k,cls='round')=>button(a,ic(k),'icon '+cls,'aria-label="'+name+'" title="'+name+'"')
const button=(a,label,cls='',attrs='')=>'<button type="button" data-act="'+a+'" class="'+cls+'" '+attrs+'>'+label+'</button>'
const badge=(n,cls='')=>'<img class="badge '+cls+'" src="'+asset('pin'+n)+'" alt="'+get(n).treasure+'">'
const date=t=>new Date(t).toLocaleDateString('zh-TW',{month:'long',day:'numeric'})
const tempos={full:['完整入書','desk','坐到書桌前，親手翻過立體書頁。'],fast:['快速翻頁','fast','一拍翻過插畫，自動進入畫中。'],read:['直接閱讀','book','直接到經文。想看風景時，再走進畫中。']}
const reduced=()=>s.reduce||matchMedia('(prefers-reduced-motion:reduce)').matches
const line=()=>'<div class="rule" aria-hidden="true"><i></i>'+ic('star',14)+'<i></i></div>'
let c=get(s.last)||chapters[0], place='home',view='scene',siteIndex=-1,choice=-1,overlay='',memory={},epoch=0,dispose=()=>{},tm,backup={},jump=null
const params=new URLSearchParams(location.search)
let preference=['full','fast','read'].includes(params.get('pace'))?params.get('pace'):s.pace
function flash(text){clearTimeout(tm);message.textContent=text;message.classList.add('show');tm=setTimeout(()=>message.classList.remove('show'),3200)}
function save(change){let ok=Shelf.commit(change);if(!ok)flash('瀏覽器未能保存，請勿關閉未存文字。');return ok}
function leave(){stopMarch();message.classList.remove('show');++epoch;$('.canvas')?._clearTrace?.();dispose();dispose=()=>{};document.body.classList.remove('panorama')}
function activate(k){place=k;document.body.dataset.screen=k;document.documentElement.dataset.size=s.size;document.body.classList.toggle('still',s.reduce);document.title=(k==='home'?'雲起之時':c.name)+' · 曠野行記';window.scrollTo(0,0)}
function tools(home=false){return '<div class="tools">'+button('journal',ic('journal',21)+'<span>旅人手記</span>'+(s.wear?badge(s.wear,'tiny'):''),'nav-journal','aria-label="旅人手記"')+'<i></i>'+icon('sound',s.sound?'關閉聲音':'開啟聲音',s.sound?'audio':'muted')+icon('settings','閱讀與入書設定','settings')+'</div>'}
function navigation(isHome=false){return '<header class="nav">'+(isHome?'<div class="brand">'+crest+'<span>靈修冒險</span></div>':button('home',ic('left',18)+'回營地','return'))+tools(isHome)+'</header>'}
function awards(){return chapters.filter(a=>s.done[a.n])}
function road(){
 return '<nav class="road" aria-label="選擇一段旅程"><div class="pathline"></div>'+chapters.map(a=>button('choose:'+a.n,'<span class="land"><img alt="" src="'+asset('icon-'+a.art)+'">'+(s.done[a.n]?badge(a.n,'achieved'):'')+'</span><span class="coord"><span>民數記 '+a.n+' 章</span><strong>'+a.short+'</strong></span>','station '+(a===c?'here':''),'aria-pressed="'+(a===c)+'" aria-label="民數記第 '+a.n+' 章，'+a.name+'"')).join('')+'</nav>'
}
function homeContent(){
 const title= s.done[c.n]?'重訪這一章':preference==='full'?'翻開手記':preference==='fast'?'快速翻頁':'直接閱讀'
 return '<div class="chapterline"><i></i><span>民數記　第 '+c.n+' 章</span><i></i></div><h2>'+c.name+'</h2><p>'+c.quote+'</p><div class="enterRow">'+button('begin',ic(tempos[preference][1],23)+title+ic('arrow',21),'gold begin')+button('tempo',ic('down',17),'gold tempo','aria-label="選擇進入方式"')+'</div>'+button(preference==='read'?'book':'readnow',preference==='read'?'完整入書':'直接閱讀','bypass')+button(preference==='fast'?'book':'quicknow',preference==='fast'?'完整入書':'快速翻頁','bypass alternate')+(s.keep&&s.keep!==c.n?button('goto:'+s.keep,ic('pin',14)+'留頁 · 第 '+s.keep+' 章','bypass kept'):'')
}
function personalPin(){return button('keepsake',badge(s.wear),'hero-pin','aria-label="回望'+get(s.wear).treasure+'的經文"')}
function home(pick){
 leave()
 if(location.search&&params.has('chapter')){
  const direct=new URL(location.href)
  direct.searchParams.delete('chapter');direct.searchParams.delete('pace')
  history.replaceState(history.state,'',direct.href)
 }
 if(pick)c=get(pick)||c
 activate('home')
 const opened=awards().length
 root.innerHTML='<div class="landing"><div class="horizon"><img class="dawn" src="'+asset('dawn')+'" fetchpriority="high" alt=""><div class="haze"></div>'+(s.wear?personalPin():'')+'</div>'+navigation(true)+
 '<main class="welcome"><div class="logotype"><h1><img src="'+asset('wordmark')+'" alt="曠野行記"></h1><div class="volume">雲 起 之 時</div></div><section class="invitation" aria-live="polite">'+homeContent()+'</section></main>'+
 '<div class="trailhead">'+road()+'</div></div>'
 if(!Shelf.stored())flash('目前的瀏覽器無法保存旅程。')
}
function choose(n){
 c=get(n);if(!c)return
 $('.invitation').innerHTML=homeContent();all('.station').forEach(el=>{const active=el.dataset.act==='choose:'+n;el.classList.toggle('here',active);el.setAttribute('aria-pressed',active)})
 if(!reduced())$('.invitation').animate([{opacity:.26,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'ease-out'})
 Music.play('pick')
}
function begin(n,pace=preference){
 closeSheet();leave();c=get(n)||c;choice=-1;siteIndex=-1;memory={};save(o=>o.last=c.n);Music.prime()
 if(pace==='read')return read('text',false)
 if(reduced())return read('scene',false)
 if(pace==='fast')return briefTurn()
 return openBook(false)
}
function openSheet(label,body,kind='',back=''){
 if(place==='book')stopTurn();if(place==='read')stopMarch()
 overlay=kind;modal.className='sheet '+kind
 modal.innerHTML='<div class="modalHead">'+(back?icon(back,'返回','left'):'')+'<h2 id="heading">'+label+'</h2>'+icon('dismiss','關閉','x')+'</div><div class="sheetBody">'+body+'</div>'
 if(!modal.open)modal.showModal();modal.scrollTop=0
}
function syncDraft(){
 const field=$('[data-act="write"]')
 if(field)field.innerHTML=ic('feather',19)+((!s.shared&&s.drafts[c.n])||backup[c.n]?'繼續寫':'寫下默想')
}
function closeSheet(){
 if(overlay==='writing'&&$('#ink'))backup[c.n]=$('#ink').value
 overlay='';if(modal.open)modal.close();syncDraft()
}
modal.addEventListener('cancel',e=>{e.preventDefault();closeSheet()})
modal.addEventListener('click',e=>{if(e.target===modal){const b=modal.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeSheet()}})
function tempoPicker(){
 openSheet('你想怎麼開始？','<p class="muted">選好後，這次和下一次都用這個節奏。每一條路都能看見完整的經文、發現和收藏。</p><div class="methods">'+Object.entries(tempos).map(([k,[t,sym,desc]])=>button('pace:'+k,ic(sym,26)+'<span><b>'+t+'</b><small>'+desc+'</small></span>'+(preference===k?ic('check'):' '),'method','aria-pressed="'+(preference===k)+'"')).join('')+'</div>','pace')
}
function settings(){
 const rule=(a,tag,v)=>button(a,'<b>'+tag+'</b><em>'+v+'</em>','setting')
 openSheet('閱讀與入書',rule('tempo','入書方式',tempos[preference][0]+' ›')+'<div class="setting"><b>經文字級</b><div class="seg">'+[1,2,3].map((v,i)=>button('font:'+v,['標準','大','特大'][i],'','aria-pressed="'+(s.size===v)+'"')).join('')+'</div></div>'+
 rule('reduce','減少動態',reduced()?'開啟':'關閉')+rule('sound','環境與樂音',s.sound?'開啟':'關閉')+
 '<p class="muted">跟隨系統的減少動態設定。書頁和場景也能不經動畫直接操作。</p>'+rule('shared','共用裝置模式',s.shared?'開啟':'關閉')+
 '<p class="muted">開啟時，文字只在目前分頁暫留，舊手記隱藏。裝備、探索與留句仍會在本機顯示。共用裝置模式沒有密碼鎖。</p>'+
 (location.protocol.startsWith('http')?'<a href="probe.html" class="setting"><b>這部裝置的翻頁測試</b>'+ic('chevron')+'</a>':'')+
 button('reset','清除這份試玩紀錄','quiet danger')+'<small class="fine">僅供試玩，請使用虛構內容。資料不與第一階段或正式遊戲互通。</small>','settings')
}
function confirmSheet(title,text,ok,label='確認'){openSheet(title,'<p>'+text+'</p><div class="duo">'+button('dismiss','取消','outline')+button(ok,label,'solid')+'</div>','confirm')}
function showGuide(){
 openSheet('民數記第 '+c.n+' 章','<img class="banner" src="'+asset(c.art)+'" alt=""><p class="summary">'+c.intro+'</p>'+c.sections.map(([r,t])=>'<div class="passage"><b>第 '+r+' 節</b><p>'+t+'</p></div>').join('')+'<a target="_blank" rel="noreferrer" class="outline full" href="https://rcuv.hkbs.org.hk/CUNP1/NUM/'+c.n+'/">到聖經公會讀整章 '+ic('external',16)+'</a><small class="fine">上方為導讀。章頁經文採新標點和合本（神）。讀整章需網路。</small>','guide')
}
function question(i=choice){
 openSheet('換作是我','<p class="summary">'+c.question+'</p>'+c.choices.map(([v],j)=>button('option:'+j,'<i>'+('ABCD'[j])+'</i><span>'+v+'</span>','answer','aria-pressed="'+(i===j)+'"')).join('')+
 button('respond:'+i,'就選這一句','solid full',i<0?'disabled':'')+'<small class="fine">可略過，可改選。只有你主動收入手記才會保存。</small>','ask')
}
function noteBox(){
 openSheet('寫下一句','<p class="summary">'+c.prompt+'</p><label class="fine" for="ink">民數記 '+c.n+' 章　·　'+(s.shared?'共用裝置，不寫入本機':'存在這個瀏覽器，未加密')+'</label><textarea id="ink" placeholder="我想記住……" rows="6"></textarea><div id="draftState" class="fine" role="status">請用虛構內容。'+(s.shared?'關閉分頁後不保留。':'草稿會自動暫存在本機。')+'</div><div class="duo">'+button('discard','放棄草稿','outline')+button('saveNote',s.shared?'這次先留著':'存入手記','solid')+'</div>'+(!s.shared&&s.notes[c.n]?.length?button('notes:'+c.n,'看這章的手記','quiet'):'') ,'writing')
 const t=$('#ink');t.value=backup[c.n]??(s.shared?'':s.drafts[c.n]||'');t.oninput=()=>{backup[c.n]=t.value;if(!s.shared)$('#draftState').textContent=Shelf.commit(o=>o.drafts[c.n]=t.value)?'草稿已留在這個瀏覽器。':'無法保存，請先複製原文。'}
}
function saveNote(){
 const t=$('#ink').value
 if(!t.trim()){$('#draftState').textContent='可以留白，關閉就好。';return}
 if(s.shared){backup[c.n]=t;closeSheet();flash('已留在目前分頁，關閉分頁就會清除。');return}
 if(!Shelf.commit(o=>{(o.notes[c.n]??=[]).push({at:Date.now(),text:t});delete o.drafts[c.n]})){
 $('#draftState').textContent='沒有存入，文字仍在這裡。請先複製。';return}
 closeSheet();delete backup[c.n];syncDraft();flash('這一篇已收進旅人手記。')
}
function entries(n){if(s.shared)return
 openSheet('第 '+n+' 章的手記',(s.notes[n]||[]).map((v,i)=>'<div class="passage"><b>'+new Date(v.at).toLocaleString('zh-TW')+'</b><p class="note">'+escapeText(v.text)+'</p>'+button('verseDemo:'+n,ic('leaf',16)+'默想回覆示例','quiet demoLink')+button('removeEntry:'+n+':'+i,'刪除這一篇','quiet')+'</div>').reverse().join('')||'<p>這一章還沒留下文字。</p>','entries','journal')
}
function takeAlong(target){
 const old=get(target)
 const isSix=old.n===6&&s.blessing!==null
 openSheet(old.treasure,'<div class="keepsake"><img class="banner" src="'+asset(old.art)+'" alt="">'+badge(old.n)+'</div><p class="summary">'+(isSix?'你在第六章留下的祝福':old.meaning)+'</p><blockquote>'+(isSix?old.verse[s.blessing]:old.verse.join(''))+'</blockquote><p class="ref">民數記 '+(isSix?'6:'+(24+s.blessing):old.ref)+'</p><p class="muted">'+(place==='home'?'這是你在'+date(s.done[target])+'讀到的那一頁。':c.n===9?'如今站在帳幕前，讀來有什麼不同？':c.n===10?'把它放在行進的隊伍裡，再讀一次。':c.n===13?'兩種聲音之間，哪句話還在耳邊？':'想把這一句也帶給誰？')+'</p>'+button('dismiss',place==='home'?'回到營地':'回到第 '+c.n+' 章','solid full'),'echo')
}
function journal(tab='trail'){
 const pins=awards(),w=get(s.wear)
 const tabs='<div class="seg tabs">'+[['trail','我的足跡'],['kit','行囊'],['shelf','留頁與手記']].map(([k,label])=>button('journal:'+k,label,'','aria-pressed="'+(k===tab)+'"')).join('')+'</div>'
 const port='<div class="profile"><img class="port" src="'+asset('dawn')+'" alt=""><div>'+button('rename',escapeText(s.name)+' '+ic('pen',15),'ename')+'<p>'+pins.length+' 段旅程　·　'+Shelf.total()+' 處發現</p></div>'+(w?badge(w.n,'profilePin'):'')+'</div>'
 let list=''
 if(tab==='trail'){
 const finds=chapters.flatMap(a=>Object.entries(s.found[a.n]||{}).map(([i,at])=>({a,i:+i,at}))).sort((a,b)=>b.at-a.at)
 list=(finds.length?'<p class="muted">沿著自己發現的次序，從最近的一站重訪。</p>':'<p class="muted">在章節裡走近一處風景，這裡就會留下位置。重訪同一處，只留一條足跡。</p>')+
 finds.map(({a,i,at})=>button('revisit:'+a.n+':'+i,'<img alt="" src="'+asset('icon-'+a.art)+'"><span><small>'+date(at)+'　民數記 '+a.n+' 章</small><b>'+a.spots[i][3]+'</b></span>'+ic('chevron',16),'record')).join('')
 if(s.done[6]&&s.done[9]&&s.done[10])list+=button('story',ic('map')+'攤開三頁，看這趟旅程','outline full')
 if(!finds.length||!s.done[13])list+=button('goto:13',ic('compass')+'下一程　以實各谷','quiet')
 }
 if(tab==='trail')list=memoryTrail()+list
 if(tab==='kit')list=chapters.map(a=>'<article class="kit">'+(s.done[a.n]?button('token:'+a.n,badge(a.n),'openPin','aria-label="回望'+a.treasure+'的經文"'):badge(a.n,'dim'))+'<div><small>民 '+a.n+'　'+(s.done[a.n]?date(s.done[a.n])+' 收入':'讀到這裡就能收藏')+'</small><h3>'+a.treasure+'</h3><p>'+a.meaning+'</p><div class="inline">'+button(s.done[a.n]?'token:'+a.n:'goto:'+a.n,s.done[a.n]?'回望經文':'翻開章節','quiet')+(s.done[a.n]?button('wear:'+a.n,w===a?'取下':'戴上','mini'):'')+'</div></div></article>').join('')
 if(tab==='shelf')list=(s.blessing!==null?'<article class="passage"><b>我留下的祝福　民 6:'+(24+s.blessing)+'</b><blockquote>'+get(6).verse[s.blessing]+'</blockquote>'+button('clearBless','移除留句','quiet')+'</article>':'')+
 (s.keep?button('goto:'+s.keep,ic('pin')+'留在桌上的第 '+s.keep+' 章','outline full'):'')+
 (s.shared?'<p>共用裝置模式下，私人文字已隱藏。</p>':chapters.map(a=>'<div class="setting"><b>民數記 '+a.n+' 章</b>'+(s.drafts[a.n]?button('draft:'+a.n,'繼續草稿','quiet'):'')+(s.notes[a.n]?.length?button('notes:'+a.n,'打開 '+s.notes[a.n].length+' 篇','mini'):s.drafts[a.n]?'':button('draft:'+a.n,'寫一句','quiet'))+'</div>').join(''))+'<small class="fine">本人點開手記才顯示內容。試玩資料未加密，請勿保留真實私密資訊。</small>'
 openSheet('旅人手記',port+tabs+list,'journal')
}
function story(){
 openSheet('回頭看這三頁',chapters.slice(0,3).map((a,i)=>'<article class="storyRow"><img class="banner" alt="" src="'+asset(a.art)+'"><p><b>民 '+a.n+'　'+['祝福','等待','出發'][i]+'　·　'+date(s.done[a.n])+'</b></p><blockquote>'+(i===0?a.verse[s.blessing??2]:a.verse.at(-1))+'</blockquote>'+Object.entries(s.found[a.n]||{}).sort((x,y)=>x[1]-y[1]).map(([k])=>button('revisit:'+a.n+':'+k,ic('compass',14)+a.spots[k][0],'quiet')).join('　')+'</article>').join('')+'<p>在祝福裡聽到平安，跟著雲彩停留和起行，最後走向安歇。你這一路，在哪一頁停得最久？</p>'+button('goto:13','翻到下一程　以實各谷','solid full'),'story')
}

