const fs=require('fs'),path=require('path'),http=require('http'),base=__dirname+'/../../'
http.createServer((req,res)=>{
 let f=decodeURIComponent(new URL(req.url,'http://localhost').pathname).slice(1)
 if(f.endsWith('/'))f+='index.html'
 const dest=path.resolve(base,f)
 if(!/^2026-12-(22-journey-notes|21-guided-journey)\//.test(f)||f.includes('..')||!fs.statSync(dest,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':({html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml',jpg:'image/jpeg',json:'application/json'})[f.split('.').at(-1)]+';charset=utf-8','Access-Control-Allow-Origin':'*'});fs.createReadStream(dest).pipe(res)
}).listen(8038,'127.0.0.1')
