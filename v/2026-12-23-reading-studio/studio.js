'use strict'
const modes={A:'現行文字',B:'加上插畫',C:'圖文整合'}
const notes={A:'保留正式版導讀、情境、默想與完成文字。',B:'沿用 A 的文字，加入章畫和分鏡。',C:'跟著圖讀背景，留一個問題給自己。'}
let key=Object.hasOwn(library,q.get('chapter'))?q.get('chapter'):'NUM10'
let mode=Object.hasOwn(modes,q.get('mode'))?q.get('mode'):'C'
let place,toastTimer,visit,lastClock=0,prior,priorY,epoch=0
const sessions=new Map(),labels=['導讀','情境','回應','默想','陪伴','完成']
const lesson=()=>library[key],active=()=>key+mode
function copy(){
 const l=lesson(),d=c.d
 if(mode!=='C')return d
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
 const y=scrollY;$('#toast').textContent=''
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
const cover=()=>picture('art/'+lesson().art+'.webp',lesson().alt,'landscape')
function home(){
 const art=mode!=='A'&&!settings.text
 show('home','<div class="opening"><div class="front '+(art?'':'plain')+'">'+(art?cover():'<span class="engraved">'+crest+'</span>')+
 '<div class="legend">'+kicker('圖文試讀　／　'+lesson().kind)+'<h1>'+lesson().title+'</h1><span>'+c.label+'</span></div></div>'+
 '<div class="control"><div class="chapterLine"><label for="chapter">選讀章節</label><select id="chapter">'+Object.entries(library).map(([k,l])=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+l.kind+' · '+full(k)+'</option>').join('')+'</select></div>'+
 switches()+'<p class="direction">'+notes[mode]+'</p>'+
 primary('start',visit.done?'查看這一案的收藏':visit.started?'繼續閱讀':'開始閱讀 '+ic('arrow',21))+
 '<div class="two">'+button('results','比較三案','link')+button('about','試讀說明','link')+'</div>'+
 fine('獨立試讀 · 請只用虛構內容。進度和計時僅留在本頁，重新整理會清除。')+
 '<div class="links"><a href="checks/">設計與實測</a><a href="../2026-12-23-seven-days-r4/">回七日同行</a></div></div></div>')
 $('#chapter').onchange=e=>select(e.target.value,mode)
}
function fold(title,body){return '<details><summary>'+title+'</summary>'+body+'</details>'}
function archive(d){
 const g=d.guide,hard=[g.hard||[]].flat()
 return (mode==='C'?fold('展開完整導讀與焦點','<p>'+E(g.intro)+'</p><p>'+E(g.focus)+'</p>'+(d.node?'<p>'+E(d.node.text)+'</p>':'')):'')+
 (g.outline?.length?fold('本章段落大綱 · '+g.outline.length+' 段',sequence(g.outline.map(i=>[i.nodes,i.text]))):'')+
 (hard.length?fold('難處說明 · '+hard.length+' 則',hard.map(t=>'<p>'+E(t)+'</p>').join('')):'')
}
const artCaption='想像示意，細節以經文為準。'
function panel(i){
 const l=lesson(),p=l.panels[i]
 const img=picture('art/num'+i+'.webp',p[3],'slice',true)
 return '<figure class="'+(mode==='C'?'vignette':'')+'">'+(!settings.text?(mode==='C'?button('zoom:'+i,img+ic('expand',16),'enlarge','aria-label="放大插畫，'+p[3]+'" aria-expanded="false"'):img):'')+
 (mode==='C'?'<figcaption><h3><small>'+p[0]+' 節</small>'+p[1]+'</h3><p>'+p[2]+'</p></figcaption>':'')+'</figure>'
}
function mainColumn(){
 const d=c.d,l=lesson(),g=d.guide
 const first=mode==='C'
 const body=first?'<p>'+l.intro+'</p>'+(l.panels.length?l.panels.map((p,i)=>panel(i)+(i===0?diagram(key):key==='NUM10'&&i===1?procession():'')).join(''):diagram(key)):
 '<p>'+E(g.intro)+'</p>'+(mode==='B'&&l.panels.length&&!settings.text?'<div class="strip">'+l.panels.map((_,i)=>panel(i)).join('')+'</div>':'')
 return body+'<div class="focus"><b>今天看這裡</b><p>'+E(first?l.focus:g.focus)+'</p></div>'
}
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
 (mode!=='A'&&!settings.text?(key==='NUM10'?'':cover())+fine(artCaption):'')+mainColumn()+
 '<section id="extras">'+archive(d)+'</section>'+
 (visit.done?primary('prize','回到收藏'):primary('question',run.confirmed?'重看回應':'走進情境 '+ic('arrow',19)))+other('home','回到選讀'))
}
function ask(){
 if(visit.done)return finishView()
 if(run.confirmed)return answer()
 const d=copy()
 show('question',steps(1)+kicker(c.label)+'<h1>生活情境</h1><p>'+E(d.scene)+'</p><h2>'+E(d.q)+'</h2>'+
 '<div class="options">'+d.choices.map(x=>button('choice:'+x.k,'<b>'+x.k+'</b><span>'+E(x.text)+'</span>','answer','aria-pressed="'+(run.choice===x.k)+'"')).join('')+'</div>'+
 fine('確認前可以改選。')+primary('confirm','確認選擇',!run.choice)+other('read','回看經文'))
}
function answer(){
 const d=copy()
 show('response',steps(1)+kicker(c.label)+'<h1>剛才那一刻</h1><p>'+E(d.responses[run.choice])+'</p>'+primary('reflect','留一點時間默想')+other('read','回看經文'))
}
function ending(){
 const n=c.d.node,l=lesson()
 return mode==='C'?'<div class="closeNote">'+kicker(c.short+' · '+l.endRef+' 節')+'<p>'+l.end+'</p></div>':n?'<div class="closeNote">'+kicker(n.title)+'<p>'+E(n.text)+'</p></div>':''
}
function finishView(){
 const a=account.prize
 if(!a)return home()
 const id=s.items.indexOf(a.loot[0])
 show('prize',steps(3)+kicker(c.label)+'<h1>完成靈修</h1>'+ending()+
 '<div class="stamp">'+picture(asset(pinArt(c)),'章印')+'<div>第 '+days()+' 天 · +'+(a.bonus?35:20)+' XP</div></div>'+
 a.loot.map(i=>'<div class="loot">'+jewel(i)+'<div>'+kicker(slots[i.slot]+' · 已入袋')+'<h3>'+E(i.name)+'</h3></div></div>').join('')+
 fine(E(itemText(a.loot.at(-1))))+other('try:'+id,'試穿新裝備')+
 primary('survey','試讀回想 · 選做')+other('results','比較三案')+other('read','重讀這一章'))
}
function survey(){
 const done=visit.checked
 show('survey',kicker(mode+' 案 · 自願試讀')+'<h1>你還記得什麼？</h1>'+fine('只核對經文資訊。與靈修、默想及收藏無關。')+
 lesson().test.map(([t,a,b,x,r],i)=>'<fieldset><legend>'+t+'</legend>'+[a,b,'不確定'].map((v,j)=>button('test:'+i+':'+j,v,'opt','aria-pressed="'+(visit.answers[i]===j)+'" '+(done?'disabled':''))).join('')+
 (done?'<p>參考 '+r+' 節　'+[a,b][x]+'</p>':'')+'</fieldset>').join('')+
 '<fieldset><legend>讀到後來，感覺如何？</legend>'+['輕鬆','剛好','費力'].map((v,i)=>toggle('effort:'+i,v,visit.effort===v)).join('')+'</fieldset>'+
 (done?primary('results','回看比較'):primary('check','對照原意',visit.answers.filter(Number.isInteger).length!==lesson().test.length))+other('prize','回到收藏'))
}
const score=t=>t?.checked?t.answers.filter((x,i)=>lesson().test[i][3]===x).length+'/'+lesson().test.length:'—'
function results(){
 const states=Object.keys(modes).map(v=>sessions.get(key+v))
 const table=(title,values)=>'<tr><th scope="row">'+title+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>'
 const metrics=window.measured?.[key]
 show('results',kicker(c.label)+'<h1>三種讀法</h1>'+fine('選一案，從上次停下來的地方繼續。三案的進度和收藏各自獨立。')+switches()+
 '<h2>這次試讀</h2><table><thead><tr><th>讀法</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>'+
 table('用時（秒）',states.map(t=>t?.done?(t.ms/1000).toFixed(1):'—'))+
 table('回想吻合',states.map(score))+table('閱讀感受',states.map(t=>t?.effort||'—'))+
 table('默想',states.map(t=>t?.done?(t.account.prize.bonus?'試寫':'略過'):'—'))+'</tbody></table>'+
 fine('從導讀顯示到領取，包含捲動與輸入，離開分頁、開求助或設定時暫停。回想只對照內容，沒有靈性評分。')+
 (metrics?'<h2>預設會讀到幾字？</h2><table><thead><tr><th>段落</th><th>A</th><th>B</th><th>C</th></tr></thead><tbody>'+labels.map((x,i)=>table(x,metrics.map(m=>m.words[i]))).join('')+table('合計',metrics.map(m=>m.total))+table('重複片段',metrics.map(m=>m.repeat))+'</tbody></table>'+fine('固定選 A 並試寫。計內容字元，含標點、金句和裝備說明。重複片段是跨頁完全相同的連續六字以上，列後出現的字數。'):'')+
 '<a class="other" href="checks/">比較紀錄與設計依據</a>'+other('back','回上一頁'))
}
function prefs(){
 show('prefs','<h1>閱讀設定</h1><div class="wrap">'+['sm','md','lg'].map((x,i)=>toggle('size:'+x,['小字','標準','大字'][i],settings.size===x)).join('')+'</div>'+
 [['night','夜間紙色'],['text','只讀文字'],['reduce','減少動態'],['fail','模擬 AI 無法回應']].map(([k,t])=>toggle('set:'+k,t,settings[k])).join('')+primary('back','返回'))
}
function about(){
 show('about','<h1>同一章，三種讀法</h1><p>A 用正式版的章節內容，B 加上插畫，C 試著讓文字和圖各說一部分。三案都用《七日同行》第四版的閱讀環境。</p><p>可輪流選案試讀。若想比較時間，請都選第一項、按「用一段虛構範例試試」，領取後先做回想，再看對照。</p><p>讀過一遍就會有印象。比較理解時，最好讓不同的人各先讀一案，再交換閱讀。不要輸入真實私事。</p>'+primary('home','回到選讀'))
}
function page(v){
 return ({response:answer,question:ask,read:openRead,prize:finishView,reply:submit,skipNote:submit,reflect,survey,results,about,trial:()=>dress('trial'),celebrate:()=>celebrate(account.prize.badges),prefs,load:openRead}[v]||home)()
}
function back(){
 if(['prefs','results','about'].includes(place)){
  const prev=prior;prior=null
  page(prev);scrollTo(0,priorY);return
 }
 page(({question:'read',response:'read',reflect:'response',skipNote:'reflect',reply:'reflect',trial:'prize',survey:'prize',celebrate:'prize'})[place])
}
function act(el){
 const [a,v,z]=el.dataset.do.split(':')
 switch(a){
 case 'mode':return select(key,v)
 case 'start':return page(visit.done?'prize':visit.resume||'read')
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
  el.setAttribute('aria-expanded',String(on));el.setAttribute('aria-label',(on?'縮小':'放大')+'插畫，'+lesson().panels[+v][3])
  el.scrollIntoView({block:'nearest'});return
 }
 case 'sound':run.signal=+v;$('#signal').innerHTML=signal(+v);break
 case 'study':return changeStudy(el,v,z)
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
  return r.badges.length?celebrate(r.badges):finishView()
 }
 case 'after':return page(v)
 case 'try':return wardrobe('trial',+v)
 case 'pick':picked=+v;trial=worn();trial[slot]=s.items[picked];return dress('trial')
 case 'slot':slot=v;trial=worn();picked=-1;return dress('trial')
 case 'wear':case 'remove':return wear(a==='remove')
 case 'story':return openRead()
 case 'test':visit.answers[+v]=+z;el.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===el)));$('[data-do=check]').disabled=visit.answers.filter(Number.isInteger).length!==lesson().test.length;return
 case 'effort':visit.effort=el.textContent;break
 case 'check':visit.checked=true;return survey()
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
 if(e.target.tagName==='IMG'&&e.target.closest('.enlarge'))e.target.closest('.enlarge').hidden=true
 if(e.target.tagName==='IMG'&&e.target.closest('.front'))e.target.closest('.front').classList.add('plain')
},true)
// There is no account switch in this comparison. Only the anonymous demonstration is available.
const originalUpdate=updateForm
updateForm=function(){
 originalUpdate()
 if(draft.identity===1)$('#warning').textContent='這次試讀只提供匿名示範。留言不會送出。'
}
select(key,mode)
