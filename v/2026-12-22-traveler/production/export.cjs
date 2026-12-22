// Run from the release root. The editable source atlases stay outside the public site.
const sharp=require('sharp'),fs=require('fs'),path=require('path')
const [group,src]=process.argv.slice(2)
let start=performance.now()
const sections={
 old:['rock','bronze','census','cloud'],
 new:['pit','field','letter','brook'],
 more:['hero','camp','offer','blessing','valley','water']
}
const props=[
 ['straw',0,0,591,476,230],['turban',594,0,410,480,175],['olive',1024,22,512,392,160],
 ['lamp',76,476,311,531,110],['scroll',398,558,649,415,150],['barley',1063,412,473,600,125]
]
async function run(){
 const options=[]
 const {width,height}=await sharp(src).metadata()
 if(sections[group]){
  const names=sections[group],w=width/2,h=height/(names.length/2)
  names.forEach((name,i)=>options.push([name,i%2*w+3,Math.floor(i/2)*h+3,w-6,h-6,Math.floor(w-6)]))
 }else if(group==='props')options.push(...props)
 else if(group==='sea'||group==='journal')options.push([group,0,0,width,height,group==='sea'?1200:840])
 else if(['sit','stand'].includes(group)){
  const split=+process.argv[4]||Math.floor(width/2)
  for(const [i,x,w] of [[0,0,split],[1,split,width-split]])options.push([group+i,x,0,w,height,group==='stand'?304:340])
 }else throw Error('Unknown sheet')
 const sizes={}
 for(const [name,left,top,w,h,output] of options){
  let chunk=sharp(src).extract({left:Math.round(left),top:Math.round(top),width:Math.floor(w),height:Math.floor(h)})
  if(!sections[group]&&group!=='sea'&&group!=='journal'){
   const tile=await chunk.png().toBuffer()
   chunk=sharp(tile).trim({threshold:12})
  }
  let result=await chunk.resize({width:output,withoutEnlargement:true}).webp({quality:name==='sea'?77:83,effort:5,alphaQuality:86}).toFile('atelier/'+name+'.webp')
  sizes[name]=[result.width,result.height,result.size]
 }
 const log={group,sourceBytes:fs.statSync(src).size,sourceSize:[width,height],elapsedMs:Math.round(performance.now()-start),sizes}
 fs.writeFileSync('checks/export-'+group+'.json',JSON.stringify(log,null,2))
 console.log(group,log.elapsedMs,log.sizes)
}
run()
