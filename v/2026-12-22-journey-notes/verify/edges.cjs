require('./common.cjs')(async({go,tap,wait,ev,l,p,width,assert,online,dir,fs,snap,click,sleep,calls,ctx})=>{
 const rows=[],problems=[]
 async function layout(screen){
  const r=await ev(()=>{
   const box=document.querySelector('#voiceBox[open],#panel[open]')||document.body
   const issues=[],nodes=[...box.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width&&getComputedStyle(b).visibility!=='hidden')
   if(document.documentElement.scrollWidth>innerWidth+1||box.scrollWidth>box.clientWidth+1)issues.push('overflow')
   for(const b of nodes){
    const r=b.getBoundingClientRect()
    if(r.width<43.95||r.height<43.95||r.left<-.6||r.right>innerWidth+.6||b.scrollWidth>b.clientWidth+2)issues.push([b.dataset.do||b.dataset.act,Math.round(r.width),Math.round(r.height),Math.round(r.x),b.scrollWidth-b.clientWidth])
   }
   return {width:innerWidth,issues,buttons:nodes.length}
  })
  rows.push({screen,...r});if(r.issues.length)problems.push([screen,r.width,r.issues.slice(0,3)])
 }
 for(const [w,h] of [[320,568],[360,740],[390,844]]){
  await width(w,h);await go('?size=lg&light=night&day=7')
  for(const key of ['intro','settings','people','path','gear','traveler','painting:NUM20']){
   await tap(key);await layout(key)
   if(key==='intro'){await tap('practice:people');await tap('people');await layout('lesson')}
   if(key==='settings'){await tap('sim');await layout('sim')}
   await tap('close');if(key==='intro')await go('?size=lg&light=night&day=7')
  }
  await tap('voice');await layout('voice');await click('#voiceBox [data-do=voiceClose]')
  await tap('start');await wait('.jr-quote');await layout('read')
  await click('.jr-proceed');await layout('question');await tap('choice:A');await tap('confirm');await tap('reflect');await layout('reflection')
  await tap('finish');if(await l('.ceremony').count())await tap('close');await layout('completion')
 }
 fs.writeFileSync(dir+'edges.json',JSON.stringify(rows,null,2));console.log(JSON.stringify(problems.slice(0,8)));assert.equal(problems.length,0)
}).catch(e=>{console.error(e.stack.slice(0,560));process.exitCode=1})
