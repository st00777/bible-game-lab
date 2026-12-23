'use strict'
const plates=Object.fromEntries(Object.entries(ART.plates).map(([id,p])=>[id,[p.pose,...p.foot,p.height,p.focus,p.light,p.edge]]))
const look=i=>!i||i.slot==='title'?'':ART.gear[i.slot+'|'+i.emoji]||ART.legacyGear?.[i.slot+'|'+i.emoji]||({hat:'token',hand:'token',body:'linen',bg:'march'})[i.slot]
const prop=id=>['mirror','crown','sunflower','balance'].includes(id)?'art/'+id+'.svg':BASE+'atelier/'+id+(['sword','staff','tablets'].includes(id)?'.svg':'.webp')
const fileOf=id=>ART.plates[id]?.file||(id==='tree'?'art/olive-tree.webp':['march','home-0','home-1','home-2'].includes(id)?BASE+'art/'+id+'.webp':prop(id))
const asset=id=>plates[id]?fileOf(id):BASE+'art/'+id+(id.startsWith('seal-')?'.svg':'.webp')
const pinArt=p=>['NUM5','NUM6','NUM9','NUM10','NUM13','NUM18','NUM19','NUM20','NUM21','NUM26'].includes(p?.n)?'pin'+p.n.slice(3):'seal-'+({EXO14:'rod',LEV19:'branch',ROM11:'branch',ROM12:'heart',COL3:'loom',PHM1:'book'}[p?.n]||['star','tent','flame','bowl','hills','tool'][Math.max(0,ranking.get(p?.n)||0)%6])
const get=k=>{
 const d=getChapter(k);if(!d)return null
 const n=chapterKey(d.chapter),v=chapters[n],book=bookOfChapter(d.chapter)
 return {d,n,book,verse:[d.verse],scene:book.name+' · '+label(n),art:v?.[0]||'hero',name:v?.[1]||d.reflectionTitle||full(n),label:full(n),short:label(n),alt:v?.[2]||'通用旅途插畫',caption:v?.[3]||'從今天的金句開始。',illustrated:!!v,ref:d.verseRef}
}
const sceneSrc=p=>fileOf(p.art)
const pictureInfo=p=>[p.art,p.name,p.alt]
const spotlight=()=>get(displayKey())
function picture(url,alt='',cls='',lazy=false){
 return '<img '+(cls==='panorama'?'fetchpriority="low" ':'')+(lazy?'loading="lazy" ':'')+'class="'+cls+'" draggable="false" alt="'+E(alt)+'" src="'+url+'">'
}
const part=(id,cls)=>picture(fileOf(id),'',cls)
function actor(pose,gear,flip){
 const id=pose+(s.gender==='m'?1:0),hat=look(gear.hat),cloth=look(gear.body)||'plain',hand=look(gear.hand)
 const trail=byDate(),n=days(),last=trail.at(-1),names=Object.values(gear).filter(Boolean).map(i=>i.name).join('、')||'輕裝'
 const pin=(k,cls)=>picture(asset(pinArt(get(k))),'',cls)
 const bag=last?'<span class="packTrail">'+(n>=30?'<i class="cord"></i>':'')+(n>=100?'<i class="patch"></i>':'')+(n>=300?'<i class="tassel"></i>':'')+(n>=7?pin(trail[0],'firstPin'):'')+pin(last,'lastPin')+(booksDone()?'<i class="fold"></i>':'')+'</span>':''
 const dress=(i,style,cls)=>style==='token'?'<span class="'+cls+' tokenGear">'+E(i.emoji)+'</span>':style?part(style,cls+' '+style):''
 return '<span class="actor '+id+(flip?' reverse':'')+' '+cloth+'" role="img" aria-label="旅人，'+E(names)+'"><span class="floorShadow"></span>'+part(id,'figure')+(cloth==='linen'?'':part(id,'garment'))+dress(gear.hat,hat,'ornament')+dress(gear.hand,hand,'prop')+bag+'</span>'
}
function painting(p,gear=worn(),portrait=false){
 const id=portrait?look(gear.bg)||'march':p.art,comic=id==='home-2'
 if(comic)return '<span class="artBox comic" data-scene="comic" style="--pos:50%">'+['出門','白天','回到家門口'].map((title,i)=>picture(fileOf('home-'+i),title,'panel')).join('')+'</span>'
 const [pose,x,y,h,focus,light,edge]=plates[id]||plates.hero
 const pos=portrait?[50,94,80]:[x,y,h]
 const fig='<span class="placeFigure '+light+'" style="--x:'+pos[0]+'%;--y:'+pos[1]+'%;--h:'+pos[2]+'%">'+
 (!portrait&&gear.bg?'<span class="surround">'+part(look(gear.bg),'porthole')+'<i></i></span>':'')+actor(portrait?'stand':pose,gear,pos[0]<50)+
 (!portrait?part(id,'occlusion '+edge):'')+'</span>'
 return '<span class="artBox" data-scene="'+id+'" style="--pos:'+(portrait||comic?50:focus)+'%"><span class="artLayer">'+picture(fileOf(id),portrait?'旅人留影':p.alt,'panorama')+
 (id==='cloud'?picture(BASE+'img/reader/num9-cloud-pillar.webp','','column'):'')+fig+'</span></span>'
}
const tiles={plum:0,pine:1,scroll:2,heart:3,linen:4,lamp:5,dove:6,straw:7,turban:8}
function originBook(i){
 return !i||i.chapter==='starter'||i.slot==='title'?null:bookOfChapter(getChapter(i.chapter)?.chapter)
}
function bookStamp(i){
 return i.chapter==='starter'?'初始裝備':originBook(i)?label(keyOf(i.chapter)):i.slot==='title'?'稱號':'舊收藏'
}
function jewel(i){
 const id=look(i),tile=tiles[i.slot==='hat'&&i.emoji==='🕊️'?'dove':i.slot==='body'&&i.emoji==='🫀'?'heart':i.emoji==='🗒️'&&i.slot==='body'?'scroll':id]
 const src=tile!=null?'art/tile-'+tile+'.webp':i.slot==='title'?'':i.slot==='body'?fileOf('stand1'):id==='token'?'':fileOf(id)
 const book=originBook(i),tone=book?BOOKS.findIndex(b=>b.key===book.key)%7:-1
 return '<span class="jewel '+id+' bookTone'+tone+'">' +(src?picture(src,'',tile!=null?'mini tile':'mini',true):'')+'<span>'+E(i.emoji)+'</span></span>'
}
document.addEventListener('error',e=>{
 const el=e.target
 if(el.tagName!=='IMG')return
 el.hidden=true
 const pair=el.closest('.cloudPair')
 if(pair)pair.hidden=true
 if(el.classList.contains('figure'))el.parentElement.classList.add('noFigure')
 if(el.classList.contains('panel'))el.closest('.comic').classList.add('missing')
 if(el.classList.contains('panorama'))el.closest('.artBox').classList.add('missing')
},true)
