'use strict'
const loaded=new Map()
function attach(data){
 for(const d of data)Object.assign(getChapter(d.chapter),d)
}
function load(file){
 if(!loaded.has(file))loaded.set(file,new Promise((ok,fail)=>{
  const css=file.endsWith('.css'),tag=document.createElement(css?'link':'script')
  if(css){tag.rel='stylesheet';tag.href=file}else tag.src=file
  tag.onload=ok;tag.onerror=()=>{tag.remove();loaded.delete(file);fail(Error(file))}
  document.head.append(tag)
 }))
 return loaded.get(file)
}
function loadContent(k){return load('books/'+get(k).book.key+'.js')}
const hash=async t=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))).slice(0,4).map(b=>b.toString(16).padStart(2,'0')).join('')
function frozen(v){
 if(v&&typeof v==='object'){Object.values(v).forEach(frozen);Object.freeze(v)}return v
}
async function context(p){
 const {n:k,d,book}=p,g=d.guide,day=getScheduleChapters(findScheduleDate(d.chapter)).map(kc),refs=[],verses={}
 let scene=null
 try{
  const sc=READER_SCENES[k],r=sc.relation,bundle=READER_VERSES
  JSON.stringify(READER_SCENES,(n,v)=>{if(n==='ref')refs.push(v);return v})
  if(sc.v===1&&bundle.v===1&&bundle.src===await hash(refs.sort().join(''))&&sc.src===await hash([d.verse,d.verseRef,g.intro,g.focus,g.hard].join('\u0001'))){
   for(const x of [...(r?[r.lead,...r.rules]:[]),...sc.spots.flatMap(i=>i.cite||[])]){
    const no=x.ref.split(' ')[1],v=bundle.verses[k][no];if(!v?.trim())throw Error();verses[no]=v
   }
   scene=sc
  }
 }catch{}
 return frozen(structuredClone({key:k,label:label(k),full:full(k),bookKey:book.key,bookName:book.name,guide:g,verse:d.verse,verseRef:d.verseRef,readTime:d.readTime||3,bookIntro:{},bibleLink:BIBLE_LINKS[d.chapter],readDone:!!(s.read[k]||s.completed[k]),done:!!s.completed[k],doneDate:s.completed[k]||null,merged:day.length>1?{siblings:day.filter(i=>i!==k)}:null,scene,verses:scene?verses:{},fontSize:settings.size,reducedMotion:reduced(),isGuest:settings.guest,isNight:settings.night}))
}
function enter(k,pace=settings.pace){
 c=get(k);run=s.drafts[k]??={}
 if(reduced()||pace==='read')return read()
 if(pace==='fast'&&Element.prototype.animate)return briefTurn()
 openBook(false)
}
function read(){
 readMoved=false
 activate('read')
 const ticket=epoch,p=c,k=p.n
 root.innerHTML='<div class="readHost"><div class="moodLine">'+button('mood',ic('leaf',18)+' 今天的心情（選填）')+'<small>往下讀到今日情境 ↓</small></div><div id="host"><div class="loadPage">'+voiceLink()+other('home','回到首頁')+verseCard(c.d)+fine('翻開導讀中…')+'</div></div></div>'
 const host=$('#host')
 const jobs=['reader.css','cloud.css','reader.js','scenes.js','verses.js'].map(f=>load('ui/reader/'+f))
 const expired=setTimeout(()=>{if(epoch===ticket&&!$('.jr-root'))fallback()},7000)
 let handle,failed=false
 dispose=()=>{clearTimeout(expired);handle?.unmount()}
 function fallback(){
  if(ticket!==epoch||failed)return
  failed=true;clearTimeout(expired)
  const g=p.d.guide
  host.innerHTML='<div class="loadPage">'+voiceLink()+other('home','回到首頁')+heading(p.label)+verseCard(p.d)+fine('插畫或導讀未能全部載入。')+other('readnow','重新載入')+
  (g?'<p>'+E(g.intro)+'</p><p>'+E(g.focus)+'</p>'+g.outline.map(z=>fine(E(z.nodes)+' '+E(z.text))).join('')+(g.hard||[]).map(t=>fine(E(t))).join('')+primary('question','今日情境'):'')+'</div>'
 }
 Promise.all([loadContent(k),...jobs]).then(()=>context(p)).then(ctx=>{
  if(ticket!==epoch||failed)return
  clearTimeout(expired);host.innerHTML=''
  host.addEventListener('click',event=>{
   if(!event.target.closest('a[data-act="bible_com"]'))return
   event.preventDefault();event.stopPropagation()
   sheet('整章閱讀',fine('試玩頁不自動連到外站。可複製下方正式閱讀網址，在瀏覽器開啟。回來後按「我已經讀過這章了」。')+'<p class="copy">'+E(ctx.bibleLink)+'</p>'+other('close','返回閱讀'),'link')
  },true)
  handle=JourneyReader.mount(host,ctx,Object.freeze({
   paintTraveler(key){const id=plateOf(get(key));return {file:fileOf(id),layers:layers(id,dresser())}},
   close(){home();leaveLessonSurface()},proceed(){if(guideOn)passedSteps.add("reading");question()},track(){},openFeedback:()=>act('voice'),openFontSize:()=>act('font'),openBookIntro:()=>act('book:'+p.book.key),
   markRead(){mark(k);flash('試玩已讀 · +15 XP')}
  }))
  if(guideOn&&sessionLesson==='today'&&!passedSteps.has('reading')){
   const intro=$('.jr-intro',host)
   if(intro)intro.insertAdjacentHTML('beforebegin','<strong class="readingHint">導讀 · 這一章的背景</strong>')
  }
  queueCoach()
 }).catch(fallback)
}
function page(title,html){
 activate('step')
 root.innerHTML='<div class="journeyPage">'+navigation()+'<div class="paperBody">'+fine(c.label)+'<h1>'+title+'</h1>'+html+'</div></div>'
}
function question(){
 run.stage="question"
 const d=c.d
 if(interactKind(d)!=='none')return interact()
 const review=d.type==='review'?'<details><summary>再看一次相關章節</summary>'+reviewChapters(d,s.completed).map(x=>fine(E(x.label)+'　'+E(getChapter(x.key).verse))).join('')+'</details>':''
 page('今日情境',(c.n==='COL3'?'<div class="triptych">'+[0,1,2].map(i=>image('home-'+i)).join('')+'</div>':'')+review+'<p>'+E(d.scene)+'</p>'+heading(E(d.q))+
 '<div class="answers" role="group" aria-label="選擇情境">'+d.choices.map(x=>button('choice:'+x.k,'<b>'+x.k+'</b><span>'+E(x.text)+'</span>','answer','aria-pressed="'+(x.k===run.choice)+'"')).join('')+
 '</div>'+fine('可以改選，確認後才會看到回應。')+button('confirm','就選這一項','primary',run.choice?'':'disabled')+other('readnow','回看經文'))
}
function interact(){
 const d=c.d,it=d.interact,q=interactLayout(d),order=q.kind==='order',seq=run.seq??=[],pairs=run.pairs??=[]
 const cells=order?q.items.map((item,i)=>button('sort:'+i,'<b>'+(seq.includes(i)?seq.indexOf(i)+1:'·')+'</b><span>'+E(item.text)+'</span>','answer','aria-pressed="'+seq.includes(i)+'"')).join(''):
 '<div class="pairing">'+q.left.map((l,i)=>{
  const r=q.right[i],x=pairs.findIndex(z=>z[0]===l.id),y=pairs.findIndex(z=>z[1]===r.id)
  return button('left:'+l.id,(x<0?'':(x+1)+' · ')+E(l.text),'','aria-pressed="'+(run.left===l.id||x>=0)+'"')+
   button('right:'+r.id,(y<0?'':(y+1)+' · ')+E(r.text),'','aria-pressed="'+(y>=0)+'"')
 }).join('')+'</div>'
 const ready=order?seq.length===q.items.length:pairs.length===q.pairs.length
 page(order?'依次點選':'連起兩邊的線索','<p>'+E(it.prompt)+'</p>'+fine(order?'再點一次可取消序號。':'先選左邊，再點右邊。再點配好的線索可拆開。')+cells+
 (run.hint?fine(E(it.hint)):other('hint','看提示'))+button('compare','對照經文','primary',ready?'':'disabled')+other('skip','先跳過')+other('retry','重新排列'))
}
function response(){
 run.stage="response"
 const d=c.d,t=interactSummary(d)
 page(t?'經文裡的線索':'回到這一幕',t?t.lines.map(x=>'<p>'+E(x.text)+'</p>'+fine(E(x.ref))).join(''):
 '<blockquote class="verseCard">'+E(d.choices.find(x=>x.k===run.choice).text)+'</blockquote><p>'+E(d.responses[run.choice])+'</p>'+
 other('question','回去改選') )
 $('.paperBody').insertAdjacentHTML('beforeend',primary('reflect','下一步 · 默想或完成'))
}
function reflect(append=false){
 run.stage="reflect"
 const d=c.d
 page(append?'再寫一則':'留一點空間',heading(E(d.reflectionTitle))+'<p>'+E(d.reflection)+'</p>'+
 '<label>寫給自己的話（選填）<textarea id="note" autocomplete="off" rows="4" placeholder="試玩請使用虛構文字">'+E(run.note||'')+'</textarea></label>'+
 fine('試寫只留在這一頁，重整即清除。')+button('reply','看 AI 回覆範例','other',run.note?'':'hidden')+fine('AI 回覆陪你回想經文。試玩只顯示固定範例，不會送出。')+'<div id="replyBox" role="status"></div>'+primary('finish',s.completed[c.n]?'完成這次回顧':'完成靈修，領取裝備')+
 (append?'':other('question','回看情境')))
 $('#note').oninput=e=>{run.note=e.target.value;$('[data-do=reply]').hidden=!run.note.trim();$('#replyBox').textContent=''}
}
function finish(){
 const k=c.n
 run.note=($('#note')?.value||'').trim()
 const out=complete(k,run)
 delete s.drafts[k]
 const next=todayKeys().find(i=>!s.completed[i])
 page(out.known?'重讀了這一頁':'今天，留下一頁',leadArt(c.art,E(c.name))+
 (out.known?fine('原來的日期與裝備都還在。'):'<section class="loot">'+heading('已領取的裝備')+(!entitled()?fine('再靈修 '+(3-days())+' 天就能換裝，現在可以點裝備看出處。'):'')+gearList(out.loot)+'</section>')+
 (out.finishedBook?heading('走完了'+c.book.name):'')+
 (out.badges.length?'<div class="medals">'+out.badges.map(x=>'<b>'+x.emoji+' 已解鎖成就 · '+E(x.name)+'</b>').join('')+'</div>':'')+
 detailedReward(out,k)+
 (observations[k]?menuRow('painting:'+k,'再看這幅章畫',c.label,'expand'):'')+
 (next?other('go:'+next,'讀 '+full(next)):'')+menuRow('story:'+k,'在旅程中查看','經文、人物和裝備','journal')+
 menuRow('share','祝福卡','只含經文與章節，可自行截圖','feather'))
 $('.nav [data-do=home]').innerHTML=ic('left')+(next?' 首頁 · '+label(next):' 回到首頁')
 chosen=''
 if(out.finishedBook||out.badges.length)celebrate([...(out.finishedBook?[{name:'走完了'+c.book.name,desc:'這一卷的每一章，都已留在手記裡。'}]:[]),...out.badges])
}
function flow(kind,v){
 switch(kind){
 case 'start':{
  const k=chosen||today()
  if(s.drafts[k]?.stage&&getChapter(k).guide){
   c=get(k);run=s.drafts[k]
   if(run.stage==='reflect')return reflect()
   if(run.stage==='response')return response()
   return question()
  }
  return enter(k)
 }
 case 'go':return enter(v)
 case 'turn':return turnDesk()
 case 'undo':return deskSet(0)
 case 'readnow':return read()
 case 'mood':return sheet('今天的心情',fine('願意的話，選一個最貼近的感覺。')+['今天還不錯','想要一點力量','想被陪一下','想被看見','想安靜一下'].map(t=>other('feel:'+t,t)).join('')+other('feel','先不說'),'mood')
 case 'feel':if(v)run.mood=v;else delete run.mood;closeSheet();return
 case 'question':return question()
 case 'choice':run.choice=v;document.querySelectorAll('.answer').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do==='choice:'+v));$('[data-do="confirm"]').disabled=false
  if(!guideOn||!sessionLesson||passedSteps.has("choice"))$('[data-do="confirm"]').scrollIntoView({block:'nearest',behavior:'instant'})
  return
 case 'confirm':if(run.choice)response();return
 case 'sort':{const i=+v,j=run.seq.indexOf(i);if(j>=0)run.seq.splice(j,1);else run.seq.push(i);break}
 case 'left':run.pairs=run.pairs.filter(p=>p[0]!==v);run.left=run.left===v?null:v;break
 case 'right':if(!run.left&&!run.pairs.some(p=>p[1]===v))return flash('先選左邊的線索');run.pairs=run.pairs.filter(p=>p[1]!==v);if(run.left)run.pairs.push([run.left,v]);run.left=null;break
 case 'hint':run.hint=true;break
 case 'retry':run.seq=[];run.pairs=[];run.left=null;break
 case 'compare':case 'skip':run.interact={kind:c.d.interact.kind,result:kind==='skip'?'skip':'done',hintUsed:!!run.hint};return response()
 case 'reflect':return reflect()
 case 'write':c=get(v);run=s.drafts[v]??={};return reflect(true)
 case 'reply':$('#replyBox').textContent='（固定範例）'+AI_FALLBACK_TEXT;return
 case 'finish':return finish()
 case 'share':return sheet('祝福卡','<img class="wide" alt="" src="'+fileOf(plateOf(c))+'">'+verseCard(c.d)+fine('可自行截圖，沒有傳送到外部服務。'),'share')
 default:return
 }
 const y=scrollY;interact();window.scrollTo(0,y)
}
home()
if(query.has('view'))openAtelier()
else launchGuide()
