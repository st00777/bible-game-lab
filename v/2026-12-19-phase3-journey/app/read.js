function scene(){
 $('.canvas')?._clearTrace?.();const stage=$('#scene'),cloud=c.kind==='cloud',road=c.kind==='march'
 stage.innerHTML='<div class="paintArea"><div class="canvas '+(c.kind||"vista")+'"><div class="landscape"><img class="ground" alt="'+c.scene+'的水粉場景" src="'+sceneSrc(c)+'">'+
 (cloud?'<div class="afterDark"></div><div class="embers"></div><img class="column" src="'+asset('pillar')+'" alt="帳幕上方的雲彩"><span class="glimmer"></span>':'')+
 (road?'<svg viewBox="0 0 600 400" class="walk" aria-hidden="true"><path class="litRoad" pathLength="1" fill="none" stroke="#fff0a1" stroke-width="3" stroke-linecap="round"/><path class="walkZone" fill="none" stroke="transparent" stroke-width="62"/></svg>':'')+
 '</div><div class="rays"></div>'+
 (road?'<canvas class="convoy" aria-label="紅圍巾的旅人隨各營沿山路前行"></canvas>':'')+
 (!road&&s.wear?button('recall',badge(s.wear),'worn','aria-label="重讀行囊上的經文"'):'')+
 (c.kind==='blessing'?'<div class="dustLight"></div>':'')+
 (c.illustrated?c.spots:[]).map(([label,x,y],i)=>button('look:'+i,'<span>'+ic('star',17)+'</span><em>'+label+'</em>','point point'+i,'style="left:'+x+'%;top:'+y+'%" aria-label="探尋'+label+'"')).join('')+
 (cloud?'<div id="lift" aria-hidden="true"></div>':'')+'</div></div>'+
 (road?marchControls():'')+'<div class="sceneHead">'+chapterAnchor()+icon('expand','放大風景','expand','glass')+'</div><div class="sceneFoot"><div class="directive">'+c.guide+'</div><div class="sceneActions">'+button('replay',ic('reset',16)+'重看風景','glass')+button('mode',ic('book',16)+'專心閱讀','glass')+'</div></div>'
 if(road){pilgrimage();mountMarch()}
 const ground=$('.ground')
 const failed=()=>{if(!stage.isConnected)return;stopMarch();read('text');flash('畫面未能載入，經文和留句仍在。')}
 for(const img of all('.ground,.column',stage)){img.addEventListener('error',failed,{once:true});if(img.complete&&!img.naturalWidth)queueMicrotask(failed)}
 if(cloud){
 const handle=$('#lift'),col=$('.column')
 function movement(e){if(!cloudDrag)return;const dy=(cloudDrag.y-e.clientY)/(handle.clientHeight*.53)
 cloudDrag.value=Math.min(1,Math.max(0,cloudDrag.before+dy));cloudDrag.delta=Math.abs(cloudDrag.y-e.clientY)
 col.style.transform='translateY('+(-48*cloudDrag.value)+'%)'}
 for(const target of [handle,...all('.cloud .point')]){
 target.onpointerdown=e=>{if(!e.isPrimary)return;cloudDrag={before:siteIndex===1?1:0,y:e.clientY,delta:0};target.setPointerCapture(e.pointerId);col.style.transition='none'}
 target.onpointermove=movement
 target.onpointerup=e=>{
  if(!cloudDrag)return
  movement(e);const q=cloudDrag;cloudDrag=null;col.style.transition='';col.style.transform=''
  if(q.delta<7&&target!==handle)return
  if(q.delta>=7)swallowClick(target)
  discover(q.delta<7?1-q.before:q.value>=.5?1:0)
 }
 target.onpointercancel=()=>{cloudDrag=null;col.style.cssText=''}
 }
 }
 paint()
}
function paint(){
 if(!$('.canvas'))return
 const el=$('.canvas')
 if(c.kind==='blessing')el.dataset.bless=siteIndex
 el.dataset.focus=siteIndex;el.classList.toggle('wide',siteIndex===-1)
 all('.point').forEach((x,i)=>{x.classList.toggle('seen',footprint(i));x.setAttribute('aria-pressed',String(i===siteIndex));x.querySelector('span').innerHTML=ic(footprint(i)?'check':'star',17)})
 if(c.spots[siteIndex]&&!c.kind)el.style.setProperty('--focus',c.spots[siteIndex][1]+'% '+c.spots[siteIndex][2]+'%')
 const word=siteIndex===-1?c.guide:c.spots[siteIndex][3]+'　·　'+c.spots[siteIndex][4]
 const field=$('.directive');field.innerHTML=siteIndex<0?word:'<b>'+word+'</b><span class="closeLook">'+c.spots[siteIndex][5]+'</span>'+(c.kind==='valley'&&siteIndex===2?voices():'')+keepControl()
 $('#scene').classList.toggle('examining',siteIndex>=0)
 if(c.kind==='march'){$('.walk path').style.strokeDashoffset=siteIndex<0?1:[.92,.51,0][siteIndex];el.dataset.place=String(siteIndex)}
}
function discover(i){
 if(!c.spots[i])return
 if(c.kind==='march'){stopMarch();$('#scene')?.classList.remove('telling')}
 const before=footprint(i),exists=Shelf.find(c.n,i);siteIndex=i
 const wasActive=document.activeElement?.dataset.act
 $('#body').innerHTML=chapterBody();paint()
 if(wasActive==='look:'+i&&!document.activeElement?.matches('.point'))$('#body [data-act="look:'+i+'"]')?.focus({preventScroll:true})
 if(!Shelf.stored())flash('無法留下這次發現。經文仍可閱讀。')
 else if(!before&&exists){
  const tag=document.createElement('div');tag.className='found';tag.innerHTML=ic('compass',16)+('已收進足跡　'+c.spots[i][3])
  const host=$('#scene')||$('.page');$('.found',host)?.remove();host.appendChild(tag);setTimeout(()=>tag.remove(),2350)
 }
 Music.play(c.kind==='march'&&i===0?'horn':c.kind==='cloud'?'air':before?'pick':'find')
 if(document.body.classList.contains('panorama'))$('.directive').innerHTML='<b>'+c.spots[i][3]+'　</b>'+c.spots[i][5]
}
// The route follows the rendered markers so that a thumb does not have to find an invisible path.
function pilgrimage(){
 const map=$('.canvas'),track=$('.walkZone'),stops=all('.point')
 let nodes=[]
 const align=()=>{
  const b=map.getBoundingClientRect()
  nodes=stops.map(x=>{const r=x.getBoundingClientRect();return [600*(r.x+r.width/2-b.x)/b.width,400*(r.y+r.height/2-b.y)/b.height]})
  const [[x,y],[j,k],[a,h]]=nodes
  const d='M'+x+' '+y+' Q'+(x+44)+' '+(y+65)+' '+j+' '+k+' Q'+(a-95)+' '+(h+22)+' '+a+' '+h
  all('.walk path').forEach(el=>el.setAttribute('d',d))
 }
 const observer=new ResizeObserver(align);observer.observe(map)
 map._clearTrace=()=>observer.disconnect()
 align()
 let trace
 const follow=e=>{
  if(!trace||trace.id!==e.pointerId)return
  const dx=e.clientX-trace.x,dy=e.clientY-trace.y
  if(!trace.moved&&Math.hypot(dx,dy)<7)return
  trace.moved=true
  const b=map.getBoundingClientRect(),px=600*(e.clientX-b.x)/b.width,py=400*(e.clientY-b.y)/b.height
  const dest=nodes.map(([x,y])=>Math.hypot(x-px,y-py)),near=dest.indexOf(Math.min(...dest))
  if(dest[near]<55&&trace.last!==near){trace.last=near;discover(near)}
 }
 for(const handle of [track,...stops]){
  handle.onpointerdown=e=>{if(!e.isPrimary)return;trace={id:e.pointerId,x:e.clientX,y:e.clientY,last:-1};handle.setPointerCapture(e.pointerId)}
  handle.onpointermove=follow
  handle.onpointerup=e=>{if(!trace)return;follow(e);if(trace.moved)swallowClick(handle);trace=null}
  handle.onpointercancel=()=>trace=null
 }
}


function swallowClick(handle){
 const block=e=>e.stopPropagation()
 handle.addEventListener('click',block,{once:true,capture:true})
 setTimeout(()=>handle.removeEventListener('click',block,true),320)
}


let cloudDrag=null
const marked=p=>s.marks[p.n]?.spot
function footprint(i){return !!s.found[c.n]?.[i]}
function chapterAnchor(){return '<span>'+ic('compass',18)+c.scene+'</span>'}
function keepControl(){
 if(!c.illustrated||siteIndex<0)return ''
 return B('mark:'+siteIndex,ic('pin',15)+(marked(c)===siteIndex?'已留景 · 取下':'把這一景留在手記'),'quiet keepScene')
}
function echoRow(){
 const prev=get(c.echo?.[0])
 if(!prev||(!s.completed[prev.n]&&!s.marks[prev.n]))return ''
 return B('recall:'+prev.n,badge(prev.n,'tiny')+'<span>回望 '+tag(prev)+'　'+(prev.spots[marked(prev)]?.[3]||prev.short)+'</span>'+ic('chevron',15),'echoRow')
}
function voices(){
 const i=memory.who||0
 return '<div class="witness">'+seg('voice',c.voices.map(([t],k)=>[k,t]),i)+'<p aria-live="polite">'+c.voices[i][1]+'</p><small>'+c.spots.at(-1)[4]+' · 兩份報告的摘意</small></div>'
}
function chapterBody(){
 const next=c.spots[siteIndex],d=c.d
 return `<section class="observations"><div class="caption"><h3>${c.heading}</h3></div>
 <div class="clues">${c.spots.map(([label],i)=>B('look:'+i,(footprint(i)?ic('check',13):ic('star',13))+'<span>'+label+'</span>','chip','aria-pressed="'+(siteIndex===i)+'"')).join('')}</div>
 <div class="explain" aria-live="polite">${next?'<b>'+next[3]+'</b><small>'+next[4]+'</small><p>'+E(next[5])+'</p>':'<p>'+E(c.invitation)+'</p>'}${keepControl()}</div></section>
 ${c.voices?voices():''}${memory.selected?'<p class="reply">'+E(d.responses[memory.selected])+'</p>':''}
 ${memory.interact?summary(d):''}
 ${B('question',ic('leaf',18)+(d.interact?'回到經文的線索':d.type==='review'?'回望走過的幾章':'換作是我')+ic('chevron',16),'reflection')}
 <div class="inline readingTools">${c.illustrated?quiet('mode',view==='scene'?'專心閱讀':'走進畫中'):''}${quiet('people:'+c.book.key,'人物冊')}${quiet('mood',memory.mood||'選一個心情')}${s.wear?quiet('recall',ic('pin',14)+'回望經文'):''}</div>`
}
function read(nextView='scene',coming=false){
 leave();activate('read');view=nextView
 const sceneMode=view==='scene',d=c.d
 root.innerHTML=`<main class="reading ${sceneMode?'illustrated':'textOnly'} ${coming?'arriving':''}">${navigation()}
 <div class="folio">${sceneMode?'<aside id="scene" aria-label="畫裡的風景"></aside>':''}
 <article class="page" id="page"><div class="writingArea">
 <div class="chapterNum"><span>${c.label}　·　約 ${d.readTime} 分鐘</span>${icon('keep',s.keep===c.n?'移除留頁':'留在桌上','pin','ribbon '+(s.keep===c.n?'marked':''))}</div>
 <h1>${c.illustrated?c.name:d.reflectionTitle}</h1>
 <div class="pageLinks">${B('guide',ic('book',16)+'章節導讀','link')}${chapterLink(c)}${d.guide.hard?.length?B('hard','難處說明','link'):''}</div>
 <p class="where">${E(d.guide.focus)}</p>
 <div id="verses" tabindex="-1"><div class="verse"><div class="v">${E(c.verse[0])}</div></div>
 <div class="byline"><span>新標點和合本</span><span>${c.book.name} ${c.ref}</span></div></div>
 <div class="readmark">${readLabel()}</div>
 ${echoRow()}<div id="body">${chapterBody()}</div></div>
 <footer class="actions">${B('write',ic('feather',18)+(s.drafts[c.n]?'繼續草稿':'寫下默想'),'outline')}${B('question','讀下一步 '+ic('arrow',17),'solid')}${B('finish','直接收尾','plainEnd')}</footer>
 </article></div></main>`
 if(sceneMode)scene()
 $('#verses').focus({preventScroll:true})
 if(coming)Music.play('arrive')
}
function readLabel(){return s.read[c.n]?'<span>已領閱讀勳章 · '+(s.read[c.n]==='link'?'讀整章':'已讀過')+'</span>':s.completed[c.n]?'再次讀到這裡':quiet('readmark','我已讀過整章')}
function recordRead(method){
 if(save(a=>markRead(a,c.n,method))){
  for(const el of all('.readmark'))el.innerHTML=readLabel()
  if(method==='link')try{sessionStorage.setItem(NS+'resume',JSON.stringify({uid,n:c.n,view,guide:modal.open,at:Date.now()}))}catch{}
 }
}
function showGuide(hard=false){
 const d=c.d,g=d.guide
 openSheet(c.label,`<img class="banner" src="${sceneSrc(c)}" alt=""><p class="summary">${E(g.intro)}</p>
 <h3>今天看這裡</h3><p>${E(g.focus)}</p>
 ${g.hard?.length?'<details id="hard" '+(hard?'open':'')+'><summary>讀的時候可能卡住的地方</summary>'+g.hard.map(t=>'<p>'+E(t)+'</p>').join('')+'</details>':''}
 <details><summary>分段大綱</summary>${g.outline.map(({nodes,text})=>'<div class="passage"><b>'+E(nodes)+'</b><p>'+E(text)+'</p></div>').join('')}</details>
 ${rule('intro:'+c.book.key,'認識'+c.book.name)}<div class="pageLinks">${chapterLink(c,'到聖經公會讀整章')}<div class="readmark">${readLabel()}</div></div>
 ${fine('外連需要網路。讀完回到這一頁即可接續。')}${solid(place==='home'?'begin':'dismiss',place==='home'?'進入這一章':'回到這一頁')}`,'guide')
 if(hard)$('#hard')?.scrollIntoView({block:'start'})
}
function summary(d){
 const a=interactSummary(d);if(!a)return ''
 return '<div class="passage"><b>'+a.title+'</b>'+a.lines.map(l=>'<p>'+E(l.text)+' <small>'+l.ref+'</small></p>').join('')+'</div>'
}
function updateBody(){if($('#body'))$('#body').innerHTML=chapterBody()}
