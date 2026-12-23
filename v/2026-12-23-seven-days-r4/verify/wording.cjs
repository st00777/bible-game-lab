// Run with an isolated dev snapshot as argv[2] and the official offline CUNP1 cache.
// Check the direct quotations in context. Verse and scene interpretation need human review.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const source=fs.readFileSync(path.join(__dirname,'../chapters.js'),'utf8')
const table=new Map(),verified=[]
function verse(book,chapter,n) {
 const k=book+chapter
 if(!table.has(k)){
  const rows=execFileSync(process.execPath,['scripts/verify-scripture.js','--dump',book,String(chapter),'--offline'],{cwd:path.resolve(process.argv[2]),encoding:'utf8'})
  assert(rows.includes('# CUNP1 '+book+' '+chapter+'（'))
  table.set(k,rows.split('\n'))
 }
 const v=table.get(k).find(l=>l.startsWith(chapter+':'+n+' '))
 assert(v,k+' '+n)
 verified.push(k+':'+n)
 return v
}
for(const [book,ch,n,tag] of [['PHM',1,10,'阿尼西謀'],['COL',4,9,'阿尼西謀'],['LEV',19,18,'愛人如己'],['LEV',19,34,'愛他如己'],['NUM',20,12,'因為你們'],['ROM',11,18,'不是你'],['ROM',11,23,'若不是']]){
 const quote=tag==='阿尼西謀'?tag:[...source.matchAll(/「([^」]+)」/g)].map(m=>m[1]).find(q=>q.startsWith(tag))
 assert(quote&&source.includes(quote)&&verse(book,ch,n).includes(quote),book+ch+' wording')
}
assert(!source.includes('阿尼西母'))
assert(source.includes('這裡不下結論'))
for(const [book,ch,n,anchor,line] of [
 ['EXO',14,21,'耶和華','耶和華用大東風'],['EXO',14,22,'乾地','百姓走過乾地'],
 ['LEV',19,33,'外人','對同居的外人'],['NUM',21,6,'死','許多人被咬死'],
 ['ROM',12,13,'客','13 節款待客人'],['ROM',12,20,'仇敵','20 節給仇敵吃喝']]){
 assert(verse(book,ch,n).includes(anchor)&&source.includes(line),book+ch+' reference')
}
console.log(JSON.stringify({source:'CUNP1',checked:verified,method:'7 quotes or names, 6 editorial reference anchors'}))
