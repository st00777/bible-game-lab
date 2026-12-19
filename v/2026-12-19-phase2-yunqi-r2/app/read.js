let cloudDrag=null
function read(nextView='scene',coming=false){
 leave();activate('read');view=nextView
 const sceneMode=view==='scene'
 root.innerHTML='<main class="reading '+(sceneMode?'illustrated':'textOnly')+(coming?' arriving':'')+'">'+navigation()+
 '<div class="folio">'+(sceneMode?'<aside id="scene" aria-label="畫裡的風景"></aside>':'')+
 '<article class="page" id="page"><div class="writingArea"><div class="chapterNum"><span>民數記　／　第 '+c.n+' 章</span>'+icon('keep',s.keep===c.n?'移除留頁':'留在桌上','pin','ribbon '+(s.keep===c.n?'marked':''))+'</div><h1>'+c.name+'</h1>'+
 '<p class="where">'+setting[c.n]+'</p><div id="verses" tabindex="-1">'+verses()+'</div><div class="pageLinks">'+button('guide',ic('book',17)+'章節導讀','link')+'<a href="https://rcuv.hkbs.org.hk/CUNP1/NUM/'+c.n+'/" target="_blank" rel="noreferrer">讀整章 '+ic('external',15)+'</a></div>'+
 '<div id="linkBack">'+echoRow()+'</div><div id="body">'+chapterBody()+'</div>'+
 '<div class="inline readingTools">'+button('mode',sceneMode?ic('book',17)+'專心閱讀':ic('compass',17)+'走進畫中','quiet')+
 (s.wear&&s.wear!==c.n?button('recall',badge(s.wear,'tiny')+'回望第 '+s.wear+' 章','quiet'):'')+'</div></div>'+
 '<footer class="actions">'+button('write',ic('feather',19)+(s.drafts[c.n]&&!s.shared||backup[c.n]?'繼續寫':'寫下默想'),'outline')+button('finish','今天讀到這裡 '+ic('check',19),'solid')+'</footer></article></div></main>'
 if(sceneMode)scene()
 $('#verses').focus({preventScroll:true})
 if(coming)Music.play('arrive')
}
function verses(){
 const blessing=c.n===6
 return '<div class="verse '+(blessing?'selectable':'')+'">'+c.verse.map((t,i)=>{
 if(blessing)return button('bless:'+i,'<small>'+(24+i)+'</small><span>'+t+'</span>'+(s.blessing===i?ic('pin',17):''),'v','aria-pressed="'+(s.blessing===i)+'"')
 return '<div class="v">'+(t.match(/[^，；。！？]+[，；。！？]?[」』]?/gu)||[t]).map(x=>'<span class="clause">'+x+'</span>').join('')+'</div>'
 }).join('')+'</div><div class="byline"><span>'+(blessing?(s.blessing===null?'點一句，留在手記裡':'已留第 '+(24+s.blessing)+' 節　·　再點可移除'):'')+'</span><span>民數記 '+c.ref+'</span></div>'+(blessing&&s.blessing!==null?'<p class="blessingLine">'+c.captions[s.blessing]+'</p>':'')
}
function footprint(i){return !!s.found[c.n]?.[i]}
function clues(){
 return c.spots.map(([label],i)=>button('look:'+i,(footprint(i)?ic('check',14):ic('star',13))+'<span>'+label+'</span>','chip','aria-pressed="'+(siteIndex===i)+'"')).join('')
}
function chapterBody(){
 let title={6:'聽一聽，祝福從哪裡來',9:'什麼時候該出發？',10:'沿著隊伍找一找',13:'同一趟路，不同的報告'}[c.n]
 const next=siteIndex===-1?null:c.spots[siteIndex]
 return '<section class="observations"><div class="caption"><h3>'+title+'</h3></div>'+
 '<div class="clues">'+clues()+'</div><div class="explain" aria-live="polite">'+
 (next?'<b>'+next[3]+'</b><small>'+next[4]+'</small><p>'+next[5]+'</p>':'<p>'+c.invitation+'</p>')+keepControl()+'</div></section>'+
 (c.n===10?button('question',ic('leaf',17)+'明天就要出發，換作是我呢？ '+ic('chevron',16),'reflection')+(choice>=0?'<p class="reply">'+c.choices[choice][1]+'</p>'+(s.shared?'':button('privateChoice',ic('journal',16)+(memory.saved===choice?'已收進私人手記':'把我的選擇收進私人手記'),'quiet',memory.saved===choice?'disabled':'')):''):'')+
 (c.n===13?voices():'')
}
function scene(){
 $('.canvas')?._clearTrace?.();const stage=$('#scene'),cloud=c.n===9,road=c.n===10
 stage.innerHTML='<div class="paintArea"><div class="canvas n'+c.n+'"><div class="landscape"><img class="ground" alt="'+c.scene+'的水粉場景" src="'+sceneSrc(c)+'">'+
 (cloud?'<div class="afterDark"></div><div class="embers"></div><img class="column" src="'+asset('pillar')+'" alt="帳幕上方的雲彩"><span class="glimmer"></span>':'')+
 (road?'<svg viewBox="0 0 600 400" class="walk" aria-hidden="true"><path class="litRoad" pathLength="1" fill="none" stroke="#fff0a1" stroke-width="3" stroke-linecap="round"/><path class="walkZone" fill="none" stroke="transparent" stroke-width="62"/></svg>':'')+
 '</div><div class="rays"></div>'+
 (road?'<canvas class="convoy" aria-label="紅圍巾的旅人隨各營沿山路前行"></canvas>':'')+
 (!road&&s.wear?button('recall',badge(s.wear),'worn','aria-label="重讀行囊上的經文"'):'')+
 (c.n===6?'<div class="dustLight"></div>':'')+
 c.spots.map(([label,x,y],i)=>button('look:'+i,'<span>'+ic('star',17)+'</span><em>'+label+'</em>','point point'+i,'style="left:'+x+'%;top:'+y+'%" aria-label="探尋'+label+'"')).join('')+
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
 for(const target of [handle,...all('.n9 .point')]){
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
 if(c.n===6&&s.blessing!==null)el.dataset.bless=s.blessing;else delete el.dataset.bless
 el.dataset.focus=siteIndex;el.classList.toggle('wide',siteIndex===-1)
 all('.point').forEach((x,i)=>{x.classList.toggle('seen',footprint(i));x.setAttribute('aria-pressed',String(i===siteIndex));x.querySelector('span').innerHTML=ic(footprint(i)?'check':'star',17)})
 const word=siteIndex===-1?c.guide:c.spots[siteIndex][3]+'　·　'+c.spots[siteIndex][4]
 const field=$('.directive');field.innerHTML=siteIndex<0?word:'<b>'+word+'</b><span class="closeLook">'+c.spots[siteIndex][5]+'</span>'+(c.n===13&&siteIndex===2?voices():'')+keepControl()
 $('#scene').classList.toggle('examining',siteIndex>=0)
 if(c.n===10){$('.walk path').style.strokeDashoffset=siteIndex<0?1:[.92,.51,0][siteIndex];el.dataset.place=String(siteIndex)}
}
function discover(i){
 if(!c.spots[i])return
 if(c.n===10){stopMarch();$('#scene')?.classList.remove('telling')}
 const before=footprint(i),exists=Shelf.find(c.n,i);siteIndex=i
 const wasActive=document.activeElement?.dataset.act
 $('#body').innerHTML=chapterBody();paint()
 if(wasActive==='look:'+i&&!document.activeElement?.matches('.point'))$('#body [data-act="look:'+i+'"]')?.focus({preventScroll:true})
 if(!Shelf.stored())flash('無法留下這次發現。經文仍可閱讀。')
 else if(!before&&exists){
  const tag=document.createElement('div');tag.className='found';tag.innerHTML=ic('compass',16)+(Shelf.count(c.n)===3?'三處風景，已連成一頁':'已收進足跡　'+c.spots[i][3])
  const host=$('#scene')||$('.page');$('.found',host)?.remove();host.appendChild(tag);setTimeout(()=>tag.remove(),2350)
 }
 Music.play(c.n===10&&i===0?'horn':c.n===9?'air':before?'pick':'find')
 if(document.body.classList.contains('panorama'))$('.directive').innerHTML='<b>'+c.spots[i][3]+'　</b>'+c.spots[i][5]
}
function blessing(i){
 if(c.n!==6||i<0||i>2)return
 const same=s.blessing===i
 if(!save(o=>o.blessing=same?null:i))return
 $('#verses').innerHTML=verses()
 if(!same){Music.play('bless',i);if($('.canvas'))$('.canvas').dataset.bless=i}
 else if($('.canvas'))delete $('.canvas').dataset.bless
 $('#verses [data-act="bless:'+i+'"]').focus({preventScroll:true})
}
function ending(){
 if(place!=='read')return
 const known=!!s.done[c.n];const persisted=Shelf.finish(c.n)
 if(!persisted){openSheet('沒有寫入紀錄','<p>文字和畫面仍在。請先確認本機儲存空間，或暫時回到營地。沒有替你標成已完成。</p><div class="duo">'+button('dismiss','留在這裡','outline')+button('home','回營地','solid')+'</div>');return}
 closeSheet();leave();activate('end')
 const n=chapters[chapters.indexOf(c)+1],carry=c.n===6&&s.blessing!==null,ref=carry?'6:'+(24+s.blessing):c.ref
 const next=n?button('next:'+n.n,(n.n===13?'下一程 · 以實各谷':'第 '+n.n+' 章 · '+n.short)+ic('arrow',18),'solid'):''
 root.innerHTML='<section class="sunset">'+navigation()+'<div class="dusk"><img src="'+asset('hero')+'" alt=""></div><main class="endPage"><div class="honor">'+line()+badge(c.n,'newMedal')+line()+'</div><small class="endOver">民數記第 '+c.n+' 章　·　'+(known?'再次讀到這裡':'今天讀到這裡')+'</small><h1>'+c.treasure+'</h1>'+
 '<p>'+c.meaning+'</p>'+(c.n!==6&&hasMark(c.n)?'<p class="myChoice">我留下了「'+moments[c.n][marked(c.n)]+'」</p>':'')+button('equip:'+c.n,s.wear===c.n?ic('check',17)+'已佩戴 · 取下':ic('pin',17)+'戴在行囊上','mini wear')+
 '<blockquote>'+(carry?c.verse[s.blessing]:c.verse.join(''))+'</blockquote><div class="ref">民數記 '+ref+'</div>'+
 (c.n===10&&s.done[6]&&s.done[9]?button('story',ic('map',19)+'把走過的三頁攤開','reflection'):'')+
 '<div class="goBack">'+button('home','回到營地','outline')+next+'</div>'+button('stay',ic('book',17)+'再停一會','quiet')+'</main></section>'
 Music.play(known?'mark':'finish')
}


function voices(){
 const person=memory.who??0
 const lines=['第 30 節，迦勒安撫百姓，說立刻上去就能得勝。','第 31 節，和他同去的人說，對方比自己強壯，不能上去。']
 return '<div class="witness"><div class="seg">'+['迦勒','同去的人'].map((t,i)=>button('voice:'+i,t,'','aria-pressed="'+(i===person)+'"')).join('')+'</div><p aria-live="polite">'+lines[person]+'</p><small>民 13:30–31　·　兩份報告的摘意</small></div>'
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

