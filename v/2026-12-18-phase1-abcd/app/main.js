const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s)),root=$('#root'),sheet=$('#sheet')
const assets=k=>window.PACK?.[k]||'art/'+k+'.webp', reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches
const storageKey='sinai.lab.v1',modes={A:'水粉畫冊',B:'分層繪本',C:'立體書桌',D:'交織旅程'}
const blank=()=>({done:{},notes:{},drafts:{},wear:null,last:6,audio:false,large:false,place:null,name:'晨曦',mode:'A'})
let state=blank(),saved=true
try{state={...state,...JSON.parse(localStorage.getItem(storageKey)||'{}')}}catch{saved=false}
let mode=new URLSearchParams(location.search).get('v')||state.mode;if(!Object.hasOwn(modes,mode))mode='A'
let compare=new URLSearchParams(location.search).get('p')==='fixed',ch=null,phase='read',step=-1,answer=null,peek=false,stage='art',page=0,engine='live',cleanup=()=>{},seq=0,toastT,modal='',notice=$('#notice')
const get=n=>chapters.find(c=>c.n===Number(n)),esc=s=>String(s??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]))
function toast(t){notice.textContent=t;notice.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>notice.classList.remove('show'),3700)}
function save(){try{localStorage.setItem(storageKey,JSON.stringify(state));saved=true;return true}catch{saved=false;toast('瀏覽器無法保存，這次的內容只在目前頁面。');return false}}
function btn(id,label,icon,cls='bare',extra=''){return '<button type="button" data-do="'+id+'" class="'+cls+'" '+extra+'>'+(icon?ic(icon):'')+label+'</button>'}
const only=(id,txt,k,cls='round')=>btn(id,'',k,cls,'aria-label="'+txt+'" title="'+txt+'"')
const line=()=>'<span class="flourish"><i></i>'+ic('star',14)+'<i></i></span>'
let audio,ambient
function note(freq,dur=1,vol=.068,offset=0,type='sine'){
 if(!state.audio||!audio)return
 const t=audio.currentTime+offset,o=audio.createOscillator(),g=audio.createGain()
 o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur+.1)
}
function sound(v){if(!state.audio)return
 try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();if(!ambient){ambient=setInterval(()=>{if(!document.hidden&&!sheet.open&&phase==='read'&&!ch)music()},12000)}
 ;({start:[220,329.63,493.88],end:[293.66,369.99,440,587.33],pick:[440,659.25],horn:[293.66,440,587.33],page:[329.63,392],soft:[523.25]}[v]||[392]).forEach((f,i)=>{note(f,1.6,.055,i*.15,v==='horn'?'triangle':'sine');note(f*2,.68,.01,i*.15)})
 }catch{state.audio=false;toast('這部裝置無法啟用音效。')}}
function music(){[146.83,220,329.63,440].forEach((f,i)=>note(f,5,.023,i*.58))}
function head(home=false){return '<header class="top">'+(home?'<div class="brand">'+crest+'靈修冒險</div>':btn('home','返回營地','left','return'))+'<nav>'+btn('journal','<span>旅人手記</span>'+(state.wear?token(get(state.wear),'mini'):''),'journal','log','aria-label="旅人手記"')+'<span class="break"></span>'+only('audio',state.audio?'關閉聲音':'開啟聲音',state.audio?'audio':'muted')+(home?'':only('size','切換字級','text'))+btn('modes','<b>'+mode+'</b><span>'+modes[mode]+'</span>'+ic('down',15),null,'mode','aria-label="切換體驗版本，目前 '+mode+'"')+'</nav></header>'}
function release(){seq++;cleanup();cleanup=()=>{}}
function home(){
 release();ch=null;phase='read';document.body.className='atHome';document.title='曠野行記 ‧ 靈修冒險'
 let c=get(state.last)||chapters[0],current=state.place?get(state.place):state.done[c.n]?chapters.find(x=>!state.done[x.n])||c:c
 root.innerHTML='<section class="camp"><img alt="" class="hero" src="'+assets('hero')+'"><div class="shade"></div>'+head(true)+
 '<div class="intro"><div class="eyebrow"><i></i>民數記　西奈篇<i></i></div><h1>曠野行記</h1><p>從一句祝福，走到雲彩升起的那天。</p>'+
 btn('go:'+current.n,(!state.place&&!state.done[current.n]&&current.n===6?'展開旅程':(state.place?'回到留頁':'翻開')+' · 第 '+current.n+' 章')+ic('chevron',18),'book','primary start')+
 '</div>'+btn('journal','<i></i>'+(state.wear?token(get(state.wear),'clasp'):'')+'<em>回到我的帳棚</em>',null,'beacon','aria-label="回到我的帳棚"')+
 '<section class="route"><div class="strip">'+ic('map',19)+'<h2>旅程章節</h2><i></i><span>'+Object.keys(state.done).length+' / 3　已走過</span></div><div class="tiles">'+
 chapters.map(x=>'<button class="tile '+(x===current?'active':'')+'" data-do="go:'+x.n+'"><img alt="" src="'+assets(x.art)+'"><div><small>第 '+x.n+' 章</small><strong>'+x.name+'</strong></div>'+(state.done[x.n]?token(x,'small'):ic('chevron',19))+'</button>').join('')+'</div></section></section>'
 window.scrollTo(0,0)
}
function start(n){
 ch=get(n);state.last=ch.n;save();phase='read';answer=null;step=-1;peek=false;page=0;engine='live';stage=['C','D'].includes(mode)?'desk':'art';sound('start');draw(true)
}
function draw(reset=false){
 release();document.body.className='reading'+(state.large?' big':'');document.title=ch.name+' ‧ 曠野行記'
 root.innerHTML='<section class="reader">'+head()+'<div class="spread"><section class="picture" aria-label="章節圖景" id="picture"></section><article id="paper" class="paper"></article></div></section>'
 world();paper();if(reset)window.scrollTo(0,0)
}
function discovery(){
 if(ch.n===6||compare)return ''
 let pts=ch.n===9?[[70,32,'雲彩']]:[[68,69,'號聲'],[53,47,'行列'],[48,34,'前頭']]
 return pts.map(([x,y,label],i)=>'<button class="find" style="left:'+x+'%;top:'+y+'%" data-do="discover:'+i+'" aria-label="觀察'+label+'"><span>'+ic('star',16)+'</span><em>'+label+'</em></button>').join('')
}
function art(){
 const layered=mode==='B'||mode==='D',src=assets(ch.n===9?'cloudfree':ch.art)
 return '<div class="artbox '+(layered?'layered':'flat')+'" data-pan="1"><div class="scene">'+
 '<div class="distance"><img class="painting back" src="'+src+'" alt="'+ch.name+'的水粉畫">'+
 (ch.n===9?'<img class="pillar" src="'+assets('pillar')+'" alt="帳幕上方的雲彩">':'')+
 (ch.n===10?'<svg viewBox="0 0 600 400" class="trail" aria-hidden="true"><path d="M410 298 Q300 235 359 211 Q409 186 286 178 T281 145" stroke="rgba(255,241,164,.96)" stroke-width="3" fill="none" pathLength="1"/></svg>':'')+
 '</div><div class="light"></div><div class="travelerPlane"><img class="wayfarer" src="'+assets('traveler')+'" alt="駐足觀看的旅人">'+(state.wear?token(get(state.wear),'satchel'):'')+'</div>'+
 (ch.n===10?'':'<img alt="" class="canopy" src="'+assets('shade')+'">')+discovery()+
 (ch.n===9?'<div class="cloudCaption"></div>':'')+
 '</div></div>'
}

function world(){
 const el=$('#picture'),d=stage==='desk'
 el.innerHTML='<div class="visual '+(d?'deskScene':'')+'">'+(d?'<div id="table" class="table" aria-label="可翻動的立體旅人手記"></div>':art())+'</div>'+
 '<div class="sceneTop">'+btn('switch',d?'章節畫面':'我的書桌',d?'eye':'desk','glass')+(d?btn('engines',({live:'即時 3D',still:'預繪定格',film:'逐格翻頁',godot:'Godot 3D'})[engine]+ic('down',14),'layers','glass'):'')+'</div>'+
 '<div class="sceneBottom">'+(d?'<div class="turn">'+only('reverse','翻回前頁','left','glass circle')+'<input type="range" aria-label="翻頁角度" min="0" max="1000" value="'+page*1000+'" step="1" id="turn">'+only('turn','翻到下頁','right','glass circle')+'</div><div id="hint" aria-live="polite">正在準備書桌，可先讀右頁</div>':'<div class="locations">'+ch.points.map((x,i)=>btn('view:'+i,x,null,'location','aria-pressed="'+(peek===!!i)+'"')).join('')+'</div>')+'</div>'
 if(d){mountDesk(seq);return}
 const box=$('.artbox')
 let from;box.onpointerdown=e=>{if(e.target.closest('button'))return;from=e.clientX;box.setPointerCapture(e.pointerId)}
 box.onpointerup=e=>{if(from!=null&&Math.abs(e.clientX-from)>28)chooseView(e.clientX<from);from=null}
 box.onpointercancel=()=>from=null;updateView()
}
function chooseView(v){peek=v;updateView();sound('page')}
function updateView(){
 const sc=$('.scene');if(!sc||!ch)return
 sc.style.setProperty('--focus',peek?1:0);sc.classList.toggle('near',peek);sc.classList.toggle('setout',ch.n===9&&step===1)
 sc.dataset.point=step;sc.dataset.n=ch.n
 $$('.find').forEach((e,i)=>{e.classList.toggle('checked',ch.n===9?step===1:i===step);e.setAttribute('aria-pressed',String(ch.n===9?step===1:i===step))});if(ch.n===9){$('.cloudCaption').textContent=step<0?'':step===0?'雲彩停住　・　安營':'雲彩收上去　・　起行'}
 $$('.location').forEach((x,i)=>x.setAttribute('aria-pressed',String(!!i===peek)))
}
function scripture(){return '<div class="scripture">'+ch.verse.map((s,i)=>ch.n===6&&phase==='read'&&!compare?btn('step:'+i,s,null,'vline '+(step===i?'selected':''),'aria-pressed="'+(step===i)+'"'):'<span>'+s.replace(/([，；])/g,'$1<wbr>')+'</span>').join('')+'</div><div class="ref">民數記 '+ch.ref+'</div>'}
function paper(scroll=false){
 let box=$('#paper')
 box.innerHTML='<div class="leaf"><div class="chapterbar"><span>民數記　／　第 '+ch.n+' 章</span>'+only('pin',state.place===ch.n?'移除留頁':'留在桌上','pin','bookmark '+(state.place===ch.n?'marked':''))+'</div>'+
 (phase==='close'?ending():'<h2>'+ch.name+'</h2>'+(ch.n!==6?'<p class="introLine">'+ch.lead+'</p>':'')+scripture()+
 '<div class="links">'+btn('guide','讀本章脈絡','book')+'<a target="_blank" rel="noreferrer" href="https://rcuv.hkbs.org.hk/CUNP1/NUM/'+ch.n+'/">讀整章'+ic('external',14)+'</a></div>'+
 '<section id="explore">'+experience()+'</section><div class="endBtns">'+btn('note',state.drafts[ch.n]?'繼續寫':'寫下默想','pen','outline')+btn('finish','今天讀到這裡','check','solid')+'</div>'+
 (state.notes[ch.n]?.length?btn('notes','回看這章的手記（'+state.notes[ch.n].length+'）','journal','textLink'):'')
 )+'</div>'
 if(scroll){box.scrollTop=0;window.scrollTo({top:0,behavior:'instant'})}
}
function experience(){
 if(compare)return '<div class="theme">'+ic('leaf')+'<b>想想今天的自己</b></div><p id="cue">'+ch.question+'</p>'+btn('question',answer===null?'看看四個回應':'改選回應','leaf','textLink question')+(answer===null?'':'<p class="response">'+ch.choices[answer][1]+'</p>')+(state.wear&&state.wear!==ch.n?btn('echo','從「'+get(state.wear).treasure+'」回望','pin','textLink echo'):'')
 let options=ch.n===9?['雲彩停住','雲彩升起']:['號聲','行列','前頭']
 return '<div class="theme">'+ic(ch.motif)+'<b>'+ch.action+'</b></div>'+
 (ch.n===6?'':('<div class="steps">'+options.map((v,i)=>btn('step:'+i,v,null,'option','aria-pressed="'+(i===step)+'"')).join('')+'</div>'))+
 '<div id="cue" aria-live="polite">'+(step<0?['輕點上方任何一句祝福，再讀一遍。','看看雲彩改變時，營裡的人怎麼做。','從號聲到隊伍的前方，想從哪裡看起？'][chapters.indexOf(ch)]:ch.captions[step])+'</div>'+
 (state.wear&&state.wear!==ch.n?btn('echo','從「'+get(state.wear).treasure+'」回望','pin','textLink echo'):'')+
 (ch.n===10?btn('question',answer===null?'想一想，換作是我呢？':'回看我的選擇', 'leaf','textLink question'):'')+
 (ch.n===10&&answer!==null?'<p class="response">'+ch.choices[answer][1]+'</p>':'')
}
function ending(){
 const w=state.wear===ch.n,idx=chapters.indexOf(ch),next=chapters[idx+1]
 return '<div class="ending">'+token(ch,'bigMedal')+'<p class="earned">'+(saved?'已收進旅人手記':'本頁暫存')+'</p><h2>'+ch.treasure+'</h2><p>'+ch.meaning+'</p>'+btn('wear:'+ch.n,w?'已佩戴 · 取下':'戴在行囊上',w?'check':'pin','outline')+line()+scripture()+'<p>'+ch.next+'</p><div class="endBtns">'+btn('home','回營地','home','outline')+(next?btn('go:'+next.n,'前往第 '+next.n+' 章','right','solid'):btn('journal','回望旅程','map','solid'))+'</div>'+btn('reread','留在這一頁','book','textLink')+'</div>'
}

function show(title,body,k=''){
 modal=k;sheet.className=k;sheet.innerHTML='<div class="sheetHead"><h2 id="sheet-title">'+title+'</h2>'+only('close','關閉','x')+'</div><div class="body">'+body+'</div>'
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0
}
function shut(){let was=modal;sheet.close();modal='';if(was==='write'&&ch)paper()}
function journal(){
 let w=get(state.wear)
 show('旅人手記','<div class="room"><img src="'+assets('room')+'" alt="旅人的書桌"><img class="friend" alt="旅人" src="'+assets('traveler')+'">'+(w?token(w,'worn'):'')+'<div><h3>'+esc(state.name)+'</h3>'+btn('rename','更改名字','pen','nameBtn')+'</div></div><p class="spaceIntro">'+(w?'行囊上別著「'+w.treasure+'」。':'書桌旁給你留了位置。讀過的章節，會在行囊上留下一枚可以佩戴的紀念章。')+'</p>'+
 (state.place?btn('go:'+state.place,'桌上的留頁　民數記 '+state.place+' 章','pin','outline full'):'')+
 '<div class="collection">'+chapters.map(c=>'<div class="item">'+(state.done[c.n]?token(c):'<span class="ghost">'+ic(c.motif,24)+'</span>')+'<div><small>民數記 '+c.n+' 章'+(state.done[c.n]?'　'+new Date(state.done[c.n]).toLocaleDateString('zh-TW'):'')+'</small><h3>'+(state.done[c.n]?c.treasure:c.name)+'</h3><p>'+(state.done[c.n]?c.meaning:c.lead)+'</p><div class="inline">'+btn('go:'+c.n,state.done[c.n]?'重讀':'翻開','book')+(state.done[c.n]?btn('wear:'+c.n,w===c?'取下':'佩戴',w===c?'check':'pin'):'')+(state.notes[c.n]?.length?btn('notes:'+c.n,'手記 '+state.notes[c.n].length,'journal'):'')+'</div></div></div>').join('')+'</div>'+
 '<section class="recap"><b>把三頁攤開</b><p>在第六章聽見平安，第九章有時停有時走，走到第十章，前方尋找的竟是安歇的地方。</p><div class="triptych">'+chapters.map(c=>'<button data-do="go:'+c.n+'"><img src="'+assets(c.art)+'">'+c.short+'</button>').join('')+'</div></section>'+
 '<p class="fine">獨立試玩資料只存於這台裝置的目前瀏覽器，未加密，不會同步。請用虛構內容。'+(saved?'':'目前瀏覽器不允許保存。')+'</p>'+btn('clear','清除本機試玩資料','reset','textLink'),'logbook')
}
function noteDialog(){
 const c=ch
 show('寫下默想','<p class="prompt">'+c.prompt+'</p><label class="fine" for="draft">民數記 '+c.n+' 章　僅存於本機，請使用虛構內容</label><textarea id="draft" rows="6" placeholder="我想記得……"></textarea><div class="fine" id="status">可留白。關閉時保留草稿。</div><div class="endBtns">'+btn('discard','捨棄草稿',null,'outline')+btn('saveNote','存入手記','journal','solid')+'</div>','write')
 const t=$('#draft');t.value=state.drafts[c.n]||'';t.oninput=()=>{state.drafts[c.n]=t.value;$('#status').textContent=save()?'草稿已留在本機。':'無法保存，請先自行複製文字。'}
}
function notes(n){
 const c=get(n)
 show('第 '+n+' 章的手記',(state.notes[n]||[]).map((a,i)=>'<article class="entry"><small>'+esc(a.when)+'</small><p>'+esc(a.text)+'</p>'+btn('delete:'+n+':'+i,'刪除這一篇',null,'textLink')+'</article>').reverse().join('')+btn('journal','回到旅人手記','journal','outline'),'notes')
}
function selectStep(i){
 step=step===i?-1:i;peek=step>0;updateView()
 $$('.vline').forEach((e,j)=>{e.classList.toggle('selected',j===step);e.setAttribute('aria-pressed',String(j===step))})
 $$('.option').forEach((e,j)=>e.setAttribute('aria-pressed',String(j===step)))
 $('#cue').textContent=step<0?'也可以只讀經文，停在這裡。':ch.captions[step]
 if(step>=0){if(ch.n===10&&i===0)sound('horn');else if(state.audio){sound('soft');note([261.63,329.63,392][i],1.5,.05,.12)}}
 if(stage==='desk')drive(step<0?0:(step+1)/ch.captions.length)
}
const choices=(dict,active,cmd)=>Object.entries(dict).map(([k,v])=>btn(cmd+':'+k,'<span class="letter">'+v[0]+'</span><span><b>'+v[1]+'</b><small>'+v[2]+'</small></span>'+(active===k?ic('check'):''),null,'choose '+(active===k?'on':''))).join('')
function question(selected=answer){
 show(ch.n===10?'假如明天就要出發':ch.short, '<p class="prompt">'+ch.question+'</p>'+ch.choices.map(([v],i)=>btn('answer:'+i,'<span class="letter">'+String.fromCharCode(65+i)+'</span><span>'+v+'</span>',null,'choose '+(selected===i?'on':''),'aria-pressed="'+(selected===i)+'"')).join('')+btn('confirm:'+selected,'就選這一句','check','solid full',selected===null?'disabled':'')+'<p class="fine">可以改選或關閉。選擇不會記入手記，也不影響收藏。</p>','questionPanel')
}
function onaction(action){
 let [k,v,w]=action.split(':'),i=Number(v)
 switch(k){
 case 'go':shut();start(i);break
 case 'home':shut();home();break
 case 'close':shut();break
 case 'audio':state.audio=!state.audio;if(state.audio)sound('start');else if(audio)audio.suspend();save();document.querySelector('[data-do=audio]').outerHTML=only('audio',state.audio?'關閉聲音':'開啟聲音',state.audio?'audio':'muted');toast(state.audio?'已開啟樂音':'已靜音');break
 case 'size':state.large=!state.large;save();document.body.classList.toggle('big',state.large);break
 case 'journal':journal();break
 case 'modes':show('選擇體驗',choices({A:['A','水粉畫冊','定格插畫，從全景看到近景。'],B:['B','分層繪本','旅人、近景與遠山依序移動。'],C:['C','立體書桌','即時光影與立體翻頁，可在半途折返。'],D:['D','交織旅程','從立體書桌翻進繪本，收書時回到桌邊。']},mode,'mode')+'<p class="fine">四版共用同一篇章、回應與收藏。營地是共同入口，翻開章節就能比較。讀到一半也能切換。</p><section class="comparison"><b>閱讀方式</b><div class="steps">'+btn('method:passage','依章節變化',null,'option','aria-pressed="'+!compare+'"')+btn('method:fixed','固定四選一',null,'option','aria-pressed="'+compare+'"')+'</div><p class="fine">另做比較時再切換。收書與收藏規則相同。</p></section>');break
 case 'method':shut();compare=v==='fixed';step=-1;peek=false;if(ch){draw();}else home();toast(compare?'已切至固定四選一':'已切至章節讀法');break
 case 'mode':shut();mode=v;state.mode=mode;save();if(ch){stage=['C','D'].includes(mode)?'desk':'art';engine='live';page=0;let top=$('#paper').scrollTop;draw();$('#paper').scrollTop=top}else home();break
 case 'step':selectStep(i);if(innerWidth<=850&&stage==='art'&&ch.n!==6&&$('#picture').getBoundingClientRect().bottom<140)$('#picture').scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});break
 case 'discover':selectStep(ch.n===9?(step===1?0:1):i);if(step!==-1&&innerWidth<=850)toast(ch.captions[step]);break
 case 'view':chooseView(!!i);break
 case 'switch':release();stage=stage==='desk'?'art':'desk';engine=mode==='A'?'still':mode==='B'?'film':'live';world();sound('page');break
 case 'engines':show('同一張書桌',choices({still:['01','預繪定格','直接切到翻頁前後。'],film:['02','逐格預繪','拖曳時間軸，前後對照。'],live:['03','Three.js 即時 3D','立體頁面、光線與投影，連續翻動。'],...(window.GODOT?{godot:['04','Godot 即時 3D','另載約 53 MB，在另一個引擎即時繪製。']}:{} )},engine,'engine')+'<p class="fine">這裡只比較書桌。回到章節畫面會保留你的閱讀進度。</p>');break
 case 'engine':shut();release();engine=v;world();break
 case 'turn':case 'reverse':drive(k==='turn'?1:0,true);sound('page');break
 case 'guide':show('本章脈絡','<p class="prompt">'+ch.intro+'</p>'+ch.sections.map(([r,t])=>'<section class="guide"><b>第 '+r+' 節</b><p>'+t+'</p></section>').join('')+'<a class="outline full" target="_blank" rel="noreferrer" href="https://rcuv.hkbs.org.hk/CUNP1/NUM/'+ch.n+'/">前往聖經公會讀整章 '+ic('external',16)+'</a><p class="fine">以上為導讀。金句依新標點和合本（神）核對，整章於外部網站開啟。</p>');break
 case 'echo':{const old=get(state.wear);show(old.treasure,'<img class="recall" src="'+assets(old.art)+'" alt=""><p class="prompt">'+old.meaning+'</p><div class="scripture">'+old.verse.join('')+'</div><div class="ref">民數記 '+old.ref+'</div><p class="spaceIntro">'+({6:'再回到人群中聽那句祝福。這一次，哪個字跟剛才不一樣了？',9:'把這一句放到帳幕前。在停留和出發之間，你還想再想想哪一邊？',10:'如今隊伍已經上路。這句話，放在路上讀起來如何？'})[ch.n]+'</p>'+btn('close','回到第 '+ch.n+' 章','left','solid full'));break}
 case 'question':question();break
 case 'answer':question(i);break
 case 'confirm':answer=i;shut();paper();$('.response').scrollIntoView({block:'nearest'});break
 case 'note':noteDialog();break
 case 'saveNote':{let t=$('#draft').value;if(!t.trim()){$('#status').textContent='還沒有寫內容，可以直接關閉。';break}
 const list=state.notes[ch.n]??=[];list.push({when:new Date().toLocaleString('zh-TW'),text:t});delete state.drafts[ch.n]
 if(!save()){list.pop();state.drafts[ch.n]=t;$('#status').textContent='沒有存入。請保留這一頁，先複製文字。';break}
 shut();paper();toast('已存入這台裝置的旅人手記。');break}
 case 'discard':if(!$('#draft').value||confirm('捨棄這章未存入手記的草稿？')){delete state.drafts[ch.n];save();shut();paper()}break
 case 'notes':notes(i||ch.n);break
 case 'delete':if(confirm('刪除這篇試寫？刪除後無法復原。')){const list=state.notes[i];const [old]=list.splice(+w,1);if(!save())list.splice(+w,0,old);if(ch)paper();if(list.length)notes(i);else journal()}break
 case 'pin':state.place=state.place===ch.n?null:ch.n;if(save())toast(state.place?'已把這一頁留在桌上。':'已移除留頁。');paper();break
 case 'finish':state.done[ch.n]??=Date.now();save();phase='close';sound('end');if(mode==='D'){release();stage='desk';page=1;world()}paper(true);break
 case 'wear':state.wear=state.wear===i?null:i;save();sound('pick');if(ch){$('.top').outerHTML=head();paper();if(stage==='art'){release();world()}}else home();if(sheet.open)journal();break
 case 'reread':phase='read';paper(true);break
 case 'rename':show('旅人的名字','<label for="who">替這次旅行取個名字</label><input id="who" maxlength="12" autocomplete="off" value="'+esc(state.name)+'">'+btn('saveName','記下名字','check','solid full'));break
 case 'saveName':state.name=$('#who').value.trim()||'晨曦';save();journal();break
 case 'clear':if(confirm('清除這台裝置的這份試玩資料？手記、草稿與收藏均無法復原。')){state=blank();mode='A';compare=false;audio?.suspend();save();shut();home()}break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b)onaction(b.dataset.do);else if(e.target===sheet&&e.clientX<sheet.getBoundingClientRect().left||e.target===sheet&&e.clientX>sheet.getBoundingClientRect().right)shut()})
sheet.addEventListener('close',()=>{if(ch&&phase==='read'&&modal==='write')paper()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio?.suspend();else if(state.audio)audio?.resume()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!sheet.open&&ch)home()})
let drive=()=>{}
home()
if(!saved)toast('此瀏覽器限制本機保存，離開後資料可能消失。')

let deskLoad
function load3d(){return window.Desk3D?Promise.resolve(Desk3D):deskLoad??=new Promise((ok,bad)=>{let s=document.createElement('script');s.src='desk.js';s.onload=()=>ok(window.Desk3D);s.onerror=()=>{deskLoad=null;bad(Error('script'))};document.head.appendChild(s)})}
async function mountDesk(ticket){
 const host=$('#table'),bar=$('#turn'),hint=$('#hint'),local=engine,c=ch;let desk,raf=0,motion=0,goal=0,live=true
 const still=document.createElement('img');still.className='frame';still.alt='書桌預繪';const src=i=>assets('frames/'+c.n+'-'+String(i).padStart(2,'0'))
 still.src=src(page>.5?24:0);host.append(still);let bank=[],asked=-1
 let status='',frames=false
 const controls=on=>{bar.disabled=!on;$$('.turn button').forEach(b=>b.disabled=!on)}
 function flip(q,final=false){
  page=Math.min(1,Math.max(0,q));if(local==='still')page=Math.round(page);bar.value=Math.round(page*1000)
  if(desk)desk.render(page)
  if(frames&&asked!==Math.round(page*24)){asked=Math.round(page*24);still.src=src(asked)}
  if(final&&page>=.999&&mode==='D'&&phase!=='close'&&local==='live'){release();stage='art';world();sound('page')}
 }
 function drag(t){cancelAnimationFrame(raf);flip(t)}
 drive=(target,finish=false)=>{
 cancelAnimationFrame(raf);const a=page,d=target-a,at=performance.now(),duration=820*Math.abs(d)
 if(reduced()||local==='still'||duration<15)return flip(target,finish)
 const update=t=>{if(!live)return;const u=Math.min(1,Math.max(0,(t-at)/duration));flip(a+d*u*u*(3-2*u),finish&&u===1);if(u<1)raf=requestAnimationFrame(update)}
 raf=requestAnimationFrame(update)
 }
 cleanup=()=>{live=false;cancelAnimationFrame(raf);cancelAnimationFrame(motion);desk?.dispose();bank=[];drive=()=>{}}
 bar.oninput=()=>drag(+bar.value/1000);bar.onchange=()=>flip(+bar.value/1000,true)
 let down
 host.onpointerdown=e=>{if(!bar.disabled){down={x:e.clientX,p:page};host.setPointerCapture(e.pointerId)}}
 host.onpointermove=e=>{if(down&&Math.abs(e.clientX-down.x)>4)drag(down.p+(down.x-e.clientX)/(.59*host.clientWidth))}
 host.onpointercancel=()=>{down=null}
 host.onpointerup=e=>{if(!down)return;let delta=e.clientX-down.x;down=null
 if(Math.abs(delta)<5)drive(page>.5?0:1,true);else flip(page,true);sound('page')}
 function fail(error){
 if(!live)return
 console.warn('Desk unavailable',error?.message);if(desk){desk.dispose();desk=null}still.hidden=false;still.style.display='block';frames=true;asked=-1;flip(page)
 hint.innerHTML='此處無法啟用即時 3D，現為逐格預繪。'+btn('engine:live','重試',null,'retry')
 controls(true)
 }
 if(local==='live'||local==='godot'){
  controls(false);hint.textContent='正在準備立體書桌，可先讀經文。'
  try{
   if(local==='godot'){hint.textContent='另載 Godot 約 53 MB，可隨時切回。';desk=await window.GODOT(host,c,()=>live)}
   else{const lib=await load3d();if(!live)return;desk=await lib.create(host,c,assets);desk.renderer.domElement.addEventListener('webglcontextlost',()=>{if(live)fail(Error('lost'))},{once:true})}
   if(!live){desk?.dispose();return}
   still.style.display='none';controls(true);flip(page)
   hint.textContent=mode==='D'&&phase!=='close'?'向左翻到底，走進畫中':'點一下翻頁，或拖曳到任意角度'
  }catch(e){fail(e)}
 }else{
  frames=true;flip(page);hint.textContent=local==='film'?'逐格預繪 · 拖動書頁可隨時折返':'預繪定格 · 點一下切換正反面'
  if(local==='film')for(let i=0;i<=24;i++){const img=new Image();img.src=src(i);bank.push(img)}
 }
}

