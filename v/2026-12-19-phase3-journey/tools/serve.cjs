const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const base=path.resolve('app')
http.createServer((req,res)=>{
 const name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
 const f=path.resolve(base,'.'+(name==='/'?'/index.html':name))
 if(!f.startsWith(base+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({'.js':'text/javascript','.css':'text/css','.webp':'image/webp','.html':'text/html'})[path.extname(f)]||'text/plain')
 fs.createReadStream(f).pipe(res)
}).listen(7893,'127.0.0.1',()=>console.log('http://127.0.0.1:7893/'))
