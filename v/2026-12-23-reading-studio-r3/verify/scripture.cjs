// Run with paths to a checkout of CC's verification script and its local CUNP1 cache.
const fs=require('node:fs'),{execFileSync}=require('node:child_process'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const [repo,cache]=process.argv.slice(2).map(x=>path.resolve(x))
const chapters=['EXO19','NUM3','NUM7','NUM9','NUM10','LEV19','NUM26','ROM11','ROM12']
const byChapter={},sources={}
for(const k of chapters){
 const [,book,n]=k.match(/^(\D+)(\d+)$/)
 const source=fs.readFileSync(path.join(cache,book,n+'.html'))
 assert(source.includes('CUNP1|新標點和合本(神)'))
 const txt=execFileSync(process.execPath,['scripts/verify-scripture.js','--offline','--cache',cache,'--dump',book,n],{cwd:repo,encoding:'utf8'})
 const url='https://rcuv.hkbs.org.hk/CUNP1/'+book+'/'+n+'/'
 assert(txt.startsWith('# CUNP1 '+book+' '+n+'（'+url+'）'))
 byChapter[k]=Object.fromEntries([...txt.matchAll(/^\d+:(\d+) (.*)$/gm)].map(m=>[m[1],m[2]]))
 sources[k]={url,sha256:crypto.createHash('sha256').update(source).digest('hex'),verses:Object.keys(byChapter[k]).length}
}
const normalize=s=>s.replace(/[\s「」『』]/g,'').replace(/裏/g,'裡')
const rendered=JSON.parse(fs.readFileSync('checks/displayed.json'))
const results={}
for (const [key,refs] of Object.entries({NUM10:[33,2,36],LEV19:[18,32,9],NUM26:[11,53,55],ROM12:[1,1,2]})){
 results[key]=[]
 for(const m of 'ABCD')for(const [i,v] of refs.entries()){
  const expected=normalize(byChapter[key][v]),actual=normalize(rendered[key+m][i])
  assert(actual && (expected===actual),key+m+' '+i)
  results[key].push([m,i,v,expected===actual?'整節':'節內原文'])
 }
}
console.log(JSON.stringify({sources,results},null,2))
