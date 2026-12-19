'use strict'
function intro(key){
 const b=BOOK_INTRO[key]
 openSheet('認識'+BOOKS.find(x=>x.key===key).name,'<p class="summary">'+E(b.summary)+'</p>'+[['作者','author'],['年代','time'],['地點','place'],['主題','theme'],['對象','audience']].map(([t,k])=>'<p><b>'+t+'</b>　'+E(b[k])+'</p>').join('')+[['脈絡',b.structure],['閱讀提示',b.tips]].map(([t,list])=>'<div class="passage"><b>'+t+'</b>'+list.map(x=>'<p>'+E(x)+'</p>').join('')+'</div>').join(''),'intro',place==='read'?'guide':'book:'+key)
}
function books(){
 openSheet('書卷與人物',rule('people','人物冊','按書卷看足跡')+rule('achievements','成就與稱號',Object.keys(s.unlocked).length+' 枚')+BOOKS.map(b=>{
 const p=bookProgress(b,s.completed)
 return rule('book:'+b.key,b.name,p.complete?'已讀完':p.done+' / '+p.total)
 }).join(''),'books')
}
function book(key){
 const b=BOOKS.find(o=>o.key===key)
 openSheet(b.name,'<p class="summary">'+E(BOOK_INTRO[key].theme)+'</p>'+rule('intro:'+key,'書卷導讀')+rule('people:'+key,'這一卷的人物')+b.entries.map(ch=>{
 const p=get(ch)
 return rule('pick:'+p.n,p.label,s.completed[p.n]?'✓ '+s.completed[p.n]:md(findScheduleDate(ch)))
 }).join(''),'book','books')
}
function people(key){
 const names=Object.values(CHARACTERS).map(person=>{
 const periods=Object.values(person.periods).filter(p=>!key||p.book===key)
 if(!periods.length)return ''
 return '<details><summary>'+person.name+'　'+periods.filter(p=>s.completed[chapterKey(p.unlock)]).length+' / '+periods.length+'</summary>'+periods.map(p=>s.completed[chapterKey(p.unlock)]?'<div class="passage"><b>'+E(p.title)+'</b><p>'+E(p.desc)+'</p><small>'+E(p.ref)+'</small></div>':rule('pick:'+chapterKey(p.unlock),ic('lock',15)+'　讀完'+chapterLabel(p.unlock)+'後揭開')).join('')+'</details>'
 }).join('')
 openSheet('人物冊',(names||'<p>這一卷還沒有收錄人物。</p>')+(key?outline('people','看全部人物'):''),'people',key?'book:'+key:'books')
}
function profile(a=s){
 return `<div class="profile"><img class="port" src="${asset('dawn')}" alt=""><div>
 ${B('rename',E(a.name)+' '+ic('pen',14),'ename')}<p>${E(a.title||'旅人')}　Lv. ${a.level} · ${a.xp} XP</p>
 <p>${Object.values(a.completed).includes(today)?'☀ 本日已讀　':''}累積 ${totalDevotionDays(a.completed)} 天　${Object.keys(a.completed).length} 章</p></div>
 ${B('closet','<span class="miniature"><i>'+E(a.bg)+'</i><span>'+['🧑','👩','👨'][['n','f','m'].indexOf(a.gender)]+'</span><b>'+E(a.hat)+'</b><em>'+E(a.body)+'</em><u>'+E(a.item)+'</u></span>','figure','aria-label="查看裝扮"')}</div>`
}
function journal(tab='trail'){
 const done=Object.keys(s.completed).map(get).filter(Boolean).reverse()
 let body=profile()+seg('journal',[['trail','足跡'],['kit','行囊'],['diary','靈修日記']],tab)
 if(tab==='trail'){
  const moments=Object.entries(s.found).flatMap(([n,spots])=>Object.entries(spots).map(([i,at])=>({p:get(n),i,at}))).sort((a,b)=>b.at-a.at)
  body+=(s.keep?rule('goto:'+s.keep,'留在桌上的一頁',get(s.keep).label):'')+rule('gallery','插畫選章','回到曠野')+rule('books','書架與人物冊',booksDone(s)+' 卷完讀')+rule('achievements','成就與稱號',Object.keys(s.unlocked).length+' 枚')
  if(done.length>=3)body+=outline('spread','攤開最近讀過的三頁')
  body+='<h3>我留下的風景</h3>'+Object.keys(s.marks).map(k=>rule('recall:'+k,get(k).label,get(k).spots[marked(get(k))]?.[3])).join('')
  body+=moments.map(({p,i,at})=>B('revisit:'+p.n+':'+i,'<img src="'+sceneSrc(p)+'" alt=""><span><small>'+date(at)+'　'+tag(p)+'</small><b>'+E(p.spots[i]?.[3])+'</b></span>'+ic('chevron',16),'record')).join('')||fine('點插畫上的星光，看見的風景會留在這裡。')
 }else if(tab==='kit'){
  body+=rule('closet','衣櫃 · 試穿與換裝',s.items.length+' 件')+rule('items','我的裝備與稱號','查看出處')+'<h3>行囊別針</h3>'
  body+=done.filter(p=>p.illustrated).map(p=>'<article class="kit">'+B('recall:'+p.n,badge(p.n),'openPin')+'<div><small>'+p.label+'</small><h3>'+p.treasure+'</h3><p>'+p.meaning+'</p>'+quiet('recall:'+p.n,'回望經文')+B('wear:'+p.n,s.wear===p.n?'取下':'戴上','mini')+'</div></article>').join('')||fine('讀完插畫章後，別針會在這裡等你。')
 }else{
  if(uid==='guest')body+=fine('訪客不保存默想。可建立本機模擬帳號體驗日記。')+outline('account','模擬帳號')
  else body+='<label>搜尋自己的日記<input id="search" type="search" placeholder="書卷、章節或默想文字"></label><div id="diary"></div>'+fine('只在本人打開時顯示，未加密。共用裝置請登出。')
 }
 openSheet('旅人手記',body+rule('account','帳號與共用裝置',uid==='guest'?'訪客':'模擬'),'journal')
 if($('#search')){const render=()=>$('#diary').innerHTML=diaryList($('#search').value);$('#search').oninput=render;render()}
}
function diaryList(q){
 const keys=[...new Set([...Object.keys(s.completed),...Object.keys(s.drafts),...Object.values(s.notes).map(o=>o.key),...s.pending.map(o=>o.key)])]
 return BOOKS.map(b=>{
 const items=keys.filter(k=>get(k)?.book===b).map(k=>{
  const p=get(k),notes=noteHistory(s,k),r=s.records[k]||{}
  if(![p.label,tag(p),p.name,r.reflectionText,s.drafts[k],...notes.map(o=>o.reflectionText)].join(' ').includes(q.trim()))return ''
  return rule('entry:'+k,p.label,(s.drafts[k]?'草稿 · ':'')+(s.completed[k]||'尚未完成'))
 }).join('')
 return items?'<h3>'+b.name+'</h3>'+items:''
 }).join('')||fine(q?'找不到符合的手記。':'靈修後，可以在這裡回看。')
}
function entry(k){
 if(uid==='guest')return
 const p=get(k),r=s.records[k]||{},notes=noteHistory(s,k)
 const opt=p.d.choices?.find(x=>x.k===r.choiceSelected)
 const reflection=(t,ans,fallback,at)=>'<article class="passage"><small>'+E(at)+'</small><p class="note">'+E(t)+'</p>'+(ans?'<b>AI 回覆 · '+(fallback?'預設文字':'模擬紀錄')+'</b><p>'+E(ans)+'</p>':'')+'</article>'
 let body='<img class="banner" alt="" src="'+sceneSrc(p)+'"><p class="muted">'+(s.completed[k]||'這次的手記')+'</p>'
 if(opt)body+='<p class="summary">'+E(opt.text)+'</p><p>'+E(p.d.responses[opt.k])+'</p>'
 if(p.d.interact)body+=(r.interact?fine(r.interact.result==='skip'?'當時略過了這一段。':'經文對照'):fine('舊紀錄沒有排法。以下是經文線索。'))+summary(p.d)
 if(r.reflectionText&&!notes.some(x=>x.reflectionText===r.reflectionText))body+=reflection(r.reflectionText,r.aiResponse,r.aiIsFallback,'先前的一篇')
 body+=notes.map(x=>{const ans=s.replies[x.id];return reflection(x.reflectionText,ans?.text||(r.reflId===x.id?r.aiResponse:''),ans?.fallback,new Date(x.submittedAt).toLocaleString('zh-TW'))}).join('')
 if(!notes.length&&!r.reflectionText)body+='<blockquote>'+E(p.verse[0])+'</blockquote>'
 if(s.drafts[k])body+=outline('draft:'+k,'繼續草稿')
 openSheet(p.label,body+solid('goto:'+k,'重回這一頁'),'entry','journal:diary')
}
function recall(k){
 const p=get(k),spot=p.spots[marked(p)]
 openSheet(p.treasure,'<div class="keepsake"><img class="banner" src="'+sceneSrc(p)+'" alt="">'+badge(k)+'</div><p class="summary">'+(spot?'我留下的風景 · '+E(spot[3]):E(p.meaning))+'</p><blockquote>'+E(p.verse[0])+'</blockquote><p class="ref">'+p.book.name+' '+p.ref+'</p>'+(spot?'<p>'+E(spot[5])+'</p>':'')+(c.echo?.[0]===k?'<p class="connection">'+c.echo[1]+'</p>':'')+solid('dismiss','回到剛才那一頁')+quiet('goto:'+k,'重讀這一章'),'echo')
}
function achievements(){
 openSheet('成就與稱號','<h3>完卷稱號</h3>'+TITLE_LADDER.map(t=>'<p>'+(s.items.some(i=>i.slot==='title'&&i.name===t.name)?t.emoji:'◇')+' '+t.name+'　'+t.books+' 卷</p>').join('')+line()+awardsFor(s,s.stats).filter(a=>!a.retired||s.unlocked[a.key]).map(a=>'<div class="setting"><b>'+(s.unlocked[a.key]?a.emoji:'◇')+'　'+a.name+'</b><small>'+E(a.desc)+'</small></div>').join(''),'achievements','journal')
}
function inventory(){
 openSheet('裝備與稱號',s.items.map((i,j)=>{
  const p=get(i.chapter),b=p?.d,field=b&&i.name===b.baseItem.name?'base':'bonus'
  const hidden=p&&suppressedQuotes.some(([k,f])=>k===p.n&&field===f)
  return '<article class="passage"><b>'+E(i.emoji+' '+i.name)+'</b><small>　'+E(p?.label||i.ref||'啟程')+'</small><p>'+E(hidden?'原引文待校訂，可回到這章讀經。':i.desc)+'</p>'+quiet('try:'+j,'試穿')+(p?quiet('goto:'+p.n,'回到經文'):'')+'</article>'
 }).join('')||fine('讀完章節後，可在這裡回看裝備。'),'items','journal:kit')
}
let fitting=null
const slots={hat:'帽子',body:'衣服',hand:'手持',bg:'背景',title:'稱號'}
function putOn(i){
 const slot=i.slot==='hand'?'item':i.slot
 fitting[slot]=i.slot==='title'?i.name:i.emoji
}
function closet(tab='hat',index){
 if(!fitting)fitting={hat:s.hat,body:s.body,item:s.item,bg:s.bg,title:s.title}
 if(index!==undefined){const i=s.items[index];if(!i)return;tab=i.slot;putOn(i)}
 const field=tab==='hand'?'item':tab
 const options=s.items.map((v,i)=>v.slot===tab?B('fit:'+i,v.emoji+' '+E(v.name),'piece','aria-pressed="'+(fitting[field]===(tab==='title'?v.name:v.emoji))+'"'):'').join('')
 openSheet('試穿與換裝',profile({...s,...fitting})+seg('slot',Object.entries(slots),tab)+'<div class="rack">'+B('off:'+tab,'取下','piece')+options+'</div>'+fine('畫中的旅人是共用插畫，裝扮顯示在手記的人像上。')+(entitled(s)?solid('dress','儲存裝扮'):fine('累積靈修三天可儲存裝扮。現在可以先試穿。'))+quiet('cancelFit','不儲存，回到行囊'),'closet','journal:kit')
}
function help(){
 const guest=uid==='guest'
 closeSheet()
 openSheet('曠野呼聲',`<p class="summary">想找人談談，或留下使用上的建議？</p>
 <p>試玩站只會模擬送出，沒有人會收到。需要真人協助時，請直接聯絡信任的親友、教會牧者或輔導同工。若身處立即危險，請聯絡當地緊急服務。</p>
 ${guest?fine('訪客可匿名試寫。具名留言請先切換模擬帳號。')+quiet('account','切換帳號'):rule('threads','我的留言',s.threads.length+' 則')}
 <label>想說的事<select id="category"><option>希望有人聆聽</option><option>使用問題</option><option>內容建議</option><option>其他</option></select></label>
 <label>此刻想要<select id="need"><option value="">先不說</option>${moods.map(t=>'<option>'+t+'</option>').join('')}</select></label>
 <textarea aria-label="留言" id="letter" rows="4" maxlength="300" placeholder="請用虛構內容試寫，最多 300 字"></textarea>
 ${guest?'':'<label><input type="checkbox" id="signed"> 具名，留在我的留言</label><label><input type="checkbox" id="want" disabled> 希望收到模擬回覆</label>'}
 ${fine('匿名送出不保留內容，也無法取回。')}${solid('send','模擬送出')}<p id="feedbackStatus" role="status"></p>`,'voice')
 if($('#signed'))$('#signed').onchange=()=>{$('#want').disabled=!$('#signed').checked;$('#want').checked=false}
}
const stages={new:'新留言',awaiting_admin:'等待回覆',awaiting_player:'有新回覆',closed:'已結束'}
function threads(){
 if(uid==='guest')return
 commit(a=>closeExpired(a,Date.now()),false)
 openSheet('我的留言',s.threads.map((t,i)=>rule('thread:'+i,E(t.category),stages[t.status])).join('')||fine('還沒有具名留言。'),'voice','help')
}
function thread(i){
 if(uid==='guest')return
 commit(a=>{a.threads[i].unreadByPlayer=false},false)
 const t=s.threads[i],active=t.status==='awaiting_player'
 openSheet(stages[t.status],fine('模擬對話，沒有真人收到。收到回覆後 30 天未追問會自動結束。')+t.messages.map(([who,msg])=>'<div class="passage"><b>'+who+'</b><p class="note">'+E(msg)+'</p></div>').join('')+(active?'<textarea maxlength="300" aria-label="追問" id="letter"></textarea>'+solid('follow:'+i,'接著寫')+quiet('expire:'+i,'模擬經過 30 天'):t.status!=='closed'&&t.want?outline('simulate:'+i,'模擬收到回覆'):'')+(t.status!=='closed'?quiet('endThread:'+i,'模擬結束對話'):''),'voice','threads')
}
