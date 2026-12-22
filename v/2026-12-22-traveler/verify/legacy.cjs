// Read-only contract rehearsal on a synthetic collection. Never assumes a unique origin for a repeated emoji.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const c=vm.createContext({location:{search:'?day=all'},URLSearchParams,console})
const run=code=>vm.runInContext(code,c)
for(const f of ['catalog','rules','achievements','model','world'])run(fs.readFileSync(f+'.js','utf8'))
const project=(items,state)=>['hat','body','hand','bg','title'].map(slot=>{
 const value=state[slot==='hand'?'item':slot]
 if(!value)return {slot,status:'empty'}
 const matches=items.filter(i=>i.slot===slot&&(slot==='title'?i.name:i.emoji)===value)
 if(matches.length===1)return {slot,status:'unique',origin:matches[0].chapter,style:slot==='title'?value:run('look('+JSON.stringify(matches[0])+')')}
 return {slot,status:matches.length?'shared':'unknown',style:slot==='title'?value:run('look('+JSON.stringify({slot,emoji:value})+')'),symbol:value}
})
const all=run('s.items'),before=JSON.stringify(all),sample={}
for(const i of all)sample[i.slot==='hand'?'item':i.slot]=i.slot==='title'?i.name:i.emoji
sample.hat=all.find(i=>i.slot==='hat'&&all.filter(j=>j.slot===i.slot&&j.emoji===i.emoji).length>1).emoji
sample.bg='🗺️＊'
const rows=project(all,sample)
assert.equal(rows[0].status,'shared');assert(!rows[0].origin)
assert.equal(rows[3].status,'unknown');assert(!rows[3].origin)
assert.equal(rows[4].style,sample.title)
assert.equal(project(all,{})[2].status,'empty')
assert.equal(project([{slot:'hand',emoji:'🕯️',chapter:'starter',name:'代禱的燈台'}],{item:'🕯️'})[2].style,'lamp')
assert.equal(before,JSON.stringify(all))
fs.writeFileSync('checks/legacy.json',JSON.stringify({rows,originals:all.length,retained:true},null,2))
