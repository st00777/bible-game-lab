const fs=require('fs'),crypto=require('crypto'),z=require('zlib'),vm=require('vm'),path=require('path'),assert=require('assert/strict')
const read=name=>fs.readFileSync(name)
const c=vm.createContext({fine:x=>x,E:x=>x,toggle:(a,t)=>t,URLSearchParams,location:{search:''},document:{addEventListener(){}},matchMedia:()=>({matches:false})})
const run=t=>vm.runInContext(t,c)
const old='../2026-12-22-traveler/',older='../2026-12-22-journey-notes/'
const js=[old+'icons',older+'catalog',old+'rules',old+'achievements','projection','model','art-data','art','leaves','chapters','collection']
for(const f of js)run(read(f+'.js').toString())
const manifest={}
function count(file){
 const body=read(file)
 if(file.endsWith('.webp'))assert(body.length<=250*1024,file)
 manifest[file]={bytes:body.length,gzip:z.gzipSync(body).length,sha256:crypto.createHash('sha256').update(body).digest('hex')}
}
for(const n of fs.readdirSync('.'))if(/\.(css|js|html)$/.test(n))count(n)
for(const n of fs.readdirSync('art'))if(/\.(svg|webp)$/.test(n))count('art/'+n)
count('img/reader/num9-cloud-pillar.webp')
for(const f of [old+'icons.js',old+'rules.js',old+'achievements.js',old+'desk.js',older+'catalog.js','../2026-12-20-phase4-reading/art/letter.webp'])count(f)
for(const b of run('BOOKS'))count(older+'books/'+b.key+'.js')
for(const n of fs.readdirSync(old+'art').filter(n=>/^(march|home-|avatar|traveler|pin|seal-|room)/.test(n)))count(old+'art/'+n)
for(const folder of ['img/reader','atelier'])for(const n of fs.readdirSync(old+folder))count(old+folder+'/'+n)
run('choose("all")')
const keys=run('route.flat()'),chapters=run('chapters')
const plans=keys.map(k=>{
 const p=run('get("'+k+'")'),file=run('sceneSrc(get("'+k+'"))')
 assert(manifest[file]);assert(run('visual("'+k+'")'))
 const extra=k==='COL3'?[old+'art/home-0.webp',old+'art/home-1.webp']:k==='NUM9'?[old+'img/reader/num9-cloud-pillar.webp',old+'img/reader/num9-cloud-camp.webp',old+'art/march.webp']:[]
 return {chapter:k,additional:extra,method:chapters[k][4],alt:p.alt,plate:file,bytes:manifest[file].bytes,anchors:run('plates["'+p.art+'"]||null')}
})
const kit=run('catalogItems').filter(i=>i.slot!=='title')
const groups=new Map(),forms={}
for(const i of kit){
 const id=i.slot+'|'+i.emoji,form=run('look('+JSON.stringify(i)+')')
 if(groups.has(id))assert.equal(groups.get(id),form)
 groups.set(id,form)
}
for(const [id,form] of groups)forms[form]=(forms[form]||0)+1
assert.equal(groups.size,390)
assert(run('Object.keys(slots).flatMap(k=>groups(k)).flat().length===s.items.length'))
const bytes=list=>list.reduce((r,i)=>{for(const k of ['bytes','gzip'])r[k]+=manifest[i][k];return r},{bytes:0,gzip:0})
const boot=['index.html','frame.js','journey.html','journal.css','leaves.css',...js.map(x=>x+'.js'),'calendar.js','care.js','app.js','crossing.css','guide.js','coach.js','settings.js','storage.js','marks.js']
const shell=bytes(boot),sea=bytes([...boot,old+'atelier/sea.webp',old+'atelier/stand0.webp'])
const lum=hex=>hex.match(/../g).map(h=>parseInt(h,16)/255).reduce((n,c,i)=>n+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4),0)
const contrast=[]
for(const [fg,bg] of [['183b40','fff9e9'],['485d59','fff9e9'],['87512a','fff9e9'],['195751','fff7dc'],['485d59','f4ebd2'],['87512a','f4ebd2'],['fff3d7','12313a'],['d2d9c9','1c4045'],['ffd493','1c4045'],['143336','f5d198'],['fff5d9','0e3040'],['f8d599','0e3040']]){
 const ratio=(Math.max(lum(fg),lum(bg))+.05)/(Math.min(lum(fg),lum(bg))+.05)
 assert(ratio>=4.5);contrast.push([fg,bg,Number(ratio.toFixed(2))])
}
const report={shell,sea,plans,forms,contrast,files:manifest}
fs.writeFileSync('checks/assets.json',JSON.stringify(report,null,2));console.log(shell,sea,forms,contrast.length)
