'use strict'
// Same K50 keys, isolated from the other GitHub Pages applications and every earlier lab.
// Each guest sample represents a different local installation. It never borrows a member id.
const guestSamples=['guest','visitor','A','new']
const storeName=id=>guestSamples.includes(id)?id:'members'
const markKey=id=>'jr1:guide:'+(guestSamples.includes(id)?'guest':id)
const temporary=new Map(),unwritable=new Set()
let opening
function openMarks(){
 if(!opening)opening=new Promise((resolve,reject)=>{
  const request=indexedDB.open('jr1:lab.crossing.20261223.r2',1)
  request.onupgradeneeded=()=>{
   for(const name of [...guestSamples,'members'])request.result.createObjectStore(name)
  }
  request.onblocked=request.onerror=()=>reject(Error('storage unavailable'))
  request.onsuccess=()=>resolve(request.result)
 })
 return opening
}
async function localMark(op,id){
 const key=markKey(id),store=storeName(id),slot=store+key
 if(op==='write'||op==='remove')temporary.set(slot,op==='write')
 const fallback=()=>temporary.get(slot)||false
 if(op==='read'&&unwritable.has(slot))return fallback()
 let timer
 try{
  return await Promise.race([
   openMarks().then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction(store,op==='read'?'readonly':'readwrite')
    const table=tx.objectStore(store)
    if(op==='write')table.put('1',key)
    if(op==='remove')table.delete(key)
    const result=table.get(key)
    tx.oncomplete=()=>resolve(result.result==='1')
    tx.onabort=()=>reject(Error('not stored'))
   })),
   new Promise(resolve=>{timer=setTimeout(()=>resolve(fallback()),650)})
  ])
 }catch{if(op!=='read')unwritable.add(slot);return fallback()}
 finally{clearTimeout(timer)}
}
