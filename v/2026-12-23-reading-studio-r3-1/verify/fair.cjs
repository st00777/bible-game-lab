const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const bank=vm.runInNewContext(fs.readFileSync('recall.js','utf8')+';recallBank')
const src=JSON.parse(fs.readFileSync('checks/evidence.json','utf8'))
const match={
 NUM10:[/兩枝銀號.{0,6}招聚會眾.{0,4}叫眾?營起行/,/雲彩從帳幕收上去/,/耶和華的約櫃在前頭行了三天的路程，為他們尋找安歇的地方/],
 LEV19:[/要聖潔.{0,6}因為.{0,5}是聖潔的/,/不可報仇.{0,16}卻要愛人如己/,/愛他如己.{0,19}在埃及地?也作過寄居的/],
 NUM26:[/以色列人.{0,100}把地分給他們|這份名單用來分地.{0,100}數點以色列人/,/二十歲以外、?能出去打仗的?人?/,/然而可拉的眾子沒有死亡/],
 ROM12:[/我以神的慈悲勸你們/,/將身體獻上，當作活祭/,/心意更新.{0,10}察驗神.{0,15}的旨意/]
}
const result={},positions=[0,0,0]
for(const [k,rows] of Object.entries(bank)){
 result[k]=rows.map(([q,options,x,ref],i)=>{
  const evidence={}
  positions[x]++
  for(const m of 'ABCD'){
   const t=src[k+m].replace(/\s+/gu,'')
   const hit=t.match(match[k][i])
   assert(hit,k+m+' '+i+' incomplete')
   evidence[m]=hit[0]
  }
  return {q,answer:options[x],ref,evidence}
 })
}
assert.deepEqual(positions,[4,4,4])
console.log(JSON.stringify({positions,result},null,2))
