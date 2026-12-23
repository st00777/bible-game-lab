'use strict'
// The unframed demo and the opaque frame share only this version's synthetic slots.
const labKey='jr1:lab.crossing.20261223.r4.'
const requests=new Map()
let serial=0
function marker(op,id){
 if(!Object.hasOwn(scenarios,id)||who!==id||live.get(id)!==account)return Promise.resolve(false)
 if(parent===window)return localMark(op,id)
 return new Promise(resolve=>{
  const ticket=++serial
  const timer=setTimeout(()=>{requests.delete(ticket);resolve(false)},1500)
  requests.set(ticket,data=>{clearTimeout(timer);resolve(!!data.seen)})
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
