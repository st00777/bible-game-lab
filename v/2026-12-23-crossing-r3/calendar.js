'use strict'
// Gregorian dates are keys, not timestamps. The schedule and actual completion
// days remain separate. Only the explicit lab controls change the demo clock.
const monthKeys=[...new Set(Object.keys(SCHEDULE).map(k=>k.slice(0,7)))].sort()
const monthLabel=m=>m.slice(0,4)+' 年 '+Number(m.slice(5))+' 月'
const compactDate=at=>Number(at.slice(5,7))+'/'+Number(at.slice(8))
const dateOf=(at,i)=>new Date(Date.parse(at+'T00:00:00Z')+i*86400000).toISOString().slice(0,10)
const calendarIcon='<svg class="ico" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 10h18m-14 5 3 3 6-5"/></svg>'
function recentDays(){
 const completed=new Set(Object.values(s.completed))
 return '<ol class="recent" aria-label="最近七天的完成紀錄">'+Array.from({length:7},(_,i)=>{
  const at=dateOf(date(),i-6),done=completed.has(at)
  return '<li class="'+(done?'lit':'')+'"'+(i===6?' aria-current="date"':'')+'><time datetime="'+at+'" aria-label="'+compactDate(at)+(i===6?' 今天':'')+(done?' 已完成':'')+'">'+Number(at.slice(8))+'</time>'+(done?ic('check',14):'<i></i>')+'</li>'
 }).join('')+'</ol>'
}
function dayInfo(at){
 const all=getScheduleChapters(at),keys=all.filter(k=>getChapter(k)).map(chapterKey)
 const count=keys.filter(k=>s.completed[k]).length
 const state=!all.length?'無排程':!keys.length?'準備中':count===keys.length?'已完成':count?'部分完成':'可閱讀'
 return {keys,state,count}
}
let calendarDate
function calendar(at=date(),focus=''){
 calendarDate=at
 const month=at.slice(0,7),index=monthKeys.indexOf(month)
 const y=+month.slice(0,4),m=+month.slice(5)-1
 const start=new Date(y,m,1).getDay(),daysInMonth=new Date(y,m+1,0).getDate()
 const weekdays='日一二三四五六'
 const cells=Array.from({length:daysInMonth},(_,i)=>{
  const ds=calDateStr(y,m,i+1),{keys,state,count}=dayInfo(ds)
  const status=count===0?'':count===keys.length?'complete':'part'
  const chapter=keys.length>=2?'合併日':keys.length?label(keys[0]):state==='準備中'?'🔜':''
  const badge=keys.length>=2&&count<keys.length?'<em>'+count+'/'+keys.length+'</em>':''
  const a11y=compactDate(ds)+' 週'+weekdays[(i+start)%7]+' '+keys.map(label).join('、')+' '+state
  return button('pickDate:'+ds,'<b>'+(i+1)+'</b><small>'+chapter+'</small>'+badge+(status==='complete'?ic('check',13):'<i></i>'),'calCell '+status+(!keys.length?' empty':''),'aria-label="'+a11y+'" aria-pressed="'+(ds===at)+'"'+(ds===date()?' aria-current="date"':''))
 }).join('')
 const {keys,state,count}=dayInfo(at)
 const direction=at<date()?'補讀':at>date()?'提前靈修':'開始靈修'
 const next=keys.find(k=>!s.completed[k])||keys[0]
 c=get(next)||get(chosen)||c
 const info=keys.length?keys.map(k=>row('calendarRead:'+k,full(k),s.completed[k]?'已完成 · 重新閱讀':direction,'book')).join(''):fine(state==='無排程'?'這天沒有讀經進度。':'這天的內容仍在準備中。')
 const title=compactDate(at)+'（'+weekdays[(start+(+at.slice(8))-1)%7]+'）'+(at===date()?' 今天':'')+(keys.length>1?' · 合併日 '+count+'/'+keys.length:'')
 const arrow=(offset,title,disabled)=>button('month:'+offset,ic(offset<0?'left':'chevron',21),'round','aria-label="'+title+'"'+(disabled?' disabled':''))
 show('calendar','<div class="monthHead"><h1>月曆與補讀</h1>'+button('calToday','回今天','smallBtn')+'</div>'+
 '<div class="calendarPane"><section><div class="monthNav">'+arrow(-1,'上個月',index<=0)+
 '<select aria-label="選擇年月" id="monthPick">'+monthKeys.map(k=>'<option value="'+k+'"'+(k===month?' selected':'')+'>'+monthLabel(k)+'</option>').join('')+'</select>'+arrow(1,'下個月',index>=monthKeys.length-1)+'</div>'+
 '<div class="dateGrid">'+[...weekdays].map(x=>'<span>'+x+'</span>').join('')+'<i aria-hidden="true"></i>'.repeat(start)+cells+'</div>'+
 '<div class="calendarLegend"><span>✓ 完成</span><span>◐ 部分完成</span><span>○ 今天</span></div></section>'+
 '<section class="calendarInfo"><h2 aria-live="polite">'+title+'</h2>'+info+
 fine('依教會排程選章。完成會記在試玩當天（'+compactDate(date())+'），選日期不會換日。')+other('home','回首頁')+'</section></div>',!!focus)
 const picker=$('#monthPick')
 picker.onchange=()=>calendar(picker.value+'-01','monthPick')
 if(focus){
  const control=focus==='monthPick'?picker:$('[data-do="'+focus+'"]')
  ;(control&&!control.disabled?control:picker).focus({preventScroll:true})
 }
}
function shiftMonth(dir){
 const month=monthKeys[monthKeys.indexOf(calendarDate.slice(0,7))+dir]
 if(month)calendar(month+'-01','month:'+dir)
}
function fromCalendar(k){
 if(!calendarDate||!dayInfo(calendarDate).keys.includes(k))return
 enter(k,'read',calendarDate)
}
