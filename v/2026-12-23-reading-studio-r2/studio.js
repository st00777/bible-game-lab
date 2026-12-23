'use strict'
const modes={A:'原稿',B:'原稿配圖',C:'修訂配圖',D:'修訂純文'}
const notes={A:'用原本的文字，從一節金句讀起。',B:'讀 A 的原稿，搭配章節插畫。',C:'讀修訂稿，搭配插畫與圖解。',D:'和 C 逐字相同，只讀文字。'}
let key=Object.hasOwn(library,q.get('chapter'))?q.get('chapter'):'NUM10'
let mode=Object.hasOwn(modes,q.get('mode'))?q.get('mode'):'C'
let place,toastTimer,visit,lastClock=0,prior,priorY,epoch=0
const sessions=new Map(),labels=['導讀','情境','回應','默想','陪伴','完成']
const lesson=()=>library[key],active=()=>key+mode
function copy(){
 const l=lesson(),d=c.d
 if(!revised())return d
 return {...d,scene:l.scene,q:l.q,choices:l.answers.map((text,i)=>({k:'ABCD'[i],text})),responses:Object.fromEntries(l.replies.map((v,i)=>['ABCD'[i],v])),reflectionTitle:l.reflectionTitle,reflection:l.reflection}
}
const revisit=()=>'<details><summary>再讀今天的金句</summary>'+verse(c.d)+'</details>'
const isActive=()=>visit?.started&&!visit.done&&!document.hidden&&['read','question','response','reflect','skipNote','reply'].includes(place)&&!voiceBox.open
function clock(){
 const now=performance.now()
 if(lastClock)visit.ms+=now-lastClock
 lastClock=isActive()?now:0
}
document.addEventListener('visibilitychange',clock)
voiceBox.addEventListener('close',clock)
function select(k,v){
 clock();lastClock=0
 key=k;mode=v
 if(!sessions.has(active()))sessions.set(active(),{account:fixture('guest'),run:{k:key},ms:0,answers:[],reading:0})
 visit=sessions.get(active());account=visit.account;s=account.s;run=visit.run;who='guest';c=get(key);chosen=key;day=0;visits[0]=findScheduleDate(c.d.chapter)
 trial=null;home()
}
function show(view,html,keep=false){
 document.body.dataset.mode=mode;const y=scrollY;$('#toast').textContent=''
 clock();if(['read','question','response','reflect','reply','skipNote'].includes(view))visit.resume=view;place=view;epoch++;clock()
 document.body.dataset.view=view
 document.documentElement.className='fs-'+settings.size+(settings.night?' night':'')+(reduced()?' reduce':'')
 bar.innerHTML='<div class="barInner">'+(view==='home'?'<span class="brand">'+crest+' 靈修冒險</span>':icon('back','回上一頁','left')+button('home',mode+' · '+c.short,'topHome'))+
 '<span class="space"></span>'+button('results',ic('book',17)+' 對照','')+icon('prefs','閱讀設定','settings')+button('help',ic('speak',17)+' 求助','help')+'</div>'
 root.innerHTML=view==='home'?html:'<div class="page">'+html+'</div>'
 scrollTo(0,keep?y:0)
 if(navigator.userActivation?.isActive&&!keep)root.focus({preventScroll:true})
}
function switches(){
 return '<div class="switcher">'+Object.entries(modes).map(([id,t])=>button('mode:'+id,'<b>'+id+'</b>'+t,'','aria-pressed="'+(id===mode)+'"')).join('')+'</div>'
}
function home(){
 const art=visuals()
 show('home','<div class="opening"><div class="front '+(art?'':'plain')+'">'+(art?cover():'')+
 '<div class="legend">'+kicker('四種讀法　／　'+lesson().kind)+'<h1>'+lesson().title+'</h1><span>'+c.label+'</span></div></div>'+
 '<div class="control"><div class="chapterLine"><label for="chapter">選讀章節</label><select id="chapter">'+Object.entries(library).map(([k,l])=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+l.kind+' · '+full(k)+'</option>').join('')+'</select></div>'+
 switches()+'<p class="direction">'+(settings.text&&['B','C'].includes(mode)?'已隱藏插畫與圖解，回到設定可恢復。':notes[mode])+'</p>'+
 primary('start',visit.done?(visit.revealed?'查看這一案的收藏':'繼續看收藏'):visit.started?'繼續閱讀':'開始閱讀 '+ic('arrow',21))+
 '<div class="two">'+button('results','比較四案','link')+button('about','試讀說明','link')+'</div>'+
 fine('獨立試讀 · 請只用虛構內容。進度和計時僅留在本頁，重新整理會清除。')+
 '<div class="links"><a href="checks/">設計與實測</a><a href="../2026-12-23-crossing-r3/journey.html">試走新版</a></div></div></div>')
 $('#chapter').onchange=e=>select(e.target.value,mode)
}
function fold(title,body){return '<details><summary>'+title+'</summary>'+body+'</details>'}
async function openRead(){
 const d=c.d
 if(!d.guide){
  show('load',verse(d)+fine('正在打開導讀…'))
  const n=epoch
  let timer
  try{await Promise.race([loadContent(c),new Promise((_,fail)=>{timer=setTimeout(fail,12000)})]);if(n!==epoch)return;if(!d.guide)throw Error()}catch{
   if(n===epoch)show('load',verse(d)+fine('導讀尚未載入，請稍後再試。')+primary('start','重新載入')+other('home','回試讀首頁'))
   return
  }finally{clearTimeout(timer)}
 }
 visit.started=true
 show('read',steps(0)+kicker(c.label)+'<h1>'+lesson().title+'</h1>'+
 verse(d)+'<div class="readmark"><a class="link" data-do="external" href="'+E(BIBLE_LINKS[d.chapter])+'" target="_blank" rel="noopener noreferrer">讀整章 '+ic('external',17)+'</a>'+
 button('mark',run.read?'已記下閱讀':'我已讀完整章','smallBtn',run.read?'disabled':'')+'</div>'+fine('金句取自《新標點和合本（神版）》。')+
 mainColumn()+
 '<section id="extras">'+archive(d)+'</section>'+
 (visit.done?primary('prize','回到收藏'):primary('question',run.confirmed?'重看回應':'走進今日情境 '+ic('arrow',19)))+other('home','回到選讀'))
}
function ask(){
 if(visit.done)return finishView()
 if(run.confirmed)return answer()
 const d=copy()
 show('question',steps(1)+kicker(c.label)+'<h1>今日情境</h1><p>'+E(d.scene)+'</p><h2>'+E(d.q)+'</h2>'+
 '<div class="options">'+d.choices.map(x=>button('choice:'+x.k,'<b>'+x.k+'</b><span>'+E(x.text)+'</span>','answer','aria-pressed="'+(run.choice===x.k)+'"')).join('')+'</div>'+
 fine('確認前可以改選，確認後就不再更改。')+primary('confirm','確認選擇',!run.choice)+other('read','回看經文'))
}
function answer(){
 const d=copy()
 show('response',steps(1)+kicker(c.label)+'<h1>剛才那一刻</h1><p>'+E(d.responses[run.choice])+'</p>'+primary('reflect','留一點時間默想')+other('read','回看經文'))
}
function ending(){
 const n=c.d.node,l=lesson()
 return revised()?'<div class="closeNote">'+kicker(c.short+' · '+l.endRef+' 節')+'<p>'+l.end+'</p></div>':n?'<div class="closeNote">'+kicker(n.title)+'<p>'+E(n.text)+'</p></div>':''
}
function invitation(){
 if(!account.prize)return home()
 if(visit.revealed)return finishView()
 show('invitation',steps(3)+'<section class="invitation">'+kicker(c.label)+'<h1>收藏已入袋</h1><p>打開收藏前，要不要先用自己的話說一遍這一章？</p></section>'+
 fine('回想是選做的。你已領到這次的收藏。')+
 primary(visit.began?'survey':'recap','試讀回想 · 選做')+other('prize','先看收藏'))
}
function completed(){
 return visit.revealed?finishView():invitation()
}
function finishView(){
 const a=account.prize
 if(!a)return home()
 visit.revealed=true
 const id=s.items.indexOf(a.loot[0])
 show('prize',steps(3)+kicker(c.label)+'<h1>完成靈修</h1>'+ending()+
 '<div class="stamp"><div>第 '+days()+' 天 · +'+(a.bonus?35:20)+' XP</div></div>'+
 a.loot.map(i=>'<div class="loot"><div>'+kicker(slots[i.slot]+' · 已入袋')+'<h3>'+E(i.name)+'</h3></div></div>').join('')+
 fine(E(displayedItem(a.loot.at(-1))))+other('try:'+id,'另外看試穿畫面')+
 primary(visit.began?'survey':'recap',visit.checked?'回看參考經節':'試讀回想 · 選做')+other('results','比較四案')+other('read','重讀這一章'))
}
function recap(){
 show('recap',kicker(c.label+' · 自願回想')+'<h1>先用自己的話說</h1><p>這一章發生了什麼，或說了什麼？試著用一兩句話說給沒讀過的人聽。</p>'+
 '<label for="own">可以口述，也可以試寫</label><textarea rows="4" id="own" maxlength="360" placeholder="只寫章節內容，請勿填入個人資料" autocomplete="off" spellcheck="false">'+E(visit.own)+'</textarea>'+
 fine('先說完再看選項。這段文字只留在本頁，不評分、不傳送，重整即清除。')+
 primary('begin','看三題回想')+other('prize',visit.revealed?'回到收藏':'打開收藏'))
 $('#own').oninput=e=>{visit.own=e.target.value}
}
function survey(){
 const done=visit.checked,bank=recallBank[key]
 show('survey',kicker(mode+' 案 · '+c.label)+'<h1>'+(done?'回看經文':'你還記得什麼？')+'</h1>'+
 fine('只核對本章內容。與靈修、默想及收藏無關。')+
 (done&&visit.own?fold('我先前的說法','<p>'+E(visit.own)+'</p>'):'')+
 bank.map(([t,choices,x,r,why],i)=>'<fieldset><legend>'+(i+1)+'　'+t+'</legend>'+[...choices,'不確定'].map((v,j)=>button('test:'+i+':'+j,v,'opt','aria-pressed="'+(visit.answers[i]===j)+'" '+(done?'disabled':''))).join('')+
 (done?'<p class="explain"><b>'+r+' 節</b>　'+why+'</p>':'')+'</fieldset>').join('')+
 '<fieldset><legend>讀到後來，感覺如何？（選填）</legend>'+['輕鬆','剛好','費力'].map((v,i)=>toggle('effort:'+i,v,visit.effort===v)).join('')+'</fieldset>'+
 (done?primary('prize',visit.revealed?'回到收藏':'打開收藏')+other('results','回看比較'):primary('check','對照原意',visit.answers.filter(Number.isInteger).length!==bank.length))+(done?'':other('prize',visit.revealed?'回到收藏':'打開收藏')))
}
const score=t=>t?.checked?t.answers.filter((x,i)=>recallBank[key][i][2]===x).length+'/3':'—'
function results(){
 const states=Object.keys(modes).map(v=>sessions.get(key+v))
 const table=(title,values)=>'<tr><th scope="row">'+title+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
 const metrics=window.measured?.[key]
 const head='<table><thead><tr><th>讀法</th><th>A</th><th>B</th><th>C</th><th>D</th></tr></thead><tbody>'
 show('results',kicker(c.label)+'<h1>四種讀法</h1>'+fine('選一案接著讀。進度和收藏各自獨立。')+switches()+
 '<h2>這次試讀</h2>'+head+
 table('用時（秒）',states.map(t=>t?.done?(t.ms/1000).toFixed(1):'—'))+
 table('回想吻合',states.map(score))+table('作答時機',states.map(t=>t?.checked?(t.afterPrize?'看過收藏':'先回想'):'—'))+table('閱讀感受',states.map(t=>t?.effort||'—'))+
 table('默想',states.map(t=>t?.done?(t.account.prize.bonus?'試寫':'略過'):'—'))+'</tbody></table>'+
 fine('從導讀顯示到領取，包含捲動與輸入，離開分頁、開求助或設定時暫停。同章讀第二次已有印象，請勿把分數差當作效果。')+
 (metrics?'<h2>預設會讀到幾字？</h2>'+head+labels.map((x,i)=>table(x,metrics.map(m=>m.words[i]))).join('')+table('合計',metrics.map(m=>m.total))+'</tbody></table>'+fine('固定選第一項並試寫。計正文、金句、段落標題與節號、陪伴和收藏說明。略過操作、圖像提示、折疊和空白。'):'')+
 '<a class="other" href="checks/">比較紀錄與設計依據</a>'+other('back','回上一頁'))
}
function prefs(){
 show('prefs','<h1>閱讀設定</h1><div class="wrap">'+['sm','md','lg'].map((x,i)=>toggle('size:'+x,['小字','標準','大字'][i],settings.size===x)).join('')+'</div>'+
 [['night','夜間紙色'],['text','隱藏插畫與圖解'],['reduce','減少動態'],['fail','模擬 AI 無法回應']].map(([k,t])=>toggle('set:'+k,t,settings[k])).join('')+primary('back','返回'))
}
function about(){
 show('about','<h1>同一章，四種讀法</h1><p>A 和 B 用原稿，C 和 D 用修訂稿。試讀都從金句開始，情境題可以按自己的感受回答。</p><h2>想比較文字</h2><p>讀 A 和 D，兩案都只看文字。可先留意哪些地方容易讀懂，哪些地方需要回頭。</p><h2>想比較圖像</h2><p>讀 C 和 D，看看插畫和圖解有沒有幫你理解相同的句子。A 和 B 可以單獨對照插畫。</p><p>領取後可以先用自己的話說一遍，再看三題回想。換案會記得上一輪的內容，用時和答題僅供自己參考。</p>'+fine('內部試讀，請只使用虛構內容。重整會清空本次試讀。')+primary('home','回到選讀'))
}
function page(v){
 return ({invitation,completed,response:answer,question:ask,read:openRead,prize:finishView,reply:submit,skipNote:submit,reflect,recap,survey,results,about,trial:()=>dress('trial'),celebrate:()=>celebrate(account.prize.badges),prefs,load:openRead}[v]||home)()
}
function back(){
 if(['prefs','results','about'].includes(place)){
  const prev=prior;prior=null
  page(prev);scrollTo(0,priorY);return
 }
 page(({question:'read',response:'read',reflect:'response',skipNote:'reflect',reply:'reflect',trial:'prize',recap:'completed',survey:'completed',invitation:'home',celebrate:'prize'})[place])
}
function act(el){
 const [a,v,z]=el.dataset.do.split(':')
 switch(a){
 case 'mode':return select(key,v)
 case 'start':return page(visit.done?'completed':visit.resume||'read')
 case 'back':return back()
 case 'results':case 'prefs':case 'about':
  if(place===a)return back()
  if(!['prefs','results','about'].includes(place)){prior=place;priorY=scrollY}
  return page(a)
 case 'size':settings.size=v;return prefs()
 case 'set':settings[v]=!settings[v];return prefs()
 case 'help':openFeedback(el);clock();return
 case 'zoom':{
  const on=el.parentNode.classList.toggle('opened')
  el.setAttribute('aria-expanded',String(on));el.setAttribute('aria-label',(on?'縮小':'放大')+'插畫，'+el.querySelector('img').alt)
  el.scrollIntoView({block:'nearest'});return
 }
 case 'external':case 'mark':
  if(markRead())flash('閱讀勳章 · +15 XP')
  $('[data-do="mark"]').disabled=true;$('[data-do="mark"]').textContent='已記下閱讀';return
 case 'choice':
  if(run.confirmed||place!=='question')return
  run.choice=v;$('[data-do=confirm]').disabled=false;break
 case 'confirm':if(place==='question'&&run.choice&&!run.confirmed){run.confirmed=true;answer()}return
 case 'example':$('#note').value='（虛構範例）今天和朋友坐在窗邊，安靜了好一會兒。';$('#note').dispatchEvent(new Event('input'));return
 case 'submit':return submit()
 case 'claim':{
  if(visit.done||!['reply','skipNote'].includes(place))return
  const r=finalize();if(!r)return
  clock();lastClock=0;visit.done=true;visit.run=run
  return invitation()
 }
 case 'after':return page(v)
 case 'try':return wardrobe('trial',+v)
 case 'pick':picked=+v;trial=worn();trial[slot]=s.items[picked];return dress('trial')
 case 'slot':slot=v;trial=worn();picked=-1;return dress('trial')
 case 'wear':case 'remove':return wear(a==='remove')
 case 'story':return openRead()
 case 'begin':if(place==='recap'){visit.began=true;visit.afterPrize=!!visit.revealed;survey()}return
 case 'test':if(place!=='survey'||visit.checked)return;visit.answers[+v]=+z;el.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===el)));$('[data-do=check]').disabled=visit.answers.filter(Number.isInteger).length!==recallBank[key].length;return
 case 'effort':visit.effort=el.textContent;break
 case 'check':if(place!=='survey'||visit.answers.filter(Number.isInteger).length!==3)return;visit.afterPrize ||= !!visit.revealed;visit.checked=true;return survey()
 default:return page(a)
 }
 root.querySelectorAll('[data-do^="'+a+':"]').forEach(x=>x.setAttribute('aria-pressed',String(x===el)))
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]')
 if(!el||el.disabled||voiceBox.open)return
 act(el)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!voiceBox.open&&!e.defaultPrevented)back()})
document.addEventListener('error',e=>{
 if(e.target.tagName!=='IMG')return
 if(e.target.closest('.plate'))e.target.closest('.plate').replaceWith(Object.assign(document.createElement('p'),{className:'fine',textContent:'插畫未能載入，可繼續讀下方全文。'}))
 if(e.target.closest('.front')){e.target.closest('.front').classList.add('plain');e.target.remove()}
},true)
// There is no account switch in this comparison. Only the anonymous demonstration is available.
const originalUpdate=updateForm
updateForm=function(){
 originalUpdate()
 if(draft.identity===1)$('#warning').textContent='這次試讀只提供匿名示範。留言不會送出。'
}
select(key,mode)
