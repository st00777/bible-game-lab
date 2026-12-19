// Record an actual interaction on a new profile, then transcode its silent video for mobile browsers.
const path=require('node:path'),fs=require('node:fs'),os=require('node:os'),{execFileSync}=require('node:child_process')
module.exports=async({p,browser})=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'yunqi-record-')),out=path.resolve(__dirname,'../checks/')
 const config={isMobile:true,hasTouch:true,viewport:{width:390,height:844},deviceScaleFactor:2}
 let x
 try{
  const context=await browser.newContext(config)
  const v=await context.newPage();v.setDefaultTimeout(9600)
  v.on('pageerror',e=>console.log('pageerror',e.message))
  const tap=a=>v.locator('[data-act="'+a+'"]:visible').first().tap()
  const shot=async k=>{await v.screenshot({path:path.join(out,k+'.jpg'),quality:90})}
  const sleep=ms=>v.waitForTimeout(ms)
  await v.goto(p.url()+'?chapter=10&pace=fast');await v.waitForSelector('.hike:enabled');await sleep(800)
  const cdp=await context.newCDPSession(v),frames=[]
  await cdp.send('Emulation.setVisibleSize',{width:390,height:844})
  cdp.on('Page.screencastFrame',frame=>{
   cdp.send('Page.screencastFrameAck',{sessionId:frame.sessionId}).catch(()=>{})
   const name=frames.length+'.jpg';fs.writeFileSync(path.join(temp,name),Buffer.from(frame.data,'base64'));frames.push([name,frame.metadata.timestamp])
  })
  await cdp.send('Page.startScreencast',{format:'jpeg',quality:91,maxWidth:780,maxHeight:1688,everyNthFrame:2})
  await sleep(410);await tap('journey')
  for(const day of [1,2,3]){await v.waitForSelector('.convoy[data-day="'+day+'"]');await sleep(1650);await shot('day'+day)}
  await v.waitForSelector('[data-act="journey"]');await sleep(850)
  await cdp.send('Page.stopScreencast');if(frames.length<30)throw Error('capture incomplete')
  x=path.join(temp,'frames.ffconcat')
  const notes=frames.map(([name,t],i)=>'file '+name+'\nduration '+(i===frames.length-1?.8:Math.max(.005,frames[i+1][1]-t))).join('\n')
  fs.writeFileSync(x,'ffconcat version 1.0\n'+notes+'\nfile '+frames.at(-1)[0]+'\n')
  console.log('frames',frames.length)
  await context.close()
  execFileSync('ffmpeg',['-loglevel','error','-nostdin','-y','-f','concat','-i',x,'-vf','pad=ceil(iw/2)*2:ceil(ih/2)*2','-r','30','-an','-pix_fmt','yuv420p','-c:v','libx264','-crf','18','-movflags','+faststart',path.join(out,'walk.mp4')])
  console.log('captured walk',fs.statSync(path.join(out,'walk.mp4')).size)
 }finally{await browser.close()}
}
