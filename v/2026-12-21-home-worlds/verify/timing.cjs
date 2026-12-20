require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap})=>{
 const test={online,navigator:await p.evaluate(()=>navigator.userAgent),method:'default read, first visit, NUM20. Timing from navigation to first stable fully visible mounted quote. No thinking interval. HTTP cache bypassed by routing.',measurements:[],summary:[]}
 for(const [w,h] of [[390,844],[360,740]]){
  await width(w,h)
  for(let i=0;i<5;i++)for(const v of i%2?['B','A']:['A','B']){
   await go('?v='+v)
   const btn=await l('.begin').boundingBox()
   const ready=await p.evaluate(()=>performance.now())
   const art=await ev(()=>[...document.querySelectorAll('img')].map(img=>img.getAttribute('src')))
   assert.equal(await ev(()=>settings.pace),'read')
   await tap('start');await wait('.jr-quote')
   const info=await ev(async()=>{
    await Promise.all([...document.querySelectorAll('.jr-root img')].filter(im=>im.loading!=='lazy').map(im=>im.decode().catch(()=>{})))
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    const q=document.querySelector('.jr-quote'),r=q.getBoundingClientRect(),hit=document.elementFromPoint(r.left+12,r.bottom-9)
    return {whole:r.top>24&&r.bottom<=innerHeight&&q.contains(hit)&&q.textContent===c.d.verse,top:r.top,bottom:r.bottom}
   })
   const ms=await p.evaluate(()=>Math.round(performance.now()))
   assert(info.whole,JSON.stringify(info))
   test.measurements.push({w,h,v,i,steps:1,ms,ready:Math.round(ready),btn,art,...info})
   if(!i)await snap(v+'-verse'+w)
  }
  for(const v of ['A','B']){
   const rows=test.measurements.filter(r=>r.w===w&&r.v===v).sort((a,b)=>a.ms-b.ms)
   const {btn}=rows[2],metrics={v,w,h,median:rows[2].ms,range:[rows[0].ms,rows.at(-1).ms],btn}
   test.summary.push(metrics);console.log(metrics)
  }
 }
 fs.writeFileSync(dir+'timing.json',JSON.stringify(test,null,2))
}).catch(e=>{console.log(e.stack.slice(0,460));process.exitCode=1})
