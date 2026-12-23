'use strict'
const $=(sel,scope=document)=>scope.querySelector(sel),root=$('#app'),bar=$('#bar'),modal={open:false}
const E=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button=(a,t,cls='',attr='')=>'<button type="button" data-do="'+E(a)+'" class="'+cls+'" '+attr+'>'+t+'</button>'
const toggle=(a,t,on)=>button(a,t,'opt','aria-pressed="'+on+'"')
const icon=(a,t,id,cls='')=>button(a,ic(id,21),'round '+cls,'aria-label="'+t+'"')
const primary=(a,t,disabled=false)=>button(a,t,'primary',disabled?'disabled':'')
const other=(a,t)=>button(a,t,'other')
const fine=t=>'<div class="fine">'+t+'</div>'
const kicker=t=>'<div class="kicker">'+t+'</div>'
const row=(a,t,d,id)=>button(a,ic(id,23)+'<span>'+t+'<small>'+d+'</small></span>'+ic('chevron',18),'row')
const verse=d=>'<blockquote class="verse">'+E(displayVerse(d))+'<cite>'+E(d.verseRef)+'</cite></blockquote>'
const steps=i=>'<ol class="steps">'+['閱讀','回應','默想','收藏'].map((t,j)=>'<li '+(i===j?'aria-current="step"':'')+'>'+t+'</li>').join('')+'</ol>'
const navigation=()=>''
function flash(msg){
 clearTimeout(toastTimer);$('#toast').textContent=msg
 toastTimer=setTimeout(()=>$('#toast').textContent='',2600)
}
function reflect(){
 const d=copy()
 show('reflect',steps(2)+kicker(c.label)+'<h1>'+E(d.reflectionTitle)+'</h1><p class="lines">'+E(d.reflection)+'</p>'+
 '<label for="note">我的默想（選填）</label><textarea id="note" placeholder="試玩請用虛構文字" rows="5" autocomplete="off" spellcheck="false" autocorrect="off">'+E(run.note)+'</textarea>'+
 fine('只在本頁模擬，不會傳送給 AI。'+(account.member?'領取後可在這次試玩的日記點開，重整即清除。':'訪客不保留默想原文。'))+
 button('example','用一段虛構範例試試','link',run.note?'hidden':'')+
 primary('submit',run.note?.trim()?'看 AI 陪伴範例':'不寫默想，直接完成')+other('response','回看剛才的回應'))
 $('#note').oninput=e=>{
  run.note=e.target.value;delete run.responded
  $('[data-do="example"]').hidden=!!run.note
  $('[data-do="submit"]').textContent=run.note.trim()?'看 AI 陪伴範例':'不寫默想，直接完成'
 }
}
function submit(){
 if(!run.note?.trim())return show('skipNote',steps(2)+'<h1>今天就到這裡？</h1><p>直接完成會收到這一章的基本收藏。寫下默想會多收到一件。想寫的話，領取前都可以回到默想。</p>'+primary('claim','直接完成，領取收藏')+other('reflect','回去寫默想'))
 run.responded=true;run.fail=settings.fail
 run.reply=settings.fail?'謝謝你願意把心裡的話帶到神面前。祂看見了。':(lesson().companion||'可以帶著剛剛那一個念頭，再安靜讀一次今天的金句。')
 show('reply',steps(2)+kicker(c.label)+'<h1>留在心裡的一句話</h1>'+revisit()+'<section class="focus"><b>'+ (settings.fail?'無法連線時的回應範例':'AI 陪伴 · 模擬')+'</b><p>'+E(run.reply)+'</p></section>'+fine('這是預寫範例，沒有傳出或分析你的文字。')+primary('claim','完成靈修，領取收藏')+other('reflect','回到默想'))
}

// 只在這本試讀本校正原舊稿的標點，不能改到共用目錄和玩家已有的裝備。
function displayVerse(d){
 return key==='ROM12'?d.verse.replace('所以弟兄們','所以，弟兄們'):d.verse
}
function displayedItem(item){
 if(key==='NUM26'&&item.name===c.d.bonusItem.name)return '「雖是這樣，還要拈鬮分地。他們要按著祖宗各支派的名字承受為業。」'
 if(key==='ROM12'&&item.name===c.d.baseItem.name)return displayVerse(c.d)
 return itemText(item)
}
