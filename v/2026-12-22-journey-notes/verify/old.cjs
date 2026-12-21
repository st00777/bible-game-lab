const fs=require('fs'),path=require('path'),http=require('http'),base=__dirname+'/../../2026-12-21-guided-journey'
http.createServer((req,res)=>{
 const file=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html'
 if(!/^[a-z0-9/.-]+$/i.test(file)||file.includes('..')||!fs.existsSync(path.join(base,file))||!fs.statSync(path.join(base,file)).isFile())return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':({html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp',svg:'image/svg+xml'})[file.split('.').at(-1)]+';charset=utf-8','Access-Control-Allow-Origin':'*'});fs.createReadStream(path.join(base,file)).pipe(res)
}).listen(8037,'127.0.0.1',()=>console.log('local 8037'))
