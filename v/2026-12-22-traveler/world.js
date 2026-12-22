'use strict'
// Projection only. Neither artwork nor profile previews are inventory identifiers.
const studies={
 GEN37:['歷史敘事','pit','坑裡沒有水','乾坑與遠去的商隊','創 37:23–28','先看坑口，再找往埃及去的商隊。約瑟被帶走時，那件彩衣留在誰手中？'],
 NUM26:['族譜與名單','census','名單之後的土地','數點名單的人與遠處的田地','民 26:52–56','手指停在一列記號上。把目光移向河的另一岸，人數與分地有什麼關係？'],
 LEV19:['律法','field','留下田角','田邊未割盡的麥穗','利 19:9–10','看已經收割的地，再找一找還站著的麥穗。這一角留給誰？'],
 ROM12:['書信','letter','同一張桌子','同桌眾人聽讀書信的想像','羅 12:4–8、13','試著只看桌邊的手。有人展卷，有人分餅。保羅怎樣說明各人不同的恩賜？'],
 PSA23:['詩歌','brook','可安歇的水邊','流水、羊群和遠處的牧人','詩 23:1–3','讓視線從近處的溪水慢慢移到羊群。詩人用什麼景象寫安歇？'],
 EXO14:['事件與轉折','sea','海中有路','兩壁海水間的路與遠行的人','出 14:21–22','先沿著兩側的海水往上看，再回到腳下。百姓踏上的是怎樣的路？']
}
const plates={
 // pose, foot x, baseline, visible height, crop focus, light, foreground profile
 rock:['sit',20,84,39,9,'dusk','ledge'],bronze:['stand',18,94,66,6,'sun','slope'],
 cloud:['sit',28,87,40,37,'dusk','ledge'],census:['stand',14,99,60,8,'sun','path'],
 hero:['sit',78,83,43,70,'dusk','ledge'],water:['sit',18,86,39,6,'moon','ledge'],
 blessing:['stand',80,111,62,69,'sun','path'],offer:['stand',13,99,57,5,'sun','path'],
 valley:['stand',14,91,51,7,'sun','path'],camp:['stand',23,94,50,15,'moon','path'],
 march:['stand',24,89,46,22,'sun','path'],pit:['stand',20,90,51,14,'dusk','path'],
 field:['stand',19,97,54,12,'sun','path'],letter:['sit',14,96,45,7,'ember','ledge'],
 brook:['sit',24,84,36,23,'dawn','ledge'],sea:['stand',27,96,58,23,'moon','path']
}
const stylesByName={
 hat:{'初熟的新穗子':'straw','蒙臉的帕子':'turban','智慧聰明冠':'turban','摩西的哀求':'olive','看守的膏油':'olive','大家均分':'straw'},
 body:{'旅人的外衣':'linen','先知的斗篷':'pine','服事的外袍':'plum','全藍的外袍':'blue','常赦免的大慈愛':'plum','衣邊的繸子':'pine','細麻布的聖服':'white','那件彩衣':'gold','在我面前的客旅':'gold','灑水人的衣服':'blue'},
 hand:{'精金的燈盞':'lamp','代禱的燈台':'lamp','羅馬的書信':'scroll','所念的約書':'scroll','歡樂七日的枝條':'barley','取出的一把':'barley','存在面前的杖':'staff','行神蹟的杖':'staff','屬靈的寶劍':'sword','兩塊法版':'tablets'},
 bg:{'雲彩停住的地方':'cloud','會幕門口':'camp','沒有劃給的地':'valley','我也要賜福':'blessing','數不過來的星':'camp','回到千萬人中':'march','跑到會中':'camp','兩地之間的路':'march'}
}
const substitutes={hat:['olive','straw','turban'],body:['gold','pine','plum','blue','white'],hand:['token'],bg:['march','cloud','water']}
function look(item){
 if(!item||item.slot==='title')return ''
 const exact=stylesByName[item.slot]?.[item.name],pool=substitutes[item.slot]
 return exact||pool?.[Array.from(item.emoji||'?').reduce((n,ch)=>n+ch.codePointAt(0),0)%pool.length]||''
}
const isShared=i=>i&&i.slot!=='title'&&!stylesByName[i.slot]?.[i.name]
const wearable=['hat','body','hand','bg']
const stagePrefs=new WeakMap()
function pref(){
 if(!stagePrefs.has(s))stagePrefs.set(s,{face:s.gender==='m'?1:0,slot:'hat',scene:'NUM20',layer:'depth'})
 return stagePrefs.get(s)
}
const dresser=()=>Object.fromEntries(worn().map(i=>[i.slot,i]))
const gearNames=eq=>wearable.map(slot=>eq[slot]?.name).filter(Boolean).join('、')||'輕裝'
const fileOf=id=>id==='march'?asset('march'):'atelier/'+id+'.webp'
const plateOf=p=>studies[p.n]?.[1]||(plates[p.art]?p.art:'hero')
function artData(k){
 if(k==='PSA23')return {n:k,art:'brook',label:'詩篇 23 篇',name:studies[k][2],d:ART_STUDY_VERSES.PSA23}
 return get(k)
}
function byDate(){
 return Object.keys(s.completed).sort((a,b)=>s.completed[a].localeCompare(s.completed[b]))
}
function stitch(){
 const count=days(),list=byDate()
 return {count,first:list[0],last:list.at(-1),chapters:list,books:BOOKS.filter(b=>bookProgress(b,s.completed).complete),
  bands:[7,30,100,300].filter(n=>count>=n).length}
}
function part(id,cls){return '<img alt="" draggable="false" class="'+cls+'" src="'+fileOf(id)+'">'}
function handheld(style,item){
 if(!style)return ''
 if(style==='token')return '<span class="keepsake">'+image(pinArt(get(item.chapter)),'prop')+'</span>'
 if(style==='staff'||style==='sword'||style==='tablets')return '<img alt="" class="prop '+style+'" src="atelier/'+style+'.svg">'
 return part(style,'prop '+style)
}
function actor(pose,eq,reverse=false,drawMemory=true){
 const face=pref().face,id=pose+face,hat=look(eq.hat),cloth=look(eq.body)||'plain',hand=look(eq.hand)
 const trace=stitch(),bands=drawMemory?trace.bands:0
 const tokens=drawMemory&&trace.last?'<span class="packTrail">'+(bands>=2?'<i class="cord"></i>':'')+(bands>=3?'<i class="patch"></i>':'')+(bands>=4?'<i class="tassel"></i>':'')+
 (bands>=1?image(pinArt(get(trace.first)),'firstPin'):'')+image(pinArt(get(trace.last)),'lastPin')+(trace.books.length?'<i class="fold"></i>':'')+'</span>':''
 return '<span role="img" aria-label="'+E((face?'短髮':'長辮')+'旅人，'+gearNames(eq)+(trace.last?'。最近讀過'+full(trace.last):''))+'" class="actor '+id+(reverse?' reverse':'')+' '+cloth+'" data-kit="'+E(gearNames(eq))+'">'+
 '<span class="floorShadow"></span>'+part(id,'figure')+(cloth==='linen'?'':part(id,'garment'))+
 (hat?part(hat,'ornament '+hat):'')+handheld(hand,eq.hand)+tokens+
 '<span class="lost">旅人 · '+E(gearNames(eq))+'</span></span>'
}
function surroundings(key){
 if(!key)return ''
 return '<span aria-hidden="true" class="surround">'+part(key,'porthole')+'<i></i></span>'
}
function layers(id,eq,mode='depth',hero=false){
 const [stance,x,y,h,,light,edge]=plates[id],near=mode==='depth'
 const pose=hero?'stand':stance
 const pos=hero?[50,93,77]:[x,y,h]
 const layout='--x:'+pos[0]+'%;--y:'+pos[1]+'%;--h:'+pos[2]+'%'
 return '<span data-kit="'+E(gearNames(eq))+'" class="placeFigure '+(near?light:'flat')+'" style="'+layout+'">'+
 (hero?'':surroundings(look(eq.bg)))+actor(pose,eq,pos[0]<50)+
 (near&&!hero?part(id,'occlusion '+edge):'')+'</span>'
}
function painting(p,mode='depth',eq=dresser(),hero=false){
 const id=hero?look(eq.bg)||'march':plateOf(p),focus=hero?50:plates[id][4]
 const alt=hero?'旅人留影，'+(eq.bg?.name||'山路'):studies[p.n]?.[3]||pictureInfo(p)[2]
 return '<span class="artBox liveArt" data-scene="'+id+'" style="--pos:'+focus+'%"><span class="artLayer"><img class="panorama" alt="'+E(alt)+'" src="'+fileOf(id)+'">'+
 (p.n==='NUM9'&&!hero?'<img alt="" class="column" src="img/reader/num9-cloud-pillar.webp">':'')+
 layers(id,eq,mode,hero)+'</span></span>'
}
const sceneFrame=(p,eq=dresser(),hero=false)=>'<span class="sceneFrame">'+painting(p,'depth',eq,hero)+'</span>'
function deskHome(p,done){
 const portrait=button('traveler','<span class="studyPhoto">'+sceneFrame(p,dresser(),true)+'</span><b>'+E(s.name)+'</b>','deskPortrait')
 const book=button('painting:'+p.n,'<small>'+dayLabel(s.date)+'</small><strong>'+p.book.name+'</strong><em>第 '+p.n.match(/\d+$/)[0]+' 章</em>','leftPage')+
 button('painting:'+p.n,painting(p)+'<b>'+ic('expand',14)+' '+E(p.name)+'</b>','rightPage')
 root.innerHTML='<div class="base study"><header class="mast"><span class="brand">'+crest+'<b>靈修冒險</b></span><span class="spacer"></span>'+attendance()+icon('settings','設定與文字大小','settings')+voiceLink()+'</header>'+
 '<section class="workspace">'+portrait+(days()?button('drawer',ic('journal',17)+' 書籤','drawerTab'):'')+button('gear',ic('bag',17)+' 我的衣櫃','hook')+'<div class="volume">'+book+'<i class="ribbon"></i></div></section>'+
 '<section class="midnight"><div class="destination">'+chapters(p)+'<p>'+welcome(done)+'</p></div>'+entry(p,done)+shelf()+
 '<div class="trailFoot">'+button('intro','旅人帶路・教學','guideEntry')+button('sim',dayLabel(s.date)+' · 試玩 '+ic('down',14),'simEntry')+'</div></section></div>'
}
