const fs=require('fs'),vm=require('vm'),path=require('path'),read=k=>require('node:child_process').execFileSync('git',['-C',process.argv[2],'show','349e6d9:'+k+'.js'],{encoding:'utf8',maxBuffer:8e6}),save=(file,str)=>{require('node:assert/strict').equal(fs.readFileSync(file,'utf8')===str,true,file)}
const source=read('schedule')+'\n'+read('content')+'\n'+read('core')+'\n'+read('app').match(/const GENDER_ITEMS = [\s\S]*?\n};/)[0]
const names=['SCHEDULE','CHAPTERS','BOOKS','CHARACTERS','BOOK_INTRO','GENDER_ITEMS','BIBLE_LINKS']
const data=vm.runInNewContext(source+';({'+names.join(',')+'})',{console:{warn(){},error(){},log(){}}})
const core=read('core')
const mini=core.slice(core.indexOf('  function chapterKey'),core.indexOf('  function reflPendingKey'))+core.match(/  function itemIdentity[\s\S]*?\n  }/)[0]
save('rules.js','// CC 349e6d9 core.js, pure display and award functions only.\n'+mini.replace(/  \/\/ ── 默想暫存[\s\S]*?  function itemIdentity/,'  function itemIdentity'))
let index=''
for (const b of data.BOOKS){
 const list=data.CHAPTERS.filter(d=>b.entries.includes(d.chapter))
 save('books/'+b.key+'.js','attach('+JSON.stringify(list)+')\n')
}
data.CHAPTERS=data.CHAPTERS.map(({chapter,baseItem,bonusItem,verse,verseRef,reflectionTitle,readTime})=>({chapter,baseItem,bonusItem,verse,verseRef,reflectionTitle,readTime}))
for(const k of names)index+='const '+k+'='+JSON.stringify(data[k])+'\n'
save('catalog.js',index)
console.log(data.CHAPTERS.length,data.BOOKS.length, Object.entries(data.CHARACTERS).flatMap(([id,c])=>Object.values(c.periods).map(p=>p.unlock)).filter(k=>/^NUM/.test(k)))
