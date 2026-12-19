// Optional, same-origin experiment. No engine download before the reader explicitly selects Godot.
if(/^https?:$/.test(location.protocol))window.GODOT=async(host,ch,isActive)=>{
 const frame=document.createElement('iframe')
 frame.setAttribute('title','Godot 立體書桌');frame.tabIndex=-1
 frame.src='godot/desk.html?chapter='+ch.n;frame.style.opacity=0;host.appendChild(frame)
 const start=performance.now()
 while(isActive()&&!frame.contentWindow?.bookReady){
  if(performance.now()-start>70000){frame.remove();throw Error('Godot timeout')}
  await new Promise(r=>setTimeout(r,75))
 }
 if(!isActive()){frame.remove();throw Error('closed')}
 frame.style.opacity=1
 return {render(p){if(frame.contentWindow)frame.contentWindow.bookProgress=p},dispose(){frame.remove()}}
}

