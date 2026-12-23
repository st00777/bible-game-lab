'use strict'
const settingsPages=new Set(['settings','profile','news','reset','confirmReset','account'])
const profiles=new Map(),seenMail=new Set()
let viaSettings=false,guestId='visitor'
const sampleMail=()=>account.member&&['C','E'].includes(who)
const unread=()=>sampleMail()&&!seenMail.has(who)
const groupLabel=()=>profiles.get(who)?.group?'<div class="kicker">'+E(profiles.get(who).group)+'</div>':''
const discardInputs=()=>{viaSettings=false}
function prefs(keep=false){
 show('settings','<h1>設定</h1>'+
 '<div class="idBlock">'+mentor()+'<span><b>'+E(s.name)+'</b><small>'+(account.member?'模擬登入':'訪客')+' · '+days()+' 天</small></span>'+
 button(account.member?'logout':'login',account.member?'登出':'登入','smallBtn')+'</div>'+
 row('profile','個人資料','小組標籤與靈修習慣','pen')+row('news','更新公告','七日同行 · 新版導覽','journal')+
 '<h2>字級</h2><div class="wrap">'+['sm','md','lg'].map((k,i)=>toggle('size:'+k,['小','中','大'][i],settings.size===k)).join('')+'</div><h2>閱讀方式</h2><div class="wrap">'+
 toggle('theme','夜間紙色',settings.night)+toggle('reduce','減少動態',reduced())+toggle('text','文字導讀',settings.text)+'</div>'+fine('開啟減少動態或系統減動時，三種入口都直接閱讀。')+
 '<div class="two">'+toggle('variant:B','B 經文章畫',settings.v==='B')+toggle('variant:A','A 立體書桌',settings.v==='A')+'</div>'+
 row('reset','重置進度','先查看範圍，再決定是否重置','settings')+primary('back','回到剛才的畫面')+
 '<h2>試玩工具</h2>'+toggle('fail','模擬 AI 無法連線',settings.fail)+row('players','換旅人試玩','不同旅人的進度彼此分開','bag')+(who==='guest'?other('save','留下訪客試玩進度'):'')+other('welcome','回切換頁'),keep)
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
 const data=profiles.get(who)||{}
 show('profile',kicker(E(s.name)+' · '+(account.member?'模擬登入':'訪客'))+'<h1>個人資料</h1>'+
 fine('每欄都可留白。試玩只用範例選項，重整後清除。小組名稱會顯示在首頁。')+
 Object.entries(fields).map(([id,[name,...options]])=>'<label>'+name+'<select id="field-'+id+'"><option value="">暫不選</option>'+options.map(t=>'<option'+(data[id]===t?' selected':'')+'>'+t+'</option>').join('')+'</select></label>').join('')+primary('keepProfile','儲存試玩資料')+other('back','取消'))
}
function news(){
 show('news',kicker('七日同行 · 第八階段')+'<h1>更新公告</h1>'+landscape()+
 '<h2>從熟悉的地方出發</h2><p>章畫、快速翻頁和直接閱讀，都通往同一章。想補讀，從首頁打開月曆。</p><p>想再找一次新位置，回到首頁點「帶我走」。</p><p>右上角的「求助」隨時能用。'+(account.member?'有未讀回覆時會出現紅點。':'')+'</p>'+other('back','回設定'))
}
function resetPage(){
 show('reset','<h1>重置進度</h1>'+fine('只影響 '+guideName()+' 這位合成旅人，不改其他試玩版本。')+
 (account.member?'<h2>登入帳號</h2><p>登入時不能只重置進度。需要協助，請按右上角「求助」。</p>':
 row('askReset:progress','只重置靈修進度','保留角色、個人設定和教學記號。','book'))+
 row('askReset:all','全部重置',account.member?'清除此機的教學記號與本頁設定，結束模擬登入。':'清除角色、試玩進度和這位旅人的教學記號。','settings')+other('back','回設定'))
}
function confirmReset(all){
 if(!all&&account.member)return
 const desc=account.member?'會登出並清除這位旅人的本機教學記號和本頁個人設定。再登入仍可看到帳號的進度。':
  '這次試玩的章節、裝備、成就和草稿將會清除。'+(who==='guest'?'手動留下的這份試玩存檔也會移除。':'')+(all?'角色和教學記號也會清除。':'角色和教學記號會保留。')
 show('confirmReset','<h1>'+(all?'全部重置':'只重置靈修進度')+'？</h1><p>'+desc+'</p>'+fine('僅供模擬。重整頁面會重新載入原始合成範例。')+primary('back','取消，保留原狀')+button(all?'resetNow:all':'resetNow:progress','確認重置','other danger'))
}
function resetDemo(all){
 if(place!=='confirmReset'||(!all&&account.member))return
 if(all){marker('remove',who);profiles.delete(who)}
 if(account.member){choose(guestId);welcome();return flash('已清除本機設定並登出')}
 if(who==='guest')bookmark('forget')
 const replacement=fixture('guest')
 if(!all)replacement.s=fresh(s.name,s.gender)
 replacement.created=!all
 live.set(who,replacement);choose(who)
 if(all)setup()
 else home()
 flash('已重置這位旅人的試玩進度')
}
function signInGate(){
 cancelGuide();guiding=false
 viaSettings=place==='settings'
 if(!viaSettings){const from=place;returnTo=()=>from==='welcome'?welcome():home()}
 show('account',kicker('獨立實驗站')+'<h1>'+(account.member?'登出':'登入')+'</h1>'+
 (account.member?'<p>登出後回到訪客。這位旅人的進度只留在本頁，再次選擇同一旅人就能接續。</p>'+primary('signOut','確認登出'):
 '<p>選擇一位模擬帳號。訪客進度分開保留，不會合併。</p>'+fine('不連接真實帳號，不需輸入密碼。換人時清除未送出的草稿。')+primary('signIn:F','LINE 模擬登入 · 旅人 F')+other('signIn:E','Google 模擬登入 · 旅人 E'))+other('back','取消'))
}
function settingsAction(action){
 const [kind,v]=action.split(':')
 switch(kind){
 case 'profile':profile();break
 case 'keepProfile':
  profiles.set(who,Object.fromEntries(Object.keys(fields).map(k=>[k,$('#field-'+k).value])))
  prefs();flash('已保留在本頁');break
 case 'news':news();break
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
