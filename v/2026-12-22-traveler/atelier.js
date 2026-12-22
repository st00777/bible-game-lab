'use strict'
const chapterSet=Object.keys(studies)
const exampleDays={first:'初次',7:'7 天',30:'30 天',100:'100 天',300:'300 天',book:'完走一卷',return:'久別回來'}
const orderDays=['first','7','30','100','300','book','return']
const currentPage=()=>get(chosen||today())
const choiceChip=(a,t,on,extra='')=>button(a,t,'choiceChip '+extra,'aria-pressed="'+on+'"')
const albumKeys=['NUM20','NUM9','NUM21',...chapterSet]
const titleLine=(eq=dresser())=>eq.title?'<small class="moniker">'+E(eq.title.name)+'</small>':''
function labLinks(){
 return menuRow('outfit','旅人的行囊','換裝、換姿勢、看不同光線','bag')+
 menuRow('growth','一路走來','初次到三百天，或隔一陣子再回來','map')+
 menuRow('gallery','章畫選集','六種經文，六幅畫','book')+
 menuRow('artCompare','看三種畫法','原畫、分層、光影與遮擋','layers')+
 menuRow('swapWorld',settings.v==='A'?'切到乙・章畫':'切到甲・書桌','保留這次的進度與穿著','compass')
}
function portraitPanel(){
 const eq=dresser()
 return '<div class="personPanel">'+sceneFrame(currentPage(),eq,true)+'<div class="signature"><b>'+E(s.name)+'</b>'+titleLine()+'</div></div>'+
 '<div class="wearList">'+Object.entries(slots).map(([id,label])=>{
  const i=eq[id]
  return i?button('item:'+indexOfItem(i),'<span>'+label+'</span>'+itemGlyph(i)+E(i.name),'equipped'):'<div class="equipped"><span>'+label+'</span>未穿戴</div>'
 }).join('')+'</div>'+other('outfit','看穿搭與章畫')+
 fine('背景穿在留影裡，進入章畫就收在畫角。行囊上的圖章來自讀過的章節。')+
 menuRow('growth','一路走來','看看過去帶來的風景','map')+menuRow('gallery','章畫選集','用這身裝備，走進六幅畫','book')
}
function wardrobeIntro(){
 return '<div class="personPanel">'+sceneFrame(currentPage(),dresser(),true)+'<div class="signature">'+E(s.name)+titleLine()+'</div></div>'+
 (entitled()?other('outfit','一起試穿 · 看章畫'):other('gallery','穿著出發的衣裳看章畫'))
}
function previewItem(i){
 if(i.slot==='title')return ''
 return sceneFrame(currentPage(),{...dresser(),[i.slot]:i},true)+fine((worn().includes(i)?'目前穿著':entitled()?'試穿預覽，尚未更換':'外觀示意，尚未解鎖')+(isShared(i)?' · 沿用同類外觀，保留原名與出處':''))
}
function showPanel(t,html,a,repeat=false){
 const top=modal.scrollTop
 sheet(t,html,a,repeat)
 if(repeat)modal.scrollTop=top
}
function sceneNav(k,list,action){
 const step=d=>list[(list.indexOf(k)+list.length+d)%list.length]
 return '<div class="sceneNav">'+icon(action+':'+step(-1),'上一幅','left')+'<strong>'+artData(k).label+'</strong>'+icon(action+':'+step(1),'下一幅','chevron')+'</div>'
}
function wardrobe(repeat=false){
 const prefNow=pref(),eq=dresser(),slot=prefNow.slot,k=prefNow.scene
 const choices=s.items.filter(i=>i.slot===slot).reverse().sort((a,b)=>+isShared(a)-+isShared(b))
 const selected=eq[slot]
 if(selected)choices.sort((a,b)=>Number(b===selected)-Number(a===selected))
 const picks=choices.map(i=>choiceChip('dress:'+indexOfItem(i),E(i.name)+(isShared(i)?'<small>共用</small>':''),i===selected)).join('')
 const tabRow='<div class="slotbar">'+wearable.map(id=>choiceChip('slot:'+id,slots[id],id===slot)).join('')+'</div>'
 const faces='<div class="faces">'+[0,1].map((n)=>choiceChip('face:'+n,n?'短髮':'長辮',n===prefNow.face)).join('')+'</div>'
 const stage=()=>prefNow.full?sceneFrame(currentPage(),eq,true):sceneFrame(artData(k),eq)
 showPanel('旅人的行囊','<div class="switchView">'+faces+other('framing',prefNow.full?'走入章畫':'看全身')+'</div>'+
 stage()+(prefNow.full?'<div class="photoLine">'+E(eq.bg?.name||'出發的山路')+titleLine()+'</div>':sceneNav(k,albumKeys,'walk'))+
 (entitled()?tabRow+'<div class="fabrics">'+choiceChip('dress:none','卸下',!selected)+picks+'</div>'+
 '<p class="kitLine" aria-live="polite">'+(selected?E(selected.name)+' · '+(getChapter(selected.chapter)?full(selected.chapter):'出發時')+(isShared(selected)?' · 共用外觀':''):'未穿戴'+slots[slot])+'</p>':
 fine('滿 3 天就能換裝。現在可以改看其他章畫。')+other('try30','另開 30 天範例試穿'))+
 (slot==='bg'?fine('留影會換整幅背景。章畫右下的圓窗收著你的風景，不會蓋掉原來的地點。'):'')+
 '<div class="pairAction">'+other('gallery','看六幅章畫')+other('artCompare','並排看畫法')+'</div>'+primary('home','穿這一身回首頁')+
 fine('選取即穿戴，只影響當前範例。髮型是這次試看的外觀，不改性別或初始裝備。'),'outfit',repeat)
}
function memoryCover(){
 const t=stitch()
 if(!t.last)return sceneFrame(currentPage())+menuRow('growth','旅途的第一頁','試看旅人日後會帶回什麼','map')
 return '<div class="memoryCover">'+sceneFrame(get(t.last))+button('revisit:'+t.last,'上次停在 '+label(t.last)+arrow,'caption')+'</div>'+
 menuRow('growth','行囊裡的故事','看看哪些章節一路跟著你','bag')+openJournal(t)
}
function threadLabel(t){
 if(!t.last)return ['出發前','還沒有行囊圖章。走過一章，最靠近手邊的位置就會放上那一章的圖案。']
 if(s.id==='return'&&!lit())return ['你上次讀到這裡','留在行囊上的章節還在。可以先看那一頁，也可以直接讀今天。']
 if(s.id==='book')return ['一封信，走完一卷','腓利門書只有一章。翻開卷尾，看一眼那時帶走的話。']
 return [
 ['第一個記號','包上的圖章跟著最近讀過的章節。'],
 ['第一站還在','行囊上多了一枚小章。第一站和最近一站，現在可以一起帶著走。'],
 ['兩站之間','一條靛色編繩串起首尾。翻開下面的兩頁，看看當時帶回的話。'],
 ['補過的行囊','旅人把舊布縫在背包邊，最先讀到的經文還留在原處。'],
 ['陪你走遠的舊物','繩尾多了一股流蘇。從讀完的書卷裡抽出一頁，回到那一天。']
 ][t.bands]
}
function memoryLeaf(k,tag){
 const p=get(k)
 return button('revisit:'+k,image(pinArt(p),'coin')+'<span><small>'+tag+'　'+s.completed[k]+'</small><b>'+E(p.d.verse)+'</b><small>'+E(p.ref)+'　›</small></span>','leafNote')
}
function keepsakes(t){
 const links=[]
 if(!t.last)return ''
 if(t.first!==t.last)links.push([t.first,'第一站'])
 if(t.bands>=2){
  const d=[...new Set(t.chapters.map(k=>s.completed[k]))],middle=d[Math.floor((d.length-1)/2)]
  links.push([t.chapters.find(k=>s.completed[k]===middle),'途中一頁'])
 }
 const chapterBook=b=>t.chapters.filter(k=>get(k).book.key===b.key)
 const volumes=t.books.map(b=>{const list=chapterBook(b);return [list.at(-1),b.name+' · 完卷那天']}).filter(([k])=>k)
 return memoryLeaf(t.last,'最近一站')+links.map(a=>memoryLeaf(...a)).join('')+
 (volumes.length?heading('卷尾的書籤')+fine('每卷取最後完成的那一章。')+'<div class="volumeList">'+volumes.reverse().map(([k,name])=>button('revisit:'+k,image(pinArt(get(k)),'coin')+'<span>'+name+'<small>'+s.completed[k]+'　'+label(k)+'</small></span>','volumeSlip')).join('')+'</div>':'')
}
function growth(){
 const t=stitch(),[title,caption]=threadLabel(t)
 const tabs=orderDays.map(id=>choiceChip('age:'+id,exampleDays[id],s.id===id)).join('')
 const p=t.last?get(t.last):currentPage()
 const table=t.last?'<div class="souvenirs">'+[t.first,t.bands>1?t.chapters[Math.floor(t.chapters.length/2)]:null,t.last].filter((k,i,a)=>k&&a.indexOf(k)===i).map(k=>button('revisit:'+k,image(pinArt(get(k)),'coin')+'<small>'+label(k)+'</small>','relic')).join('')+'</div>':''
 sheet('一路走來','<div class="timeTabs">'+tabs+'</div><div class="albumVista">'+sceneFrame(p)+table+'</div>'+
 '<div class="threadTitle"><span>'+days()+' 天 · '+(t.last?'以現在的穿著重訪':'試玩情境')+'</span><h3>'+title+'</h3><p>'+caption+'</p></div>'+
 (s.id==='return'||!t.last?primary('home','回到今天'):'')+openJournal(t)+keepsakes(t)+
 (t.last?other('path','打開旅程回顧'):'')+other('outfit','看看旅人的穿著')+
 (s.id==='book'?other('ritual','試走完卷那一章'):'')+
 fine('這些是分開的試玩進度。切換後可回原情境，重整後復原。圖章、布料和書籤只依完成紀錄呈現，沒有額外獎勵。'),'growth',route.at(-1)==='growth')
}
function gallery(){
 const k=pref().scene,p=artData(k),study=studies[k]
 const [type,,title,,range,notice]=study
 const tabs=chapterSet.map(id=>choiceChip('exhibit:'+id,studies[id][0],id===k)).join('')
 showPanel('章畫選集','<div class="genres">'+tabs+'</div>'+sceneFrame(p)+sceneNav(k,chapterSet,'exhibit')+
 '<div class="reflection"><h3>'+title+'</h3><p>'+notice+'</p><small>'+range+'　·　畫面為想像</small></div>'+
 verseCard(p.d)+(k==='PSA23'?fine('詩歌畫樣。這一篇不在本次讀經表內，不計進度。'):other('go:'+k,'翻開'+p.label))+
 '<div class="pairAction">'+other('outfit','在這裡換裝')+other('artCompare','比較畫法')+'</div>','gallery',route.at(-1)==='gallery')
}
function compareArt(){
 const k=pref().scene,p=artData(k),fixed=['NUM20','NUM21','NUM26','NUM9'].includes(k)
 const card=(title,html,description)=>'<article><b>'+title+'</b>'+html+'<p>'+description+'</p></article>'
 const left=fixed?flatPainting(p):'<span class="artBox">'+part(plateOf(p),'panorama')+'</span>'
 const strip=card(fixed?'原畫・固定造型':'底圖・不放分身','<span class="sceneFrame">'+left+'</span>',fixed?'保留第五版筆觸，換裝不會變。':'先看經文的主體與留白。')+
 card('分層・平光','<span class="sceneFrame">'+painting(p,'flat')+'</span>','依頭頂和手掌定位，跨場景共用。')+
 card('分層・入景',sceneFrame(p),'校準色溫、接地陰影，讓前景遮住一點衣角。')
 showPanel('三種畫法',sceneNav(k,albumKeys,'walkCompare')+'<div class="proofStrip">'+strip+'</div>'+
 fine('手機可左右滑看大圖。下方兩幅可以直接對照。')+
 '<div class="twin">'+sceneFrame(p).replace('liveArt','liveArt depth')+'<span class="sceneFrame">'+painting(p,'flat')+'</span></div>'+fine('左為入景，右為平光。')+
 other('outfit','換一件再看')+other('gallery','看其他經文'),'artCompare',route.at(-1)==='artCompare')
}
function visitAtelier(kind,v,a){
 const prefs=pref()
 switch(kind){
 case 'swapWorld':settings.v=settings.v==='A'?'B':'A';home();break
 case 'outfit':wardrobe();break
 case 'try30':switchDay('30');chosen='';home();wardrobe();break
 case 'slot':prefs.slot=v;wardrobe(true);break
 case 'face':prefs.face=+v;refreshHome('outfit');break
 case 'framing':prefs.full=!prefs.full;wardrobe(true);break
 case 'walk':prefs.scene=v;wardrobe(true);break
 case 'dress':{
  if(!entitled())break
  const i=s.items[+v]
  if(v==='none')delete s.equip[prefs.slot]
  else if(i?.slot===prefs.slot)wear(i)
  else break
  const badges=newAwards()
  refreshHome('outfit')
  if(badges.length)celebrate(badges)
  break
 }
 case 'age':switchDay(v);chosen='';home();growth();break
 case 'ritual':switchDay('volume',true);chosen='';home();break
 case 'growth':growth();break
 case 'resonance':twoPages();break
 case 'gallery':if(!studies[prefs.scene])prefs.scene='GEN37';gallery();break
 case 'exhibit':prefs.scene=v;gallery();break
 case 'artCompare':compareArt();break
 case 'walkCompare':prefs.scene=v;compareArt();break
 default:return false
 }
 return true
}
function refreshHome(panel){
 // Equipment and visual previews share one profile. Keep the underlying painting in sync.
 const previous=route.slice(),offset=modal.scrollTop
 if(place==='home')home()
 route=previous.slice(0,-1);if(previous.length>1&&!modal.open)modal.showModal();wardrobe()
 route=previous
 modal.scrollTop=offset
}
function openAtelier(){
 pref().scene=query.get('scene')||'NUM20'
 act(({wear:'outfit',compare:'artCompare'})[query.get('view')]||query.get('view'))
}

// Only literal matches in completed-chapter verses. Never inspect answers, notes or mood.
function echoPair(t){
 if(t.chapters.length<2)return null
 const left=t.last,verses=k=>getChapter(k).verse
 const words=['帳幕','曠野','安息','憐憫','應許','盼望','平安','安慰','產業','恩典','信實','慈愛','喜樂','聖潔','眾人','潔淨','分別','話語','一同','道路','羊','雲','光','石','杖','水','田','家','樹','愛']
 for(const word of words){
  if(!verses(left).includes(word))continue
  const other=t.chapters.find(k=>k!==left&&verses(k).includes(word))
  if(other)return {left,right:other,word}
 }
 return {left,right:t.first,word:''}
}
function openJournal(t){
 const pair=echoPair(t)
 if(!pair)return ''
 const spread=[pair.right,pair.left].map((k,n)=>'<span class="bookLeaf"><small>'+(n?'最近一站':'曾經讀過')+'</small>'+image(pinArt(get(k)),'coin')+'<b>'+label(k)+'</b></span>').join('')
 return button('resonance','<span class="folioArt">'+part('journal','journalMat')+spread+'</span><span class="echoTitle">'+
 (pair.word?'兩節經文裡的「'+pair.word+'」':'從第一站到最近的一頁')+arrow+'</span>','echoBook')
}
function twoPages(){
 const pair=echoPair(stitch())
 if(!pair)return
 const {left,right,word}=pair
 const leaf=(k,when)=>'<article class="matchCard">'+sceneFrame(get(k))+'<small>'+when+'　'+s.completed[k]+'</small>'+verseCard(get(k).d)+other('revisit:'+k,'重訪'+full(k))+'</article>'
 sheet('夾在書裡的兩頁',heading(word?'兩節裡都讀到了「'+word+'」':'記得第一站嗎？')+
 fine(word?'同一個字詞，放回各自的故事裡讀讀看。':'從最近讀到的這一節，翻回最早走過的那一頁。')+
 leaf(left,'最近')+leaf(right,'從前')+primary('home','回到今天'),'resonance')
}
