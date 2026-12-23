'use strict'
const voiceBox=document.getElementById('voice')
let caller,originalScroll,draft={}
const choices={
 mood:['今天靈修的感覺如何？','平靜','有動力','有點累','經文太難','其他'],
 category:['分類','靈性感受','遊戲體驗','我的異象','其他'],
 identity:['身分','匿名填寫','具名留言'],
 reply:['希望收到團隊回覆？','我想收到回覆','不用回覆']
}
function openFeedback(el){
 caller=el;originalScroll=scrollY;draft={}
 if(place==='book')stopTurn()
 form()
}
function voiceView(title,html){
 voiceBox.removeAttribute('aria-describedby')
 voiceBox.innerHTML='<div class="callTop"><h2 id="call">'+title+'</h2>'+icon('close','關閉求助','x')+'</div><div class="inside">'+html+'</div>'
 if($('#careLine',voiceBox))voiceBox.setAttribute('aria-describedby','careLine')
 if(!voiceBox.open){
  suspendCoach(true)
  voiceBox.open=true;voiceBox.setAttribute('open','')
  for(const el of [root,bar])el.inert=true
  document.getElementById('shade').hidden=false
 }
 voiceBox.scrollTop=0
 $('button',voiceBox).focus({preventScroll:true})
}
function closeFeedback(){
 if(!voiceBox.open)return
 voiceBox.open=false;voiceBox.removeAttribute('open')
 document.getElementById('shade').hidden=true
 for(const el of [root,bar])el.inert=false
 suspendCoach(false)
 voiceBox.replaceChildren();draft={}
 if(caller?.isConnected){caller.focus({preventScroll:true});scrollTo(0,originalScroll)}
 voiceBox.dispatchEvent(new Event('close'))
}
document.addEventListener('keydown',e=>{
 if(!voiceBox.open)return
 if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeFeedback();return}
 if(e.key!=='Tab')return
 const els=[...voiceBox.querySelectorAll('button:enabled,textarea:enabled')].filter(el=>el.getClientRects().length)
 const first=els[0],last=els.at(-1)
 if((e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){
  e.preventDefault();(e.shiftKey?last:first).focus()
 }
},true)
function form(){
 voiceView('曠野呼聲・求助與回饋','<p id="careLine">急需有人陪，請直接聯絡牧者或小組長</p><p>這不是即時服務。試玩只用虛構內容，不會傳送。</p>'+
 fine('留言會附上目前的章節（'+c.label+'）。匿名不附姓名或帳號，自己也無法讀回或收到回覆。具名須登入，只有本人和管理者能閱讀。')+
 (account.member?other('inbox',unread()?'我的留言 · 有未讀回覆':'我的留言'):'')+
 Object.entries(choices).map(([k,[t,...opts]])=>'<fieldset><legend>'+t+'</legend><div class="wrap">'+opts.map((v,j)=>toggle('opt:'+k+':'+j,v,false)).join('')+'</div></fieldset>').join('')+
 '<label>想多說什麼嗎？（選填）<textarea rows="3" id="feedback" maxlength="300" autocomplete="off" spellcheck="false"></textarea></label><p id="warning" role="alert"></p>'+primary('send','模擬送出，不會傳送'))
 $('#feedback').value=draft.text||''
 $('#feedback').oninput=e=>draft.text=e.target.value
 updateForm()
}
function updateForm(){
 for(const el of voiceBox.querySelectorAll('[data-do^="opt:"]')){
  const [,k,v]=el.dataset.do.split(':')
  el.setAttribute('aria-pressed',draft[k]===+v)
  el.disabled=k==='reply'&&draft.identity===0
 }
 $('#warning').textContent=draft.identity===0?'匿名不提供回覆。':draft.identity===1&&!account.member?'具名需要登入，試玩可改選匿名或從首頁切換到模擬登入。':''
}
voiceBox.onclick=e=>{
 e.stopPropagation()
 const el=e.target.closest('[data-do]')
 if(!el||el.disabled)return
 const [a,k,v]=el.dataset.do.split(':')
 if(a==='close')return closeFeedback()
 if(a==='form')return form()
 if(a==='inbox'&&account.member){
  seenMail.add(who)
  const help=$('[data-do="help"]',bar)
  help.classList.remove('unseen');help.removeAttribute('aria-label')
  return voiceView('我的留言',fine('本次試玩的具名留言，重整即清除。')+(sampleMail()?'<div class="item"><b>遊戲體驗 · 示範回覆</b><p>想找衣櫃嗎？從首頁進入「我的旅人」就能找到。</p></div>':account.threads.length?'':fine('目前沒有留言。'))+account.threads.map(m=>'<div class="item"><b>'+E(m.chapter)+' · '+choices.category[m.category+1]+'</b><p>'+E(m.text||'沒有附上文字')+'</p>'+fine(m.reply?'不用回覆':'模擬等待回覆')+'</div>').join('')+other('form','回到表單'))
 }
 if(a==='opt'){
  if(k==='identity'&&draft.identity!==+v)delete draft.reply
  draft[k]=+v
  if(draft.identity===0)draft.reply=1
  return updateForm()
 }
 if(a!=='send')return
 const missing=Object.keys(choices).find(key=>draft[key]===undefined)
 if(missing){
  $('#warning').textContent='請先選擇「'+choices[missing][0]+'」'
  $('[data-do="opt:'+missing+':0"]',voiceBox).focus();return
 }
 if(draft.identity===1&&!account.member)return updateForm()
 const named=draft.identity===1
 if(named)account.threads.unshift({...draft,chapter:c.label})
 draft={}
 voiceView('試填完成',fine(named?'沒有傳送。具名範例留在本頁，重整即清除。':'沒有傳送。已清除匿名內容。')+(named?other('inbox',unread()?'我的留言 · 有未讀回覆':'我的留言'):'')+primary('close','回到試玩'))
}
