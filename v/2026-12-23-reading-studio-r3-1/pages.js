'use strict'
const revised=()=>mode==='C'||mode==='D'
const visuals=()=>!settings.text&&(mode==='B'||mode==='C')
const cover=()=>picture('art/'+lesson().art+'.webp',lesson().alt,'landscape')
function illustration(dialogue=false){
 const alt=dialogue?'兩人談話。':lesson().alt
 const img=dialogue?picture('art/num2.webp',alt,'landscape'):cover()
 return '<figure class="plate">'+button('zoom',img+ic('expand',18),'enlarge','aria-label="放大插畫，'+alt+'" aria-expanded="false"')+'<figcaption class="fine">圖為想像示意，細節以經文為準。</figcaption></figure>'
}
function segment(rows,index,graphic){
 if(!rows)return ''
 if(key==='ROM12'&&rows.at(-1)[0]==='安全提醒'){
  const [label,body]=rows.at(-1)
  return '<div class="context18">'+segment(rows.slice(0,-1),index,graphic)+
   '<aside class="safety"><strong>'+E(label)+'</strong><p>'+E(body)+'</p></aside></div>'
 }
 if(!graphic)return rows.map(([title,text])=>'<p><strong>'+title+'</strong>　'+text+'</p>').join('')
 const kind={NUM10:index===1?'lineup':'callouts',LEV19:'fields',NUM26:'tallies',ROM12:index===0?'reason':'callouts'}[key]
 if(kind==='lineup'){
  const [[label,order]]=rows
  const parts=order.slice(0,-1).split('、')
  return '<div class="lineup"><strong>'+label+'</strong><ol>'+parts.map((v,i)=>'<li>'+v+'<span class="punct">'+(i===parts.length-1?'。':'、')+'</span></li>').join('')+'</ol></div>'
 }
 return '<div class="scheme '+kind+'">'+rows.map(([title,text])=>'<div><strong>'+title+'</strong><p>'+text+'</p></div>').join('')+'</div>'
}
function mainColumn(){
 const l=lesson(),g=c.d.guide,art=visuals(),first=revised()
 const body='<p>'+(first?l.intro:E(g.intro))+'</p>'+
  (first?l.sections.map(([ref,title,text,rows],i)=>
   (key==='NUM10'&&i===2&&art?illustration(true):'')+
   '<section class="passage"><h2><small>'+ref+' 節</small>'+title+'</h2>'+
   (text?'<p>'+text+'</p>':'')+segment(rows,i,art)+'</section>').join(''):
   key==='NUM10'&&art?illustration(true):'')
 return (art?illustration():'')+'<article class="prose">'+body+'<div class="focus"><b>今天看這裡</b><p>'+E(first?l.focus:g.focus)+'</p></div></article>'
}
function archive(d){
 const g=d.guide,hard=[g.hard||[]].flat()
 const outline=(g.outline||[]).map(i=>'<p><b>'+E(i.nodes)+'</b>　'+E(key==='LEV19'&&i.nodes==='1-8節'?i.text.replace('剩下的肉過了第三天要用火焚燒','剩到第三天的要用火焚燒'):i.text)+'</p>').join('')
 return (outline?fold('本章段落大綱 · '+g.outline.length+' 段',outline):'')+
 (hard.length?fold('難處說明 · '+hard.length+' 則',hard.map(t=>'<p>'+E(t)+'</p>').join('')):'')
}
