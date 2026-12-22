const cp=require('child_process')
let failed=false
Promise.all(process.argv.slice(2).map(mode=>new Promise(done=>{
 const child=cp.fork(__dirname+'/test.cjs',[mode])
 child.on('exit',status=>{if(status)failed=true;done()})
}))).then(()=>{if(failed)process.exitCode=1})
