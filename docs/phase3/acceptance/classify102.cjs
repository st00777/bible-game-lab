const fs=require('fs'),S=process.env.S
const m=require(S+'/copy/tools/context.cjs')(['verses']);const r=m.run
process.chdir(S+'/copy')
const SQ=r('suppressedQuotes'),CH=r('CHAPTERS')
const html=k=>fs.readFileSync(S+'/cunp1cache/'+k+'.html','utf8')
const text=k=>html(k).replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g,'').replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ')
const base=s=>s.replace(/裡/g,'裏').replace(/[\n\s「」『』0-9]/g,'')
const punct=s=>base(s).replace(/[，。、；：！？,.;:!?—─…‧·．（）()〔〕［］]/g,'')
const glyph=s=>punct(s).replace(/着/g,'著').replace(/什麼/g,'甚麼').replace(/麽/g,'麼').replace(/窰/g,'窯').replace(/祢/g,'你').replace(/姐/g,'姊').replace(/佈/g,'布').replace(/恆/g,'恒').replace(/峯/g,'峰').replace(/綫/g,'線').replace(/牀/g,'床').replace(/台/g,'臺').replace(/於/g,'于')
const out={};const rows=[]
for(const [k,f] of SQ){
 const d=CH.find(c=>r('chapterKey('+JSON.stringify(c.chapter)+')')===k)
 const q=f==='verse'?d.verse:f==='base'?d.baseItem.desc:d.bonusItem.desc
 const t=text(k);let cls
 if(punct(t).includes(punct(q)))cls='A 標點差異'
 else if(glyph(t).includes(glyph(q)))cls='B 異體字/用字（着著、什甚等）'
 else{
  const parts=q.split(/……|…|⋯/).map(x=>glyph(x)).filter(x=>x.length>1)
  if(parts.length>1&&parts.every(p=>glyph(t).includes(p)))cls='C 省略號拼接（各段皆在本章）'
  else{
   // longest common run ratio
   const g=glyph(q),T=glyph(t);let best=0
   for(let i=0;i<g.length;i++)for(let j=i+best+1;j<=g.length;j++){if(T.includes(g.slice(i,j)))best=j-i;else break}
   cls=best/g.length>=0.6?'D 大部分相符、有字詞改動':'E 多半不在本章（跨章／轉述／他譯本）'
   rows.push([k,f,cls,(best/g.length).toFixed(2),q.slice(0,70)])
  }
 }
 out[cls]=(out[cls]||0)+1
 if(!rows.find(x=>x[0]===k&&x[1]===f))rows.push([k,f,cls,'',q.slice(0,50)])
}
console.log(out)
rows.filter(x=>x[2][0]>='D').forEach(x=>console.log(x.join(' | ')))
fs.writeFileSync(S+'/classify102.json',JSON.stringify(rows,null,1))
