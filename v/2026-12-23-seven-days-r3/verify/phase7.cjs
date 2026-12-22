// Independent L01–18 adaptation for the sandboxed frame. Run CC's unmodified
// checker separately. No application globals are exposed to the host document.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict')
const target=process.env.SITE||'http://127.0.0.1:8073/v/2026-12-23-seven-days-r3/',out=process.env.QA_OUTPUT||'checks'
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 const report={online:target.startsWith('https'),probes:[],players:[],errors:[]}
 try{
  const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  p.on('pageerror',e=>report.errors.push(e.message))
  await p.addInitScript(()=>{
   window.reads=[]
   for(const key of ['getItem','setItem','removeItem','clear']){
    const org=Storage.prototype[key]
    Storage.prototype[key]=function(...args){reads.push([key,args[0]]);return org.apply(this,args)}
   }
  })
  await p.goto(target+'?who=E&size=lg',{waitUntil:'load',timeout:45000})
  const f=p.frames()[1],run=x=>f.evaluate(x),tap=a=>f.locator('[data-do="'+a+'"]').first().tap({timeout:10000})
  await f.locator('[data-do="direct"]').waitFor()
  const probe=async(id,fn)=>{
   let ok=false
   try{ok=await fn()}catch(e){console.log(id,e.message.slice(0,140))}
   const status=['L15','L16'].includes(id)?'observation':ok===true?'pass':'fail'
   report.probes.push({id,status,ok});console.log(id,status,ok)
  }
  const evaluate=(id,fn)=>probe(id,()=>run(fn))
  const audit=await run(()=>{const visible=e=>e.getBoundingClientRect().width>0
   const buttons=[...document.querySelectorAll('button,a')].filter(visible)
   return {buttons:buttons.length,small:buttons.filter(el=>{const r=el.getBoundingClientRect();return r.width<44||r.height<44}).map(x=>x.dataset.do),
    tiny:[...document.querySelectorAll('body *')].filter(e=>visible(e)&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&parseFloat(getComputedStyle(e).fontSize)<14).length,
    overflow:document.documentElement.scrollWidth-innerWidth,noAlt:[...document.images].filter(i=>!i.hasAttribute('alt')).length}})
  report.audit=audit
  await evaluate('L01',()=>{
   choose('300');home()
   for(const slotName of Object.keys(field)){
    const i=s.items.findIndex(t=>t.slot===slotName&&t.chapter!=='starter'&&eqValue(t)!==s[field[slotName]])
    if(i<0)return false
    const original={...s},t=s.items[i]
    wardrobe('wardrobe',i);wear()
    if(s[field[slotName]]!==(slotName==='title'?t.name:t.emoji)||Object.values(field).some(key=>key!==field[slotName]&&original[key]!==s[key]))return false
   }
   return !('equip' in s)&&!!s.item&&!!s.title
  })
  await evaluate('L02',()=>{
   for(const [slotName,value] of Object.entries({hat:'',body:'🧑',hand:'',bg:'🌿',title:''})){
    const i=s.items.findIndex(t=>t.slot===slotName&&eqValue(t)===s[field[slotName]])
    if(i<0)return false
    wardrobe('wardrobe',i);wear(true)
    if(!Object.hasOwn(s,field[slotName])||s[field[slotName]]!==value)return false
   }
   return true
  })
  await evaluate('L03',()=>{choose('guest');home();return s.xp===10&&s.items.some(i=>i.chapter==='starter')&&Object.values(worn()).every(x=>!x)})
  await evaluate('L04',()=>{
   s.completed={NUM21:'2027-01-01',NUM6:'2026-12-14',NUM20:'2027-01-01',NUM5:'2026-12-13'}
   historyPage()
   const ordered=byDate().join()==='NUM5,NUM6,NUM20,NUM21'&&[...root.querySelectorAll('[data-do^="story:"]')].filter(i=>!i.closest('details')).map(i=>i.dataset.do).join()==='story:NUM21,story:NUM20,story:NUM6,story:NUM5'
   s.completed.UNKNOWN='2027-01-03';historyPage()
   return ordered&&!!root.querySelector('.parallel')
  })
  await evaluate('L05',()=>{choose('E');account.unlocks.share_10='2026-12-10';awards();return ['分享祝福','福音使者'].every(x=>root.innerText.includes(x))})
  await evaluate('L06',()=>{
   const i=s.items.findIndex(t=>t.emoji==='🪞')
   if(i<0)return false
   s.items[i].desc='STALE-FIXTURE';wardrobe('wardrobe',i)
   return root.innerText.includes(s.items[i].name)&&!root.innerText.includes('STALE-FIXTURE')&&!!root.querySelector('[data-do="story:ROM2"]')
  })
  await evaluate('L07',()=>{choose('F');const k=byDate()[0];story(k);return !account.notes[k]&&root.innerText.includes(s.completed[k])&&root.innerText.includes(c.d.verse.slice(1,8))&&!!root.querySelector('.loot')&&!root.innerText.includes('無法載入')})
  await evaluate('L08',async()=>{choose('E');account.notes.ROM2.mood='MOOD-CANARY';await entry('ROM2');return place==='entry'&&!/MOOD-CANARY|再寫一則/.test(root.innerText)})
  await evaluate('L09',()=>{act('who:new');const input=$('#name');if(input.maxLength!==12)return false;input.value='合成';act('create');act('who:new');traveler();return !root.querySelector('input')&&!root.querySelector('[data-do="setup"]')&&s.name==='合成'})
  await evaluate('L10',()=>{
   choose('member');home();c=get('NUM20');run={k:c.n,confirmed:true}
   const count=account.stats.readCount||0,base=s.xp
   if(!markRead()||s.xp!==base+15||(account.stats.readCount||0)!==count)return false
   run.read=false
   if(markRead())return false
   finalize();run={}
   return account.stats.readCount===count+1&&!markRead()
  })
  await evaluate('L11',()=>{choose('return');home();if(!root.innerText.includes('歡迎回來'))return false;who='member';home();if(!root.innerText.includes('歡迎回來'))return false;s.completed.NUM19=date();home();return !root.innerText.includes('歡迎回來')})
  await probe('L12',async()=>{
   await run(()=>{choose('E');home();wardrobe()});await tap('help')
   const covered=await run(()=>{const shield=document.createElement('button');shield.id='test-shield';shield.style='position:fixed;inset:0;z-index:5000;width:100%;height:100%';document.body.append(shield)
    const result=root.inert&&bar.inert&&voiceBox.contains(document.activeElement)&&!document.querySelector('dialog:modal')&&document.elementFromPoint(195,422)===shield
    shield.remove();return result})
   await p.keyboard.press('Shift+Tab')
   const trapped=await run(()=>voiceBox.contains(document.activeElement))
   await p.keyboard.press('Escape')
   return covered&&trapped&&await run(()=>!root.inert&&!bar.inert&&!!document.activeElement.matches('[data-do="help"]')&&place==='wardrobe')
  })
  await evaluate('L13',()=>{
   choose('new');home();c=get('NUM20');run={k:c.n,confirmed:true}
   const prizeData=finalize();prize()
   const i=s.items.indexOf(prizeData.loot[0])
   if(i<0||!root.querySelector('[data-do="try:'+i+'"]'))return false
   act('try:'+i);act('wear')
   const wornNow=s.hat===s.items[i].emoji
   wardrobe();return wornNow&&place==='locked'&&!/再.*天就能/.test(root.innerText)
  })
  await probe('L14',async()=>{await tap('help');const ok=await run(()=>voiceBox.innerText.includes('曠野呼聲・求助與回饋')&&voiceBox.innerText.includes('不是即時服務'));await tap('close');return ok})
  await evaluate('L15',()=>{celebrate(awardList().slice(0,1));return /行道|雅各書/.test(root.innerText)?'verse':'use-existing-achievement-window'})
  await evaluate('L16',()=>{const at=visits[0];try{visits[0]='2027-01-16';choose('member',0,true);home();return !root.innerText.includes('今日靈修')&&root.innerText.includes('最近可讀章節')?'fallback-labelled':'incorrect'}finally{visits[0]=at}})
  await probe('L17',async()=>{
   await run(()=>{live.delete('guest');choose('guest');home()})
   await tap('save');await tap('remember');await f.locator('body[data-view="home"]').waitFor()
   await tap('resume');await f.locator('body[data-view="resume"]').waitFor()
   const records=await p.evaluate(()=>reads)
   return records.length===2&&records.every(([action,key])=>key==='jr1:lab.seven.20261223.guest.v3')&&await run(()=>!reads.length)
  })
  await evaluate('L18',()=>{
   choose('E');wardrobe('wardrobe',3)
   return candidates('hat').length===2&&candidates('hat').every(i=>root.textContent.includes(i.name))&&!!root.querySelector('[data-do="story:ACT26"]')&&!!root.querySelector('[data-do="story:ROM11"]')&&root.querySelectorAll('.item').length===2&&!featured()
  })
  await f.locator('#toast:empty').waitFor({state:'attached'})
  for(const id of 'ABCDEF'){
   await f.evaluate(id=>{live.delete(id);choose(id,id==='C'?1:0,id==='C');home();traveler()},id)
   await f.evaluate(()=>Promise.all([...document.images].filter(i=>i.loading!=='lazy').map(i=>i.decode().catch(()=>{}))))
   await p.screenshot({path:path.join(out,'fixture-'+id+'.png')});report.players.push(id)
  }
  fs.writeFileSync(path.join(out,'phase7.json'),JSON.stringify(report,null,2))
  assert.deepEqual(report.errors,[]);assert(!report.probes.some(x=>x.status==='fail'))
 }finally{await b.close()}
})()
