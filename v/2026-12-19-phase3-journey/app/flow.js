'use strict'
const moods=['今天還不錯','想要一點力量','想被陪一下','想被看見','想安靜一下']
function question(){
 const d=c.d
 if(d.interact)return interaction()
 const review=d.type==='review'?'<details><summary>再看一次相關章節</summary>'+d.reviewOf.map(k=>'<p>'+get(k).label+'　'+E(get(k).d.guide.focus)+'</p>').join('')+'</details>':''
 openSheet(d.type==='review'?'回望這段路':'換作是我',`<details><summary>站在這一幕</summary><p>${E(d.scene)}</p></details>${review}
 <p class="summary">${E(d.q)}</p>${d.choices.map(({k,text})=>B('option:'+k,'<i>'+k+'</i><span>'+E(text)+'</span>','answer','aria-pressed="'+(choice===k)+'"')).join('')}
 ${fine(uid==='guest'?'訪客不留選擇。':'沒有標準答案。首次完成時會在私人日記留下選項。')}
 <div class="duo">${B('skipQ','先跳過','outline')}${B('respond','就選這一句','solid',choice===-1?'disabled':'')}</div>`,'ask')
}
function interaction(){
 const it=c.d.interact,l=interactLayout(c.d),m=memory
 m.rows??=[]
 const order=l.kind==='order',full=m.rows.length===(l.items||l.pairs).length
 const point=(a,t,on)=>B(a,t,'piece','aria-pressed="'+on+'"')
 const left=order?l.items:l.left
 const list=left.map((o,i)=>{
  const j=m.rows.findIndex(r=>r[0]===i)
  return point('left:'+i,(j>=0?'〈'+(j+1)+'〉':'')+E(o.text),j>=0||m.left===i)
 }).join('')
 const right=order?'':l.right.map((o,i)=>{
  const j=m.rows.findIndex(r=>r[1]===i)
  return point('right:'+i,(j>=0?'〈'+(j+1)+'〉':'')+E(o.text),j>=0)
 }).join('')
 openSheet(order?'依次點選':'連起兩邊的線索',`<div class="inline">${quiet('skipQ','先跳過')}${quiet('hint','看提示')}${quiet('resetQ','重新排')}</div>
 <p class="summary">${E(it.prompt)}</p>${m.hint?'<p class="muted">'+E(it.hint)+'</p>':''}
 ${fine(order?'依次點選，再點一下可收回。':'先點左邊，再點右邊。相同數字代表一組，點已選項目可拆開。')}
 <div class="pairs"><div>${list}</div>${order?'':'<div>'+right+'</div>'}</div>
 <div class="duo">${B('skipQ','先跳過','outline')}${B('resolve',order?'這樣排':'這樣連','solid',full?'':'disabled')}</div>`,'arrange')
}
function resolveQuestion(skip){
 const d=c.d,m=memory
 let body=''
 if(d.interact){
  m.interact={kind:d.interact.kind,result:skip?'skip':'done',hintUsed:!!m.hint}
  body=(skip?'':summary(d))+'<p>'+E(skip?d.interact.skipText:d.interact.doneText)+'</p>'
 }else{
  if(skip)delete m.selected
  else{m.selected=choice;body='<p class="muted">'+E(d.choices.find(o=>o.k===choice).text)+'</p><p class="summary">'+E(d.responses[choice])+'</p>'}
 }
 updateBody()
 if(skip&&!body)return mood()
 openSheet('再停一會',body+solid('mood','往默想走')+quiet('question','回去看看')+quiet('finish','今天讀到這裡'),'replySheet')
}
function mood(){
 openSheet('今天，你帶著什麼來？','<p class="muted">選擇只供本次模擬回覆參考，離開就放下。</p>'+moods.map((t,i)=>B('feel:'+i,ic(['sun','flag','steps','leaf','cloud'][i])+t,'answer','aria-pressed="'+(memory.mood===t)+'"')).join('')+outline('feel:none','先不說')+quiet('finish','今天讀到這裡'),'mood')
}
function noteBox(){
 const guest=uid==='guest'
 openSheet(c.d.reflectionTitle,`<p class="summary note">${E(c.d.reflection)}</p>
 ${quiet('mood',memory.mood||'選個心情 · 可略過')}
 <label for="ink" class="fine">私人默想 · 僅用虛構內容，請勿填真實私事。${guest?'訪客文字不保存。':'在此裝置暫存，未加密。'}</label>
 <textarea id="ink" rows="5" placeholder="我想停在……"></textarea>
 <div class="fine" id="draftState" role="status">AI 為本機文字模擬，不對外傳送。最晚 4 秒顯示預設回覆。</div>
 ${solid('submit',guest?'看看模擬回覆':'收進日記，看看模擬回覆')}${outline('finish','先不寫，完成靈修')}${quiet('lab','測試失敗與逾時')}`,'writing')
 const box=$('#ink')
 box.value=backup[c.n]??s.drafts[c.n]??''
 box.oninput=()=>{
  const value=backup[c.n]=box.value
  if(!guest)$('#draftState').textContent=commit(a=>a.drafts[c.n]=value,false)?'草稿已留在本機 · 回覆為模擬服務。':'沒有存入，文字仍在這裡。請先複製。'
 }
}
function replyFor(page,mood,text){
 const cue=page.spots.find(x=>text.includes(x[0]))||page.spots.find(x=>text.includes(x[3].slice(0,2)))
 const start=['可以帶著這份平穩，慢慢讀。','今天可以只走一小步。','這一刻可以有人陪著，也可以先不說話。','寫到這裡的話值得被聽見。','可以把接下來的片刻留給安靜。'][moods.indexOf(mood)]||'謝謝你寫下這一刻。'
 const anchor=cue||page.spots[0]
 return start+(statHourFlags(new Date().getHours()).night?'今晚停在這裡也可以。':'若想再看一眼，可以翻回'+anchor[4]+'，在「'+anchor[3]+'」這一處多留一會。')
}
async function requestReply(page,id,text,m){
 const generation=session,flag=mode,attempt=uuid()
 m.attempt=attempt
 let timeout
 const fallback=reason=>({text:AI_FALLBACK_TEXT,fallback:true,reason})
 const service=async()=>{
  if(offline())return fallback('離線')
  if(flag==='timeout')return new Promise(()=>{})
  await delay(620)
  if(flag==='fail')throw Error('simulated')
  return {text:replyFor(page,m.mood,text),fallback:false}
 }
 const answer=await Promise.race([service().catch(()=>fallback('服務未能回覆')),new Promise(r=>timeout=setTimeout(()=>r(fallback('等待超過 4 秒')),4000))])
 clearTimeout(timeout)
 if(generation!==session||m.attempt!==attempt)return
 m.answer=answer
 if(uid!=='guest')m.replySaved=commit(a=>{a.replies[id]=answer})
 if(overlay==='replyAI'&&m===memory)aiPanel()
}
function aiPanel(){
 const ans=memory.answer,note=uid==='guest'?memory.guestNote:noteHistory(s,c.n).find(x=>x.id===memory.noteId)
 openSheet('留給這一頁',`<blockquote class="note">${E(note?.reflectionText)}</blockquote>
 <div id="syncStatus" class="fine"></div>${line()}<h3>AI 回覆 · 本機模擬</h3>
 <div role="status" class="response">${ans?(ans.fallback?fine(ans.reason+' · 預設文字'):'')+'<p>'+E(ans.text)+'</p>':'正在整理這一頁，可以直接完成。'}</div>
 ${ans?.fallback?quiet('retry','再試一次'):''}${memory.replySaved===false?fine('這次回覆未能存入，請先複製。'):''}
 ${solid('finish','完成靈修，領取裝備')}${quiet('write','再寫一篇')}${fine('這是預寫的模擬回覆，不能提供專業協助。如需要有人聽，請直接聯繫信任的人或教會同工。')}`,'replyAI')
 syncStatus()
}
async function submit(){
 const box=$('#ink'),text=box.value
 if(!text.trim()){$('#draftState').textContent='可以留白，直接完成靈修。';return}
 const m=memory,p=c,id=uuid()
 const submit=$('[data-act="submit"]');submit.disabled=true
 await mutex('store:'+uid,()=>{
  if(m!==memory||!box.isConnected)return
  if(uid!=='guest'&&!commit(a=>addNote(a,p.n,id,text))){
   $('#draftState').textContent='沒有存入。請先複製原文，確認空間或補送後再試。';submit.disabled=false;return
  }
  if(uid==='guest')m.guestNote={id,reflectionText:text}
  delete backup[p.n];m.noteId=id;m.answer=null
  aiPanel();requestReply(p,id,text,m)
 })
}
function ending(){
 if(place!=='read'||memory.busy)return
 const m=memory,p=c
 m.busy=true
 mutex('store:'+uid,()=>{
  if(m!==memory||place!=='read'||c!==p)return
  let result
  if(!commit(a=>result=finishChapter(a,p,m,dateStr(new Date()),new Date().getHours()))){
   m.busy=false;openSheet('這次還沒完成','<p>本機無法保存進度。請檢查儲存空間或先補送，再回來試一次。沒有重複領取。</p>'+outline('dismiss','留在這裡'),'error');return
  }
  try{sessionStorage.removeItem(NS+'resume')}catch{}
  closeSheet();leave();activate('end')
  const other=keysAt(findScheduleDate(c.d.chapter)).find(k=>!s.completed[k])
  const {known,loot,unlocked,book}=result
  const end=known?'再次讀到這裡':book?'讀完了'+p.book.name:p.d.type==='node'?'這一卷的轉折':'今天讀到這裡'
  const owned=s.items.filter(i=>i.chapter===p.d.chapter)
  root.innerHTML=`<section class="sunset">${navigation()}<div class="dusk"><img src="${sceneSrc(p)}" alt=""></div><main class="endPage">
  <div class="honor">${line()}${badge(c.n,'newMedal')}${line()}</div>
  <small class="endOver">${p.label}　·　${end}</small><h1>${p.treasure}</h1>
  <p>${E(p.meaning)}</p>${p.illustrated?B('wear:'+p.n,s.wear===p.n?'取下別針':'戴在行囊上','mini wear'):''}
  <p class="fine" id="syncStatus"></p>
  <div class="loot">${(loot.length?loot:owned).map(i=>B('try:'+s.items.findIndex(x=>itemIdentity(x)===itemIdentity(i)),i.emoji+' '+E(i.name)+' · 試穿','pickItem')).join('')}</div>
  ${unlocked.length?B('achievements',ic('star',16)+'新成就　'+unlocked.map(a=>a.name).join('、'),'quiet'):''}
  <blockquote>${E(p.verse[0])}</blockquote><div class="ref">${p.book.name} ${p.ref}</div>
  ${other?solid('goto:'+other,'同日另一章 · '+get(other).label):''}
  <div class="goBack">${B('home','回到營地','outline')}${B('journal','打開手記','solid')}</div>
  ${quiet('share','分享章名與裝備')}　${quiet('stay','再停一會')}
  ${uid!=='guest'&&!remembered()?rule('account','下次接續','旅人碼與裝置設定'):''}</main></section>`
  syncStatus();Music.play(known?'mark':'finish')
  if(book)openSheet('走完這一卷','<img class="banner" alt="" src="'+sceneSrc(p)+'"><h2>'+p.book.name+'</h2><p class="summary">'+E(BOOK_INTRO[p.book.key].theme)+'</p>'+solid('dismiss','收進書架'),'bookDone')
 })
}
