// Isolated official emulator only. This fixture cannot be pointed at a hosted service.
const assert=require('node:assert/strict'),vm=require('./context.cjs')(['verses','scenes','ledger'],{crypto})
const base='projects/demo-journey-3/databases/(default)/documents'
const url='http://127.0.0.1:8797/v1/'+base,scope=crypto.randomUUID()
const wait=ms=>new Promise(r=>setTimeout(r,ms))
async function request(path,body,server=url){
 const res=await fetch(server+path,{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,headers:{'Content-Type':'application/json'},signal:AbortSignal.timeout(25000)})
 const json=await res.json()
 if(!res.ok)throw Error('HTTP '+res.status+' '+(json.error?.status||''))
 return json
}
function unit(user,device='a'){
 const a=vm.fresh(user),p=vm.pageFor('NUM20')
 vm.addNote(a,p.n,device,'fiction '+device)
 vm.finishChapter(a,p,{noteId:device},'2027-01-01',9)
 return a
}
async function send(a,{slow=0,lost=false,id=scope+'-'+a.owner,delayCommit=0}={}){
 for(let tries=0;tries<8;tries++)try{
  const path=base+'/trial/'+id
  const {transaction}=await request(':beginTransaction',{})
  const arr=await request(':batchGet',{documents:[path],transaction})
  const snap=(arr[0]||arr).found
  const r=snap?JSON.parse(snap.fields.model.stringValue):vm.fresh(a.owner)
  if(slow&&tries===0)await wait(slow)
  vm.transact(a,r,a.owner)
  await request(':commit',{transaction,writes:[{update:{name:path,fields:{model:{stringValue:JSON.stringify(r)}}}}]})
  if(delayCommit)await wait(delayCommit)
  if(!lost)vm.acknowledge(a,r)
  return r
 }catch(e){if(!/409|ABORTED|FAILED_PRECONDITION/.test(e.message)||tries===7)throw e;await wait(60+tries*80)}
}
const verify=(r,n=1)=>{
 assert.deepEqual([Object.keys(r.completed).length,Object.keys(r.records).length,r.stats.totalDays,r.profileDays,Object.keys(r.notes).length,r.items.length],[1,1,1,1,n,2])
}
async function main(){
 let a=unit('E1')
 await assert.rejects(request('/trial/blocked'),/403/)
 await assert.rejects(send(a,{id:'blocked'}),/403/)
 assert.equal(a.pending.length,1)
 verify(await send(JSON.parse(JSON.stringify(a))));console.log('E1 deny/reopen/recover OK')
 a=unit('E2')
 const proxy=require('node:http').createServer((req,res)=>res.destroy())
 await new Promise(ok=>proxy.listen(0,'127.0.0.1',ok))
 try{await assert.rejects(request(':beginTransaction',{},'http://127.0.0.1:'+proxy.address().port+'/v1/'+base))}finally{proxy.close()}
 assert.equal(a.queue.length,1);verify(await send(JSON.parse(JSON.stringify(a))));console.log('E2 socket closed/reopen OK')
 a=unit('E3')
 await Promise.all([send(structuredClone(a)),send(structuredClone(a))]);verify(await send(a));console.log('E3 two tabs OK')
 a=unit('E4')
 await Promise.all([send(structuredClone(a),{slow:270}),send(unit('E4','b'),{slow:270})]);verify(await send(a),2);console.log('E4 two writers OK')
 a=unit('E5a');const b=vm.fresh('E5b')
 verify(await send(a));assert.equal(Object.keys((await send(b)).completed).length,0)
 assert.throws(()=>vm.transact(a,b,b.owner));verify(await send(vm.fresh('E5a')));console.log('E5 switch OK')
 a=unit('E6')
 const op=send(a,{delayCommit:10500,lost:true})
 await wait(10000)
 assert.equal(a.queue.length,1)
 verify(await send(a));verify(await send(a));verify(await op);console.log('E6 late acknowledgement/replay twice OK')
}
main().catch(e=>{console.error(e);process.exitCode=1})
