// An illustrated caravan. All coordinates are on the same 1500 × 1000 road plane.
let caravan=null
function marchControls(){
 return '<div class="marchRail">'+button('journey',ic('flag',16)+'隨隊走三天','hike')+
 [0,1,2].map((d)=>button('stepday:'+d,['首日','次日','第三日'][d],'day','aria-pressed="false"')).join('')+'</div>'
}
function stopMarch(){caravan?.stop()}
function resetMarch(){caravan?.show(0,false)}
function showDay(i){caravan?.show([.075,.47,.94][i],true)}
function playMarch(){caravan?.toggle()}
function mountMarch(){
 const frame=$('.march'),film=$('.convoy'),rail=$('.marchRail')
 const g=film.getContext('2d'),load=k=>{const img=new Image();img.src=asset(k);return img}
 const hero=load('strides'),team=load('families'),pin=s.wear?load(pinArt(get(s.wear))):null
 const width=Math.min(1536,Math.ceil(Math.max(frame.clientWidth,560)*Math.min(2,devicePixelRatio||1)))
 film.width=width;film.height=Math.round(width/1.5)
 const base=frame._clearTrace,scene=$('#scene'),sky=$('.landscape'),field=$('.directive'),play=$('.hike')
 let time=memory.march??0,active=false,ready=false,disposed=false,raf=0,last=null,lastBeat=-1,lastDay=-1,missing=false
 const PI=Math.PI,duration=10800,clamp=z=>Math.min(1,Math.max(0,z)),mix=(x,y,t)=>x+(y-x)*t
 const easing=t=>t*t*(3-2*t)
 const days=['離開西奈，號聲從身後傳來。','你在行列裡，前後都是同行的人。','約櫃行在前頭，為百姓尋找安歇。']
 const captions=['第一天','第二天','第三天']
 // A step advances one unit in depth. Projection shrinks the stride, not the clock.
 function project(z,lane){
  const r=1/(1+.135*Math.max(-3,z)),u=1-r,h=338*r*r+77
  return {x:364+1200*u+.83*lane*h,y:918-505*u+.32*lane*h,h}
 }
 const group=[
  [1,5.65,-.12,.98,.13],[2,7.6,.45,.94,.44],[1,10.9,.23,.88,.78],[2,14.4,-.17,.86,.15],
  [2,3.25,-.45,.92,.16],[1,2.12,.76,1,.77],[0,0,.06,1.04,.19],
  [2,.14,-.81,.96,.52],[1,-2.25,-.28,1.02,.24],[2,-4.45,.52,.93,.61]
 ]
 const heads=[265,251,249,259,270,264,244,263]
 const arms=[0,7,6,1,2,5,3,4]
 const upper=new Map()
 // Register hand-painted cels at the pelvis. The knees and boots below the tunic are articulated independently.
 function body(kind,phase){
  const frameNo=kind?(kind-1)*4+[0,3,2,1,1,2,3,0][phase]:arms[phase]
  const key=kind+'-'+frameNo
  if(upper.has(key))return upper.get(key)
  const sprite=kind?team:hero,w=sprite.naturalWidth/4,h=sprite.naturalHeight/2
  const piece=document.createElement('canvas');piece.width=384;piece.height=390
  const brush=piece.getContext('2d')
  const hem=kind?'M0 0 H384 V308 L280 319 L267 351 L223 367 L171 335 L119 381 L0 387 Z':
  'M0 0 H384 V270 L303 286 L282 309 L260 333 L222 320 L203 339 L175 334 L127 351 L0 347 Z'
  brush.clip(new Path2D(hem));brush.drawImage(sprite,(frameNo%4)*w,Math.floor(frameNo/4)*h,w,h,0,0,384,512)
  const shape={piece,anchor:kind?[219,211,213,230][frameNo%4]:heads[frameNo]-30}
  upper.set(key,shape);return shape
 }
 function oval(x,y,rx,ry,angle,color){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,rx,ry,angle,0,2*PI);g.fill()
 }
 // The support foot is anchored to a fixed point on the ground through an entire stance.
 function foot(z,lane,clock,side,H){
  const phase=((clock+side)%2+2)%2
  const swing=clamp(phase-1),step=z-phase+.5+2*easing(swing)
  const a=project(step,lane+(side?.057:-.057)),lift=Math.sin(PI*swing)
  return {x:a.x-.044*H*lift,y:a.y-.062*H*lift,ground:a.y,tilt:.48*Math.sin(PI*swing*1.45)-.17,lift}
 }
 function leg(cx,cy,H,f,side,kind){
  const hipX=cx+(side?1:-1)*.054*H,hipY=cy-.438*H
  const dx=f.x-hipX,dy=f.y-.05*H-hipY,d=Math.max(.001,Math.hypot(dx,dy))
  const len=.202*H,off=Math.sqrt(Math.max(0,len*len-d*d*.25))
  const kneeX=hipX+dx*.5+dy/d*off*.63,kneeY=hipY+dy*.5-dx/d*off*.63
  function link(x,y,endX,endY,r,s,boot){
   g.save();g.translate(x,y);g.rotate(-Math.atan2(endX-x,endY-y))
   const L=Math.hypot(endX-x,endY-y),grad=g.createLinearGradient(-r,0,r,0)
   const col=boot?['#cc8d48','#864628','#502d24','#693b25']:kind?['#ffdf97','#d3a469','#84512e','#b27642']:['#e9ad64','#bc7e42','#6a3b25','#935127']
   ;[0,.27,.76,1].forEach((a,i)=>grad.addColorStop(a,col[i]))
   g.fillStyle=grad;g.beginPath();g.moveTo(-r,0);g.quadraticCurveTo(0,-r*1.3,r,0);g.lineTo(s,L*.73);g.lineTo(s*1.1,L);g.quadraticCurveTo(0,L+s,-s,L);g.closePath();g.fill()
   g.strokeStyle=boot?'#552d2280':'#58321c58';g.lineWidth=.007*H
   for(const t of [.14,.26,.78]){g.beginPath();g.moveTo(-s,L*t);g.quadraticCurveTo(0,L*t+r*.24,s,L*t-r*.31);g.stroke()}
   g.restore()
  }
  link(hipX,hipY,kneeX,kneeY,.07*H,.05*H,false)
  link(kneeX,kneeY,f.x,f.y-.038*H,.047*H,.03*H,true)
  g.save();g.translate(f.x,f.y-.013*H);g.rotate(f.tilt);g.scale(H,H)
  g.fillStyle='#56301e';g.beginPath();g.moveTo(-.032,-.048);g.lineTo(.026,-.051);g.bezierCurveTo(.038,-.019,.084,-.042,.091,-.007);g.lineTo(.088,.005);g.lineTo(-.028,.008);g.closePath();g.fill()
  oval(.043,-.019,.036,.009,.06,'#ae6738');oval(.027,.005,.062,.006,0,'#41221a')
  g.restore()
 }
 function person(o){
  const {kind,z,lane,x,y,H,clock}=o
  if(x+H*.45<0||y-H>1030||z>18||z< -2.95)return
  const feet=[foot(z,lane,clock,0,H),foot(z,lane,clock,1,H)]
  const cy=y+H*(.012*Math.cos(clock*PI*2)+.007*Math.sin(clock*PI))
  const phase=Math.floor((clock%2+2)%2*4)
  g.save();g.globalAlpha=clamp((18-z)/3)
  oval(x+H*.14,y+.034*H,H*.285,H*.042,.19,'#6f352544')
  for(let f of feet)oval(f.x+.027*H,f.ground,.082*H,.012*H,0,'rgba(71,37,25,'+(.52-.31*f.lift)+')')
  leg(x,cy,H,feet[0],0,kind);leg(x,cy,H,feet[1],1,kind)
  const {piece,anchor}=body(kind,phase),scale=H/(kind?480:463)
  g.translate(x,cy-H*.425);g.rotate(.022*Math.sin(PI*clock));g.scale(scale,scale)
  g.drawImage(piece,-anchor,-(kind?282:286))
  if(!kind&&pin?.naturalWidth)g.drawImage(pin,-90,-114,49,49)
  g.restore()
  for(let f of feet)if(f.lift>.1){
   for(let j=0;j<4;j++){const a=clock*4+j*19.3;oval(f.x-H*(.045+j*.043),f.ground-H*(.053+.043*Math.sin(a)),H*(.03+j*.009),.025*H,.14,'#ffe5a22b')}
  }
 }
 function draw(){
  if(disposed||!ready)return
  const progress=clamp(time),day=Math.min(2,Math.floor(progress*3)),hour=(progress*3-day)
  const transit=progress*12
  g.setTransform(width/1500,0,0,film.height/1000,0,0);g.clearRect(0,0,1500,1000)
  let party=group.map(([kind,bias,lane,size,cadence])=>{
   const z=transit+bias,a=project(z,lane)
   return {...a,z,lane,kind,H:a.h*size,clock:z+cadence+8}
  }).sort((a,b)=>a.y-b.y)
  party.forEach(person)
  const dusk=Math.pow(Math.abs(Math.cos(PI*hour)),6)*(progress<.12?.25:progress>.975?.3:.81)
  const warm=(1-Math.sin(PI*hour))*.27
  frame.style.setProperty('--evening',String(dusk))
  frame.style.setProperty('--warm',String(warm))
  const shift=progress*.108,zoom=1.065+shift
  const pan='translate('+(-progress*10.3)+'%,'+(-4-progress*6)+'%) scale('+zoom+')'
  for(const el of [sky,film])el.style.transform=pan
  if(day!==lastDay){
   lastDay=day
   for(const [i,x] of all('.day').entries())x.setAttribute('aria-pressed',i===day?'true':'false')
   if(scene.classList.contains('telling'))field.innerHTML='<b>'+captions[day]+'</b>　'+days[day]
  }
  const beat=Math.floor(transit)
  if(active&&beat!==lastBeat){lastBeat=beat;Music.play('step')}
  film.dataset.day=day+1;film.dataset.step=beat
 }
 function tick(t){
  if(!active||disposed)return
  if(last!==null)time=Math.min(1,time+Math.min(85,Math.max(0,t-last))/duration)
  last=t;memory.march=time;draw()
  if(time<1)raf=requestAnimationFrame(tick)
  else stop()
 }
 function stop(){
  active=false;cancelAnimationFrame(raf);last=null
  play.dataset.act='journey';play.innerHTML=ic('flag',16)+(reduced()?(time?'看下一天':'隨隊看三天'):time>=1?'再走一次':time>0?'接著走':'隨隊走三天')
  frame.classList.remove('walking')
 }
 function show(p,tell){
  stop();time=memory.march=p;lastDay=-1
  scene.classList.toggle('telling',tell)
  if(tell){siteIndex=-1;paint();$('#body').innerHTML=chapterBody()}
  draw();stop()
 }
 function toggle(){
  if(active)return stop()
  if(reduced()){show(time===0?.075:time<.33?.47:time<.66?.94:.075,true);return}
  if(!ready||disposed)return
  show(time>=1?0:time,true);active=true;last=null;lastBeat=-1
  frame.classList.add('walking');play.dataset.act='walkpause';play.innerHTML='Ⅱ　暫停'
  if(time===0)Music.play('horn')
  raf=requestAnimationFrame(tick)
 }
 const hide=()=>{if(document.hidden)stop()}
 document.addEventListener('visibilitychange',hide)
 const watch=new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop()})
 watch.observe(frame)
 frame._clearTrace=()=>{disposed=true;stop();base?.();watch.disconnect();document.removeEventListener('visibilitychange',hide);caravan=null}
 caravan={toggle,stop,show}
 play.disabled=true;play.textContent='正在集結…'
 Promise.all([hero.decode(),team.decode()]).then(()=>{
  if(disposed)return;ready=true;play.disabled=false;draw();stop()
 }).catch(()=>{if(disposed)return;missing=true;rail.textContent='行軍圖層未能載入，仍可點選遠方的隊伍。'})
}
