'use strict'
// A separate modal leaves the current sheet, reader and unsent reflection untouched.
const voiceBox=document.createElement('dialog')
voiceBox.id='voiceBox'
voiceBox.setAttribute('aria-labelledby','voiceTitle')
document.body.append(voiceBox)
const sampleThreads=()=>[
 {mood:'平靜',category:'遊戲體驗',message:'哪裡可以調整字級？',reply:'範例回覆：打開設定，選「文字大小」。',unread:true,lines:[]},
 {mood:'其他',category:'其他',message:'我找到了，謝謝。',closed:true,lines:[]}
]
let demoThreads=sampleThreads()
function resetThreads(){demoThreads=sampleThreads()}
let draft={},anchor=null
const choices={
 mood:['今天靈修的感覺如何？','平靜','有動力','有點累','經文太難','其他'],
 identity:['身分',['anon','匿名填寫'],['named','具名留言']],
 reply:['希望收到團隊回覆？',['yes','我想收到回覆'],['no','不用回覆']],
 category:['分類','靈性感受','遊戲體驗','我的異象','其他']
}
function voiceView(title,content,back=''){
 voiceBox.innerHTML='<div class="topSheet">'+(back?icon(back,'上一頁','left'):'')+'<h2 id="voiceTitle">'+title+'</h2>'+icon('voiceClose','關閉曠野呼聲','x')+'</div><div class="inside">'+content+'</div>'
 if(!voiceBox.open)voiceBox.showModal()
 voiceBox.scrollTop=0;$('.topSheet button',voiceBox).focus({preventScroll:true})
}
function voiceForm(){
 const groups=Object.entries(choices).map(([key,[legend,...options]])=>'<fieldset><legend>'+legend+'</legend>'+options.map(o=>{
  const [v,t]=Array.isArray(o)?o:[o,o]
  return button('opt:'+key+':'+v,t,'opt','aria-pressed="'+(draft[key]===v)+'"'+(key==='reply'&&draft.identity==='anon'?' disabled':''))
 }).join('')+(key==='reply'?'<small id="anonHint" '+(draft.identity==='anon'?'':'hidden')+'>匿名無法收到回覆，想收到回覆請改選具名。</small>':'')+'</fieldset>').join('')
 voiceView('曠野呼聲',fine('意見與求助 · 這裡只供試填，團隊收不到留言。請用虛構內容。')+
 (settings.guest?'':menuRow('inbox','我的留言',demoThreads.some(t=>t.unread)?'有未讀的範例回覆':'具名留言與回覆','journal'))+groups+
 '<label>想多說什麼嗎？（選填）<textarea autocomplete="off" id="message" rows="3" maxlength="300">'+E(draft.message)+'</textarea></label><small id="count">'+(draft.message||'').length+' / 300</small><p role="alert" id="warn"></p>'+
 primary('voicePreview','模擬送出，不會傳送'))
 $('#message').oninput=e=>{draft.message=e.target.value;$('#count').textContent=draft.message.length+' / 300'}
}
function openVoice(){
 if(place==='book')stopTurn()
 anchor={top:scrollY,panel:modal.scrollTop,epoch}
 draft={};voiceForm()
}
voiceBox.onclose=()=>{
 if(voiceBox.open)return
 draft={};voiceBox.replaceChildren()
 const from=anchor
 if(from?.epoch===epoch){
  window.scrollTo(0,from.top)
  if(modal.open)modal.scrollTop=from.panel
 }
}
function inbox(){
 voiceView('我的留言',fine('僅顯示這次試玩的具名留言與虛構範例。')+demoThreads.map((t,i)=>menuRow('thread:'+i,(t.unread?'未讀 · ':'')+t.category+' · '+(t.closed?'已結束':t.reply&&!t.lines.length?'已回覆':'等待回覆'),E(t.message||'（沒有文字內容）'),'journal')).join(''),'voiceForm')
}
function thread(i){
 const t=demoThreads[i];t.unread=false
 voiceView('留言與回覆',fine(t.mood+' · '+t.category+' · 試玩')+'<p>'+E(t.message||'（沒有文字內容）')+'</p>'+
 (t.reply?'<blockquote class="verseCard">'+t.reply+'</blockquote>':'')+t.lines.map(line=>'<p>'+E(line)+'</p>').join('')+
 (t.closed?fine('這個對話已結束。如有新事項，請另外送一筆曠野呼聲。'):
 '<label>追問（不會傳送）<textarea id="follow" maxlength="300" rows="3" autocomplete="off"></textarea></label>'+button('follow:'+i,'模擬追問','primary','disabled')),'inbox')
 if(!t.closed)$('#follow').oninput=e=>{$('.primary',voiceBox).disabled=!e.target.value.trim()}
}
voiceBox.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]')
 if(!b||b.disabled)return
 e.stopPropagation()
 const [a,k,v]=b.dataset.do.split(':')
 switch(a){
 case 'voiceClose':return voiceBox.close()
 case 'voiceForm':return voiceForm()
 case 'opt':
  draft[k]=v
  if(draft.identity==='anon')draft.reply='no'
  for(const el of voiceBox.querySelectorAll('.opt')){
   const [,name,value]=el.dataset.do.split(':')
   el.setAttribute('aria-pressed',draft[name]===value)
   el.disabled=name==='reply'&&draft.identity==='anon'
  }
  $('#anonHint').hidden=draft.identity!=='anon';$('#warn').textContent='';return
 case 'voicePreview':{
  const missing=Object.keys(choices).find(key=>!draft[key])
  if(missing){
   const group=$('[data-do^="opt:'+missing+':"]',voiceBox)
   $('#warn').textContent='請先選擇「'+choices[missing][0]+'」'
   group.focus();group.scrollIntoView({block:'center'});return
  }
  if(draft.identity==='named'&&settings.guest)return voiceView('具名需要登入',fine('試玩不連接真實帳號。可先改匿名，或切到模擬會員繼續試填。')+primary('anonymous','改成匿名，不用回覆')+other('mockMember','模擬登入後繼續'),'voiceForm')
  const named=draft.identity==='named'
  if(named)demoThreads.unshift({...draft,reply:null,closed:draft.reply==='no',lines:[]})
  draft={}
  return voiceView('試填完成',fine('沒有傳送。'+(named?'具名範例只保留到重新整理。':'已清除匿名內容。'))+(named?other('inbox','我的留言'):'')+primary('voiceClose','回到試玩'))
 }
 case 'anonymous':draft.identity='anon';draft.reply='no';return voiceForm()
 case 'mockMember':settings.guest=false
  if($('.trailFoot span'))$('.trailFoot span').textContent=dayLabel(s.date)+' · 會員示意'
  return voiceForm()
 case 'inbox':return inbox()
 case 'thread':return thread(+k)
 case 'follow':if(!demoThreads[k].closed&&$('#follow').value.trim()){demoThreads[k].lines.push($('#follow').value.trim());thread(+k)}return
 }
})
