const fs=require('node:fs'),http=require('node:http'),path=require('node:path')
const root=path.resolve(__dirname,'../app'),port=Number(process.env.PORT||7893)
const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp',svg:'image/svg+xml',png:'image/png'}
http.createServer((req,res)=>{
 const fail=()=>{res.writeHead(404);res.end()}
 if(!['HEAD','GET'].includes(req.method))return fail()
 const name=new URL(req.url,'http://127.0.0.1/').pathname
 const f=path.resolve(root,'.'+(name==='/'?'/index.html':name))
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()||!fs.realpathSync(f).startsWith(root+path.sep))return fail()
 res.setHeader('Content-Type',types[path.extname(f).slice(1)]||'application/octet-stream')
 res.setHeader('Cache-Control','no-cache')
 res.setHeader('Content-Length',fs.statSync(f).size)
 if(req.method==='HEAD')return res.end()
 fs.createReadStream(f).pipe(res)
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'))
