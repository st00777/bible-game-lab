import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
const pi=Math.PI
function random(seed=95){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
function tex(w,h,fn){
 const c=document.createElement('canvas');c.width=w;c.height=h
 fn(c.getContext('2d'),w,h)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function wood(ctx,w,h){
 const rnd=random();ctx.fillStyle='#a05832';ctx.fillRect(0,0,w,h)
 for(let y=0;y<h;y+=128){
 const fade=ctx.createLinearGradient(0,y,0,y+128);fade.addColorStop(0,'#34211c');fade.addColorStop(.025,'#905033');fade.addColorStop(.05,'#be7547');fade.addColorStop(.15,'#a5603a');fade.addColorStop(.97,'#9b5330');fade.addColorStop(1,'#532e21');ctx.fillStyle=fade;ctx.fillRect(0,y,w,128)
 for(let k=0;k<460;k++){
 let z=y+2+rnd()*119,x=rnd()*w*.95;ctx.beginPath();ctx.moveTo(x,z);let len=rnd()*800
 ctx.bezierCurveTo(x+len*.3,z+Math.sin(z/11)*13,x+len*.45,z-7,x+len,z+2*rnd())
 ctx.lineWidth=rnd()*2.1;ctx.strokeStyle=rnd()>.32?'rgba(57,19,12,.09)':'rgba(245,200,138,.13)';ctx.stroke()
 }
 for(let k=0;k<2;k++){
 let cx=rnd()*w,cy=y+36+rnd()*50
 for(let j=0;j<10;j++){ctx.beginPath();ctx.ellipse(cx,cy,9+j*6+rnd()*2,2+j*1.1,0,0,2*pi);ctx.strokeStyle='rgba(57,19,12,.18)';ctx.stroke()}
 }
 }
}
function pageTex(c,imgs,kind){
return tex(768,1024,(g,w,h)=>{
 const rnd=random(3);g.fillStyle='#ffebbf';g.fillRect(0,0,w,h)
 for(let i=0;i<60000;i++){g.fillStyle=rnd()>.4?'#a26e2719':'#fffbe25c';g.fillRect(rnd()*w,rnd()*h,rnd()*3,1.4)}
 g.strokeStyle='#a97c46';g.lineWidth=2;g.strokeRect(36,34,w-72,h-68)
 g.lineWidth=1;g.strokeRect(43,41,w-86,h-82)
 const serif='"Songti TC","Noto Serif TC",serif'
 function type(t,x,y,size,col='#513522',style='600',font=serif){g.fillStyle=col;g.textAlign='center';g.font=style+' '+size+'px '+font;g.fillText(t,x,y,w-144)}
 function star(x,y,s){g.save();g.translate(x,y);g.fillStyle='#a56b2a';g.beginPath();for(let n=0;n<8;n++){let a=pi*n/4,r=n%2?s*.21:s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill();g.restore()}
 for(let x of [43,725])for(let y of [41,983])star(x,y,24)
 function line(y){g.fillStyle='#a77035';g.fillRect(185,y,165,2);g.fillRect(418,y,165,2);star(384,y,20)}
 if(kind===0){
 type(imgs.visits?imgs.name+'　 ⁄　'+imgs.visits+' 天同行':c.book.name+'　 ⁄　旅人手記',384,131,32,'#845335')
 type('旅 人 手 記',384,237,77);line(287)
 g.strokeStyle='#966334';g.lineWidth=3
 for(let i=0;i<42;i++){const x=65+rnd()*580,y=368+rnd()*418;if(Math.abs(x-365+90*Math.sin(y/98))<115)continue
 let h=18+rnd()*35;g.beginPath();g.moveTo(x-24,y+8);g.lineTo(x,y-h);g.lineTo(x+29,y+7);g.stroke()
 for(let j=0;j<6;j++){g.beginPath();g.moveTo(x+j*4,y-h+(h+6)*j/6);g.lineTo(x+j*4-9,y-h+14+(h+6)*j/6);g.stroke()}}
 g.beginPath();g.lineWidth=5;g.strokeStyle='#a44e2e';g.setLineDash([10,10]);g.moveTo(220,761);g.bezierCurveTo(120,605,625,679,497,524);g.bezierCurveTo(300,487,280,437,445,359);g.stroke();g.setLineDash([])
 for(let [n,x,y] of [[0,220,761],[1,449,616],[2,422,493],[3,445,359]]){g.beginPath();g.arc(x,y,39,0,pi*2);g.fillStyle=c.route[n]===c.n?'#9f4528':imgs.done[c.route[n]]?'#aacaac':'#ffe5b8';g.fill();g.strokeStyle='#af693b';g.lineWidth=4;g.stroke();type(c.route[n]?.match(/\d+$/)?.[0]||"·",x,y+14,39,c.route[n]===c.n?'#ffedc2':'#823f26')}
 line(854);type(c.scene,384,924,33)
 }else if(kind===1||kind===3){
 let photo=imgs.art,focus=kind===3,s=focus?.84:1
 type(c.label,384,129,35,'#854725');line(182)
 const iw=photo.naturalWidth*s,ih=photo.naturalHeight*s
 g.drawImage(photo,(photo.naturalWidth-iw)*.5,(photo.naturalHeight-ih)*.4,iw,ih,80,238,608,405)
 g.strokeStyle='#855d38';g.lineWidth=3;g.strokeRect(76,234,616,413)
 type(focus?c.short:c.name,384,774,67);line(856);type('—　'+c.ref+'　—',384,929,30,'#865736','400','Georgia')
 }else{
 const hero=imgs.traveler;g.drawImage(hero,204,84,360,540);line(655)
 const text=c.verse.join('');let rows=text.match(/.{1,16}/gu)||[]
 rows.forEach((v,i)=>type(v,384,700+i*Math.min(54,204/rows.length),Math.min(36,190/rows.length)))
 type(c.ref,384,941,30,'#865736','400','Georgia')
 }
 let left=kind===1||kind===3;const shade=g.createLinearGradient(left?0:w,0,left?w:0,0)
 shade.addColorStop(0,'rgba(77,33,8,.44)');shade.addColorStop(.055,'rgba(93,50,21,.11)');shade.addColorStop(.22,'rgba(255,251,209,.06)');shade.addColorStop(.93,'rgba(134,73,15,.04)');shade.addColorStop(1,'rgba(96,53,13,.14)');g.fillStyle=shade;g.fillRect(0,0,w,h)
})
}
function fabric(ctx,w,h){
 ctx.fillStyle='#164157';ctx.fillRect(0,0,w,h)
 for(let x=0;x<w;x+=4){ctx.fillStyle='#ddca8a14';ctx.fillRect(x,0,2,h)}
 for(let x of [12,23,65,w-12,w-23,w-65]){ctx.fillStyle='#f4c27a';ctx.fillRect(x,0,4,h)}
 for(let x of [46,w-44])for(let y=0;y<h;y+=48){ctx.save();ctx.translate(x,y);ctx.rotate(.785);ctx.strokeStyle='#ffda82';ctx.lineWidth=3;ctx.strokeRect(-10,-10,20,20);ctx.restore()}
}
const image=src=>new Promise((res,rej)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>res(i);i.onerror=rej;i.src=src})
export async function create(host,c,src,opts={}){
 const [photo,traveler,medal,portrait,pillar]=await Promise.all([image(src(c.art)),image(src('traveler')),image(src(opts.medal)),image(src("avatar")),c.n==='NUM9'?image('img/reader/num9-cloud-pillar.webp'):null])
 let art=photo
 if(pillar||['march','water'].includes(c.art)){
  const tile=document.createElement('canvas'),ctx=tile.getContext('2d')
  tile.width=tile.naturalWidth=photo.naturalWidth;tile.height=tile.naturalHeight=photo.naturalHeight
  const w=tile.width,h=tile.height
  ctx.drawImage(photo,0,0)
  if(pillar)ctx.drawImage(pillar,.587*w,.197*h,.205*w,.461*h)
  else ctx.drawImage(traveler,.17*w,.495*h,.22*w,.495*h)
  art=tile
 }
 if(!host.isConnected)throw Error('detached')
 const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:!!opts.record,powerPreference:'low-power'})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.1,60)
 host.appendChild(renderer.domElement);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const light=new T.DirectionalLight(0xffe7c6,2.38);light.position.set(-4.6,7,-3.8);light.castShadow=true
 const sh=light.shadow;sh.mapSize.set(1024,1024);Object.assign(sh.camera,{left:-5,right:5,top:5,bottom:-5,near:.3,far:22});sh.normalBias=.009;sh.bias=-.00045
 const glow=new T.PointLight(0xff9c38,4.5,5,1.6);glow.position.set(-2.95,1.12,-1.75)
 scene.add(light,new T.HemisphereLight(0xfff8ef,0xf5a581,1.12),glow)
 const mat=(color,extra={})=>new T.MeshStandardMaterial({color,roughness:.8,...extra})
 const brass=mat(0xcc8436,{metalness:.38,roughness:.28}),steel=mat(0x62442e,{metalness:.3}),cover=mat(0x502117),leather=mat(0x7e301e),teal=mat(0x286064),cream=mat(0xffdda0),ink=mat(0x142933)
 let uid=0
 function add(g,m,x=0,y=0,z=0,r=scene){let o=new T.Mesh(g,m);o.castShadow=true;o.receiveShadow=true;o.position.set(x,y,z);o.name='Part'+uid++;r.add(o);return o}
 const box=(w,h,d,m,x,y,z,r=0,p=scene)=>add(r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z,p)
 const cyl=(r,t,h,m,x,y,z,p)=>add(new T.CylinderGeometry(r,t,h,40),m,x,y,z,p)
 const ring=(r,t,m,x,y,z,p)=>{let o=add(new T.TorusGeometry(r,t,8,44),m,x,y,z,p);o.rotation.x=-pi/2;return o}
 let woodmap=tex(1536,1024,wood)
 box(20,.20,14,mat(0xffffff,{map:woodmap,roughness:.8}),0,-.105,0)
 const cloth=box(2.95,.019,13,mat(0xffffff,{map:tex(256,1024,fabric)}),-2.9,.008,0);cloth.rotation.y=-.13
 // Book block and binding, positioned in the plane of the writing table.
 let book=new T.Group();book.name='Journal';scene.add(book);book.rotation.y=-.092
 box(4.99,.13,3.58,cover,0,.115,0,.05,book)
 const sides=tex(256,128,(g,w,h)=>{g.fillStyle='#ecd09c';g.fillRect(0,0,w,h);for(let i=0;i<128;i+=3){g.fillStyle=i%2?'#bd905e':'#fadbaa';g.fillRect(0,i,w,1)}})
 for(let dir of [-1,1]){
 box(2.39,.2,3.34,mat(0xffffff,{map:sides}),dir*1.199,.27,0,.025,book)
 for(let z of [-1.72,1.72])box(.27,.04,.11,brass,dir*2.34,.19,z,.02,book)
 }
 const tag=box(.19,.025,1.15,leather,-.76,.195,1.79,.008,book);tag.rotation.y=-.08
 cyl(.078,.078,.035,brass,-.793,.211,2.22,book)
 // A sheet is built along the sewn spine. Each strip bends by a different angle.
 const pages=[0,1,2,3].map(n=>mat(0xffffff,{map:pageTex(c,{art,traveler,name:opts.name,visits:opts.visits,done:opts.done||{}},n),side:T.FrontSide}))
 const width=2.39,height=3.35,div=56,rows=10
 function surface(which){
 const g=new T.PlaneGeometry(width,height,div,rows),o=add(g,pages[which],0,0,0,book)
 o.name=['Map','LeafFront','LeafBack','Illustration'][which];o.frustumCulled=false
 return (p,delta=0)=>{
 const pos=g.attributes.position;const curve=Math.sin(p*pi)
 for(let j=0;j<=rows;j++){let v=j/rows,x=0,y=0
 for(let i=0;i<=div;i++){let u=i/div
 let a=p*pi+curve*((.5-u)*1.34+.09*(v-.5))
 if(i){x+=Math.cos(a)*width/div;y+=Math.sin(a)*width/div}
 const bend=(1-Math.exp(-u*21))*.07+Math.sin(u*pi)*.041+.003*Math.sin(v*pi)
 const idx=j*(div+1)+((which===0||which===2)?div-i:i)
 pos.setXYZ(idx,x,.379+bend+y+delta,height*(v-.5)+.039*curve*u*u*(v-.5))
 }}
 pos.needsUpdate=true;g.computeVertexNormals()
 }
 }
 surface(0)(1);surface(3)(0);const face=surface(1),reverse=surface(2)
 // Turned brass lantern, enclosed flame, bail, slotted top and four vertical rods.
 let lamp=new T.Group();lamp.name='Lantern';lamp.position.set(-2.95,.03,-1.72);scene.add(lamp)
 cyl(.42,.46,.12,steel,0,.09,0,lamp);cyl(.39,.426,.08,brass,0,.19,0,lamp)
 cyl(.26,.30,.47,mat(0xffd680,{emissive:0xff8722,emissiveIntensity:.9}),0,.49,0,lamp)
 const flame=add(new T.SphereGeometry(.145,18,12),mat(0xfff5c2,{emissive:0xffd491,emissiveIntensity:2}),0,.8,0,lamp);flame.scale.set(.75,1.7,.75)
 for(let a=0;a<6;a++){let ang=pi*a/3;xrod(ang);function xrod(q){cyl(.019,.019,.94,brass,.35*Math.cos(q),.7,.35*Math.sin(q),lamp)}}
 for(let y of [.27,1.11])ring(.36,.025,brass,0,y,0,lamp)
 cyl(.2,.455,.19,steel,0,1.222,0,lamp);cyl(.19,.2,.11,brass,0,1.355,0,lamp);cyl(.09,.21,.10,steel,0,1.455,0,lamp)
 const bail=ring(.166,.021,brass,0,1.63,0,lamp);bail.rotation.x=0
 // Lathed cup with a glazed lip, tea and a curved handle.
 const cx=2.98,cz=-1.6
 const cup=add(new T.LatheGeometry([[0,.035],[.31,.035],[.33,.08],[.34,.14],[.416,.75],[.41,.8],[.369,.805],[.356,.74],[.271,.16],[0,.15]].map(a=>new T.Vector2(...a)),56),teal,cx,.01,cz)
 cup.material.side=T.DoubleSide;ring(.39,.023,brass,cx,.81,cz);ring(.384,.011,brass,cx,.57,cz);ring(.375,.01,brass,cx,.52,cz)
 const handle=ring(.212,.048,teal,cx+.531,.47,cz);handle.rotation.x=0;handle.scale.y=1.2
 cyl(.345,.345,.016,mat(0x552c16,{roughness:.19}),cx,.65,cz)
 // Brass compass with a small enamel needle, reed pen, cord and ink bottle.
 const mx=-2.98,mz=1.12
 cyl(.42,.4,.14,brass,mx,.12,mz);cyl(.376,.38,.025,ink,mx,.19,mz);ring(.377,.024,brass,mx,.21,mz)
 for(let i=0;i<16;i++){let a=i*pi/8;const b=box(.016,.01,i%4?.063:.119,cream,mx+Math.sin(a)*.292,.211,mz+Math.cos(a)*.292);b.rotation.y=a}
 let needle=box(.067,.03,.49,leather,mx,.226,mz);needle.rotation.y=-.44;cyl(.045,.045,.051,brass,mx,.242,mz)
 let pen=new T.Group();pen.position.set(2.99,.12,.6);pen.rotation.set(pi/2,0,-.19,'ZXY');scene.add(pen)
 cyl(.056,.075,1.76,ink,0,0,0,pen);cyl(.003,.062,.21,brass,0,.985,0,pen)
 for(let y of [-.87,-.72,.77,.81])cyl(.08,.08,.034,brass,0,y,0,pen)
 cyl(.212,.256,.37,ink,3.51,.192,.25);cyl(.13,.14,.15,steel,3.51,.43,.25);cyl(.13,.15,.12,brass,3.51,.535,.25)
 // Ribbon casting across the far edge and spare journals.
 const journals=[]
 for(let i=0;i<2;i++){let stack=new T.Group();journals.push(stack);scene.add(stack);stack.position.set(-2.12,.18+i*.25,-3.48);stack.rotation.y=.14-i*.23;box(3,.19,1.66,cream,0,0,0,0,stack);for(let y of [-.114,.114])box(3.1,.06,1.71,i?ink:leather,0,y,0,.015,stack);box(3.11,.275,.11,i?ink:leather,0,0,.82,.025,stack);for(let x of [-1.24,-1.1,1.1,1.24])box(.04,.27,.015,brass,x,0,.88,0,stack)}
 let p=0
 function resize(){
 const w=host.clientWidth||1024,h=host.clientHeight||720,asp=w/h
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,opts.record?1:1.75,1450/Math.max(w,h)));renderer.setSize(w,h,false)
 cam.aspect=asp;cam.position.set(.28,7.48,4.28);cam.lookAt(0,.32,-.13)
 const field=opts.fit?Math.max(6.55,Math.min(8.64,Math.max(5.94,asp*6.45))/asp):Math.max(6.18,8.64/asp)
 cam.fov=360/pi*Math.atan(field/16.85)
 if(opts.fit)cam.setViewOffset(w,h,0,h*(asp>1?.112:.058),w,h)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 render(p)
 }
 function render(t,enter=0){
 p=t;face(p,.016);reverse(p,.016);glow.intensity=4.5+2.4*Math.sin(t*pi)
 const w=host.clientWidth,h=host.clientHeight
 if(opts.fit)cam.setViewOffset(w,h,0,h*(w/h>1?.112:.058)*(1-enter),w,h)
 cam.position.set(.28+.91*enter,7.48-5.09*enter,(4.28-.27*t*t)*(1-enter)+.16*enter)
 cam.lookAt(.088*t*(1-enter)+1.19*enter,.32+.17*enter,-.13+.11*enter)
 renderer.render(scene,cam)
 }
 // Narrow battens outside the camera frame cast the window shadow across the desk.
 const shadowOnly=mat(0x61411c,{colorWrite:false,depthWrite:false})
 for(let [x,z,len] of [[-5.19,-2.95,.26],[-4.83,-2.95,.09],[.80,-2.95,.26],[1.13,-2.95,.08]]){
    const lath=box(len,.1,13,shadowOnly,x,4.1,z);lath.rotation.y=-.25;lath.name='Gobo'+uid
 }
 // Small walnut portrait frame with brass inlay behind the binding.
 const frame=new T.Group();scene.add(frame);frame.position.set(1.12,.78,-2.87);frame.rotation.set(-.48,-.14,0)
 box(1.34,1.49,.135,leather,0,0,0,.045,frame)
 box(1.25,1.40,.03,brass,0,0,.078,.024,frame)
 box(1.18,1.33,.029,cream,0,0,.095,.015,frame)
 const likeness=tex(512,512,g=>g.drawImage(portrait,0,0,512,512))
 add(new T.PlaneGeometry(1.07,1.07),mat(0xffffff,{map:likeness}),0,.058,.115,frame)
 box(.51,.054,.014,brass,0,-.552,.118,.004,frame)
 box(.18,.87,.11,leather,0,-.37,-.39,.019,frame).rotation.x=.5
 // A wearable brooch is physically placed on the left-hand map.
 let brooch
 if(opts.wear){
 const pinFace=tex(256,256,g=>g.drawImage(medal,-19,-19,294,294))
 const pin=cyl(.235,.233,.042,brass,-1.98,.52,1.24,book)
 const top=add(new T.CircleGeometry(.231,48),mat(0xffffff,{map:pinFace,transparent:true}),-1.98,.544,1.24,book);brooch=top;top.rotation.x=-pi/2
 }
 const ro=new ResizeObserver(resize);ro.observe(host);resize()
 function hit(x,y){
   const rect=renderer.domElement.getBoundingClientRect(), ray=new T.Raycaster()
   ray.setFromCamera(new T.Vector2((x-rect.left)/rect.width*2-1,1-(y-rect.top)/rect.height*2),cam)
   if(ray.intersectObject(frame,true).length)return 'portrait'
   if(brooch&&ray.intersectObject(brooch).length)return 'pin'
   if(ray.intersectObject(lamp,true).length)return 'bless'
   if(ray.intersectObjects(journals,true).length)return 'notes'
   const point=ray.intersectObjects(book.children).find(i=>i.object.name==='LeafFront'||i.object.name==='Map')
   if(point?.object.name==='Map')return 'progress'
   if(point?.uv.y>.37&&point.uv.y<.78&&point.uv.x>.08&&point.uv.x<.92)return 'painting'
 }
 return {scene,cam,renderer,render,hit,dispose(){ro.disconnect();scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}});light.shadow.dispose();renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}}
}
