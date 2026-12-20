// Independent A/B prototype. All state except the shareable URL lives in this tab's memory.
'use strict'
const $=q=>document.querySelector(q)
const books={NUM26:'民數記 26',ROM11:'羅馬書 11',ROM12:'羅馬書 12',COL3:'歌羅西書 3'}
const info={
 num:['NUM26','名單之後的土地','名冊導讀'],
 rom:['ROM12','「所以」從哪裡來？','書信導讀'],
 col:['COL3','背包還沒放下','生活情境改編']
}
let id,mode,size=0,choice=''
const fmt=n=>n.toLocaleString('en-US')
const link=k=>'<a target="_blank" rel="noopener noreferrer" href="https://rcuv.hkbs.org.hk/CUNP1/'+k.replace(/(\D+)(\d+)/,'$1/$2')+'/">讀'+books[k]+' 全章 <span aria-hidden="true">↗</span></a>'
function verse(k,...ns){
 return '<blockquote>'+ns.map(n=>'<p data-source="'+k+'-'+n+'">'+verses[k][n]+'</p>').join('')+'<cite>'+books[k]+':'+ns[0]+(ns.length>1?'–'+ns.at(-1):'')+'　新標點和合本</cite></blockquote>'
}
function more(label,inside){
 return '<details><summary>'+label+'</summary>'+inside+'</details>'
}
function head(title,ref){return '<h2>'+title+'<small>'+ref+'</small></h2>'}
function picture(name,alt,caption='',backup='',prop=''){
 return '<figure class="pending '+prop+'"><img decoding="async" alt="'+alt+'" src="art/'+name+'.webp">'+
 (caption?'<figcaption>'+caption+'</figcaption>':'')+
 (backup?'<p class="backup">'+backup+'</p>':'')+'</figure>'
}
function row(h,t){return '<div class="node"><strong>'+h+'</strong><p>'+t+'</p></div>'}
function part(key,content,cls=''){return '<section data-part="'+key+'" class="'+cls+'">'+content+'</section>'}
const roster=[['呂便',43730,7],['西緬',22200,14],['迦得',40500,18],['猶大',76500,22],['以薩迦',64300,25],['西布倫',60500,27],['瑪拿西',52700,34],['以法蓮',32500,37],['便雅憫',45600,41],['但',64400,43],['亞設',53400,47],['拿弗他利',45400,50]]
const bar=(n,max)=>'<i class="track" aria-hidden="true"><i style="width:'+100*n/max+'%"></i></i>'
function numbers(b){
 const total=roster.reduce((a,x)=>a+x[1],0)
 const top=part('count',head('誰在名冊上？','1–51 節')+
 '<p>瘟疫之後，摩西和以利亞撒在摩押平原，按宗族數點二十歲以上、能出戰的以色列人。</p>'+
 '<div class="sum"><span>十二支派合計</span> <b>'+fmt(total)+'</b> 人</div>'+
 (b?'<ol class="chart" aria-label="十二支派人數，依經文順序">'+roster.map(([name,n,v])=>'<li><span>'+name+'</span>'+bar(n,76500)+'<b>'+fmt(n)+'</b><small>第 '+v+' 節</small></li>').join('')+'</ol>':
 '<p class="list">'+roster.map(([name,n,v])=>name+' '+fmt(n)+'（第 '+v+' 節）').join('、')+'。</p>')+
 more('核對數點範圍與總數',verse('NUM26',2)+verse('NUM26',51)))
 const land=part('land',head('這份名單怎麼用？','52–56 節')+
 '<div class="fork"><div class="root">分地為業</div><div class="branches">'+
 row('按人數','人多多分，人少少分。')+row('也要拈鬮','按祖宗各支派的名字承受產業。')+'</div></div>'+
 verse('NUM26',54,55))
 const levi=part('levi',head('另一份名冊','57–62 節')+
 '<div class="aside"><strong>利未人另計　23,000 人</strong><p>只數一個月以上的男丁。他們在以色列人中沒有分得產業，也沒算進前面的 601,730 人。</p></div>'+
 more('核對利未人的記載',verse('NUM26',62)))
 const end=part('change',head('兩次點名之間','63–65 節')+
 '<div class="route">'+row('從前・西奈曠野','摩西和亞倫數點。')+row('如今・摩押平原','摩西和以利亞撒在約旦河邊數點。')+'</div>'+
 (b?'<div class="survivors"><p>兩次都在名冊上的，只有兩人</p><div><strong>迦勒</strong><strong>約書亞</strong></div></div>':'<p>上次被數的人，這次只剩下<strong>迦勒和約書亞</strong>。</p>')+more('核對兩次名冊',verse('NUM26',64,65))+
 '<div class="note">回看第 11 節，名冊也記下了誰還活著。</div>'+verse('NUM26',11))
 return [top,land+levi+end]
}
function romans(b){
 const opening=part('why',head('前文的理由','11:30–36')+'<p>保羅說到外邦人和以色列人的不順服，也說到神的憐恤。接著，他讚嘆神的智慧。</p>'+verse('ROM11',32)+
 '<div class="bridge"><b>所以</b><span>承接前文的憐恤</span></div>'+
 head('保羅的勸勉','12:1–2')+verse('ROM12',1,2)+
 '<div class="pair">'+row('不要','效法這個世界。')+row('只要','心意更新而變化，察驗神的旨意。')+'</div>')
 const subjects=[
 ['彼此作肢體','3–8 節','看自己要合乎中道。在基督裡同屬一個身體，各人按不同的恩賜服事。'],
 ['以真心相待','9–13 節','愛人不可虛假。看見需要就幫補，客人要殷勤款待。'],
 ['面對敵意','14–21 節','祝福逼迫你們的人，不以惡報惡。若是能行，就盡力與眾人和睦。仇敵渴了，給他喝。']]
 const branches=part('three',head('勸勉如何展開？','12:3–21')+
 '<p class="parallel">以下三段勸勉可以並列來讀。</p>'+
 (b?picture('letter','插畫示意，三個並列的生活意象，從左到右為分工、分餅待客、給水。','<span>分工</span><span>待客</span><span>給水</span>'):'')+
 '<div class="tree">'+subjects.map(([name,num,line],i)=>'<div class="leaf"><em aria-hidden="true">'+(i+1)+'</em><div>'+head(name,num)+'<p>'+line+'</p></div></div>').join('')+'</div>'+
 more('核對肢體、愛人與和睦',[5,9,18,20,21].map(n=>verse('ROM12',n)).join('')))
 return [opening,branches]
}
const frames=[
 ['早上','你和同住的人有點不愉快，話還沒說完，你就出門了。','你和同住的人有點不愉快，話還沒說完。','你背著包要出門，同住的人還在桌旁說話。'],
 ['白天','你在辦公室對同事很客氣，還在群組裡傳訊息鼓勵小組夥伴。','你對同事客氣，也在群組裡鼓勵小組夥伴。','你在辦公室，手裡拿著手機。'],
 ['晚上九點','你回到家，客廳沒開燈。只有廚房一盞小燈，同住的人坐在那裡，沒抬頭。你站在玄關，背包還沒放下。','同住的人沒抬頭。','你背著包站在玄關。客廳沒開燈，只有廚房亮著一盞小燈，同住的人坐在桌邊。']]
function home(b){
 const scene=part('scene',frames.map(([when,line,cap,alt],i)=>b?picture('home-'+i,alt,'<strong>'+when+'</strong>'+cap,alt,'frame'):'<p class="short"><strong>'+when+'</strong>'+line+'</p>').join(''))
 const ask=part('pause',head('回到這封信','3:12–15')+
 '<p>保羅先稱收信的人為蒙愛的人，接著談到彼此有嫌隙時，怎麼包容與饒恕。</p>'+verse('COL3',14)+
 more('讀前後文',verse('COL3',12,13)+verse('COL3',15))+
 '<h2 class="q">'+story.q+'</h2><p class="note">原題選項，可略過或改選。只留在這一頁。</p>'+
 '<div class="options">'+story.choices.map(({k,text})=>'<button data-choice="'+k+'" aria-pressed="'+(choice===k)+'"><b>'+k+'</b>'+text+'</button>').join('')+'</div>'+
 more('對照第三階段的情境原稿','<p>'+story.scene+'</p>'))
 return [scene,ask]
}
function state(){
 let params=new URLSearchParams(location.search)
 id=Object.hasOwn(info,params.get('case'))?params.get('case'):'num'
 mode=params.get('v')==='A'?'A':'B'
 size=['0','1','2'].includes(params.get('size'))?Number(params.get('size')):0
}
function query(){return '?case='+id+'&v='+mode+(size?'&size='+size:'')}
function redraw(keep=false){
 const pivot=keep?[...document.querySelectorAll('[data-part]')].find(n=>n.getBoundingClientRect().bottom>80):null
 const partName=pivot?.dataset.part,prevTop=pivot?.getBoundingClientRect().top
 const opened=keep?[...document.querySelectorAll('details[open] summary')].map(x=>x.textContent):[]
 let [k,title,tag]=info[id],b=mode==='B'
 document.documentElement.dataset.large=size
 document.title=books[k]+'・'+title+'｜曠野行記'
 $('#book').className=mode+' '+id
 const [left,right]=({num:numbers,rom:romans,col:home})[id](b)
 $('#book').innerHTML='<article><div class="page">'+
 (id==='num'&&b?picture('census','摩押平原的想像圖。帳棚之間有人攤開名冊，遠處是河與對岸。','','','panorama'):'')+
 '<div class="heading"><div class="kicker">'+books[k]+' 章　／　'+tag+'</div><h1>'+title+'</h1></div>'+left+
 '</div><div class="page">'+right+
 '<footer><div>深入閱讀　·　香港聖經公會</div>'+ (id==='rom'?link('ROM11'):'')+link(k)+
 '<p>新標點和合本（神版） · CUNP1</p><button id="backTop">回到選章 ↑</button></footer></div></article>'
 document.querySelectorAll('details').forEach(el=>el.open=opened.includes(el.querySelector('summary').textContent))
 document.querySelectorAll('figure img').forEach(im=>{
  function settle(ok){
   if(!im.isConnected||!im.parentNode.classList.contains('pending'))return
   im.parentNode.classList.remove('pending')
   im.parentNode.classList.toggle('unavailable',!ok)
  }
  // Text stays readable until the actual bitmap is ready. Avoid late reflow on very slow links.
  im.decode().then(()=>settle(true),()=>settle(false))
  setTimeout(()=>settle(false),4500)
 })
 for(let [attr,val] of Object.entries({id,mode,size:String(size)})){
  document.querySelectorAll('[data-'+attr+']').forEach(el=>el.setAttribute('aria-pressed',el.dataset[attr]===val))
 }
 $('#guide').href='guide.html'+query()
 $('#status').textContent=books[k]+'，'+(b?'B 圖文':'A 純文字')
 if(partName&&prevTop<40&&innerWidth<1000)document.querySelector('[data-part="'+partName+'"]')?.scrollIntoView({block:'start'})
 else scrollTo(0,0)
}
function change(keep){history.pushState(null,'',query());redraw(keep)}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button')
 if(!btn)return
 const d=btn.dataset
 if(d.id&&id!==d.id){id=d.id;change(false)}
 if(d.mode&&mode!==d.mode){mode=d.mode;change(true)}
 if(btn.id==='backTop'){scrollTo(0,0);document.querySelector('nav [aria-pressed=true]').focus()}
 if(btn.id==='size')$('dialog').showModal()
 if(d.size!==undefined){size=Number(d.size);history.replaceState(null,'',query());redraw(true)}
 if(d.choice){
 choice=choice===d.choice?'':d.choice
 document.querySelectorAll('[data-choice]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.choice===choice))
 }
})
window.addEventListener('popstate',()=>{state();redraw()})
state();redraw()
