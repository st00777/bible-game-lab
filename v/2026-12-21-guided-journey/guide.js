'use strict'
// Only the preview state is switched. Exiting practice restores the previous trial.
const lessons={
 today:['首次靈修','rock','從讀經到完成'],
 art:['章畫探索','bronze','在畫裡找線索'],
 reward:['首次領裝備','offer','從默想頁開始'],
 gear:['換裝','water','用七天的行囊練習'],
 people:['人物冊','blessing','回到相遇那天'],
 path:['旅程回顧','hero','翻回上一站']
}
let practiceState=null,sessionLesson='',guideOn=false,guidedResult='',gearIndex=-1
const doneLessons=new Set()
function intro(){
 if(practiceState)return endPractice(true)
 sheet('旅人帶路','<div class="atlasCover">'+image('hero')+'<strong>選一段，動手試試。</strong></div>'+
 fine('每次練習都有自己的試玩進度。離開練習，就回到原來的旅程。')+
 '<div class="atlas">'+Object.entries(lessons).map(([k,[t,a,sub]])=>button('practice:'+k,image(a)+'<span><b>'+t+'</b><small>'+sub+'</small></span>'+(doneLessons.has(k)?'<i aria-label="已練習">✓</i>':''))).join('')+'</div>'+
 other('dismiss','略過全部教學'),'intro')
}
function resetLesson(key){
 sessionLesson=key;guideOn=true;guidedResult='';gearIndex=-1
}
function practice(key){
 if(!Object.hasOwn(lessons,key))return
 if(practiceState)endPractice(false)
 practiceState={s,startDate,chosen,c,run,guideOn,sessionLesson,guidedResult,gearIndex}
 startDate=findScheduleDate('NUM20');chosen='NUM20';c=null;run={}
 s=simulate(['gear','people','path'].includes(key)?'7':'first')
 resetLesson(key);home()
 if(key==='reward'){
  c=get('NUM20');run=s.drafts[c.n]={}
  const ticket=epoch
  loadContent(c.n).then(()=>{if(ticket===epoch&&practiceState)reflect()}).catch(()=>{if(ticket===epoch)sheet('練習載入失敗',other('exitPractice','回到原旅程'),'retryLesson')})
 }
 queueCoach()
}
function endPractice(index){
 if(practiceState){
  ;({s,startDate,chosen,c,run,guideOn,sessionLesson,guidedResult,gearIndex}=practiceState)
  practiceState=null
 }
 guideOn=false;sessionLesson='';guidedResult=''
 home();if(index)intro()
 queueCoach()
}
function skipGuide(){
 if(practiceState)return endPractice(false)
 guideOn=false;sessionLesson='';guidedResult=''
 if(route.at(-1)==='intro')closeSheet()
 queueCoach()
}
function launchGuide(){
 const key=query.get('guide')
 if(key==='index')return intro()
 if(Object.hasOwn(lessons,key))return practice(key)
 if(key==='on'||(key!=='off'&&s.id==='first'))resetLesson('today')
 queueCoach()
}
// Coordinates refer to the complete 3:2 painting, never the cropped home view.
const observations={
 NUM20:[[64,52,'水流','水從磐石旁流下。讀這一章時，留意神吩咐摩西怎麼做。'],[32,24,'遠山','越過水邊的人群，往遠山看。這一章的開頭和結尾，百姓分別與誰告別？']],
 NUM21:[[54,22,'杆上的銅蛇','順著旅人的目光往上看。讀到這段時，留意被蛇咬的人要做什麼。'],[83,62,'山路上的人','有人停下，有人抬頭。走到這裡以前，百姓向摩西說了什麼？']],
 NUM9:[[69,35,'雲彩','抬頭看看雲彩。進入閱讀後，可以對照雲彩停住和收上去的景象。'],[71,70,'帳幕','營地還安靜地留在原處。這一章裡，百姓怎麼知道何時起行？']],
 NUM26:[[74,59,'名冊','看看手中的長卷。這次數點的人數，後來用在什麼地方？'],[27,42,'帳棚','看看帳棚之間的人群。讀名單時，留意利未人是怎麼數點的。'],[56,31,'遠處的人','從長卷望向遠處的人群。這次數點的人，和上一次有什麼不同？']]
}
function enlarge(p){
 const points=observations[p.n]||[],info=pictureInfo(p)
 const marks=points.map(([x,y,t],i)=>button('spot:'+i,'<span>'+(i+1)+'</span>','point','aria-label="觀察 '+(i+1)+'，'+t+'" aria-pressed="false" style="left:'+x+'%;top:'+y+'%"')).join('')
 sheet(p.label,'<div class="artFull">'+painting(p)+marks+'</div>'+
 '<div class="find" aria-live="polite"><h3>'+E(p.name)+'</h3><p>'+E(info[3])+'</p></div>'+
 (symbolic(p)?fine('這幅畫是旅途意象。'):'')+primary('paintRead:'+p.n,'讀'+p.label),'painting:'+p.n)
}
function reveal(i){
 const k=route.at(-1).split(':')[1], [,,t,txt]=observations[k][i]
 modal.querySelectorAll('.point').forEach((el,n)=>el.setAttribute('aria-pressed',i===n))
 $('.find',modal).innerHTML=heading((i+1)+' · '+t)+'<p>'+txt+'</p>'
}
