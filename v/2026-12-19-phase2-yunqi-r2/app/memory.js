// Memories are opt-in references to public passages. Private notes never enter these cards.
const moments={
 6:['保護','光照','平安'],
 9:['安營','起行','夜間如火'],
 10:['營地的號聲','隊伍中的人','尋找安歇'],
 13:['兩人抬的果串','堅固的城牆','兩種判斷']
}
const setting={
 6:'在西奈，你站在百姓中。祭司舉起雙手，說出神吩咐他給全會眾的祝福。',
 9:'傍晚，你和家人在帳棚前等候。雲彩停住，全營就留下；雲彩收起，全營才動身。',
 10:'帳幕上的雲彩收起了。你跟著各營離開西奈。走了三天，約櫃為什麼走在前頭？',
 13:'探子四十天後回到營裡。你聽他們講同一片土地，卻聽見兩種不同的判斷。'
}
const carryText={
 9:'上一次，祭司為百姓祝福。如今安營或起行，這群人都要一起等候。',
 10:'先前，雲彩指示何時起行。這一次，約櫃在他們前頭為他們尋找安歇。',
 13:'上一次，約櫃在隊伍前頭。如今探子先去看過那地，回來向眾人報告。'
}
const marked=n=>n===6?s.blessing:s.marks[n]?.spot
const hasMark=n=>Number.isInteger(marked(n))&&!!moments[n][marked(n)]
function echoRow(){
 const prev={9:6,10:9,13:10}[c.n]
 if(!prev||(!hasMark(prev)&&!s.done[prev]))return ''
 const phrase=hasMark(prev)?('我留下的「'+moments[prev][marked(prev)]+'」'):get(prev).short
 return button('echo:'+prev,badge(prev,'tiny')+'<span>民 '+prev+'　'+phrase+'</span>'+ic('chevron',15),'echoRow','aria-label="回望民數記第 '+prev+' 章，'+phrase+'"')
}
function keepMoment(i){
 if(c.n===6||!c.spots[i])return
 const unset=marked(c.n)===i
 if(!save(o=>{if(unset)delete o.marks[c.n];else o.marks[c.n]={spot:i,at:Date.now()}}))return
 refreshStory();if(!unset)Music.play('mark')
 flash(unset?'已移除留景':'已留在手記　'+moments[c.n][i])
}
function refreshStory(){
 if(place!=='read')return
 $('#verses').innerHTML=verses();$('#body').innerHTML=chapterBody()
 $('#linkBack').innerHTML=echoRow()
 paint()
}
function keepControl(){
 if(c.n===6||siteIndex<0)return ''
 const saved=marked(c.n)===siteIndex
 return button('mark:'+siteIndex,ic(saved?'check':'pin',16)+(saved?'已留在手記 · 移除':'留下「'+moments[c.n][siteIndex]+'」'),'markMoment','aria-pressed="'+saved+'"')
}
function memoryTrail(){
 const row=chapters.filter(a=>hasMark(a.n)).map(a=>button('thread:'+a.n,badge(a.n,'tiny')+'<span><small>民 '+a.n+'</small>'+moments[a.n][marked(a.n)]+'</span>'+ic('chevron',16),'threadRow')).join('')
 return row?'<section class="threads"><h3>'+escapeText(s.name)+' 留下的幾頁</h3>'+row+'</section>':''
}
function openMemory(n,back=''){
 const a=get(n);if(!a||(!s.done[n]&&!hasMark(n)))return
 const idx=marked(n),chosen=hasMark(n)
 const text=n===6&&chosen?a.verse[idx]:a.verse.join('')
 const ref=n===6&&chosen?'6:'+(24+idx):a.ref
 const details=chosen&&n!==6?'<p>'+a.spots[idx][5]+'</p>':''
 const near=!back&&carryText[c.n]?'<p class="connection">'+carryText[c.n]+'</p>':''
 openSheet(a.treasure,'<div class="keepsake"><img class="banner" alt="" src="'+asset(a.art)+'">'+badge(n)+'</div><p class="summary">'+(chosen?'我留下的「'+moments[n][idx]+'」':a.name)+'</p><blockquote>'+text+'</blockquote><p class="ref">民數記 '+ref+'</p>'+details+near+
 (back?button(back,'翻回手記','solid full'):button('dismiss','回到第 '+c.n+' 章','solid full')),'echo',back)
}
// Local presentation only. No note, identity or inference call is constructed.
function replySample(n){
 const a=get(n);if(s.shared||!a)return
 const prompt={6:'試著把「你」讀給心裡想起的人聽。',9:'慢慢讀一次「安營」和「起行」。此刻，你想在哪個詞停一停？',10:'把這趟路的末尾再讀一遍。你所盼望的安歇是什麼模樣？',13:'此刻你能看見的，和你還不確定的，各是什麼？'}
 openSheet('默想回覆示例','<p class="muted">這是預寫的版面示例。沒有送出你的文字，也沒有呼叫 AI。</p><blockquote>'+prompt[n]+'</blockquote><p class="ref">回到民數記 '+a.ref+'</p>'+button('notes:'+n,'回到我的手記','solid full'),'demo','notes:'+n)
}

function chapterAnchor(){
 const p={9:6,10:9,13:10}[c.n]
 if(p&&hasMark(p))return button('echo:'+p,ic('journal',16)+c.scene+'　·　'+moments[p][marked(p)]+ic('chevron',13),'glass past','aria-label="在'+c.scene+'翻看我在第 '+p+' 章留下的'+moments[p][marked(p)]+'"')
 return '<span>'+ic('compass',18)+c.scene+'</span>'
}

