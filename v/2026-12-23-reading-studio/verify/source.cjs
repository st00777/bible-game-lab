const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const ref=process.argv[2],old='../2026-12-23-seven-days-r4/'
const ctx=()=>vm.createContext({console:{log(){},error(){},warn(){}},URLSearchParams,location:{search:''},matchMedia:()=>({matches:false}),document:{addEventListener(){}}})
function setup(files){const w=ctx();w.self=w
 for(const f of files)vm.runInContext(fs.readFileSync(f+'.js','utf8'),w)
 return t=>JSON.parse(JSON.stringify(vm.runInContext(t,w)))}
const official=setup(['schedule','content','core'].map(x=>path.join(ref,x)))
const local=setup(['../2026-12-22-journey-notes/catalog','../2026-12-22-traveler/rules','../2026-12-22-traveler/achievements',...['projection','model','art-data','art','chapters'].map(x=>old+x),...['NUM','LEV','ROM'].map(x=>'../2026-12-22-journey-notes/books/'+x)])
const fields='verse verseRef guide scene q choices responses reflection reflectionTitle node type baseItem bonusItem interact'.split(' ')
const keys=['NUM10','LEV19','NUM26','ROM12']
for(const k of keys){
 const f='getChapter("'+k+'")',a=official(f),b=local(f)
 for(const prop of fields)assert.deepEqual(b[prop],a[prop],k+':'+prop)
 for(const bonus of [true,false]){
 const t='computeCompletion({data:'+f+',chapter:"'+k+'",hasBonus:'+bonus+',gender:"n",xp:10,level:1,completed:{},dayChapters:getScheduleChapters(findScheduleDate("'+k+'")),today:findScheduleDate("'+k+'")})'
 assert.deepEqual(local(t),official(t))
 }
}
console.log(JSON.stringify({reference:'4780a51',keys,fields,completionCases:keys.length*2}))
