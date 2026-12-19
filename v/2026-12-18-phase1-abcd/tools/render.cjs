const fs=require('node:fs'),path=require('node:path')
module.exports=async ({p,browser})=>{const cwd=path.resolve(__dirname,'..');const dir=cwd+'/app/art/frames'
fs.mkdirSync(dir,{recursive:true});fs.mkdirSync(cwd+'/godot',{recursive:true})
try{
for(let n of [6,9,10]){
 await p.goto('http://127.0.0.1:7864/');await p.addScriptTag({path:__dirname+'/capture.bundle.js'})
 const start=Date.now(),info=await p.evaluate(n=>Capture.record(n,true),n)
 if(info.glb)fs.writeFileSync(cwd+'/godot/desk'+n+'.glb',Buffer.from(info.glb,'base64'))
 console.log(n,info.tri,info.calls,info.glb?.length)
 for(let i=0;i<=24;i++){const data=await p.evaluate(t=>window.recordFrame(t),i/24);fs.writeFileSync(dir+'/'+n+'-'+String(i).padStart(2,'0')+'.webp',Buffer.from(data,'base64'))}
 console.log('recorded',n,Date.now()-start)
}
}finally{await browser.close()}}

