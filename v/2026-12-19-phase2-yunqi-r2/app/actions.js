function syncHeader(){const t=$('.tools');if(t)t.outerHTML=tools()}
function syncGear(){
 syncHeader()
 if(place==='home'){const field=$('.horizon');$('.hero-pin',field)?.remove();if(s.wear)field.insertAdjacentHTML('beforeend',badge(s.wear,'hero-pin'))}
 if(place==='read'){const y=$('#page').scrollTop;$('#body').innerHTML=chapterBody();$('.readingTools').innerHTML=button('mode',view==='scene'?ic('book',17)+'專心閱讀':ic('compass',17)+'走進畫中','quiet')+(s.wear&&s.wear!==c.n?button('recall',badge(s.wear,'tiny')+'回望第 '+s.wear+' 章','quiet'):'');if($('#scene'))scene();$('#page').scrollTop=y}
 if(place==='end')$('.wear').innerHTML=s.wear===c.n?ic('check',17)+'已佩戴 · 取下':ic('pin',17)+'戴在行囊上'
}
function act(raw){
 const [k,v,w]=raw.split(':'),id=+v
 switch(k){
 case 'choose':choose(id);break
 case 'begin':begin(c.n);break
 case 'goto':case 'next':begin(id);break
 case 'book':begin(c.n,'full');break
 case 'readnow':begin(c.n,'read');break
 case 'quicknow':begin(c.n,'fast');break
 case 'echo':openMemory(id);break
 case 'token':openMemory(id,'journal:kit');break
 case 'thread':openMemory(id,'journal');break
 case 'mark':keepMoment(id);break
 case 'stepday':showDay(id);break
 case 'journey':playMarch();break
 case 'walkpause':stopMarch(true);break
 case 'verseDemo':replySample(id);break
 case 'privateChoice':if(!s.shared&&c.n===10&&choice>=0&&memory.saved!==choice&&save(o=>{(o.notes[c.n]??=[]).push({at:Date.now(),text:'換作是我　'+c.choices[choice][0],kind:'choice'})})){memory.saved=choice;$('#body').innerHTML=chapterBody();flash('已收進這章的私人手記。')}break
 case 'startOver':siteIndex=-1;paint();$('#body').innerHTML=chapterBody();break
 case 'turn':turnDesk();break
 case 'undo':deskSet(0);break
 case 'home':closeSheet();home();break
 case 'settings':settings();break
 case 'reduce':save(o=>o.reduce=!o.reduce);document.body.classList.toggle('still',s.reduce);settings();break
 case 'font':save(o=>o.size=id);document.documentElement.dataset.size=s.size;settings();break
 case 'shared':if(!s.shared){backup={};save(o=>o.shared=true);settings()}else confirmSheet('關閉共用裝置模式？','本次暫留文字將清除。這個瀏覽器先前的手記會恢復顯示。','unshare','關閉模式');break
 case 'unshare':backup={};save(o=>o.shared=false);settings();break
 case 'sound':save(o=>o.sound=!o.sound);if(s.sound){Music.play('start');if(!Music.prime()){save(o=>o.sound=false);flash('裝置目前無法播放音訊。')}}else Music.mute();syncHeader();if(overlay==='settings')settings();break
 case 'tempo':tempoPicker();break
 case 'pace':preference=v;save(o=>o.pace=v);closeSheet();if(place==='home')$('.invitation').innerHTML=homeContent();flash('入書方式　'+tempos[v][0]);break
 case 'journal':journal(v||'trail');break
 case 'rename':openSheet('旅人的名字','<label for="name">替這一趟路取個名字</label><input id="name" maxlength="12" autocomplete="off" value="'+escapeText(s.name)+'">'+button('named','存好名字','solid full'),'rename','journal');break
 case 'named':save(o=>o.name=$('#name').value.trim()||'晨曦');journal();break
 case 'mode':read(view==='scene'?'text':'scene');break
 case 'bless':blessing(id);break
 case 'clearBless':if(!save(o=>o.blessing=null))break;if(place==='read'){$('#verses').innerHTML=verses();paint()}if(place==='end'&&c.n===6){$('.endPage blockquote').textContent=c.verse.join('');$('.endPage .ref').textContent='民數記 '+c.ref}journal('shelf');break
 case 'keep':if(save(o=>o.keep=o.keep===c.n?null:c.n)){const el=$('[data-act="keep"]');el.classList.toggle('marked',s.keep===c.n);el.title=s.keep?'移除留頁':'留在桌上';el.setAttribute('aria-label',el.title);flash(s.keep?'已把第 '+c.n+' 章留在營地':'已移除留頁')}break
 case 'look':discover(id);break
 case 'voice':{
 const area=document.activeElement?.closest('.sceneFoot')?'.sceneFoot':'#body'
 memory.who=id;for(const node of all('.witness'))node.outerHTML=voices()
 if($('.n13'))$('.n13').dataset.voice=id
 $(area+' .witness [aria-pressed=true]')?.focus({preventScroll:true});Music.play('pick');break}
 case 'guide':showGuide();break
 case 'expand':{const full=document.body.classList.toggle('panorama');const b=$('[data-act="expand"]');b.innerHTML=ic(full?'x':'expand');b.setAttribute('aria-label',full?'收起風景':'放大風景');if(full&&siteIndex!==-1)$('.directive').textContent=c.spots[siteIndex][5];else paint();break}
 case 'replay':resetMarch();siteIndex=-1;paint();$('#body').innerHTML=chapterBody();Music.play('air');break
 case 'revisit':closeSheet();c=get(id);choice=-1;memory={};siteIndex=+w;save(o=>o.last=c.n);read('scene');break
 case 'keepsake':case 'recall':if(s.wear)takeAlong(s.wear);break
 case 'question':question();break
 case 'option':question(id);$('.answer[aria-pressed=true]')?.focus({preventScroll:true});break
 case 'respond':if(c.choices&&c.choices[id]){choice=id;closeSheet();$('#body').innerHTML=chapterBody();$('.reply')?.scrollIntoView({block:'nearest'})};break
 case 'draft':closeSheet();if(place!=='read'||c.n!==id)begin(id,'read');noteBox();break
 case 'write':noteBox();break
 case 'saveNote':saveNote();break
 case 'discard':if(!$('#ink').value){closeSheet();break}
 backup[c.n]=$('#ink').value;confirmSheet('放棄這一篇草稿？','已經存入手記的其他篇章都會保留。','discardYes','放棄這篇');break
 case 'discardYes':if(s.shared||save(o=>delete o.drafts[c.n])){delete backup[c.n];closeSheet()}break
 case 'notes':entries(id);break
 case 'removeEntry':confirmSheet('刪除這一篇？','刪除後無法從本機復原。','delete:'+id+':'+w,'刪除');break
 case 'delete':save(o=>o.notes[id].splice(+w,1));entries(id);break
 case 'finish':ending();break
 case 'stay':read('text');break
 case 'story':story();break
 case 'wear':case 'equip':if(s.done[id]&&save(o=>o.wear=o.wear===id?null:id)){Music.play('mark');syncGear();if(k==='wear')journal('kit');else flash(s.wear?'已戴上，下一程可從它回望這一章。':'已收回行囊。')}break
 case 'reset':confirmSheet('清除這份試玩紀錄？','清除第二階段在這個瀏覽器的手記、草稿、探索與穿戴。無法復原。','clearAll','清除');break
 case 'clearAll':if(Shelf.reset()){closeSheet();preference='full';backup={};Music.mute();home(6)}else flash('瀏覽器拒絕清除');break
 case 'dismiss':closeSheet();break
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open){
 if(document.body.classList.contains('panorama'))act('expand');else if(place!=='home')act('home')
}})
if(params.has('chapter')&&get(params.get('chapter')))begin(+params.get('chapter'),preference)
else home(s.keep||s.last)

