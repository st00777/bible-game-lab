const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict')
const ctx=vm.createContext({location:{search:''},URLSearchParams,console})
const run=code=>vm.runInContext(code,ctx)
for(const f of ['catalog','rules','achievements','model','world'])run(fs.readFileSync(f+'.js','utf8'))
for(const f of ['rules.js','achievements.js','guide.js','coach.js','voice.js']){
 assert(fs.readFileSync(f).equals(fs.readFileSync('../2026-12-22-journey-notes/'+f)))
}
const out=run(`(()=>{
 const variants=['m','f','n'].map(gender=>{
  switchDay('first',true);starter(gender)
  const before=[...s.items]
  for(const day of keys){
   s.date=day
   for(const raw of SCHEDULE[day])complete(kc(raw),{note:'test'})
  }
  const inventory=s.items.map(itemIdentity),all=s.items.filter(i=>wearable.includes(i.slot))
  const saved=JSON.stringify(s.items),mapped=all.map(i=>{wear(i);return [i.slot,look(i),dresser()[i.slot]===i]})
  const groups=new Map()
  for(const i of all){const key=i.slot+'|'+i.emoji;groups.set(key,(groups.get(key)||0)+1)}
  return {gender,days:days(),chapters:completed().length,items:s.items.length,wearables:all.length,titles:s.items.filter(i=>i.slot==='title').length,shared:all.filter(isShared).length,distinct:new Set(inventory).size,ambiguousIcons:[...groups.values()].filter(v=>v>1).length,stable:saved===JSON.stringify(s.items)&&before.every(i=>s.items.includes(i)),allMapped:mapped.every(a=>a[1]&&a[2]),models:[...new Set(mapped.map(a=>a[1]))]}
 })
 const before=simulate('30'),data=JSON.stringify(before)
 const pref0=pref();const a=stitch()
 before.streak=0;const retained=days()===30&&entitled()&&JSON.stringify(stitch())===JSON.stringify(a)
 const day=s.date,stats=JSON.stringify(s.stats)
 const id=kc(SCHEDULE[day][0]);const first=complete(id),count=s.items.length,again=complete(id)
 return {variants,retained,replayNoNewItems:!again.loot.length&&s.items.length===count,plates:Object.keys(plates),bounds: Object.entries(plates).every(([key,[pose,x,y,h,f]])=>[x,y,h,f].every(Number.isFinite)&&x>0&&x<100&&y-h>0)}
})()`)
for(const r of out.variants)assert(r.stable&&r.distinct===r.items&&r.allMapped&&r.chapters===315)
assert(out.retained&&out.replayNoNewItems&&out.bounds)
const files=fs.readdirSync('atelier')
out.files=Object.fromEntries(files.map(n=>[n,fs.statSync('atelier/'+n).size]))
for(const k of out.plates)assert(fs.existsSync(run('fileOf('+JSON.stringify(k)+')')))
for(const f of ['stand0','stand1','sit0','sit1','scroll','lamp','barley','olive','straw','turban','journal'])assert(files.includes(f+'.webp'))
for(const f of ['staff','sword','tablets'])assert(files.includes(f+'.svg'))
console.log(out.variants.map(({models,...o})=>o));fs.writeFileSync('checks/assets.json',JSON.stringify(out,null,2))
