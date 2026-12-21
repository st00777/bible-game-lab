const exec=require('node:util').promisify(require('node:child_process').execFile)
async function run(name){
 try{let r=await exec(process.execPath,[__dirname+'/'+name+'.cjs',...process.argv.slice(2)],{timeout:220000});console.log(name,'PASS',r.stdout.trim().split('\n').at(-1))}
 catch(e){console.log(name,'FAIL',e.stdout.slice(-380),e.stderr.slice(-510));process.exitCode=1}
}
;(async()=>{for(const batch of [['verify','feedback'],['matrix','states','edges'],['week','measure']])await Promise.all(batch.map(run));if(!process.argv.includes('online'))await run('playtest');await run('timing')})()
