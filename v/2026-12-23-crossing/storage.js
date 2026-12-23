'use strict'
// The unframed demo and the opaque frame share only this version's synthetic slots.
const labKey='jr1:lab.crossing.20261223.'
const transient=new Set(),unwritable=new Set(),requests=new Map()
let serial=0
function marker(op,id){
 if(!Object.hasOwn(scenarios,id))return Promise.resolve(false)
 const key=labKey+'guide.'+id
 if(op==='write')transient.add(id)
 if(op==='remove')transient.delete(id)
 if(op==='read'&&unwritable.has(id))return Promise.resolve(transient.has(id))
 const unavailable=()=>{
  if(op!=='read')unwritable.add(id)
  if(op!=='read')flash('瀏覽器無法儲存，這次變更只留在本頁。')
  return transient.has(id)
 }
 if(parent===window){
  try{
   if(op==='write')localStorage.setItem(key,'1')
   if(op==='remove')localStorage.removeItem(key)
   return Promise.resolve(localStorage.getItem(key)==='1')
  }catch{return Promise.resolve(unavailable())}
 }
 return new Promise(resolve=>{
  const ticket=++serial
  const timer=setTimeout(()=>{requests.delete(ticket);resolve(unavailable())},1500)
  requests.set(ticket,data=>{clearTimeout(timer);resolve(data.failed?unavailable():data.seen)})
  parent.postMessage({type:'guide',ticket,id,op},new URL(location.href).origin)
 })
}
addEventListener('message',e=>{
 if(parent===window||e.source!==parent||e.origin!==new URL(location.href).origin||e.data?.type!=='marker')return
 const {ticket}=e.data
 requests.get(ticket)?.(e.data);requests.delete(ticket)
})
function bookmark(type,value){
 if(parent!==window)return parent.postMessage({type,value},new URL(location.href).origin)
 const key=labKey+'bookmark'
 try{
  if(type==='forget')localStorage.removeItem(key)
  if(type==='remember'){
   localStorage.setItem(key,JSON.stringify(value))
   bookmarkReply({stored:true})
  }
  if(type==='resume'){
   const a=JSON.parse(localStorage.getItem(key)||'null')
   bookmarkReply({resume:Array.isArray(a)&&a.length>=10&&a.length<2200&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=50000)?a:null})
  }
 }catch{flash('無法存取這份試玩進度，仍可在本頁試玩。')}
}
