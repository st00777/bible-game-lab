const fs=require('fs'),path=require('path')
module.exports=async({browser,p,shot})=>{
try{
 await p.goto('http://127.0.0.1:7893/probe.html')
 await p.click('#go');await p.waitForSelector('#desk[data-complete]',{timeout:23000})
 console.log('Local desktop only:',await p.locator('#tip').innerText())
 const dir=path.resolve(__dirname,'../app/art/flip')
 fs.mkdirSync(dir,{recursive:true})
 await p.setViewportSize({width:1170,height:900})
 for(const n of [6,9,10,13]){
 let start=Date.now()
 const tri=await p.evaluate(async n=>{
 const el=document.getElementById('desk');el.style='width:980px;height:700px;position:absolute;left:0;top:0;z-index:10';window.sc=await Desk3D.create(el,chapters.find(c=>c.n===n),k=>'art/'+k+'.webp',{record:true});return sc.renderer.info.render.triangles
 },n)
 for(let i=0;i<=18;i++){const b=await p.evaluate(i=>{sc.render(i/18);return sc.renderer.domElement.toDataURL('image/webp',.83).split(',')[1]},i);fs.writeFileSync(dir+'/'+n+'-'+i+'.webp',Buffer.from(b,'base64'))}
 await p.evaluate(()=>sc.dispose());console.log('chapter',n,'ms',Date.now()-start,'tri',tri)
 }
}finally{await browser.close()}}
