const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const read=path=>JSON.parse(JSON.stringify(vm.runInNewContext(fs.readFileSync(path+'lessons.js','utf8')+';library')))
const old=read('../2026-12-23-reading-studio-r2/'),now=read('./')
const refs={
 NUM10:{intro:'出 19:1、民 10:11',s0:'1–10',answers1:'14–28',replies0:'35',replies1:'14–28',replies3:'33'},
 LEV19:{intro:'2–4、9–13、19、36',replies0:'34',replies1:'34',replies2:'34',replies3:'34'},
 NUM26:{focus:'9–11',replies1:'5–7',replies2:'11',replies3:'5–51'},
 ROM12:{s0:'1–2',s1:'3–21',focus:'1、15',q:'15',replies0:'15',replies1:'15',replies2:'15',replies3:'1、15',reflection:'1'}
}
const names={NUM10:'民 10',LEV19:'利 19',NUM26:'民 26',ROM12:'羅 12'}
const rows=[]
function flatten(o){
 const d={}
 for(const [k,v] of Object.entries(o)){
  if(k==='sections')v.forEach(([ref,title,body,parts],i)=>{
   d['s'+i]=ref+' 節　'+title+'　'+body
   parts?.forEach(([heading,t])=>d['s'+i+'-'+heading]=t)
  })
  else if(Array.isArray(v))v.forEach((x,i)=>d[k+i]=x)
  else d[k]=v
 }
 return d
}
for(const k of Object.keys(old)){
 const a=flatten(old[k]),b=flatten(now[k])
 for(const field of new Set([...Object.keys(a),...Object.keys(b)])){
  if(a[field]===b[field])continue
  const [slot,title]=field.split('-')
  const name=title||({intro:'導讀',focus:'焦點',q:'情境題',reflection:'默想',s0:'段落一',s1:'段落二'}[slot]||((slot.startsWith('answers')?'選項':'回應')+'ABCD'[+slot.at(-1)]))
  const ref=({'爭戰':'9','獻祭':'10','獻上身體':'1','面對仇敵':'18–20','安全提醒':'接 18–20，編者提醒'}[title]||refs[k][slot])
  assert(ref,k+field)
  rows.push([names[k],name,ref,a[field]||'（新增）',b[field]])
 }
}
rows.push(['利 19','四案大綱','6','剩下的肉過了第三天要用火焚燒','剩到第三天的要用火焚燒'])
fs.writeFileSync('checks/changes.json',JSON.stringify(rows,null,2)+'\n')
fs.writeFileSync('CHANGES.md','# 四種讀法第三版修訂稿與第二版逐句對照\n\n節號標明內容依據。情境、回應和禱告是生活應用，安全提醒由 James 核定。除最後一列外，均只調整 C、D。\n\n| 章 | 欄位 | 節號 | 第二版 | 第三版修訂稿 |\n|---|---|---|---|---|\n'+rows.map(r=>'| '+r.join(' | ')+' |').join('\n')+'\n')
console.log(rows.length)
