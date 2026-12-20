require('./common.cjs')(async({go,snap,tap,wait,ev,l,width,sleep,assert,online,dir,fs,calls})=>{
 const report={layouts:0,issues:[],states:{},samples:[]}
 for (let [v,id] of ['A','B'].flatMap(v=>['first','7','30','return'].map(id=>[v,id]))){
  await width(390,844);await go('?v='+v+'&day='+id)
  const r=await ev(()=>({count:days(),n:completed().length,old:displayKey(),day:s.date,last:Object.values(s.completed).at(-1),title:today(),msg:document.body.innerText.includes('（範例）'),variant:settings.v,storage:['localStorage','sessionStorage','indexedDB'].map(name=>{try{if(name==='indexedDB')window[name].open('probe');else window[name].length;return false}catch{return true}}),origin:window.origin}))
  assert.equal(r.origin,'null');assert.ok(r.storage.every(Boolean));assert.equal(r.msg,false);assert.equal(r.variant,v);assert.equal(r.title,'NUM20')
  assert.equal(r.count,{first:0,7:7,30:30,return:30}[id]);report.states[v+id]=r
  await snap(v+'-'+id)
  for(const size of ['sm','md','lg']){
   await ev(t=>{settings.size=t;size()},size)
   for(const [w,h] of (online?[[360,740],[390,844],[1280,820]]:[[320,568],[360,740],[390,844],[430,932],[568,320],[768,1024],[1280,820]])){
    await width(w,h);await ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const issues=await ev(()=>{
     const errors=[],$=s=>document.querySelector(s)
     if(document.documentElement.scrollWidth>innerWidth+1)errors.push('overflow')
     let entry=$('.begin').getBoundingClientRect()
     if(entry.bottom>$('.lab').getBoundingClientRect().top+1&&innerHeight>=560)errors.push('entry '+entry.bottom)
     for(const b of document.querySelectorAll('button')){
      const r=b.getBoundingClientRect();if(!r.width)continue
      if(b.scrollWidth>b.clientWidth+2||r.width<43||r.height<43)errors.push([b.dataset.do,Math.round(r.width),Math.round(r.height),b.scrollWidth-b.clientWidth].join('/'))
     }
     return errors
    })
    report.layouts++
    if(issues.length)report.issues.push([v,id,size,w,issues])
    if(size==='lg'&&id==='return'&&[320,360,768,1280].includes(w))await snap('large-'+v+w)
   }
  }
  console.log(v,id,report.layouts,'issues',report.issues.length)
 }
 assert(![...calls].some(x=>x.includes('desk.js')||x.includes('ui/reader/')||x.startsWith('books/')))
 report.requests=[...calls]
 fs.writeFileSync(dir+'matrix.json',JSON.stringify(report,null,2))
 console.log(report.issues.slice(0,4));assert.equal(report.issues.length,0)
}).catch(e=>{console.log(e.message.slice(-500));process.exitCode=1})
