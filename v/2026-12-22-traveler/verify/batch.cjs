const exec=require('node:util').promisify(require('node:child_process').execFile)
async function run(name){
 try{let r=await exec(process.execPath,[__dirname+'/'+name+'.cjs',...(process.argv.includes('online')?['online']:[])],{timeout:260000});console.log(name,'PASS',r.stdout.trim().split('\n').at(-1))}
 catch(e){console.log(name,'FAIL',e.stdout.slice(-380),e.stderr.slice(-510));process.exitCode=1}
}
;(async()=>{for(const batch of process.argv.slice(2).filter(x=>x!=='online'))await Promise.all(batch.split(',').map(run))})()
