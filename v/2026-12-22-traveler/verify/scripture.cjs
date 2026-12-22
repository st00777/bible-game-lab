const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const dir=process.argv[2]
if(!dir)throw Error('Usage: node verify/scripture.cjs CUNP1-cache')
const ctx=vm.createContext({URLSearchParams,location:{search:''}})
for(const file of ['catalog','rules','achievements','model','world'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),ctx)
const same=x=>x.replace(/[\s「」『』]/g,'').replace(/裏/g,'裡')
const log=[]
for(const key of ['GEN37','NUM26','LEV19','ROM12','PSA23','EXO14','NUM9','NUM20','NUM21']){
 const source=fs.readFileSync(dir+'/'+key+'.html','utf8')
 assert(source.includes('CUNP1|新標點和合本(神)'))
 const d=vm.runInContext('artData("'+key+'").d',ctx)
 const n=Number(d.verseRef.match(/[:：](\d+)/)[1])
 const start=source.split('<b>'+n+'</b>')[1],stop=start.split(/<b>\d+<\/b>|<h[1-6]>|<hr/)[0]
 const ref=[...stop.matchAll(/<span>([\s\S]*?)<\/span>/g)].map(m=>m[1].replace(/<[^>]+>/g,'')).join('')
 const exact=same(d.verse)===same(ref)
 if(!exact)console.log(key,d.verse,ref.slice(0,120))
 log.push({chapter:key,n,version:true,exact})
}
console.log(log.filter(i=>i.exact).length,'/',log.length)
assert(log.every(i=>i.exact))
fs.writeFileSync('checks/scripture.json',JSON.stringify(log,null,2))
