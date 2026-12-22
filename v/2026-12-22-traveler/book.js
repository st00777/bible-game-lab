let bookLib,turnDesk=()=>{},deskSet=()=>{},stopTurn=()=>{}
function loadBook(){
 if(window.Desk3D)return Promise.resolve(window.Desk3D)
 if(!bookLib)bookLib=new Promise((yes,no)=>{const t=document.createElement('script');t.src='desk.js';t.onload=()=>yes(window.Desk3D);t.onerror=()=>{bookLib=null;no(Error('load'))};document.head.append(t)})
 return bookLib
}
const nextFrame=()=>new Promise(ok=>requestAnimationFrame(ok))
function openBook(fast){
 activate('book');const ticket=epoch,chapter=c,folio=settings.v==='B'
 const src=i=>sceneSrc(chapter)
 root.innerHTML='<section class="deskView '+(folio?'folioView':fast?'quick':'')+'">'+navigation()+'<div class="stage"><div class="bookStage" id="desk"><img class="pre" alt="'+E(pictureInfo(chapter)[2])+'" src="'+src(0)+'"></div><div class="deskEdge"></div></div>'+
 (folio?'':'<nav class="deskTools" aria-label="桌上的物件">'+[['notes','手記','journal'],['bless','祝福','lamp'],['progress','進度','map'],['traveler','旅人','bag'],['painting:'+chapter.n,'章畫','expand']].map(([a,t,i])=>button(a,ic(i,17)+t)).join('')+'</nav>')+
 '<div class="bookFoot"><div class="deskLabel">'+c.label+'　<span>✦</span>　'+c.name+'</div><div id="turns">'+icon('undo','向右翻回','left','outlineRound')+'<input aria-label="書頁翻動進度" min="0" max="1000" value="0" type="range" id="scrub">'+button('turn','翻頁入畫 '+ic('arrow',19),'gold')+'</div><p id="turnText" role="status">'+(folio?'向左翻開畫頁，也可以按下翻頁。':'點桌上物件，或向左翻開書頁。')+'</p></div>'+button('readnow','直接讀經 '+ic('chevron',15),'skipBook')+'</section>'
 $('.stage').style.setProperty('--wood','url("'+src(0)+'")');const host=$('#desk'),timeline=$('#scrub'),pre=$('.pre'),hint=$('#turnText')
 let p=0,model=null,destroyed=false,raf=0,auto=false,armed=false,fall=fast,grab=null,queued=false,frozen=false,revision=0
 const cache=[],stale=()=>destroyed||ticket!==epoch||!host.isConnected
 pre.onerror=()=>{if(stale()||model)return;hint.textContent='圖像未能載入，可直接閱讀。';pre.hidden=true}
 const preload=new Image();preload.src=sceneSrc(chapter)
 function warm(){}
 function halt(){cancelAnimationFrame(raf);auto=false}
 function suspend(){
  if(!document.hidden||stale())return
  grab=null;queued=false;halt();frozen=false;$('.through')?.remove();$('.bookFoot')?.classList.remove('leaving')
  showPage(p);hint.textContent='翻頁已停在這裡。點一下繼續，或往右翻回。'
 }
 document.addEventListener('visibilitychange',suspend)
 function showPage(v){
  p=Math.max(0,Math.min(v,1));timeline.value=Math.round(p*1000)
  if(model)model.render(p)
  else pre.style.transform='perspective(1500px) rotateY('+(-165*p)+'deg)'
 }
 function cross(){
  if(stale()||frozen)return
  frozen=true;halt();showPage(1)
  if(reduced()){read();return}
  const page=document.createElement('div');page.className='through';page.innerHTML=painting(chapter);$('.stage').append(page)
  const shot=performance.now(),span=folio?290:fast?215:model?775:480
  const rail=$('.bookFoot');rail.classList.add('leaving')
  page.style.opacity='0'
  function push(now){
   if(stale())return
   if((modal.open||voiceBox.open)){page.remove();rail.classList.remove('leaving');frozen=false;model?.render(1);hint.textContent='再點一次，就能走進畫中。';return}
   const u=Math.max(0,Math.min(1,(now-shot)/span)),ease=u*u*(3-2*u)
   if(model)model.render(1,ease)
   const a=model?Math.max(0,(u-.54)/.46):ease
   page.style.opacity=String(a)
   if(!model)page.style.clipPath='inset('+[30,20,37,53].map(v=>v*(1-ease)+'%').join(' ')+')'
   if(u<1){raf=requestAnimationFrame(push);return}
   document.body.appendChild(page);page.style.cssText+=';position:fixed;z-index:12;pointer-events:none'
   read(chapter.illustrated?'scene':'text',true)
   const box=$("#host").getBoundingClientRect(),h=innerHeight,w=innerWidth
   const anim=page.animate([{clipPath:'inset(0px)',opacity:1},{clipPath:'inset('+[box.top,w-box.right,h-box.bottom,box.left].map(v=>Math.max(0,v)+'px').join(' ')+')',opacity:0}],{duration:fast?140:350,easing:'cubic-bezier(.23,1,.32,1)',fill:'both'})
   anim.finished.then(()=>page.remove(),()=>page.remove())
  }
  raf=requestAnimationFrame(push)
 }
 function animate(target,ms){
  if(stale()||frozen)return
  if(!model&&!fall){queued=target===1&&!queued;hint.textContent=queued?'書頁正在展開，備妥就會入畫。再點一下可暫停。':'書頁停在這裡。';return}
  if(auto&&target===1){halt();hint.textContent='再按一次繼續，或往回翻。';return}
  halt();auto=true;let from=p
  if(!model&&fall)warm()
  if(reduced()||Math.abs(target-p)<.008){showPage(target);auto=false;if(target)cross();return}
  const t0=performance.now(),dt=(ms||(fast?420:1080))*Math.max(.25,Math.abs(target-from))
  Music.play('turn')
  function step(t){
   if(stale())return
   const u=Math.max(0,Math.min(1,(t-t0)/dt));showPage(from+(target-from)*u*u*(3-2*u))
   if(u<1)raf=requestAnimationFrame(step);else{auto=false;if(target)cross();else hint.textContent='再往左翻，就會走進畫裡。'}
  }
  raf=requestAnimationFrame(step)
 }
 turnDesk=()=>animate(1);deskSet=animate;stopTurn=()=>{armed=true;queued=false;halt();if(fast){$('.quick')?.classList.remove('quick');hint.textContent='輕點繼續翻頁。'}}
 timeline.oninput=()=>{if(frozen)return;queued=false;halt();if(!model&&!fall)fallback();if(!model&&fall)warm();showPage(timeline.value/1000)}
 timeline.onchange=()=>{if(!frozen&&+timeline.value>=990)cross()}
 let tapped=null
 host.onclick=()=>{if(tapped){const action=tapped;tapped=null;act(action)}}
 host.onpointerdown=e=>{
  tapped=null
  if(frozen||!e.isPrimary||e.button>0)return
  if(fast){const moving=auto;stopTurn();auto=moving}
  const prev=auto;halt();grab={x:e.clientX,y:e.clientY,page:p,id:e.pointerId,prev,moved:false}
  host.setPointerCapture(e.pointerId);if(!model&&fall)warm()
 }
 host.onpointermove=e=>{
  if(!grab||grab.id!==e.pointerId||frozen)return
  const dx=grab.x-e.clientX
  if(Math.abs(dx)<5&&!grab.moved)return
  queued=false;if(!model&&!fall)fallback();grab.moved=true;showPage(grab.page+dx/(host.clientWidth*.54))
 }
 host.onpointercancel=()=>{grab=null}
 host.onpointerup=e=>{
  if(!grab||grab.id!==e.pointerId||frozen)return
  const g=grab;grab=null
  if(!g.moved&&model&&!g.prev&&!p){
   const spot=model.hit(e.clientX,e.clientY)
   if(['notes','bless','progress'].includes(spot)){tapped=spot;return}
   if(spot==='painting'){tapped='painting:'+chapter.n;return}
   if(spot==='portrait'){tapped='traveler';return}
   if(spot==='pin'&&displayKey()){tapped='story:'+displayKey();return}
  }
  if(!g.moved){if(!g.prev)animate(1);else hint.textContent='翻頁已停下，再點書頁繼續。';return}
  if(p>=.83&&p>g.page-.01){animate(1,650);return}
  if(p<.07)animate(0,550)
  else hint.textContent='書頁停在這裡。往左繼續，或往右翻回。'
 }
 const key=e=>{if((modal.open||voiceBox.open)||e.target===timeline)return;if(e.key==='ArrowRight')animate(1);if(e.key==='ArrowLeft')animate(0)}
 document.addEventListener('keydown',key)
 function fallback(){
  if(stale()||fall)return;fall=true;++revision
  const prev=model;model=null;prev?.dispose();pre.hidden=false;warm();showPage(p);host.dataset.engine='leaf';host.style.backgroundImage='url('+sceneSrc(chapter)+')'
  hint.textContent=folio?'章畫未能載入，仍可翻頁或直接閱讀。':'即時 3D 未就緒，已換成單頁翻動。'
  if(queued&&!(modal.open||voiceBox.open)&&!document.hidden){queued=false;animate(1)}
 }
 dispose=()=>{destroyed=true;halt();document.removeEventListener('visibilitychange',suspend);document.removeEventListener('keydown',key);model?.dispose();model=null;cache.length=0;turnDesk=()=>{};deskSet=()=>{};stopTurn=()=>{}}
 if(folio){
  try{
   model=createFolio(host,chapter,fallback);pre.hidden=true;host.dataset.engine='folio';model.render(p)
   $('.stage').style.setProperty('--position',host.querySelector('.artBox').style.getPropertyValue('--pos'))
  }catch{fallback()}
 }else if(fast){
  host.dataset.engine='leaf';host.style.backgroundImage='url('+sceneSrc(chapter)+')';warm()
  Promise.race([Promise.allSettled(cache.map(x=>x.decode())),new Promise(resolve=>setTimeout(resolve,750))]).then(()=>{if(!stale()&&!grab&&!p&&!frozen&&!auto&&!armed)animate(1)})
 }else{
  let r=revision
  const timeout=setTimeout(fallback,4000)
  loadBook().then(async lib=>{
   if(stale()||fall)return
   const seq=chapter.book.entries.map(chapterKey),start=Math.max(0,Math.min(seq.length-4,seq.indexOf(chapter.n)-1))
   const live=await lib.create(host,{...chapter,route:seq.slice(start,start+4)},asset,{medal:pinArt(spotlight()||chapter),wear:!!spotlight(),fit:true,name:s.name,visits:days(),done:s.completed})
   if(stale()||r!==revision){live.dispose();return}
   model=live;pre.hidden=true;host.dataset.engine='live';model.render(p)
   if(queued&&!(modal.open||voiceBox.open)&&!document.hidden){queued=false;animate(1)}
   live.renderer.domElement.addEventListener('webglcontextlost',()=>{if(!destroyed)fallback()},{once:true})
  }).catch(fallback).finally(()=>clearTimeout(timeout))
 }
}


// A short hinged leaf shares its only illustration with the destination chapter.
// The route owns navigation. No animation event is required to start reading.
function briefTurn(){
 activate('book');const ticket=epoch,chapter=c
 root.innerHTML='<div class="leafView">'+navigation()+'<div class="swift"><div class="sheetArt">'+painting(chapter)+'</div><div class="turning"><div class="bookPrint">'+c.label+'<strong>'+c.name+'</strong></div></div></div>'+button('readnow','直接閱讀 '+ic('chevron',16),'skipBook')+'</div>'
 const bed=$('.swift'),leaf=$('.turning')
 const flip=leaf.animate([{transform:'perspective(1400px) rotateY(0)',offset:0},{transform:'perspective(1400px) rotateY(-12deg)',offset:.12},{transform:'perspective(1400px) rotateY(-163deg)',offset:1}],{duration:540,fill:'both',easing:'cubic-bezier(.65,0,.35,1)'})
 let start=performance.now(),remain=615,timer,hold=false,finished=false
 function finish(){if(ticket!==epoch||finished||hold)return;finished=true;read(chapter.illustrated?'scene':'text',true)}
 function pause(){if(hold||finished)return;hold=true;clearTimeout(timer);remain=Math.max(80,remain-performance.now()+start);flip.pause()}
 function resume(){if(!hold||document.hidden||(modal.open||voiceBox.open))return;hold=false;flip.play();start=performance.now();timer=setTimeout(finish,remain)}
 const visibility=()=>document.hidden?pause():resume()
 const close=()=>resume()
 const key=e=>{if((modal.open||voiceBox.open))return;if(e.key==='ArrowRight')finish();if(e.key==='ArrowLeft')home()}
 let origin=null
 bed.onpointerdown=e=>{origin=e.clientX;bed.setPointerCapture(e.pointerId);pause()}
 bed.onpointerup=e=>{if(origin===null)return;if(e.clientX-origin>36){home();return}resume();finish()}
 bed.onpointercancel=()=>{origin=null;resume()}
 stopTurn=pause
 timer=setTimeout(finish,remain)
 modal.addEventListener('close',close);voiceBox.addEventListener('close',close);document.addEventListener('visibilitychange',visibility);document.addEventListener('keydown',key)
 dispose=()=>{clearTimeout(timer);flip.cancel();modal.removeEventListener('close',close);voiceBox.removeEventListener('close',close);document.removeEventListener('visibilitychange',visibility);document.removeEventListener('keydown',key);stopTurn=()=>{}}
 Music.play('turn')
}

// A single printed sheet curls around a cylinder. Its reverse and cast shadow
// follow the same crease, so the gesture can stop or reverse at any position.
function createFolio(host,chapter,onError){
 const layer=document.createElement('div');layer.className='folio'
 layer.innerHTML='<div class="beneath">'+painting(chapter)+'<div class="folioCaption">'+E(chapter.label)+'<b>'+E(chapter.name)+'</b>'+ic('leaf',22)+'</div></div><div class="leafFront">'+painting(chapter)+'</div><canvas aria-hidden="true"></canvas>'
 host.append(layer)
 const canvas=$('canvas',layer),ctx=canvas.getContext('2d'),face=$('.leafFront',layer),under=$('.beneath',layer)
 if(!ctx){layer.remove();throw Error('canvas')}
 const photo=$('.panorama',face)
 photo.onerror=onError
 let progress=0
 const ro=new ResizeObserver(()=>{
  const d=Math.min(window.devicePixelRatio||1,2)
  canvas.width=Math.max(1,Math.round(layer.clientWidth*d))
  canvas.height=Math.max(1,Math.round(layer.clientHeight*d))
  render(progress)
 })
 ro.observe(layer)
 function render(p,z=0){
  progress=p
  const w=canvas.width,h=canvas.height
  ctx.clearRect(0,0,w,h)
  const lift=Math.sin(Math.PI*p),r=lift*w*.085,crease=w*(1-p),arc=Math.min(w-crease,Math.PI*r)
  const edge=crease+r*Math.sin(arc/(r||1))
  const turn=arc>r*Math.PI/2?crease+r:edge
  const start=edge-Math.max(0,w-crease-arc)
  face.style.clipPath='inset(0 '+(100*(1-turn/w))+'% 0 0)'
  under.style.transform='scale('+(1+.06*z)+')'
  if(p<=.001||p>=.999)return
  const slope=.037*lift*w
  ctx.save();ctx.transform(1,0,-2*slope/h,1,slope,0)
  function band(x,y,stops){
   if(y-x<.1)return
   const grad=ctx.createLinearGradient(x,0,y,0)
   for(const [t,col] of stops)grad.addColorStop(t,col)
   ctx.fillStyle=grad;ctx.fillRect(x,-1,y-x,h+2)
  }
  band(start-.09*w*lift,start,[[0,'#11090200'],[1,'#11090268']])
  band(turn-slope,turn+.11*w*lift,[[0,'#1d0a028c'],[1,'#1d0a0200']])
  band(start,turn,[[0,'#c69b64'],[.02,'#fbe9c1'],[.66,'#f7dfad'],[.84,'#ffefcd'],[1,'#a87947']])
  if(turn-start>w*.08){
   ctx.strokeStyle='#a67844';ctx.lineWidth=Math.max(1,w*.002)
   const u=start+w*.026
   ctx.beginPath();ctx.moveTo(turn,h*.03);ctx.lineTo(u,h*.03);ctx.lineTo(u,h*.97);ctx.lineTo(turn,h*.97);ctx.stroke()
   ctx.fillStyle='#a77544';for(const y of [.03,.97]){ctx.save();ctx.translate(u,y*h);ctx.rotate(Math.PI/4);ctx.fillRect(-w*.009,-w*.009,w*.018,w*.018);ctx.restore()}
  }
  ctx.restore()
 }
 return {render,hit(){return null},dispose(){ro.disconnect();photo.onerror=null;layer.remove()}}
}
