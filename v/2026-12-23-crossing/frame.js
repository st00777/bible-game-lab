// The game runs on an opaque origin. The only bridge accepts a bounded array of
// integers for the demo guest. No strings, identifiers, notes, choices or messages.
const child=document.querySelector('iframe'),key='jr1:lab.crossing.20261223.bookmark'
const query=new URLSearchParams(location.search),out=new URLSearchParams()
for(const [k,re] of Object.entries({who:/^(guest|visitor|new|member|[A-F]|7|30|100|300|return|volume|all|done|catchup)$/,day:/^[1-7]$/,v:/^[AB]$/,size:/^(sm|md|lg)$/,light:/^(day|night)$/,ai:/^off$/,view:/^(welcome|wardrobe|calendar|week|history|players|read|setup)$/,schedule:/^on$/})){
 const v=query.get(k)
 if(v&&re.test(v))out.set(k,v)
}
const valid=a=>Array.isArray(a)&&a.length>=10&&a.length<2200&&a.every(n=>Number.isInteger(n)&&n>=0&&n<=50000)
addEventListener('message',event=>{
 if(event.source!==child.contentWindow||event.origin!=='null')return
 const {type,value}=event.data||{}
 const reply=data=>event.source.postMessage(data,'*')
 try{
  if(type==='guide'){
   const {id,op,ticket}=event.data
   if(!/^(guest|visitor|new|member|[A-F]|7|30|100|300|return|volume|all|done|catchup)$/.test(id)||!Number.isSafeInteger(ticket))return
   const mark='jr1:lab.crossing.20261223.guide.'+id
   if(op==='write')localStorage.setItem(mark,'1')
   if(op==='remove')localStorage.removeItem(mark)
   reply({type:'marker',ticket,seen:localStorage.getItem(mark)==='1'})
  }else if(type==='forget')localStorage.removeItem(key)
  else if(type==='resume'){
   const a=JSON.parse(localStorage.getItem(key)||'null')
   reply({resume:valid(a)?a:null})
  }else if(type==='remember'&&valid(value)){
   localStorage.setItem(key,JSON.stringify(value))
   reply({stored:true})
  }
 }catch{reply(type==='guide'?{type:'marker',ticket:event.data.ticket,failed:true}:{stored:false})}
})
child.src='journey.html?'+out
// A tap delivered to the outer iframe element instead of its document can occur
// after mobile browser chrome changes. Never synthesize or replay the missing tap.
let originalWidth=innerWidth
function resetFrame(){
 if(originalWidth===innerWidth)return
 originalWidth=innerWidth
 child.style.height=''
 document.getElementById('safe')?.remove()
}
addEventListener('resize',resetFrame)
child.addEventListener('pointerdown',e=>{
 if(e.target!==child||e.clientY<innerHeight-96||document.getElementById('safe'))return
 const help=document.createElement('div')
 help.id='safe'
 help.role='status'
 help.textContent='瀏覽器擋住了下緣，已留出操作空間。請重新點選。'
 help.style.cssText='height:86px;box-sizing:border-box;display:grid;place-content:center;padding:6px 18px;font:16px/1.6 sans-serif;text-align:center'
 document.body.append(help)
 child.style.height='calc(100dvh - 86px)'
})
