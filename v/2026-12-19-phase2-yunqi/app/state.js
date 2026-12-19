// Edition II uses its own browser storage. It never imports or writes the first edition.
const Shelf=(()=>{
 const key='wilderness.ii.1', ids=[6,9,10,13],clean=()=>({version:1,name:'晨曦',last:6,pace:'full',wear:null,found:{},done:{},blessing:null,notes:{},drafts:{},size:1,sound:false,reduce:false,shared:false,keep:null})
 let saved=true,s=clean(),blocked=false
 try{const raw=JSON.parse(localStorage.getItem(key)||'null');if(raw){
  if(raw.version!==1||!['notes','drafts','found','done'].every(k=>raw[k]&&typeof raw[k]==='object')||!ids.includes(raw.last))throw Error('Unexpected records')
  Object.assign(s,raw)
 }}catch{saved=false;blocked=true}
 function commit(change){
  if(blocked)return false
  try{
   const record=JSON.parse(localStorage.getItem(key)||'null')
   if(record&&record.version!==1)throw Error('newer record')
   const n=Object.assign(clean(),record||{})
   change(n);localStorage.setItem(key,JSON.stringify(n))
   Object.assign(s,n);saved=true;return true
  }catch{saved=false;return false}
 }
 window.addEventListener('storage',e=>{
  if(e.key!==key&&e.key!==null)return
  try{const incoming=JSON.parse(e.newValue||'null')||clean()
   if(incoming.version!==1)return
   const privateChange=s.shared!==incoming.shared
   Object.assign(s,incoming)
   if(privateChange||!e.newValue){closeSheet();backup={};Music.mute();home(s.last);return}
   if(place==='home')home(c.n)
   else if(place==='read'){syncGear();$('#verses').innerHTML=verses()}
   else syncHeader()
  }catch{}
 })
 function find(id,i){
  if(!Number.isInteger(i)||!ids.includes(id)||i<0||i>=3||s.found[id]?.[i])return false
  commit(n=>{(n.found[id]??={})[i]=Date.now()});return !!s.found[id]?.[i]
 }
 function finish(id){return commit(n=>{n.done[id]??=Date.now();n.last=id})}
 const count=id=>Object.keys(s.found[id]||{}).length
 const total=()=>ids.reduce((q,id)=>q+count(id),0)
 function reset(){try{localStorage.removeItem(key);blocked=false;saved=true;Object.assign(s,clean());return true}catch{return false}}
 return {s,commit,find,finish,count,total,reset,stored:()=>saved,key}
})()
const {s}=Shelf

