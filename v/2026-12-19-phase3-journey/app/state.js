'use strict'
const NS='wilderness.lab.phase3.journey.20261219:'
const freshCode=()=>uuid().replaceAll('-','').slice(0,16)
let blocked=false,uid,visitor,session=0,s,mode='normal',network='online',flight
function writeSession(id){
 try{sessionStorage.setItem(NS+'session',JSON.stringify({id,visitor}));return true}catch{return false}
}
try{
 const cache=JSON.parse(sessionStorage.getItem(NS+'session')||'{}')
 visitor=cache.visitor||freshCode();uid=cache.id||localStorage.getItem(NS+'remember')||freshCode()
 if(!writeSession(uid))blocked=true
}catch{uid=freshCode();visitor=freshCode();blocked=true}
const address=(id,remote=false)=>NS+(remote?'mock:':'device:')+(id==='guest'?visitor:id)
function load(id,remote=false){
 const raw=localStorage.getItem(address(id,remote))
 return restore(id,raw?JSON.parse(raw):{})
}
function boot(id){
 try{s=load(id);blocked=!writeSession(id);if(!blocked)commit(a=>closeExpired(a,Date.now()),false)}
 catch{blocked=true;s=fresh(id)}
}
function commit(fn,sync=true){
 if(blocked||s.owner!==uid)return false
 try{
  const a=load(uid)
  fn(a)
  if(a.owner!==uid)throw Error('scope')
  localStorage.setItem(address(uid),JSON.stringify(a));s=a
  if(sync)flush()
  return true
 }catch{return false}
}
function switchTo(id,legacy=false){
 if(id!=='guest'&&!/^[0-9a-f]{16}$/.test(id))return false
 if(!writeSession(id))return false
 if(uid!==id&&uid!=='guest'){
  try{
   if(localStorage.getItem(NS+'remember')===uid)localStorage.removeItem(NS+'remember')
   localStorage.setItem(NS+'signout:'+uid,String(Date.now()))
  }catch{}
 }
 ++session;flight=null;uid=id;mode='normal';network='online'
 boot(id)
 if(legacy)commit(a=>Object.assign(a,fixture(id)),false)
 if(legacy&&!blocked)try{localStorage.setItem(address(id,true),JSON.stringify(s))}catch{blocked=true}
 flush();return true
}
function remembered(){try{return uid!=='guest'&&localStorage.getItem(NS+'remember')===uid}catch{return false}}
function remember(){
 try{
  if(remembered())localStorage.removeItem(NS+'remember')
  else if(uid!=='guest')localStorage.setItem(NS+'remember',uid)
  return true
 }catch{return false}
}
const offline=()=>network==='offline'||!navigator.onLine
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const mutex=(name,fn)=>navigator.locks?navigator.locks.request(NS+name,fn):Promise.resolve().then(fn)
function flush(){
 if(uid==='guest'||blocked||offline()||network==='reject'||s.owner!==uid)return
 const id=uid,round=session
 if(flight){flight.more=true;return}
 const job=flight={}
 const valid=()=>session===round&&uid===id&&s.owner===id&&!offline()&&network!=='reject'
 ;(async()=>{
  if(network==='slow')await delay(4000)
  await mutex('store:'+id,()=>{
   if(!valid())return
   const a=load(id),cloud=transact(a,load(id,true),id)
   if(!valid())return
   localStorage.setItem(address(id,true),JSON.stringify(cloud))
   if(network==='lost')return
   acknowledge(a,cloud)
   localStorage.setItem(address(id),JSON.stringify(a));s=a
  })
 })().catch(()=>{}).finally(()=>{
  if(round!==session)return
  flight=null;syncStatus();if(job.more)flush()
 })
}
function syncStatus(){
 const el=document.getElementById('syncStatus')
 if(el)el.textContent=blocked?'無法寫入，請先複製文字。':uid==='guest'?'訪客只在本機保留進度，默想不保存。':
 s.queue.length+s.pending.length?'已留在這部裝置，等待補送至本機模擬服務。':'已存於這部裝置的模擬帳號。'
}
boot(uid)
window.addEventListener('online',flush)
window.addEventListener('pageshow',flush)
window.addEventListener('storage',e=>{if(e.key===NS+'signout:'+uid&&uid!=='guest'){changeAccount('guest');modal.innerHTML='';return}
 if(e.key===address(uid))try{s=load(uid);syncStatus()}catch{blocked=true}})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){flush();refreshDay()}})
const Shelf={stored:()=>!blocked,total:()=>Object.values(s.found).reduce((n,f)=>n+Object.keys(f).length,0),find:(n,i)=>commit(a=>{(a.found[n]??={})[i]??=Date.now()},false)}
