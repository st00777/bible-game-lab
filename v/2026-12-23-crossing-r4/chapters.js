'use strict'
// Text and interaction design are independent of the artwork inventory.
const methods={
 "EXO14": [
  "過海的次序",
  "等候的時候，也可以把那一句還說不清的話留在神面前。"
 ],
 "LEV19": [
  "田地圖解",
  "也許可以從今天的一個小地方，想想誰需要一點空間。"
 ],
 "NUM9": [
  "安營與起行",
  "還不知道下一步的時候，可以先看看今天能安頓什麼。"
 ],
 "NUM20": [
  "前後對讀",
  "有些事想起來還是難受。若願意，今天先停在水流出來的那一刻。"
 ],
 "NUM21": [
  "行程圖",
  "今天只需要留意一個讓你願意抬頭的片刻。"
 ],
 "NUM26": [
  "名冊與分地",
  "這一頁密密的名字裡，哪一個讓你想停一下？"
 ],
 "ROM11": [
  "橄欖樹比喻",
  "在羅馬書 11:18 這句話前，停一停。「不是你托著根，乃是根托著你」"
 ],
 "ROM12": [
  "書信脈絡",
  "這封信把眼光帶回日常。今天，身邊哪件小事值得再看一眼？"
 ],
 "COL3": [
  "三格生活漫畫",
  "門口那一刻，想說的話可以慢慢整理。今天先留在這裡也好。"
 ],
 "PHM1": [
  "書信人物"
 ],
 "GEN37": [
  "歷史敘事"
 ],
 "NUM19": [
  "禮儀"
 ],
 "NUM18": [
  "職分"
 ]
}
const chapters=Object.fromEntries(Object.entries(ART.chapters).map(([k,v])=>[k,[v.plate,v.title,v.alt,v.look,...(methods[k]||['旅途意象'])]]))
const roster=[['呂便',43730,7],['西緬',22200,14],['迦得',40500,18],['猶大',76500,22],['以薩迦',64300,25],['西布倫',60500,27],['瑪拿西',52700,34],['以法蓮',32500,37],['便雅憫',45600,41],['但',64400,43],['亞設',53400,47],['拿弗他利',45400,50]]
function sequence(entries){
 return '<ol class="sequence">'+entries.map(([ref,t])=>'<li><b>'+ref+'</b><div>'+t+'</div></li>').join('')+'</ol>'
}
function visual(k){
 const image=(url,alt)=>settings.text?'':picture(url,alt,'wide',true)
 switch(k){
 case 'EXO14':return '<h3>兩句話，中間隔著什麼？</h3>'+sequence([['13–14 節','摩西安慰害怕的百姓。'],['15–16 節','神讓摩西吩咐百姓前行。'],['21–22 節','摩西向海伸杖，耶和華用大東風使海水退去，百姓走過乾地。']])+'<p>試著分辨說話的人，再看路在什麼時候出現。</p>'
 case 'LEV19':return '<h3>收成留在哪裡？</h3>'+(!settings.text?'<div class="wheat" role="img" aria-label="田地示意。中間已收割，一角還留有莊稼。"><span>已收割</span><b>留下的田角</b></div>':'')+sequence([['9–10 節','田角不割盡，落下的也留下。貧窮人和寄居者可以拾取。'],['18 節','說到「愛人如己」。'],['33–34 節','對同居的外人，也說「愛他如己」。']])+fine('田角為示意，經文沒有指定圖中的面積。')
 case 'NUM9':return '<h3>同一片雲，兩種時候</h3>'+
  (!settings.text?'<div id="sky" class="cloudPair" aria-hidden="true">'+image(BASE+'img/reader/num9-cloud-camp.webp','')+image(BASE+'art/march.webp','')+image(BASE+'img/reader/num9-cloud-pillar.webp','')+'</div>':'')+
  '<div class="two">'+toggle('cloud:0','停住',true)+toggle('cloud:1','升起',false)+'</div><p id="cloudText" role="status">雲彩停在帳幕上，百姓在原地安營。</p>'+fine('民 9:15–23　停留有時只有一夜，有時長達一年。')
 case 'NUM20':return '<h3>把三個片刻放在一起</h3>'+sequence([['8 節 · 吩咐','拿杖，召集會眾，向磐石說話。'],['11 節 · 發生','摩西用杖擊打兩次，水流出來。'],['12 節 · 隨後','耶和華對摩西和亞倫說「因為你們不信我，不在以色列人眼前尊我為聖」，他們不能領會眾進入那地。']])+fine('錯在哪個動作，歷來理解不同，這裡不下結論。')
 case 'NUM21':return '<h3>沿著路線讀</h3>'+sequence([['4–9 節　繞道','從何珥山往紅海的路走，繞過以東。百姓發怨言，耶和華使火蛇進入百姓中間，死了許多人。百姓認罪，摩西為他們禱告，又照神的吩咐舉起銅蛇。被咬的人一望這銅蛇，就活了。'],['10–13 節　安營','經阿伯、以耶亞巴琳和撒烈谷，來到亞嫩河一帶。'],['16–20 節　再啟程','在比珥唱起井歌，往瑪他拿、拿哈列、巴末和毗斯迦去。']])+fine('行程按經節排列，距離與方位不按比例。')
 case 'NUM26':return '<h3>601,730 人，然後呢？</h3><p>先數二十歲以上能出戰的人。人數影響各支派所得的分量；分地也要拈鬮。兩件事都寫在 52–56 節。</p><details><summary>看十二支派人數與節次</summary><ol class="roll">'+roster.map(([name,n,v])=>'<li><span>'+name+'</span><b>'+n.toLocaleString('en-US')+'</b><small>第 '+v+' 節</small><i style="width:'+n/765+'%"></i></li>').join('')+'</ol></details>'+fine('57–62 節另計利未人。23,000 人的起算年齡和這張表不同，沒有加進上面的總數。')
 case 'ROM11':return '<h3>樹根和枝子</h3>'+(!settings.text?'<svg class="tree" viewBox="0 0 320 126" aria-hidden="true"><path d="M96 110Q155 110 158 73Q145 45 88 36M44 16Q84 55 121 41M159 74Q203 49 214 21M159 74Q175 114 234 113M158 73V119" fill="none" stroke="#a77840" stroke-width="8"/><path d="M188 53Q239 57 276 22" fill="none" stroke="#579782" stroke-width="8"/><g fill="#76904c"><ellipse cx="85" cy="24" rx="10" ry="23" transform="rotate(-24 85 24)"/><ellipse cx="73" cy="47" rx="24" ry="8" transform="rotate(-22 73 47)"/><ellipse cx="231" cy="19" rx="24" ry="9" transform="rotate(-38 231 19)"/></g><path stroke="#d89b40" stroke-width="4" d="m177 42 18 22m-11-26 17 22"/></svg>':'')+sequence([['根','先讀 16–18 節。接上去的枝子，也從根得到養分。'],['枝','再讀 19–24 節。保羅提醒外邦信徒不要自高。23 節也說到原來的枝子「若不是長久不信」，神能把他們重新接上。']])
 case 'ROM12':return '<h3>讀到「所以」，往前翻一下</h3>'+sequence([['11:30–36','前一章先談神的憐恤，接著讚嘆祂的智慧。'],['12:1–2','保羅從這裡談到獻上自己與心意更新。']])+image('../2026-12-20-phase4-reading/art/letter.webp','三個並列意象，分工、待客、給水')+fine('3–8 節分工，13 節款待客人，20 節給仇敵吃喝。')
 case 'COL3':return '<h3>如果這封信來到我家</h3>'+fine('現代情境改編，對照 12–15 節。')+['早上，跟家人的話還沒說完，就背著包出了門。','白天，在辦公室對同事客氣，也傳訊息鼓勵朋友。','夜裡回家，廚房還亮著燈。背包還沒放下。'].map((line,i)=>'<figure>'+image(fileOf('home-'+i),line)+'<figcaption>'+line+'</figcaption></figure>').join('')
 case 'PHM1':return sequence([['保羅','在信中代人請求。'],['腓利門','收到這封信的人之一。'],['阿尼西謀','保羅請腓利門接納的人。']])
 default:return ''
 }
}
const loadedBooks=new Map()
function attach(list){
 for(const d of list){
  const item=getChapter(d.chapter)
  if(!item||item.verse!==d.verse||item.verseRef!==d.verseRef)continue
  // The shared, immutable book predates dev #267. Apply the corrected guide
  // wording only to this version. No player text or quoted verse is changed.
  if(d.chapter==='COL4'){
   const line=d.guide.outline.find(x=>x.nodes==='7-18節')
   if(line)line.text='結語——推基古、阿尼西謀同去報信；馬可、路加等同工問安，最後親筆署名'
  }
  if(d.chapter==='LEV19'){
   d.guide.focus=d.guide.focus.replace('第18節對鄰舍說愛人如己','第18節說愛人如己')
   d.scene=d.scene.replace('一次對鄰舍','一次在第18節')
   d.q=d.q.replace('第18節說愛鄰舍如己','第18節說「愛人如己」')
  }
  Object.assign(item,d)
 }
}
function loadContent(p){
 const book=p.book.key
 if(!loadedBooks.has(book))loadedBooks.set(book,new Promise((resolve,reject)=>{
  const tag=document.createElement('script')
  tag.fetchPriority='high'
  tag.src='../2026-12-22-journey-notes/books/'+book+'.js'
  tag.onload=resolve;tag.onerror=()=>{loadedBooks.delete(book);tag.remove();reject(Error(book))}
  document.head.append(tag)
 }))
 return loadedBooks.get(book)
}
function read(){
 const p=c
 activate('read')
 const token=epoch
 root.innerHTML='<article class="page reading" id="host">'+steps(0)+kicker(p.label)+'<h1>'+E(p.name)+'</h1>'+(run.calendar?fine('月曆 · '+compactDate(run.calendar)+' 排程　'+(s.completed[p.n]?'重讀':run.calendar<date()?'補讀':run.calendar>date()?'提前靈修':'今天')):'')+verse(p.d)+
 '<div class="readmark"><a class="link" data-do="external" href="'+E(BIBLE_LINKS[p.d.chapter])+'" target="_blank" rel="noopener noreferrer">讀整章 '+ic('external',17)+'</a>'+
 button('mark',run.read?'已記下閱讀':'我已讀完整章','smallBtn',run.read?'disabled':'')+'</div><div id="readingNote" role="status"></div>'+
 (s.completed[p.n]?fine('完成於 '+s.completed[p.n]+'　這次可以自由重讀。'):'')+
 '<section id="background"></section><section id="guide">'+fine('導讀載入中…')+'</section></article>'
 cue()
 const bundle=loadContent(p)
 const view=visual(p.n)
 const imagined=['EXO14','NUM9','NUM20','NUM21','NUM26','ROM11','ROM12','COL3'].includes(p.n)&&!settings.text
 $('#background').innerHTML=(view?'<section class="study">'+kicker(chapters[p.n][4])+((!settings.text&&['EXO14','NUM20','NUM21','NUM26','ROM11'].includes(p.n))?'<div class="land insetArt">'+painting(p)+'</div>':'')+view+(imagined?fine(artNote):'')+'</section>':'')
 const failed=()=>{if(token===epoch)$('#guide').innerHTML=fine('導讀尚未載入。你可以繼續讀金句或開啟整章。')+primary('readnow','重試導讀')+other('home','回首頁')}
 const timer=setTimeout(failed,9000)
 bundle.then(()=>{
  clearTimeout(timer)
  if(token!==epoch)return
  const g=p.d.guide
  if(!g)return failed()
  const section=(name,content)=>'<details><summary>'+name+'</summary>'+content+'</details>'
  const hard=Array.isArray(g.hard)?g.hard:g.hard?[g.hard]:[]
  const outline=g.outline||[]
  $('#guide').innerHTML='<h2>這一章的背景</h2><p>'+E(g.intro)+'</p><div class="focus"><b>今天看這裡</b><p>'+E(g.focus)+'</p></div>'+
   (outline.length?section('按段落讀 · '+outline.length+' 段',sequence(outline.map(i=>[i.nodes,i.text]))):'')+
   (hard.length?section('難處說明 · '+hard.length+' 則',hard.map(t=>'<p>'+E(t)+'</p>').join('')):'')+
   fine('金句取自《新標點和合本（神版）》。整章連到 Bible.com。')+
   (s.completed[p.n]?primary('story:'+p.n,'回顧這一章')+other('home','回首頁'):primary('question',run.confirmed&&run.choice?'回看已確認的回應':interactKind(p.d)==='none'?'走進今日情境':'走進經文互動')+other('home','先停在這裡'))+
   (run.calendar?other('calendarBack:'+run.calendar,'回到月曆 · '+compactDate(run.calendar)):'')+
   (s.completed[p.n]?'':'<details><summary>今天的心情（選填）</summary><div class="wrap">'+['今天還不錯','想要一點力量','想被陪一下','想被看見','想安靜一下','先不說'].map((m,i)=>toggle('feel:'+i,m,run.mood===i)).join('')+'</div>'+fine('只在這次閱讀中使用。先不說就不記錄。')+'</details>')
 }).catch(failed)
}
function question(){
 if(s.completed[c.n])return story(c.n)
 if(run.confirmed&&hasResponse())return response()
 run.confirmed=false
 const d=c.d
 if(interactKind(d)!=='none')return interact()
 show('question',steps(1)+kicker(c.label)+'<h1>今日情境</h1><p>'+E(d.scene)+'</p><h2>'+E(d.q)+'</h2>'+
 '<div class="options">'+d.choices.map(x=>button('choice:'+x.k,'<b>'+x.k+'</b><span>'+E(x.text)+'</span>','answer','aria-pressed="'+(run.choice===x.k)+'"')).join('')+'</div>'+
 fine('確認前可以改選。確認後，這一次就先定下來。')+primary('confirm','確認選擇',!run.choice)+other('readnow','回看經文'))
}
function interact(keep=false){
 const d=c.d,it=d.interact,layout=interactLayout(d),order=layout.kind==='order',seq=run.seq??=[],pairs=run.pairs??=[]
 const body=order?layout.items.map((t,i)=>button('sort:'+i,'<b>'+(seq.includes(i)?seq.indexOf(i)+1:'·')+'</b>'+E(t.text),'answer','aria-pressed="'+seq.includes(i)+'"')).join(''):
 '<div class="two">'+layout.left.map((l,i)=>{
  const r=layout.right[i],x=pairs.findIndex(z=>z[0]===l.id),y=pairs.findIndex(z=>z[1]===r.id)
  return toggle('left:'+l.id,(x<0?'':(x+1)+' · ')+E(l.text),run.left===l.id||x>=0)+toggle('right:'+r.id,(y<0?'':(y+1)+' · ')+E(r.text),y>=0)
 }).join('')+'</div>'
 const ready=order?seq.length===layout.items.length:pairs.length===layout.pairs.length
 show('interact',steps(1)+kicker(c.label)+'<h1>'+(order?(c.n==='EXO14'?'海邊的先後':'經文的先後'):'配對線索')+'</h1><p>'+E(it.prompt)+'</p>'+
 fine((order?'依序輕點，再點可取消。':'先點左邊，再點右邊。')+'不計分，也可以跳過。')+other('skip','先跳過')+body+(run.hint?fine(E(it.hint)):other('hint','看提示'))+primary('compare','對照經文',!ready)+other('retry','重新排列')+other('readnow','回看經文'),keep)
}
function response(){
 if(!hasResponse())return question()
 const d=c.d,it=d.interact,layout=interactLayout(d)
 run.confirmed=true
 let body
 if(layout){
  const mine=layout.kind==='order'?run.seq.map(i=>layout.items[i].text):run.pairs.map(([a,b])=>layout.left.find(i=>i.id===a).text+' — '+layout.right.find(i=>i.id===b).text)
  body=(run.interact.result==='done'?'<details><summary>我剛才的排列</summary><ol>'+mine.map(t=>'<li>'+E(t)+'</li>').join('')+'</ol></details>':'')+sequence(interactSummary(d).lines.map(i=>[i.ref,i.text]))+'<p>'+E(run.interact.result==='skip'?it.skipText:it.doneText)+'</p>'
 }else body='<blockquote>'+E(d.choices.find(x=>x.k===run.choice).text)+'</blockquote><p>'+E(d.responses[run.choice])+'</p>'+other('readnow','回看經文')
 show('response',steps(1)+kicker(c.label)+'<h1>'+(it?'回到經文':'回到這一幕')+'</h1>'+body+primary('reflect','留一點時間默想'))
}
function reflect(){
 if(!run.confirmed||!hasResponse())return question()
 const d=c.d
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
 if(!run.confirmed||!hasResponse())return question()
 if(!run.note?.trim())return show('skipNote',steps(2)+'<h1>今天就到這裡？</h1><p>直接完成會收到這一章的基本收藏。寫下默想會多收到一件。想寫的話，領取前都可以回到默想。</p>'+primary('claim','直接完成，領取收藏')+other('reflect','回去寫默想'))
 run.responded=true;run.fail=settings.fail
 run.reply=settings.fail?'謝謝你願意把心裡的話帶到神面前。祂看見了。':(chapters[c.n]?.[5]||'可以帶著剛剛那一個念頭，再安靜讀一次今天的金句。')
 show('reply',steps(2)+kicker(c.label)+'<h1>留在心裡的一句話</h1>'+verse(c.d)+'<section class="focus"><b>'+ (settings.fail?'無法連線時的回應範例':'AI 陪伴 · 模擬')+'</b><p>'+E(run.reply)+'</p></section>'+fine('這是預寫範例，沒有傳出或分析你的文字。')+primary('claim','完成靈修，領取收藏')+other('reflect','回到默想'))
}
