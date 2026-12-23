// Rebuild only the anonymous, quote-free projection. CC checkout is read only.
const fs=require('fs'),path=require('path'),dir=process.argv[2]
if(!dir)throw Error('node verify/prepare.cjs path-to-dev-checkout')
const read=f=>fs.readFileSync(path.join(dir,f),'utf8')
const source=JSON.parse(read('docs/integration/phase6-examples/players.json')).玩家
const data={}
for(const [label,player] of Object.entries(source)){
 const {state:s,雲端:c={}}=player
 s.items.forEach(i=>delete i.desc)
 data[label[0]]={s,stats:c['stats/data']||{},unlocks:c['achievements/data']?.unlockedAt||{},notes:c['chapters（讀回）']||{}}
}
const core=read('core.js')
const part=(a,b)=>core.slice(core.indexOf('  function '+a+'('),core.indexOf(b,core.indexOf('  function '+a+'('))).trim()
fs.writeFileSync('projection.js','// f13aa57 · CC samples minus inventory text. Rules from core.js, checked by verify/contracts.cjs.\nconst samples='+JSON.stringify(data)+'\n'+part('planChapterWrite','  // 主文件合併')+'\n'+part('findCurrentItem','  function verifiedItemVerse')+'\n')
