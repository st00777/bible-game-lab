'use strict'
const settingsPages=new Set(['settings','profile','news','reset','confirmReset','account'])
const profiles=new Map(),seenMail=new Set()
let viaSettings=false,guestId='visitor'
const sampleMail=()=>account.member&&['C','E'].includes(who)
const unread=()=>sampleMail()&&!seenMail.has(who)
const groupLabel=()=>profiles.get(who)?.group?'<div class="kicker">'+E(profiles.get(who).group)+'</div>':''
const discardInputs=()=>{viaSettings=false}
// Local demonstration only. These choices do not extend the synthetic save.
const appointments=new Map()
const appointment=()=>appointments.get(who)||{ask:true,slot:''}
const times=['早餐後','通勤','午休','睡前','不設定']
function tomorrowBox(change=false){
 const {ask,slot}=appointment()
 if(!ask)return ''
 const repeat=slot&&slot!=='不設定'&&!change
 return '<h2>'+(repeat?'明天還是「'+slot+'」嗎？':'明天大概什麼時候？')+'</h2>'+fine('跟自己約一下，這裡不會發出提醒。')+
 '<div class="wrap">'+(repeat?button('when:'+times.indexOf(slot),'是','smallBtn')+button('changeTime','換一個','smallBtn'):times.map((t,i)=>button('when:'+i,t,'smallBtn')).join('')+button('noAsk','以後不用問我','link'))+'</div>'
}
function prefs(keep=false){
 const {ask}=appointment()
 show('settings','<h1>設定</h1>'+
 '<section class="fontPick"><h2>字體大小</h2><div class="wrap">'+['sm','md','lg'].map((k,i)=>toggle('size:'+k,['小','中','大'][i],settings.size===k)).join('')+'</div></section>'+
 '<div class="idBlock">'+mentor()+'<span><b>'+E(s.name)+'</b><small>'+(account.member?'模擬登入':'訪客')+' · '+days()+' 天</small></span>'+
 button(account.member?'logout':'login',account.member?'登出':'登入','smallBtn')+'</div>'+
 row('profile','個人資料',account.member?'小組標籤與靈修習慣':'登入後可填','pen')+
 row('news','更新公告','七日同行 · 新版導覽','journal')+
 '<h2>明天約定</h2>'+fine('完成靈修後，問問明天想在哪個時段再來。只在本頁示範，不會發通知。')+
 '<div class="two">'+toggle('ask:on','問我',ask)+toggle('ask:off','不問',!ask)+'</div>'+
 '<h2>閱讀方式</h2><div class="wrap">'+toggle('theme','夜間紙色',settings.night)+toggle('reduce','減少動態',reduced())+toggle('text','閱讀頁不放插圖',settings.text)+'</div>'+fine('開了「減少動態」，三種讀法都會直接打開文字頁。系統開啟減少動態時也一樣。')+
 '<div class="two">'+toggle('variant:B','B 經文章畫',settings.v==='B')+toggle('variant:A','A 立體書桌',settings.v==='A')+'</div>'+
 primary('back','回到剛才的畫面')+
 '<h2>試玩工具</h2>'+toggle('fail','模擬 AI 無法連線',settings.fail)+row('players','換旅人試玩','不同旅人的進度彼此分開','bag')+(who==='guest'?other('save','留下訪客試玩進度'):'')+other('welcome','回切換頁')+
 '<section class="separateReset">'+row('reset','重置進度','只清你在這支手機上的資料，會再確認一次','settings')+'</section>',keep)
}
function exitSettings(){
 if(!returnTo)return home()
 const restore=returnTo;returnTo=null;restore()
}
function settingsBack(){
 if(place==='confirmReset')return resetPage()
 if(place==='account'&&!viaSettings)return exitSettings()
 prefs()
}
const fields={
 age:['年齡層','國中以下','高中職','大專／大學','社青（25–35）','中年（35–50）','熟齡（50–65）','樂齡（65 以上）'],
 church:['教會所屬','大光教會','其他教會','尚未屬會'],
 district:['牧區','示範牧區','盼望牧區'],
 group:['小組','橄欖小組','晨光小組','青草地小組'],
 habit:['靈修習慣','穩定每天','斷續','新手摸索','想開始']
}
function profile(){
 if(!account.member)return show('profile','<h1>個人資料</h1><p>登入後可填寫小組等資料，每一欄都可以留白。</p>'+primary('login','登入')+other('back','回設定'))
 const data=profiles.get(who)||{}
 show('profile',kicker(E(s.name)+' · '+(account.member?'模擬登入':'訪客'))+'<h1>個人資料</h1>'+
 fine('每欄都可留白。試玩只用範例選項，重整後清除。小組名稱會顯示在首頁。')+
 Object.entries(fields).map(([id,[name,...options]])=>'<label>'+name+'<select id="field-'+id+'"><option value="">暫不選</option>'+options.map(t=>'<option'+(data[id]===t?' selected':'')+'>'+t+'</option>').join('')+'</select></label>'+(id==='district'?fine('日後若想找牧者聊聊，團隊會用這個欄位人工牽線。試玩不會送出資料。'):'')).join('')+primary('keepProfile','儲存試玩資料')+other('back','取消'))
}
function news(){
 show('news',kicker('七日同行 · 第八階段')+'<h1>更新公告</h1>'+landscape()+
 '<h2>從熟悉的地方出發</h2><p>章畫、快速翻頁和直接閱讀，都通往同一章。想補讀，從首頁打開月曆。</p><p>想再找一次新位置，回到首頁點「帶我走」。</p><p>右上角的「求助」隨時能用。'+(account.member?'有未讀回覆時會出現紅點。':'')+'</p>'+other('back','回設定'))
}
function resetPage(){
 show('reset','<h1>重置進度</h1>'+fine('只影響 '+guideName()+' 這位合成旅人，不改其他試玩版本。')+
 (account.member?'<h2>登入帳號</h2><p>登入後的進度會從雲端同步，為避免永久遺失，不能只重置進度。試玩不連接雲端。</p>'+other('help','打開求助'):
 row('askReset:progress','只重置靈修進度','清掉的進度找不回來。保留暱稱、性別、身上的衣服和成就。','book'))+
 row('askReset:all','全部重置',account.member?'只清本機資料，保留登入，帳號進度會再同步。':'清除角色、試玩進度和這位旅人的教學記號。','settings')+other('back','回設定'))
}
function confirmReset(all){
 if(!all&&account.member)return
 const desc=account.member?'會清掉你在這支手機上的進度、字體大小、明天約定，和看過帶路的記錄。帳號裡的進度不動，之後會再同步回來。':
  (all?'角色、進度、收藏、成就、字體大小、明天約定和帶路記錄都會清掉，找不回來。':'章節、收藏和等級會清掉，找不回來。暱稱、性別、身上的衣服和成就會留著。')+(who==='guest'?'手動留下的這份試玩存檔也會移除。':'')
 show('confirmReset','<h1>'+(all?'全部重置':'只重置靈修進度')+'？</h1><p>'+desc+'</p>'+fine('僅供模擬。重整頁面會重新載入原始合成範例。')+primary('back','取消，保留原狀')+button(all?'resetNow:all':'resetNow:progress','確認重置','other danger'))
}
function resetDemo(all){
 if(place!=='confirmReset'||(!all&&account.member))return
 if(all){marker('remove',who);appointments.delete(who);settings.size='md'}
 if(account.member){
  // Reuse the synthetic account as the synced copy. Discard only the local session.
  choose(who,day,official);welcome();return flash('已清除本機設定，模擬同步完成，仍保持登入。')
 }
 if(who==='guest')bookmark('forget')
 const replacement=fixture('guest')
 if(!all){
  replacement.s={...fresh(s.name,s.gender),body:s.body,items:[]}
  replacement.unlocks=clone(account.unlocks)
 }
 replacement.created=!all
 live.set(who,replacement);choose(who)
 if(all)setup()
 else home()
 flash('已重置這位旅人的試玩進度')
}
function signInGate(){
 cancelGuide();guiding=false
 viaSettings=settingsPages.has(place)
 if(!viaSettings){const from=place;returnTo=()=>from==='welcome'?welcome():from==='diary'?diary():home()}
 show('account',kicker('獨立實驗站')+'<h1>'+(account.member?'登出':'登入')+'</h1>'+
 (account.member?'<p>登出後回到訪客。這位旅人的進度只留在本頁，再次選擇同一旅人就能接續。</p>'+primary('signOut','確認登出'):
 '<p>選擇一位模擬帳號。帳號裡已有進度，就用帳號的，訪客進度另外留在這支手機；帳號裡還沒有進度，就從這支手機的進度接下去。</p>'+fine('兩個模擬帳號都已有進度。不連接真實帳號，不需輸入密碼。換人時清除未送出的草稿。')+primary('signIn:F','LINE 模擬登入 · 旅人 F')+other('signIn:E','Google 模擬登入 · 旅人 E'))+other('back','取消'))
}
function settingsAction(action){
 const [kind,v]=action.split(':')
 switch(kind){
 case 'profile':profile();break
 case 'keepProfile':
  if(!account.member||place!=='profile')return true
  profiles.set(who,Object.fromEntries(Object.keys(fields).map(k=>[k,$('#field-'+k).value])))
  prefs();flash('已保留在本頁');break
 case 'news':news();break
 case 'ask':appointments.set(who,{...appointment(),ask:v==='on'});prefs(true);break
 case 'changeTime':$('#tomorrowBox').innerHTML=tomorrowBox(true);break
 case 'when':case 'noAsk':{
  const ask=kind==='when',slot=times[+v]
  appointments.set(who,{ask,slot:ask?slot:''})
  $('#tomorrowBox').innerHTML=fine(ask?(slot==='不設定'?'今天先不設定。':'好，明天「'+slot+'」見。'):'已關閉。想再開啟，請到設定裡的「明天約定」。')
  break
 }
 case 'login':case 'logout':signInGate();break
 case 'signIn':if(place==='account'&&!account.member&&['E','F'].includes(v)){guestId=who;choose(v);welcome()}break
 case 'signOut':if(place==='account'&&account.member){choose(guestId);welcome()}break
 case 'reset':resetPage();break
 case 'askReset':confirmReset(v==='all');break
 case 'resetNow':resetDemo(v==='all');break
 default:return false
 }
 return true
}
