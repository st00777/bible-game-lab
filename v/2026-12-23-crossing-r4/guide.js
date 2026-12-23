'use strict'
// Journey Notes, lesson "today". Navigation observes the real view. No practice state.
let tour=null,authSeq=0,guideSeq=0
const mentor=()=>picture(BASE+'art/avatar.webp','','mentor')
const landscape=(scene='hero')=>'<div class="horizon">'+picture('art/arrival-'+scene+'.webp')+(scene==='cloud'?'<span class="signature">'+guideName()+'</span>':'')+'</div>'
const guideName=()=>samples[who]?who+' · '+E(s.name):who==='new'&&account.created?E(s.name):scenarios[who]
const rule='<span class="flourish" aria-hidden="true">✦</span>'
function welcome(){
 guiding=false
 c=get(chosen)
 show('welcome','<div class="arrival">'+landscape()+'<div class="invitation">'+rule+
 '<h1>七日同行</h1><p>熟悉的旅程，換了新風景。</p>'+
 button('players',mentor()+'<span><small>合成旅人 · 點此切換</small><b>'+guideName()+'</b></span>'+ic('chevron',20),'identity')+
 primary('switchHome','切換到新版 '+ic('arrow',20))+
 '<div class="alternates">'+(who==='visitor'?button('who:C','合成旅人 C','link'):button('who:visitor','有進度的訪客','link'))+button('who:new','建立新旅人','link')+'</div>'+
 fine('獨立試玩 · 請使用虛構資料。<br>本機只自動記住各旅人看過的教學版本。')+'</div></div>')
}
async function switchHome(){
 const seq=authSeq,token=++guideSeq,screen=epoch
 const seen=await marker('read',who)
 if(seq!==authSeq||token!==guideSeq||screen!==epoch||voiceBox.open)return
 home()
 if(!seen)openGuide(true)
}
function guideSteps(){
 return [
  ['.readingWays','今日靈修','三種讀法都是同一章，趕時間就選「直接閱讀」。'],
  ['.homeTop [data-do="calendar"]','月曆補讀','想補讀或提前讀，從這裡選日期。'],
  ['.dock [data-do="traveler"]','我的旅人','衣櫃、成就和人物冊都搬到這裡了。'],
  ['.dock [data-do="history"]','旅程回顧',account.member?'「我的日記」和「書卷進度」都搬到這裡了。':'想知道每一卷讀到哪裡，在這裡看書卷進度。']
 ]
}
function crosswalk(){
 const rows=[
  ['開始靈修','首頁 → 翻開今日章畫、快速翻頁或直接閱讀'],
  ['補讀或看其他日期','首頁 → 月曆補讀'],
  ['角色卡的衣櫃','我的旅人 → 我的衣櫃'],
  ['「書卷與成就」裡的成就、人物冊','我的旅人 → 我的成就、人物冊'],
  ['「書卷與成就」裡的書架','旅程回顧 → 書卷進度'],
  ...(account.member?[['選單的靈修日記','旅程回顧 → 我的日記']]:[]),
  ['選單的曠野呼聲','右上角 → 求助'],
  ...(account.member?[['選單的「我的留言」','求助 → 我的留言。「求助」有紅點，就是有新回覆。']]:[]),
  ['選單的字體大小','設定 → 字體大小'],
  ['選單的明天約定','設定 → 明天約定'],
  ['選單的遊戲說明','首頁 → 帶我走'],
  ['選單的個人資料','設定 → 個人資料（登入後可填）'],
  ['選單的更新公告','設定 → 更新公告'],
  ['選單的重置','設定 → 重置進度'],
  ['最上面的登入、登出','設定 → 登入或登出，訪客也可從首頁登入']
 ]
 return '<div class="page comparePage"><h1>新舊對照表</h1><table><thead><tr><th scope="col">以前</th><th scope="col">現在</th></tr></thead><tbody>'+
 rows.map(([old,now])=>'<tr><th scope="row">'+old+'</th><td>'+now+'</td></tr>').join('')+
 '</tbody></table>'+other('tourBack','回到旅人帶路')+other('dismiss','略過，回首頁')+'</div>'
}
function guideCard(){
 const title=tour.upgrade&&!tour.automatic?'常用的地方在這裡':tour.upgrade?'畫面換新了，<br>'+(account.member?'走過的路都帶過來了。':'這支手機上的進度還在。'):'一起翻開第一頁'
 const stats=[['累積天數',days(),'天'],['完成章數',byDate().length,'章'],['裝備件數',s.items.length,'件']]
 return '<div class="arrival">'+landscape('cloud')+'<div class="invitation">'+
 kicker(ic('compass',18)+' 旅人帶路 · '+(tour.upgrade?(tour.automatic?'新版導覽':'常用功能'):'首次靈修'))+
 '<h1>'+title+'</h1>'+
 (tour.upgrade?'<dl class="counts">'+stats.map(([k,n,u])=>'<div><dt>'+k+'</dt><dd><b>'+n+'</b> '+u+'</dd></div>').join('')+'</dl>':
 '<p>我陪你讀今天的經文，走到領取第一件收藏。途中隨時可以略過。</p>')+
 '<div class="equal">'+button('startTour',tour.upgrade?(tour.automatic?'看看東西搬到哪':'帶我看一遍'):'陪我走一遍')+button('dismiss','我自己走走')+'</div>'+
 (tour.upgrade?button('compare',ic('map',18)+' 新舊對照表','link'):'')+'</div></div>'
}
function beforeAccountChange(){
 authSeq++;guideSeq++
 if(voiceBox.open)closeFeedback()
 cancelGuide()
 guiding=false;returnTo=null;saved=null
 if(typeof discardInputs==='function')discardInputs()
 clearTimeout(toastTimer);$('#toast').textContent=''
}
function openGuide(automatic=false){
 if(place!=='home'||voiceBox.open||tour)return
 guiding=false;cue()
 tour={automatic,seq:authSeq,id:who,upgrade:byDate().length>0,step:-1,y:scrollY,opened:performance.now(),origin:document.activeElement}
 drawBar();panel(false)
}
function panel(map){
 if(!tour)return
 clearPointer()
 tour.step=-1;tour.map=map
 root.inert=true
 const sheet=document.createElement('section')
 sheet.id='tourSheet';sheet.tabIndex=-1
 sheet.setAttribute('aria-label',map?'新舊對照表':'旅人帶路')
 sheet.innerHTML=map?crosswalk():guideCard()
 document.body.append(sheet)
 document.body.classList.add('touring')
 sheet.focus({preventScroll:true})
}
function guideBack(){
 if(tour.map)return panel(false)
 if(tour.step>0)return stepTo(tour.step-1,-1)
 if(tour.step===0)return panel(false)
 finishGuide()
}
function cancelGuide(){
 guideSeq++
 if(!tour)return
 const old=tour
 tour=null;clearPointer()
 document.body.classList.remove('touring')
 root.inert=!!voiceBox.open
 if(place==='home')drawBar()
 scrollTo(0,old.y)
 if(old.origin?.isConnected)old.origin.focus({preventScroll:true})
}
function finishGuide(){
 const session=tour
 cancelGuide()
 if(!session||session.seq!==authSeq||session.id!==who)return
 marker('write',session.id)
 // Commit both sides only for a voluntary exit. The demo has no analytics client.
 if(session.upgrade){
  const dwellSec=Math.round((performance.now()-session.opened)/1000)
  for(const [type,detail] of [['tutorial_open',{source:'upgrade'}],['tutorial_close',{source:'upgrade',noRepeat:true,dwellSec}]])
   document.dispatchEvent(new CustomEvent(type,{detail}))
 }
}
function guideAction(action,el){
 if(action==='switchHome'){switchHome();return true}
 if(action==='welcome'){welcome();return true}
 if(!tour){
  if(action!=='dismiss')return false
  guiding=false;cue();return true
 }
 if(action==='help')return false
 if(action==='players'||action==='login'||action.startsWith('who:')){
  cancelGuide();return false
 }
 if(action==='tourBack'||action==='back')guideBack()
 else if(action==='compare')panel(true)
 else if(action==='startTour'){
  if(tour.upgrade)stepTo(0,1)
  else{finishGuide();guiding=true;cue();scrollTo(0,0)}
 }else if(action==='nextTour')stepTo(tour.step+1,1)
 else if(action==='dismiss')finishGuide()
 else if(currentTarget?.contains(el)){finishGuide();return false}
 return true
}
// First devotion. No target singles out an answer. Help and back remain reachable.
const firstTips={
 home:['今日靈修','選一種讀法，從今天的經文開始。'],
 read:['金句','先讀這一節，往下看導讀和背景。'],
 question:['今日情境','沒有對錯，選最接近你此刻的一個。'],
 interact:['經文互動','照記得的線索試試，也能跳過。'],
 response:['回應經文','帶著剛才的回應，往下默想。'],
 reflect:['留點時間','想寫就寫，也可以留白。試玩請用虛構文字。'],
 skipNote:['收藏','按下領取才會完成今天的靈修。'],
 reply:['收藏','按下領取才會完成今天的靈修。'],
 prize:['首次裝備','看看這一章的裝備，也可以直接試穿。']
}
function cue(){
 $('#cue')?.remove()
 const tip=firstTips[place],target=$('.folioText')||$('.page')
 if(!guiding||!tip||!target)return
 target.insertAdjacentHTML('afterbegin','<aside id="cue" role="status">'+mentor()+'<span><b>'+tip[0]+'</b>'+tip[1]+'</span>'+button('dismiss',place==='prize'?'知道了':'略過')+'</aside>')
 if(place==='prize')guiding=false
}
