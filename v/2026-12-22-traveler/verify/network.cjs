require('./common.cjs')(async({go,ev,l,tap,click,wait,snap,sleep,ctx,base,p,dir,assert,fs,errors})=>{
 const log={},cdp=await ctx.newCDPSession(p)
 await cdp.send('Network.enable')
 await cdp.send('Network.setCacheDisabled',{cacheDisabled:true})
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
 await p.addInitScript(()=>{window.slow=[];new PerformanceObserver(x=>slow.push(...x.getEntries().map(t=>Math.round(t.duration)))).observe({entryTypes:['longtask']})})
 await p.emulateMedia({reducedMotion:'reduce'})
 const speed={offline:false,latency:180,downloadThroughput:131072,uploadThroughput:65536}
 await cdp.send('Network.emulateNetworkConditions',speed)
 p.setDefaultTimeout(35000);await go('?day=100&pace=full&guide=off')
 const ms=()=>p.evaluate(()=>Math.round(performance.now()))
 const startMs=await ms();await tap('start');await wait('.jr-quote');const verseMs=await ms()
 await wait('.jr-proceed');assert.equal(await ev(()=>place),'read')
 assert.equal(await ev(()=>reduced()),true)
 await snap('six-slow');log.slow={speed,startMs,verseMs,readMs:await ms(),pageLongTasks:await p.evaluate(()=>slow),frameLongTasks:await ev(()=>slow),reduced:true}
 await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:0,downloadThroughput:-1,uploadThroughput:-1})
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
 for(const [id,pattern,selector] of [['backdrop','**/atelier/rock.webp','.panorama[hidden]'],['body','**/atelier/sit0.webp','.actor.noFigure'],['hat','**/atelier/turban.webp','.actor.incomplete'],['images','**/*.webp','.panorama[hidden]']]){
  const handler=r=>r.abort()
  await p.route(pattern,handler);await go('?day=100&guide=off');await wait('.begin');await l(selector).first().waitFor({state:'attached'})
  await snap('six-fail-'+id)
  await tap('start');await wait('.jr-quote');await click('.jr-proceed');await tap('choice:A');await tap('confirm');await tap('reflect');await tap('finish')
  assert(await ev(()=>s.completed.NUM20&&gearFor('NUM20').length===1));log[id]='completed'
  await p.unroute(pattern,handler)
 }
 log.errors=errors;fs.writeFileSync(dir+'network.json',JSON.stringify(log,null,2));console.log(log)
}).catch(e=>{console.error(e.stack.slice(0,800));process.exitCode=1})
