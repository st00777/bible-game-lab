'use strict'
function changeAccount(id,legacy=false){
 if(!switchTo(id,legacy))return flash('無法切換，請確認瀏覽器可寫入。')
 fitting=null;backup={};memory={};Music.mute();preference=s.pace
 try{sessionStorage.removeItem(NS+'resume')}catch{}
 modal.innerHTML='';home();flash(uid==='guest'?'已登出，回到訪客。':'已切換到模擬旅人 · '+s.name)
}
function act(raw){
 const [k,v,w]=raw.split(':'),i=+v,m=memory
 switch(k){
 case 'home':home();break
 case 'choose':c=get(v);$('.invitation').innerHTML=homeContent();break
 case 'day':home(pickDefaultChapterFrom(getScheduleChapters(v),s.completed));break
 case 'calendar':calendar();break
 case 'month':month=v;calendar();break
 case 'gallery':gallery();break
 case 'pick':home(v);break
 case 'begin':begin(c.n);break
 case 'goto':begin(v);break
 case 'start':begin(c.n,v);break
 case 'readnow':begin(c.n,'read');break
 case 'turn':turnDesk();break
 case 'undo':deskSet(0);break
 case 'settings':settings();break
 case 'account':account();break
 case 'remember':if(remember())account();else flash('這次未能記住裝置。');break
 case 'logout':changeAccount('guest');break
 case 'legacy':case 'new':changeAccount(freshCode(),k==='legacy');break
 case 'login':{
  const id=$('#code').value.trim().toLowerCase()
  if(!/^[a-f0-9]{16}$/.test(id)||!localStorage.getItem(address(id))){$('#loginError').textContent='本機找不到這個旅人碼。';break}
  changeAccount(id);break}
 case 'lab':laboratory();break
 case 'ai':mode=v;laboratory();break
 case 'net':network=v;flush();laboratory();break
 case 'flush':flush();setTimeout(()=>{if(overlay==='lab')laboratory()},100);break
 case 'font':save(a=>{a.size=a.fontSize=i;a.changedAt=Date.now()});document.documentElement.dataset.size=s.size;settings();break
 case 'reduce':save(a=>a.reduce=!a.reduce);document.body.classList.toggle('still',s.reduce);settings();break
 case 'sound':save(a=>a.sound=!a.sound);if(s.sound){Music.prime();Music.play('start')}else Music.mute();settings();break
 case 'tempo':tempoPicker();break
 case 'pace':preference=v;save(a=>a.pace=v);closeSheet();if(place==='home')$('.invitation').innerHTML=homeContent();break
 case 'instructions':openSheet('使用說明與更新','<h3>從今天的經文開始</h3><p>先看導讀，點「讀整章」前往聖經公會。回到畫中點星光，再按「讀下一步」。問題、心情、默想都可以略過。</p><h3>回到這趟旅程</h3><p>從旅人手記查看出席、行囊與私人日記。在模擬帳號記下旅人碼，關閉分頁後可在原瀏覽器接續。共用手機請登出。</p><h3>更新公告 · 2026.12.19</h3><p>第三階段「水與曠野」加入教會日曆、民數記新插畫、難處說明、裝備試穿與模擬回覆。僅供虛構內容試玩，沒有連接真實帳號。</p>','instructions','settings');break
 case 'guide':case 'hard':showGuide(k==='hard');break
 case 'external':case 'readmark':recordRead(k==='external'?'link':'self');break
 case 'mode':read(view==='scene'?'text':'scene');break
 case 'keep':if(save(a=>a.keep=a.keep===c.n?'':c.n)){const b=$('[data-act="keep"]');b.classList.toggle('marked',s.keep===c.n);b.setAttribute('aria-label',s.keep?'移除留頁':'留在桌上');flash(s.keep?'已將這章留在營地。':'已移除留頁。')}break
 case 'mark':if(save(a=>{if(a.marks[c.n]?.spot===i)delete a.marks[c.n];else a.marks[c.n]={spot:i,at:Date.now()}})){paint();updateBody();flash(s.marks[c.n]?'風景已留在手記。':'已取下。')}break
 case 'look':discover(i);break
 case 'voice':m.who=i;for(const node of all('.witness'))node.outerHTML=voices();if($('.valley'))$('.valley').dataset.voice=i;break
 case 'journey':playMarch();break
 case 'stepday':showDay(i);break
 case 'walkpause':stopMarch(true);break
 case 'replay':resetMarch();siteIndex=-1;paint();updateBody();Music.play('air');break
 case 'expand':{const full=document.body.classList.toggle('panorama');const b=$('[data-act="expand"]');b.innerHTML=ic(full?'x':'expand');b.setAttribute('aria-label',full?'收起風景':'放大風景');paint();break}
 case 'revisit':begin(v,'read');siteIndex=+w;if(c.illustrated)read('scene');else updateBody();break
 case 'recall':recall(v||s.wear);break
 case 'question':question();break
 case 'option':choice=v;all('.answer',modal).forEach(el=>el.setAttribute('aria-pressed',el.dataset.act===raw));$('[data-act="respond"]').disabled=false;break
 case 'skipQ':case 'respond':case 'resolve':resolveQuestion(k==='skipQ');break
 case 'left':{
  const prev=m.rows.findIndex(r=>r[0]===i)
  if(prev>=0)m.rows.splice(prev,1)
  else if(c.d.interact.kind==='order')m.rows.push([i])
  else m.left=i
  interaction();break}
 case 'right':{
  const prev=m.rows.findIndex(r=>r[1]===i)
  if(prev>=0)m.rows.splice(prev,1)
  else if(m.left!==undefined){m.rows.push([m.left,i]);delete m.left}
  interaction();break}
 case 'hint':m.hint=true;interaction();break
 case 'resetQ':m.rows=[];delete m.left;interaction();break
 case 'mood':mood();break
 case 'feel':if(v==='none')delete m.mood;else m.mood=moods[i];updateBody();noteBox();break
 case 'write':noteBox();break
 case 'submit':submit();break
 case 'retry':{
  const entry=uid==='guest'?m.guestNote:noteHistory(s,c.n).find(a=>a.id===m.noteId)
  if(entry){m.answer=null;aiPanel();requestReply(c,m.noteId,entry.reflectionText,m)}
  break}
 case 'finish':ending();break
 case 'stay':begin(c.n,'read');break
 case 'journal':fitting=null;journal(v);break
 case 'books':books();break
 case 'book':book(v);break
 case 'intro':intro(v);break
 case 'people':people(v);break
 case 'entry':entry(v);break
 case 'draft':begin(v,'read');noteBox();break
 case 'achievements':achievements();break
 case 'items':inventory();break
 case 'try':fitting=null;closet('hat',i);break
 case 'closet':fitting=null;closet();break
 case 'slot':closet(v);break
 case 'fit':closet('hat',i);break
 case 'off':fitting[v==='hand'?'item':v]='';closet(v);break
 case 'dress':if(entitled(s)&&fitting&&save(a=>{Object.assign(a,fitting,{changedAt:Date.now()});unlock(a)})){fitting=null;journal('kit')}break
 case 'cancelFit':fitting=null;journal('kit');break
 case 'rename':openSheet('旅人模樣','<label>暱稱<input id="nick" maxlength="12" autocomplete="off" value="'+E(s.name)+'"></label><label>外型<select id="gender">'+[['n','不設定'],['f','姐妹'],['m','弟兄']].map(([a,t])=>'<option value="'+a+'" '+(s.gender===a?'selected':'')+'>'+t+'</option>').join('')+'</select></label>'+solid('named','儲存'),'rename','journal');break
 case 'named':save(a=>{a.name=$('#nick').value.trim()||'晨曦';a.gender=$('#gender').value;a.changedAt=Date.now()});journal();break
 case 'spread':openSheet('最近的三頁',Object.keys(s.completed).slice(-3).reverse().map(get).filter(Boolean).map(p=>'<article class="storyRow"><img class="banner" src="'+sceneSrc(p)+'" alt=""><h3>'+p.label+'</h3><blockquote>'+E(p.verse[0])+'</blockquote>'+quiet('goto:'+p.n,'重讀')+'</article>').join(''),'story','journal');break
 case 'wear':if(s.completed[v]&&save(a=>a.wear=a.wear===v?'':v)){
  if(overlay==='journal')journal('kit')
  if($('.wear'))$('.wear').textContent=s.wear===c.n?'取下別針':'戴在行囊上'
  if(place==='home'){$('.hero-pin')?.remove();if(s.wear)$('.horizon').insertAdjacentHTML('beforeend',B('recall',badge(s.wear),'hero-pin'))}
  if(place==='read'&&$('#scene'))scene()
 }break
 case 'share':openSheet('只分享這一頁','<p id="publicText">'+E(c.label+'　'+s.items.filter(a=>a.chapter===c.d.chapter).map(a=>a.emoji+a.name).join('、'))+'</p>'+solid('copy','複製文字')+fine('只複製章名和裝備，不會傳送。'),'share');break
 case 'copy':navigator.clipboard?.writeText($('#publicText').textContent).then(()=>{closeSheet();flash('已複製章名與裝備。')},()=>$('#publicText').focus());break
 case 'help':help();break
 case 'send':{
  const signed=uid!=='guest'&&$('#signed')?.checked,body=$('#letter').value.trim(),want=!!$('#want')?.checked
  if(!body){$('#feedbackStatus').textContent='請先寫一行虛構留言。';break}
  if(!save(a=>{if(signed)a.threads.unshift({category:$('#category').value,need:$('#need').value||undefined,status:'new',want,at:Date.now(),messages:[['我',body]]});a.feedback=true;unlock(a)}))break
  openSheet('模擬送出完成',fine('無人收到。'+(signed?'可到「我的留言」模擬後續。':'匿名內容不保留。'))+(signed?solid('threads','我的留言'):solid('dismiss','回到剛才那一頁')),'voice');break}
 case 'threads':threads();break
 case 'thread':thread(i);break
 case 'simulate':case 'follow':case 'endThread':case 'expire':{
  if(uid==='guest')break
  const reply=$('#letter')?.value.trim()
  if(k==='follow'&&!reply)break
  if(save(a=>{
   const t=a.threads[i],next=k==='simulate'?'awaiting_player':k==='follow'?'awaiting_admin':'closed'
   if(!canTransition(t.status,next))throw Error('transition')
   if(k==='expire'){closeExpired(a,t.at+30*86400000);return}
   t.status=next;t.at=Date.now()
   if(k==='simulate'){t.unreadByPlayer=true;t.messages.push(['模擬回覆','已收到這則試寫。需要繼續補充時，可以在這裡接著寫。'])}
   if(k==='follow')t.messages.push(['我',reply])
  }))thread(i)
  break}
 case 'dismiss':closeSheet();break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open){
 if(document.body.classList.contains('panorama'))act('expand');else if(place!=='home')home()
}})
function launch(){
 const errors=validateReading()
 if(CONTENT_CHECK.errors.length||errors.length){root.textContent='本次章節資料未能完整載入。請重新整理，原來的紀錄仍在。';return}
 let resume
 try{resume=JSON.parse(sessionStorage.getItem(NS+'resume'));sessionStorage.removeItem(NS+'resume')}catch{}
 if(params.has('chapter')){
  const n=params.get('chapter'),k=/^\d+$/.test(n)?'NUM'+n:n
  if(get(k)){history.replaceState(null,'',location.pathname);begin(k,preference);return}
 }
 if(resume?.uid===uid&&Date.now()-resume.at<3600000&&get(resume.n)){
  begin(resume.n,'read',true);if(resume.view==='scene')read('scene');if(resume.guide)showGuide();return
 }
 home()
}
launch()
