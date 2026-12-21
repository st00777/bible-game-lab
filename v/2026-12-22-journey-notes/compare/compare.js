'use strict'
const topic=document.querySelector('#topic')
const q=new URLSearchParams(location.search)
if([...topic.options].some(o=>o.value===q.get('topic')))topic.value=q.get('topic')
function show(id){
 document.querySelectorAll('main section').forEach(x=>x.classList.toggle('current',x.id===id))
 document.querySelectorAll('nav button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.side===id)))
}
function loadPair(){
 const key=topic.value,query=key==='today'?'':'?guide='+key
 document.querySelector('#old iframe').src='../../2026-12-21-guided-journey/'+query
 document.querySelector('#new iframe').src='../'+query
 history.replaceState(null,'','?topic='+key)
}
topic.onchange=loadPair
document.querySelector('#reset').onclick=loadPair
document.querySelectorAll('nav button').forEach(x=>x.onclick=()=>show(x.dataset.side))
show(q.get('side')==='old'?'old':'new')
loadPair()
