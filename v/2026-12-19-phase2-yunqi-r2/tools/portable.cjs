// Produce one self-contained HTML with local artwork, audio and Three.js.
const fs=require('node:fs'),path=require('node:path')
process.chdir(path.resolve(__dirname,'..'))
const read=x=>fs.readFileSync('app/'+x,'utf8'),bank={}
for(const k of fs.readdirSync('app/art',{recursive:true}).filter(k=>k.endsWith('.webp'))){
 bank[k.replaceAll('\\','/').slice(0,-5)]='data:image/webp;base64,'+fs.readFileSync('app/art/'+k).toString('base64')
}
const js=x=>'<script>'+read(x).replace(/<\/script/gi,'<\\/script')+'</script>'
let html=read('index.html').replace("script-src 'self'","script-src 'self' 'unsafe-inline'").replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,n)=>n==='engines.js'?'<script>window.PACK='+JSON.stringify(bank)+'</script>'+js('desk.js'):js(n))
html=html.replace('</body>',()=>'<!--\n'+read('LICENSE-three.txt')+'\n--></body>')
fs.writeFileSync('曠野行記・雲起之時.html',html)
console.log('offline assets',Object.keys(bank).length)

