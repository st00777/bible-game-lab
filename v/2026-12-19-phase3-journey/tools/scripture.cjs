const {run}=require('./context.cjs')(['scenes']),fs=require('fs'),exec=require('util').promisify(require('child_process').execFile)
const cache=process.env.SCRIPTURE_CACHE
if(!cache)throw Error('Set SCRIPTURE_CACHE to a temporary directory outside this release.')
fs.mkdirSync(cache,{recursive:true})
const all=run('CHAPTERS').sort((a,b)=>Number(!String(a.chapter).startsWith('NUM'))-Number(!String(b.chapter).startsWith('NUM')))
const errors=[],fail=[],projections={},refs={},canon=s=>s.replace(/裡/g,'裏').replace(/[\n\s「」『』0-9]/g,'')
let count=0,idx=0,spots=0,quotations=0
const pictures=run('paintings')
async function worker(){
 while(idx<all.length){
 const d=all[idx++],key=run('chapterKey('+JSON.stringify(d.chapter)+')')
 const [,book,num]=run('BIBLE_LINKS['+JSON.stringify(d.chapter)+']').match(/\/([A-Z0-9]{3})\.(\d+)\./)||[]
 const f=cache+'/'+key+'.html'
 try{
 if(!fs.existsSync(f)){const {stdout}=await exec('curl',['-fsSL','--max-time','20','--retry','2','https://rcuv.hkbs.org.hk/CUNP1/'+book+'/'+num+'/']);if(!stdout.includes('CUNP1|新標點和合本(神)'))throw Error('version');fs.writeFileSync(f,stdout)}
 let raw=fs.readFileSync(f,'utf8')
 if(!raw.includes('CUNP1|新標點和合本(神)'))throw Error('version')
 const clean=s=>s.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim()
 const lines={}
 let current
 for(const m of raw.matchAll(/<b>(\d+)<\/b>|<span>([\s\S]*?)<\/span>|<\/article>|<script|<h[1-6]/g)){
  if(m[1]){current=m[1];lines[current]=''}
  else if(m[2]&&current)lines[current]+=clean(m[2])
  else current=null
 }
 const text=canon(clean(raw.replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g,'')))
 const v=d.verseRef.match(/[:：]\s*(\d+)/)?.[1]
 if(!lines[v])throw Error('ref '+d.verseRef+' '+book+'/'+num)
 if(pictures[key]){
   const p=pictures[key]
   for(const spot of p.spots){
    if(!spot[4].includes(' '+num+':'))throw Error('reference '+spot[4])
    for(const interval of spot[4].split(':')[1].split('、')){
     const [start,end=start]=interval.split(/[–-]/).map(Number)
     if(!(start>0&&end>=start&&end-start<200))throw Error('range')
     for(let i=start;i<=end;i++)if(!lines[i])throw Error('unknown verse '+i)
    }
    spots++
   }
   for(const m of JSON.stringify(p).matchAll(/「([^」]+)」/g)){
    if(!canon(Object.values(lines).join('')).includes(canon(m[1])))throw Error('observation quote')
    quotations++
   }
  }
  refs[key]=[book,+num,+v]
 for(let [label,quote] of Object.entries({verse:d.verse,base:d.baseItem.desc,bonus:d.bonusItem.desc})){
 if(!text.includes(canon(quote)))errors.push([key,label])
 }
 if(canon(d.verse)!==canon(lines[v]))projections[key]=lines[v].replace(/^[『「]|[』」]$/g,'')
 count++
 }catch(e){fail.push([key,e.message.slice(0,85)])}
 }
}
Promise.all(Array.from({length:3},worker)).then(()=>{
 const ordered=x=>Object.fromEntries(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)))
 console.log({count,spots,quotations,legacyMismatch:errors.length,projections:Object.keys(projections).length,fail:fail.length},fail.slice(0,6),errors.slice(0,12))
 fs.writeFileSync(cache+'/report.json',JSON.stringify({fail,errors,projections},null,2))
 if(fail.length)return process.exitCode=1
 const known='checks/source-differences.json'
 const compare={originalMismatches:errors.sort(),verseDisplayOverrides:Object.keys(projections).sort()}
 if(fs.existsSync(known)&&JSON.stringify(JSON.parse(fs.readFileSync(known)))!==JSON.stringify(compare))throw Error('Source differences changed. Review the cache report before accepting.')
 fs.writeFileSync(known,JSON.stringify(compare,null,2)+'\n')
 fs.writeFileSync('app/verses.js','const citations='+JSON.stringify(ordered(refs))+'\nconst wholeVerse='+JSON.stringify(ordered(projections))+'\nconst suppressedQuotes='+JSON.stringify(errors.sort())+'\n')
})
