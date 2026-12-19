const fs=require('node:fs'),os=require('node:os'),http=require('node:http'),path=require('node:path')
const root=path.resolve(__dirname,'../app')
const lan=Object.values(os.networkInterfaces()).flat().find(i=>i.family==='IPv4'&&!i.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(i.address))?.address
const port=Number(process.env.PORT||7872)
const addr='http://'+(lan||'127.0.0.1')+':'+port+'/'
const QR=require('./qr.bundle.cjs')
const types={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',png:'image/png',webp:'image/webp',jpg:'image/jpeg',json:'application/json',wasm:'application/wasm',pck:'application/octet-stream',svg:'image/svg+xml'}
function handler(req,res){
 const error=(n)=>{res.writeHead(n);res.end()}
 if(!['GET','HEAD','POST'].includes(req.method))return error(405)
 if(!['127.0.0.1','localhost',lan].includes(req.headers.host?.split(':')[0]))return error(403)
 let pathname
 try{pathname=decodeURIComponent(new URL(req.url,addr).pathname)}catch{return error(400)}
 if(req.method==='POST'){
  if(pathname!=='/sample'||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json'||!Number(req.headers['content-length'])||Number(req.headers['content-length'])>360)return error(405)
  let data=''
  req.on('data',chunk=>{if(data.length<400)data+=chunk})
  req.on('end',()=>{try{
  const x=JSON.parse(data), keys=['width','height','ready','n','median','p95','dropped']
  if(Object.keys(x).length!==keys.length||!keys.every(k=>typeof x[k]==='number'&&Number.isFinite(x[k])&&x[k]>=0&&x[k]<120000))return error(400)
  const out=path.resolve(__dirname,'../checks/device.jsonl')
  if(fs.existsSync(out)&&fs.statSync(out).size>100000)return error(429)
  fs.appendFileSync(out,JSON.stringify(x)+'\n');res.writeHead(204);res.end()
  }catch{return error(400)}});return
 }
 if(pathname==='/test-qr.svg'){res.setHeader('Content-Type','image/svg+xml');return QR.toString(addr+'probe.html',{type:'svg',margin:2},(e,x)=>res.end(x))}
 if(pathname==='/phone'){res.setHeader('Content-Type','text/html; charset=utf-8');return res.end('<title>曠野行記 • 手機入口</title><body style="background:#112331;color:#ffe5b1;text-align:center;font:18px system-ui;padding:8vh"><h1>手機開啟曠野行記</h1><p>第二階段 · 雲起之時<br>使用同一個 Wi-Fi，掃描下方連線碼</p><img style="width:min(72vw,380px);padding:16px;border-radius:16px;background:white" src="/qr.svg"><p>'+addr+'</p><a style="color:white" href="/">在這部電腦開啟</a></body>')}
 if(pathname==='/qr.svg'){res.setHeader('Content-Type','image/svg+xml');return QR.toString(addr,{type:'svg',margin:2},(e,x)=>res.end(x))}
 const f=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname))
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()||!fs.realpathSync(f).startsWith(fs.realpathSync(root)+path.sep))return error(404)
 res.setHeader('Content-Type',types[path.extname(f).slice(1)]||'application/octet-stream');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer')
 const st=fs.statSync(f),etag='"'+st.size+'-'+st.mtimeMs+'"'
 res.setHeader('Cache-Control','no-cache');res.setHeader('ETag',etag)
 if(req.headers['if-none-match']===etag){res.writeHead(304);return res.end()}
 res.setHeader('Content-Length',st.size)
 if(req.method==='HEAD')return res.end()
 fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
}
for(const host of [lan,'127.0.0.1'].filter(Boolean)){http.createServer(handler).on('error',e=>console.error(e.message)).listen(port,host,()=>console.log('http://'+host+':'+port+'/'))}
console.log('手機連線碼 http://127.0.0.1:'+port+'/phone')
QR.toFile(path.resolve(__dirname,'../checks/phone.png'),addr,{width:420,margin:3})

QR.toFile(path.resolve(__dirname,'../checks/probe.png'),addr+'probe.html',{width:320,margin:3})
