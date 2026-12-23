// Offline spot checks, with version guard delegated to the project's CUNP1 parser.
// These do not certify interpretation. See the separate review sheet.
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict')
const table={
 NUM10:{2:'銀子',4:'單吹',5:'東邊',6:'南邊',7:'不要吹出大聲',8:'祭司',11:'雲彩',12:'西奈',14:'猶大',17:'帳幕',18:'呂便',21:'聖物',22:'以法蓮',25:'但營',30:'本地',31:'眼目',33:'安歇',35:'興起',36:'停住'},
 LEV19:{2:'聖潔',9:'田角',10:'窮人',18:'本國',33:'外人',34:'埃及',36:'公道'},
 NUM26:{1:'瘟疫',2:'打仗',3:'摩押',11:'眾子',33:'女兒',51:'六十萬零一千七百三十',55:'拈鬮',62:'二萬三千',65:'約書亞'},
 ROM11:{32:'憐恤',33:'智慧'},ROM12:{1:'慈悲',2:'更新',5:'肢體',13:'款待',15:'同哭',18:'若是能行',20:'仇敵',21:'善'}
}
for(const [id,rows] of Object.entries(table)){
 const b=id.slice(0,3),c=id.slice(3)
 const lines=execFileSync(process.execPath,['scripts/verify-scripture.js','--dump',b,c,'--offline'],{cwd:process.argv[2],encoding:'utf8'}).split('\n')
 assert(lines[0].includes('# CUNP1 '+b+' '+c))
 for(const [v,x] of Object.entries(rows))assert(lines.find(r=>r.startsWith(c+':'+v+' '))?.includes(x),id+' '+v)
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(table).map(([k,v])=>[k,Object.keys(v)]))))
