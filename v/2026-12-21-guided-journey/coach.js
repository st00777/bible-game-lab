'use strict'
// A cue is derived from the current screen and the player's actual action.
// Never synthesize a click, mark a chapter read or select an answer from here.
const lantern=document.createElement('aside')
lantern.className='lantern';lantern.setAttribute('aria-label','旅人帶路')
const shade=document.createElementNS('http://www.w3.org/2000/svg','svg')
shade.setAttribute('aria-hidden','true')
const card=document.createElement('div')
card.className='whisper'
lantern.append(shade,card)
let frame=0,lastCue='',currentTarget=null,lastAnnounced='',readMoved=false
const actionSel=a=>'[data-do="'+a+'"]'
function queueCoach(){
 if(!frame)frame=requestAnimationFrame(()=>{frame=0;renderCoach()})
}
function signalDone(k,text){
 doneLessons.add(k);guidedResult=text
}
function guideEvent(a){
 if(!guideOn)return queueCoach()
 const [kind,v]=a.split(':')
 if(['simday','sample','advance','confirmreset','light','as'].includes(kind)){
  if(practiceState)endPractice(false)
  else skipGuide()
  return
 }
 if(!practiceState&&['painting','people','path','gear','start','paintRead'].includes(kind)){
  const target={painting:'art',people:'people',path:'path',gear:'gear',start:'today',paintRead:'today'}[kind]
  sessionLesson=doneLessons.has(target)?'':target
  guidedResult='';gearIndex=-1
 }
 if(kind==='home'||kind==='pick'||kind==='close'&&!modal.open&&place==='home'){
  guidedResult=''
  if(!practiceState)sessionLesson=doneLessons.has('today')?'':'today'
 }
 if(kind==='back')guidedResult=''
 if(kind==='spot'&&sessionLesson==='art'&&$('.point[aria-pressed=true]',modal))signalDone('art','找到了，看看畫裡的線索。')
 if(kind==='wear'&&sessionLesson==='gear'&&worn().includes(s.items[+v]))signalDone('gear','穿戴好了 · '+s.items[+v].name)
 if(kind==='story'&&sessionLesson==='people'&&route.at(-1)===a)signalDone('people','找到了相遇的章節。')
 if(kind==='revisit'&&sessionLesson==='path'&&route.at(-1)===a)signalDone('path','回到了'+label(v)+'。')
 if(kind==='item'&&sessionLesson==='reward'&&route.at(-1)===a)signalDone('reward','裝備已收藏，這是它的出處。')
 if(kind==='finish'&&s.completed[c.n]){
  doneLessons.add('today')
  if($('.loot')){sessionLesson='reward';guidedResult=''}
  else signalDone('today','已經完成這次回顧。')
 }
 if(kind==='start'||kind==='readnow'||kind==='paintRead'){readMoved=false}
 if(kind==='close'&&!modal.open&&place==='step'&&guidedResult&&!practiceState){sessionLesson='';guidedResult=''}
 queueCoach()
}
const describe=(target,label,tip,opts={})=>target?{target,label,tip,...opts}:null
function activeCue(){
 const panel=modal.open,here=panel?modal:root,screen=panel?modal.dataset.screen:'',key=sessionLesson
 const find=selector=>$(selector,here),at=a=>find(actionSel(a))
 if(!key||voiceBox.open)return null
 if(['intro','settings','motion','tempo','sim','font','account','profile','mood','link','book'].includes(screen))return null
 if(screen==='milestone')return describe(find('.ceremony .other'),'旅程的記號','收下祝福，看看成果。',{soft:true,scroll:true})
 if(guidedResult){
  if(panel&&((key==='art'&&screen==='painting')||(key==='gear'&&screen==='traveler')||(key==='people'&&screen==='story')||(key==='path'&&screen==='revisit')||(key==='reward'&&screen==='item'))||!panel&&key==='today'&&place==='step')
   return {success:true,tip:guidedResult}
  if(practiceState)return null
 }
 if(!panel&&place==='home'){
  const config={
   today:['.begin','今日靈修','點這裡，開始讀經。'],
   art:['.glass','章畫探索','點這裡，走進章畫。'],
   gear:[actionSel('gear'),'換裝','打開衣櫃。'],
   people:[actionSel('people'),'人物冊','打開人物冊。'],
   path:[actionSel('path'),'旅程回顧','打開走過的路。']
  }[key]
  if(!config)return null
  const [sel,t,tip]=config
  return describe(find(sel),t,tip,{scroll:true})
 }
 if(panel){
  if(key==='art'&&screen==='painting'&&find('.point')&&!find('.panorama[hidden]'))
   return describe(find('.point'),'章畫探索','點亮一個數字，看線索。',{more:'.point',scroll:true})
  if(key==='people'&&screen==='people'){
   const seen=find('[data-do^="person:"]')
   return describe(seen||find('[data-do^="open:"]'),'人物冊',seen?'選一位曾遇見的人。':'點章節，找他出場的地方。',{scroll:true})
  }
  if(key==='people'&&screen==='person')return describe(find('[data-do^="story:"]'),'人物冊','回到相遇的那一章。',{scroll:true})
  if(key==='path'&&screen==='path')return describe(find('.stop'),'旅程回顧','選一站，重看那天的經文。',{scroll:true})
  if(key==='gear'&&screen==='gear'){
   if(!entitled())return describe(find('.inside .fine'),'衣櫃','累積三天可換裝。可先用帶路練習。',{locked:true})
   const item=s.items.find(i=>!worn().includes(i)&&getChapter(i.chapter))
   if(!item)return null
   gearIndex=indexOfItem(item)
   const section=find('[data-slot="'+item.slot+'"]')
   return section.open?describe(at('item:'+gearIndex),'換裝','點「'+item.name+'」查看。',{scroll:true}):
    describe($('summary',section),'換裝','展開「'+slots[item.slot]+'」。',{scroll:true})
  }
  if(key==='gear'&&screen==='item'){
   const wear=find('[data-do^="wear:"]')
   if(wear&&!worn().includes(s.items[+wear.dataset.do.split(':')[1]]))return describe(wear,'換裝','按下穿戴，再看裝備清單。',{scroll:true})
  }
  return null
 }
 if(place==='book')return describe(find('#turns [data-do=turn]'),'翻開畫頁','點這裡翻頁，或直接讀經。',{soft:true})
 if(place==='read'&&key==='today'){
  const go=find('.jr-proceed')||at('question')
  if(!go)return null
  if(go.getBoundingClientRect().top<innerHeight-12)return describe(go,'今日靈修','讀完後，點這裡進入情境。',{soft:true})
  if(!readMoved&&scrollY<24)return describe(find('.jr-body')||go,'今日靈修','往上滑讀經文，讀完再選情境。',{reading:true})
  return null
 }
 if(place!=='step')return null
 if(key==='reward'&&find('.loot'))return describe(find('.loot [data-do^="item:"]'),'首次裝備','已領到！點裝備看出處。',{scroll:true,pad:true})
 if(key!=='today'&&key!=='reward')return null
 if(find('.answers')){
  if(at('confirm').disabled)return describe(find('.answers'),'今日情境','選最貼近你的那一項。',{free:true,pad:true})
  return describe(at('confirm'),'今日情境','還能改選。選好再確認。',{soft:true,scroll:true,pad:true})
 }
 if(at('reflect'))return describe(at('reflect'),'今日靈修','讀完回應，再往下走。',{soft:true,pad:true})
 if(at('finish')&&document.activeElement!==$('#note'))return describe(at('finish'),'默想選填','可以留白。點這裡完成。',{soft:true,pad:true,scroll:!!practiceState&&key==='reward'})
 return null
}
function clearPointer(){
 if(currentTarget){
  currentTarget.removeAttribute('aria-describedby')
  currentTarget.classList.remove('guidedPad')
 }
 currentTarget=null
}
function removeCue(){
 clearPointer();lantern.remove();lastCue='';lastAnnounced=''
}
function resultBanner(info){
 const parent=modal.open?$('.inside',modal):$('.paperBody')
 if(!parent)return
 let row=$('.guidedResult',parent)
 if(!row){
  row=document.createElement('div');row.className='guidedResult'
  row.innerHTML='<strong role="status">'+ic('check',20)+E(info.tip)+'</strong>'+
   (practiceState?'<div>'+button('lessons','再練一段')+button('exitPractice','結束練習')+'</div>':button('intro','再練一段 '+arrow))
  if(modal.dataset.screen==='painting'&&modal.open)$( '.find',modal).after(row)
  else parent.prepend(row)
  if(modal.open&&modal.dataset.screen!=='painting')modal.scrollTop=0
 }
}
function rectPath(x,y,w,h,r=0){
 r=Math.max(0,Math.min(w/2,h/2,r))
 return 'M'+(x+r)+' '+y+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+'v'+(h-2*r)+'q0 '+r+' '+(-r)+' '+r+'h'+(-w+2*r)+'q'+(-r)+' 0 '+(-r)+' '+(-r)+'v'+(-h+2*r)+'q0 '+(-r)+' '+r+' '+(-r)+'z'
}
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
function renderCoach(){
 const host=modal.open?modal:document.body
 if(voiceBox.open){lantern.remove();return}
 const live=guideOn
 const info=live?activeCue():null
 const practiceNotice=!!practiceState||!!(guideOn&&place==='read'&&!modal.open&&sessionLesson==='today')
 const bar=$('.noticeBar')
 const notice=practiceState?'獨立練習 · 離開後回到原進度':'獨立試玩 · 不傳送資料 · 重整後復原'
 if(bar.textContent!==notice)bar.textContent=notice
 if(info?.success){removeCue();return resultBanner(info)}
 if(live&&modal.open&&['settings','intro','font','sim','account','tempo','motion','mood'].includes(modal.dataset.screen)){lantern.remove();return}
 if(!live||!info&&!practiceNotice)return removeCue()
 if(lantern.parentNode!==host)host.append(lantern)
 const W=innerWidth,H=innerHeight,topBar=modal.open?$('.topSheet',modal):$('.mast,.nav,.jr-tools')
 let safe=topBar?Math.max(0,topBar.getBoundingClientRect().bottom):0
 if(!modal.open&&place==='read'&&safe>H/3)safe=0
 const box=info?.target, tip=info?.tip||''
 const id=epoch+'/'+route.at(-1)+'/'+tip
 const fresh=lastCue!==id||box!==currentTarget
 if(fresh){
  clearPointer();lastCue=id;currentTarget=box
  if(info?.scroll&&box){
   const b=box.getBoundingClientRect()
   if(b.bottom>H-12||b.top<safe+8){
    const area=modal.open?modal:window
    area.scrollBy(0,b.top-Math.max(safe+12,(H-b.height)*.57))
    queueCoach()
   }
  }
 }
 if(info?.pad&&box&&!box.classList.contains('guidedPad')){
  box.classList.add('guidedPad')
  if(info.scroll){
   const r=box.getBoundingClientRect()
   const top=Math.max(safe+(H<435?85:126),(H+safe-r.height)/2)
   if(r.bottom>H-10||r.top<safe+(H<435?78:110))window.scrollBy({top:r.top-top,behavior:'instant'})
  }
 }
 const b=box?.getBoundingClientRect()
 let compact=!info||b.bottom<safe+8||b.top>H-14
 if(info?.reading)compact=false
 if(info?.pad)compact=b.top<safe+(H<435?78:info.free?85:110)||b.top>H+42
 if(info?.more&&H>=435&&Math.max(...[...host.querySelectorAll(info.more)].map(el=>el.getBoundingClientRect().bottom))>H-120)compact=true
 const sizeMode=H<435?'short':'normal'
 const announce=id+compact+sizeMode
 if(lastAnnounced!==announce){
  lastAnnounced=announce
  card.innerHTML=(compact?'':image('avatar','mentor')+'<div class="words" role="status"><small>'+E(info.label)+(practiceState?' · 練習':'')+'</small><b id="instruction">'+E(tip)+'</b></div>')+
   (info?.locked?button('practice:gear','練習換裝','demoWear'):'')+
   button('dismiss',compact?(practiceState?'結束練習':'略過教學'):'略過','skipCue','aria-label="'+(practiceState?'略過並結束練習':'略過全部教學')+'"')+
   '<span class="pointer" aria-hidden="true"><svg viewBox="0 0 36 30"><path d="M12 1h12v10h10L18 28 2 11h10Z"/></svg></span>'
 }
 if(box&&!compact)box.setAttribute('aria-describedby','instruction')
 lantern.className='lantern'+(compact?' compact':'')+(info?.free?' free':'')+(info?.reading?' reading':'')+(info?.locked?' lockCue':'')
 if(compact){
  shade.replaceChildren()
  card.style.cssText='right:12px;bottom:calc(10px + var(--bottom));'
  return
 }
 const gap=H<435?22:29
 const cw=card.offsetWidth,ch=card.offsetHeight,mid=b.left+b.width/2
 let left=limit(mid-cw/2,8,W-cw-8)
 let up=b.top-safe>=ch+gap+6
 if(b.top-safe<ch+gap&&H-b.bottom<ch+gap)up=b.top-safe>=H-b.bottom
 if(info.more)up=H<435
 let y=up?b.top-gap-ch:b.bottom+gap
 if(info.more&&!up)y=Math.max(...[...host.querySelectorAll(info.more)].map(el=>el.getBoundingClientRect().bottom))+gap
 if(info.reading){y=H-ch-24;up=false}
 if(info.free){
  y=b.top-ch-11
  if(y<safe||y+ch>H){shade.replaceChildren();lantern.className='lantern compact';card.style.cssText='right:12px;bottom:8px';return}
 }
 if(!info.reading&&!info.free&&!info.more&&(y<safe+2||y+ch>H-4)){
  if(fresh&&H>=400&&info.scroll){queueCoach()}
  const roomAbove=b.top-safe,roomBelow=H-b.bottom
  if(Math.max(roomAbove,roomBelow)<ch+gap){
   lantern.className='lantern compact';shade.replaceChildren();card.style.cssText='right:12px;bottom:8px';return
  }
 }
 y=limit(y,Math.min(safe+3,H-ch-6),H-ch-6)
 card.style.cssText='left:'+Math.round(left)+'px;top:'+Math.round(y)+'px;--tip:'+limit(mid-left,26,cw-26)+'px'
 lantern.classList.toggle('above',up)
 const boxes=info.more?[...host.querySelectorAll(info.more)]:[box]
 const top=limit(safe,0,H)
 let holes='',rims=''
 for(const el of boxes){
  const r=el.getBoundingClientRect(),x=Math.max(3,r.left-4),t=Math.max(top+2,r.top-4)
  const w=Math.min(W-3,r.right+4)-x,h=Math.min(H-2,r.bottom+4)-t
  if(w<=0||h<=0)continue
  const d=rectPath(x,t,w,h,el.classList.contains('point')?28:12)
  holes+=d;rims+='<path d="'+d+'" stroke="#ffdc8b" stroke-width="2.5" fill="none"/>'
 }
 const dim=info.reading||info.free ? 0 : info.soft ? .20 : .61
 shade.innerHTML=info.reading?'':'<path fill="#020f1a" fill-opacity="'+dim+'" fill-rule="evenodd" d="'+rectPath(0,top,W,H-top)+holes+'"/>'+(info.free?'':rims)
}
const observer=new MutationObserver(records=>{
 if(records.some(r=>!lantern.contains(r.target)&&[...r.addedNodes,...r.removedNodes].some(n=>n!==lantern)))queueCoach()
})
for(const el of [root,modal,voiceBox])observer.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
for(const el of [modal,voiceBox])el.addEventListener('close',queueCoach)
document.addEventListener('scroll',e=>{
 if(e.target===document&&place==='read'&&scrollY>24)readMoved=true
 queueCoach()
},true)
document.addEventListener('toggle',queueCoach,true)
document.addEventListener('focusin',queueCoach)
document.addEventListener('focusout',queueCoach)
document.addEventListener('load',queueCoach,true)
window.addEventListener('resize',queueCoach)
window.visualViewport?.addEventListener('resize',queueCoach)
