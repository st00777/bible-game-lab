const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('node:assert/strict')
const [dir,cache]=process.argv.slice(2)
if(!dir||!cache)throw Error('node verify/contracts.cjs path-to-dev-checkout CUNP1-cache')
const read=f=>fs.readFileSync(f,'utf8'),old='../2026-12-22-traveler/'
const cc=vm.createContext({console:{log(){},error(){},warn(){}}})
cc.self=cc
for(const f of ['schedule','content','core'])vm.runInContext(read(path.join(dir,f+'.js')),cc)
const w=vm.createContext({URLSearchParams,location:{search:''},matchMedia:()=>({matches:false}),document:{addEventListener(){}}})
const run=x=>vm.runInContext(x,w),plain=x=>JSON.parse(JSON.stringify(x))
for(const f of ['../2026-12-22-journey-notes/catalog',old+'rules',old+'achievements','projection','model','art-data','art','chapters'])run(read(f+'.js'))
const live=x=>vm.runInContext(x,cc)
const fixtures=JSON.parse(read(path.join(dir,'docs/integration/phase6-examples/players.json'))).玩家
const summary={players:[],scripture:[],drift:[],catalog:{},forms:{}}
const same=(a,b)=>assert.deepEqual(plain(a),plain(b))
for(const [key,{state:s,推導結果:z}] of Object.entries(fixtures)){
 run('choose("'+key[0]+'")')
 same(run('[days(),byDate().length,unlocked(),booksDone(),byDate(),s.items.map(itemIdentity)]'),[z.累積天數,z.完成章數,z.首頁衣櫃鈕,z.完走卷數,z.旅程順序,z.裝備識別碼])
 for(const [slot,v] of Object.entries(z.穿戴反查))same(run('candidates("'+slot+'").map(itemIdentity)'),v.背包裡對得上的)
 for(const i of s.items)if(i.chapter!=='starter')same(run('itemText('+JSON.stringify({...i,desc:'STALE'})+')'),live('currentItemVerse('+JSON.stringify(i)+')'))
 summary.players.push([key[0],z.累積天數,z.完成章數,z.首頁衣櫃鈕])
}
same(run('SCHEDULE'),live('SCHEDULE'))
same(run('TITLE_LADDER'),live('TITLE_LADDER'))
const fields=['verse','verseRef','baseItem','bonusItem','scene','q','choices','responses','reflectionTitle','reflection','guide','interact']
for(const b of run('BOOKS'))run(read('../2026-12-22-journey-notes/books/'+b.key+'.js'))
const all=run('CHAPTERS'),sameText=x=>x.replace(/[\s「」『』]/g,'').replace(/裏/g,'裡')
for(const d of all){
 const key=run('chapterKey('+JSON.stringify(d.chapter)+')')
 const current=live('getChapter('+JSON.stringify(d.chapter)+')')
 for(const field of fields)if(JSON.stringify(current[field])!==JSON.stringify(d[field]))summary.drift.push([key,field])
 const kind=run('interactKind(getChapter("'+key+'"))')
 summary.forms[kind]=(summary.forms[kind]||0)+1
 const check=run('get("'+key+'")')
 assert(check.d.guide&&check.book,key)
 for(const n of ['baseItem','bonusItem'])assert.equal(run('itemText({...getChapter("'+key+'").'+n+',chapter:getChapter("'+key+'").chapter,desc:"obsolete"})'),current[n].desc.trim())
 for(const hasBonus of [true,false]){
  const command='computeCompletion({data:getChapter("'+key+'"),chapter:getChapter("'+key+'").chapter,hasBonus:'+hasBonus+',gender:"n",xp:75,level:2,completed:{},dayChapters:getScheduleChapters(findScheduleDate(getChapter("'+key+'").chapter)),today:"2027-01-01"})'
  same(run(command),live(command))
 }
}
summary.catalog={chapters:all.length,items:all.length*2,looks:new Set(all.flatMap(d=>[d.baseItem,d.bonusItem].map(i=>i.slot+i.emoji))).size,bookCount:run('BOOKS.length')}
for(const key of new Set([...run('route.flat()'),...run('visits.flatMap(v=>getScheduleChapters(v).map(chapterKey))'),'PHM1','ROM2','ACT26','NUM18'])){
 const source=read(path.join(cache,key.match(/^[A-Z]+/)[0],key.replace(/^[A-Z]+/,'')+'.html'))
 assert(source.includes('CUNP1|新標點和合本(神)'))
 const d=run('getChapter("'+key+'")')
 const n=Number(d.verseRef.match(/[:：](\d+)/)[1])
 const end=Number(d.verseRef.match(/[-–](\d+)$/)?.[1]||n)
 let ref=''
 for(let j=n;j<=end;j++){
  const raw=source.split('<b>'+j+'</b>')[1].split(/<b>\d+<\/b>|<h[1-6]>|<hr/)[0]
  ref+=[...raw.matchAll(/<span>([\s\S]*?)<\/span>/g)].map(m=>m[1].replace(/<[^>]+>/g,'')).join('')
 }
 const status=sameText(d.verse)===sameText(ref)?'exact':sameText(ref).includes(sameText(d.verse))?'partial':'check'
 summary.scripture.push([key,n,status])
}
console.log(summary.catalog,summary.forms,summary.drift.slice(0,12),summary.drift.length)
same(summary.scripture.filter(t=>t[2]!=='exact').map(t=>t[0]),['ROM12','COL3','NUM18','PHM1'])
const results=JSON.parse(read('../2026-12-23-seven-days-r4/checks/scripture.json'))
for(const row of summary.scripture){
 const verdict=results.find(x=>x.key===(row[0]==='ACT26'?'26':row[0])&&x.field==='verse')
 if(verdict)row.push(verdict.verdict)
}
assert.equal(summary.drift.length,0)
run('choose("guest");')
for(let j=0;j<7;j++){
 run('day='+j)
 for(const key of run('todayKeys()')){
  run('c=get("'+key+'");run={k:c.n,confirmed:true,...(interactKind(c.d)==="none"?{choice:"A"}:{interact:{kind:interactKind(c.d),result:"skip"}}),note:"x",responded:true}')
  assert(run('markRead()'));assert(!run('markRead()'))
  assert(run('finalize()'));assert.equal(run('finalize()'),null)
  assert.equal(run('days()'),j+1)
  assert.equal(run('Object.keys(account.notes).length'),0)
  same(run('unpack(pack()).s.items.map(itemIdentity)'),run('s.items.map(itemIdentity)'))
 }
}
same(run('[days(),s.streak,byDate().length,account.stats.readCount,account.stats.reflectionCount]'),[7,7,9,9,9])
same(run('unpack(pack()).s.completed'),run('s.completed'))
for(const n of [7,30,100,300])assert.equal(run('days(fixture("'+n+'").s)'),n)
assert(run('choose("catchup");days()===1&&unlocked()'))
assert(run('choose("E");returning()&&candidates("hat").length===2&&!featured()&&!itemText(s.items[1])&&awardList().some(i=>i.key==="first_share")'))
assert(run('choose("volume");c=get("PHM1");run={k:c.n,confirmed:true,choice:"A"};finalize().volume&&s.title==="啟程者"'))
assert.equal(run('roster.reduce((sum,x)=>sum+x[1],0)'),601730)
run('choose("300")')
run("s.gender='m';s.body='🧔';s.items=s.items.filter(i=>i.emoji!=='🧔')")
assert.equal(run("worn().body"),null)
run("s.items.push({chapter:'NUM34',slot:'body',name:'一個首領',emoji:'🧔'})")
assert(run("worn().body.maybeFace"))
run("s.gender='n'")
assert.equal(run('worn().body.name'),'一個首領')
summary.seven={days:7,chapters:9,read:9,reflections:9}
fs.writeFileSync('checks/contracts.json',JSON.stringify(summary,null,2))
console.log('ok',summary.players.length,summary.scripture.length)
