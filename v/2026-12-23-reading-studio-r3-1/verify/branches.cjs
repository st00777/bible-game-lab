const {site,run,save,out}=require('./proof.cjs'),fs=require('fs'),assert=require('node:assert/strict')
run(async p=>{
 const results={},pairs=[],proof={},metrics={},displayed={},errors=[]
 let chapters,passed=0,checks=0
 for(const write of [true,false])for(const letter of 'ABCD'){
  await p.goto(site)
  await p.locator('[data-do=start]').waitFor()
  const paths=await p.evaluate(async ({letter,write})=>{
   const click=a=>{const el=document.querySelector('[data-do="'+a+'"]');if(!el||el.disabled)throw Error(place+' missing '+a);el.click()}
   const getText=sel=>[...document.querySelectorAll(sel)].map(e=>e.textContent.replace(/\s+/gu,'')).join('')
   const all={}
   for(const k of Object.keys(library))for(const m of 'ABCD'){
    select(k,m)
    if(days()!==0||run.note)throw Error('leak')
    if('AD'.includes(m)&&root.querySelector('img,.scheme,.lineup'))throw Error('home art')
    await openRead()
    if(place!=='read')throw Error('read '+k+m)
    if(!!root.querySelector('.plate')!=='BC'.includes(m)||!!root.querySelector('.scheme')!==(m==='C'))throw Error('art '+m)
    if(root.querySelector('details[open]'))throw Error('fold')
    const prose=root.querySelector('.prose').cloneNode(true)
    prose.querySelectorAll('figure').forEach(x=>x.remove())
    const text=[getText('.verse')+prose.textContent.replace(/\s+/gu,'')]
    let evidence=document.querySelector('.verse').innerText+'\n'+document.querySelector('.prose').innerText.replaceAll('圖為想像示意，細節以經文為準。','')+'\n'
    const verseText=document.querySelector('.verse').firstChild.textContent
    click('question')
    text.push(getText('.page>p,.page>h2,.answer span'))
    evidence+=document.querySelector('.page>p').innerText
    click('choice:'+letter);click('confirm');text.push(getText('.page>p'))
    click('reflect');text.push(getText('.page>h1,.lines'))
    if(write)click('example')
    click('submit');text.push(getText('.focus p'))
    click('claim');if(place==='celebrate')click('after:prize')
    if(days()!==1||s.xp!==(write?45:30)||account.prize.loot.length!==(write?2:1)||run.note||finalize()!==null)throw Error(k+m+' reward '+s.xp)
    if(place!=='invitation'||root.querySelector('.closeNote,.loot'))throw Error('hint')
    click('recap')
    if(document.querySelector('fieldset'))throw Error('cue')
    click('begin')
    if(document.querySelector('.explain'))throw Error('cue2')
    const questions=[...root.querySelectorAll('legend')].slice(0,3).map(x=>x.textContent)
    recallBank[key].forEach((row,i)=>click('test:'+i+':'+(write?row[2]:3)))
    click('check')
    if(score(visit)!==(write?'3/3':'0/3')||document.querySelectorAll('.explain').length!==3)throw Error('quiz')
    if(visit.afterPrize)throw Error('early cue')
    click('prize')
    if(root.querySelector('img'))throw Error('image')
    const item=document.querySelector('.page>.fine').textContent
    text.push(getText('.closeNote,.loot h3,.page>.fine'))
    all[k+m]={text,evidence,verseText,item,questions}
   }
   return all
  },{letter,write})
  chapters=[...new Set(Object.keys(paths).map(x=>x.slice(0,-1)))]
  for(const k of chapters){
   metrics[k]??=[]
   for(const m of 'ABCD'){
    const id=k+m,row=paths[id],words=row.text.map(t=>[...t].length),total=words.reduce((a,b)=>a+b,0)
    assert.deepEqual(row.questions,paths[k+'A'].questions)
    if(m==='B'||m==='D'){assert.deepEqual(row.text,paths[k+(m==='B'?'A':'C')].text);pairs.push({k,letter,write,pair:m==="B"?"AB":"CD",samePerPage:row.text.map((t,i)=>t===paths[k+(m==="B"?"A":"C")].text[i])});checks++}
    results[id]??=[]
    results[id].push({letter,write,words,total})
    if(letter==='A'){
     if(write){metrics[k].push({words,total});proof[id]=row.evidence}
     displayed[id]??=[row.verseText]
     displayed[id][write?2:1]=row.item
    }
    passed++
   }
  }
 }
 const data='window.measured='+JSON.stringify(metrics)+'\n'
 if(process.env.RECOUNT)fs.writeFileSync('measured.js',data)
 else assert.equal(fs.readFileSync('measured.js','utf8'),data)
 save("pairs",pairs);save('branches',{passed,checks,results});save('evidence',proof);save('displayed',displayed)
 console.log({passed,checks},Object.values(metrics).map(row=>row.map(x=>x.total)))
})
