const {chromium}=require('playwright'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const rows=[]
 for(const port of process.argv.includes('both')?[8037,8036]:[8037]){
 const p=await ctx.newPage(),base='http://127.0.0.1:'+port+'/'
 p.setDefaultTimeout(5000)
 await p.route('**/*',r=>r.request().url().startsWith(base)&&r.request().method()==='GET'?r.continue():r.abort())
 const f=p.frameLocator('iframe'),l=s=>f.locator(s).first(),tap=async a=>l(a.startsWith('.')||a.startsWith('[')?a:'[data-do="'+a+'"]').tap(),go=async k=>{await p.goto(base+k);await l('.begin').waitFor()}
 async function probe(name){
 await p.waitForTimeout(250)
 const cue=await l('.words b').isVisible()?await l('.words b').innerText():''
 rows.push({port,name,cue});console.log(port,name,cue||'quiet')
 await p.screenshot({path:'baseline-'+port+'-'+name+'.png'})
 }
 await go('');await tap('.painting');await tap('spot:0');await tap('close');await probe('artReturn')
 await tap('start');await l('.jr-quote').waitFor();await tap('[data-act=close]');await probe('readReturn')
 await go('?guide=art');await tap('.painting');await tap('spot:1');await tap('close');await probe('practiceReturn')
 await go('');for(const i of [0,1]){
 await tap('start');await tap('.jr-proceed');await tap('choice:A');await tap('confirm');await tap('reflect');await tap('finish');await p.waitForTimeout(200)
 if(await l('.ceremony').isVisible())await tap('close')
 await probe('reward'+i)
 await tap('.loot .row');await tap('close');await tap('home')
 }
 await p.close()
 }
 fs.writeFileSync('before-after.json',JSON.stringify(rows,null,2))
 }finally{await b.close()}
})()
