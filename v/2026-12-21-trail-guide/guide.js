'use strict'
// These cues live only as long as this preview. No changes to the simulated player.
let quiet=query.get('guide')==='off',focusLesson=''
const explored=new Set()
const lessons={
 today:['今日靈修','rock','先讀經，再選情境。默想可留白。','從首頁金色按鈕進入。看過金句與導讀，往下到今日情境。選一項再確認，默想可以留白。','回到今日'],
 art:['章畫互動','bronze','點畫中的金色數字，看看那裡發生了什麼。','從首頁點章畫，選一處金色記號，順著旅人的目光看。也可以直接讀這章。','打開今日章畫'],
 reward:['首次裝備','offer','點剛收到的裝備，看看它來自哪一節。','第一次完成就會收到裝備。點開看出處，再從裝備去衣櫃。未完成前只看樣品，不會領到獎勵。','看第一件裝備'],
 gear:['衣櫃','water','展開一個部位，點裝備看出處或換裝。','首頁的衣櫃按部位收納裝備。累積靈修三天可換裝，中間休息也算。選一件試穿，再到旅人身上查看。','打開衣櫃'],
 people:['人物冊','blessing','點已遇見的人看故事，或從書卷找出場章節。','讀到人物的故事後，人物冊會留下相遇的那一幕。還沒遇見時，可以先找一位人物，翻到那一章。','翻開人物冊'],
 path:['旅程回顧','hero','選一站重看經文。手記只在你打開後顯示。','從首頁的旅程回顧挑一張風景，再往前或往後走。這裡也能找旅人手記與過往祝福。','沿途回望']
}
function learned(key){explored.add(key);if(focusLesson===key)focusLesson=''}
function hint(key,sample=false){
 const show=focusLesson===key||(!quiet&&s.id==='first'&&!explored.has(key)&&!focusLesson)
 if(!show)return ''
 if(sample)focusLesson=''
 else learned(key)
 const tip=sample?'點裝備樣品看出處，這次不會領取。':lessons[key][2]
 return '<aside class="cue" aria-label="旅人指南">'+ic('compass',20)+'<span>'+tip+'</span>'+button('dismiss','略過教學')+'</aside>'
}
function skipGuide(){
 quiet=true;focusLesson=''
 document.querySelectorAll('.cue').forEach(x=>x.remove())
 if(route.at(-1)==='intro'||route.at(-1)?.startsWith('lesson:'))closeSheet()
 if(!modal.open)flash('已略過。可從旅人指南重看。')
}
function restartGuide(){
 explored.clear();quiet=false;focusLesson='today';home()
}
function intro(){
 sheet('旅人指南','<div class="atlasCover">'+image('hero')+'<strong>想先試哪一段？</strong></div>'+
 fine('一次試一件事就好。關閉後，隨時可以從首頁再來。')+
 '<div class="atlas">'+Object.entries(lessons).map(([k,[t,a]])=>button('lesson:'+k,image(a)+'<span>'+t+arrow+'</span>')).join('')+'</div>'+
 (quiet?other('again','重新開啟沿途提示'):other('dismiss','略過全部教學')),'intro')
}
function showLesson(k){
 const [title,art,,copy,cta]=lessons[k]
 sheet(title,leadArt(art,({today:'從今天這一章開始',art:'跟著旅人的目光',reward:'帶走這一頁',gear:'為旅人換裝',people:'在路上相遇',path:'看看走過的路'})[k])+'<p>'+copy+'</p>'+primary('practice:'+k,cta)+other('dismiss','略過全部教學'),'lesson:'+k)
}
function practice(k){
 focusLesson=k
 if(k==='today'){home();$('.begin').focus({preventScroll:true});return}
 if(k==='art')return enlarge(get(observations[chosen||today()]?(chosen||today()):'NUM20'))
 if(k==='reward')return previewItem()
 act(k)
}
function previewItem(){
 const k=completed().at(-1)||chosen||today(),owned=gearFor(k)[0]
 const piece=owned||resolveItem(get(k).d.baseItem,s.gender)
 sheet('首次裝備',leadArt(get(k).art,owned?'第一站 · '+full(k):'樣品 · 尚未領取')+
 hint('reward',!owned)+(owned?itemRow(piece):'<details class="example"><summary>'+itemGlyph(piece)+E(piece.name)+' · 看出處</summary><p>'+E(piece.desc)+'</p>'+fine(full(k)+' · 完成後才會放進衣櫃。')+'</details>')+
 (owned?other('gear','打開衣櫃'):primary('practice:today','回到今日靈修')),'previewItem')
}
function launchGuide(){
 const k=query.get('guide')
 if(k==='index')intro()
 else if(Object.hasOwn(lessons,k))practice(k)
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
 (points.length?hint('art'):'')+'<div class="find" aria-live="polite"><h3>'+E(p.name)+'</h3><p>'+E(info[3])+'</p></div>'+
 (symbolic(p)?fine('這幅畫是旅途意象。'):'')+primary('paintRead:'+p.n,'讀'+p.label),'painting:'+p.n)
}
function reveal(i){
 const k=route.at(-1).split(':')[1], [,,t,txt]=observations[k][i]
 modal.querySelectorAll('.point').forEach((el,n)=>el.setAttribute('aria-pressed',i===n))
 $('.find',modal).innerHTML=heading((i+1)+' · '+t)+'<p>'+txt+'</p>'
 $('.cue',modal)?.remove()
}
