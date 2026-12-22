'use strict'
const frames=document.querySelectorAll('iframe'),stage=document.querySelector('section')
function sizes(){
 const small=matchMedia('(max-width:805px)').matches
 document.documentElement.style.setProperty('--k',Math.max(.25,(document.querySelector('main').clientWidth-38)/780))
 for(const f of frames)f.inert=small&&stage.dataset.focus==='pair'
}
function reset(){
 const params=new URLSearchParams({guide:'off'})
 for(const el of document.querySelectorAll('select'))params.set(el.id,el.value)
 for(const [idx,f] of frames.entries())f.src='../preview.html?'+params+'&v='+(idx?'B':'A')
}
for(const b of document.querySelectorAll('[data-side]'))b.onclick=()=>{
 stage.dataset.focus=b.dataset.side
 for(const el of document.querySelectorAll('[data-side]'))el.setAttribute('aria-pressed',el===b)
 sizes()
}
document.querySelector('form').onchange=reset
document.querySelector('#restart').onclick=reset
addEventListener('resize',sizes);sizes();reset()
