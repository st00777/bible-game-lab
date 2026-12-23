'use strict'
// Adapted from the Journey Notes lantern. The hole follows a live target, never a copy.
const lantern=document.createElement('aside')
lantern.className='lantern'
lantern.setAttribute('aria-label','旅人帶路')
const shade=document.createElementNS('http://www.w3.org/2000/svg','svg')
shade.setAttribute('aria-hidden','true')
const card=document.createElement('div')
card.className='whisper'
card.tabIndex=-1
lantern.append(shade,card)
let currentTarget=null,coachFrame=0
function queueCoach(){
 if(!coachFrame&&tour?.step>=0)coachFrame=requestAnimationFrame(()=>{coachFrame=0;renderCoach()})
}
function clearPointer(){
 cancelAnimationFrame(coachFrame);coachFrame=0
 $('#tourSheet')?.remove()
 if(currentTarget)currentTarget.removeAttribute('aria-describedby')
 currentTarget=null
 lantern.remove()
 for(const el of root.querySelectorAll('[data-muted]')){el.inert=false;delete el.dataset.muted}
}
function stepTo(index,direction){
 clearPointer()
 if(!tour||tour.seq!==authSeq||place!=='home')return cancelGuide()
 const steps=guideSteps()
 const available=steps.map(([sel],i)=>{
  const node=$(sel,root)
  return node&&node.getClientRects().length&&node.getBoundingClientRect().width>0?i:-1
 }).filter(i=>i>=0)
 while(steps[index]){
  if(available.includes(index)){currentTarget=$(steps[index][0],root);break}
  index+=direction
 }
 if(index<0)return panel(false)
 if(!currentTarget)return finishGuide()
 tour.step=index;tour.map=false
 root.inert=false
 for(const el of root.querySelectorAll('button,a')){
  if(currentTarget.contains(el)||el.inert)continue
  el.inert=true;el.dataset.muted=''
 }
 const [,label,tip]=steps[index]
 currentTarget.setAttribute('aria-describedby','instruction')
 card.innerHTML='<div class="words" id="instruction" role="status">'+mentor()+'<div><b>'+label+'</b><small>第 '+(available.indexOf(index)+1)+' / '+available.length+' 站</small></div><p>'+tip+'</p></div>'+
 '<div class="controls">'+button('dismiss','略過','skipCue')+button('nextTour',index!==available.at(-1)?'下一個 '+ic('arrow',18):'知道了 '+ic('check',18),'goCue')+'</div>'
 card.setAttribute('aria-describedby','instruction')
 document.body.append(lantern)
 renderCoach()
 card.focus({preventScroll:true})
}
function rectPath(x,y,w,h,r=0){
 r=Math.max(0,Math.min(w/2,h/2,r))
 return 'M'+(x+r)+' '+y+'h'+(w-2*r)+'q'+r+' 0 '+r+' '+r+'v'+(h-2*r)+'q0 '+r+' '+(-r)+' '+r+'h'+(-w+2*r)+'q'+(-r)+' 0 '+(-r)+' '+(-r)+'v'+(-h+2*r)+'q0 '+(-r)+' '+r+' '+(-r)+'z'
}
const limit=(x,a,b)=>Math.max(a,Math.min(b,x))
function renderCoach(){
 if(!currentTarget||!tour||voiceBox.open)return
 if(tour.seq!==authSeq||tour.id!==who||place!=='home')return cancelGuide()
 if(!currentTarget.getClientRects().length)return stepTo(tour.step+1,1)
 const W=innerWidth,H=innerHeight,top=bar.getBoundingClientRect().bottom
 const side=matchMedia('(orientation:landscape) and (min-width:560px) and (max-height:620px)').matches||W>=940
 lantern.classList.toggle('side',side)
 const leftCol=$('.cover').getBoundingClientRect()
 card.style.width=(side?Math.min(375,leftCol.width-20):Math.min(400,W-24))+'px'
 const ch=card.offsetHeight,cw=card.offsetWidth
 const r=currentTarget.getBoundingClientRect()
 const gap=24
 // Prefer the side opposite the target. Change scroll position only when needed.
 const above=!side&&(r.top-top>=ch+gap+10||tour.step>=2)
 const minY=top+(above?ch+gap+10:12)
 const maxY=H-r.height-(above||side?14:ch+gap+14)
 const y=limit(r.top,minY,Math.max(minY,maxY))
 if(Math.abs(r.top-y)>1)scrollBy({top:r.top-y,behavior:'instant'})
 const b=currentTarget.getBoundingClientRect(),mid=b.left+b.width/2
 const x=side?leftCol.left+(leftCol.width-cw)/2:limit(mid-cw/2,10,W-cw-10)
 const dest=side?(H+top-ch)/2:above?b.top-ch-gap:b.bottom+gap
 const cy=limit(dest,top+4,H-ch-6)
 card.style.top=Math.round(cy)+'px';card.style.left=Math.round(x)+'px'
 card.style.setProperty('--tip',limit(mid-x,22,cw-22)+'px')
 lantern.classList.toggle('above',above)
 const l=Math.max(3,b.left-4),t=Math.max(top+3,b.top-4)
 const hole=rectPath(l,t,Math.min(W-3,b.right+4)-l,Math.min(H-3,b.bottom+4)-t,12)
 shade.innerHTML='<path fill="#031824" fill-opacity=".68" fill-rule="evenodd" d="'+rectPath(0,top,W,H-top)+hole+'"/><path d="'+hole+'" stroke="#ffdc8b" stroke-width="3" fill="none"/>'
}
function suspendCoach(open){
 const layer=$('#tourSheet')||lantern
 layer.inert=open
 if(!open&&tour){root.inert=tour.step<0;queueCoach()}
}
const observer=new MutationObserver(queueCoach)
observer.observe(document.getElementById('app'),{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','style','class']})
addEventListener('resize',queueCoach)
addEventListener('scroll',queueCoach,{passive:true})
window.visualViewport?.addEventListener('resize',queueCoach)
document.addEventListener('load',queueCoach,true)
