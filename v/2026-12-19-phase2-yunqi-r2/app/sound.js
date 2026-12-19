// Short acoustic cues are triggered by the reader. Only one master bus exists.
const Music=(()=>{
 let ctx,bus,tail,noise,space
 function prime(){
  if(!s.sound)return false
  try{
   if(!ctx){
    ctx=new(window.AudioContext||window.webkitAudioContext)()
    bus=ctx.createGain();bus.gain.value=.42;bus.connect(ctx.destination)
    tail=ctx.createConvolver();space=ctx.createGain();space.gain.value=.115
    const r=ctx.sampleRate,h=ctx.createBuffer(2,r*1.3,r)
    for(let j=0;j<2;j++){let d=h.getChannelData(j);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.5)}
    tail.buffer=h;tail.connect(space).connect(bus)
    noise=ctx.createBuffer(1,r*2,r);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
   }
   if(ctx.state==='suspended')ctx.resume();return true
  }catch{return false}
 }
 function tone(f,at,len,gain,partials=[1,.21,.07]){
   let t=ctx.currentTime+at
   partials.forEach((v,i)=>{const a=ctx.createOscillator(),e=ctx.createGain();a.frequency.value=f*(i+1)+.27*i
   e.gain.setValueAtTime(.0001,t);e.gain.exponentialRampToValueAtTime(v*gain,t+.024);e.gain.exponentialRampToValueAtTime(.0001,t+len/(1+i*.4))
   a.connect(e);e.connect(bus);e.connect(tail);a.start(t);a.stop(t+len+.05)})
 }
 function brush(f,time,at,dur,v){
  const o=ctx.createBufferSource(),q=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+at
  o.buffer=noise;q.type='bandpass';q.Q.value=.7;q.frequency.value=f;q.frequency.exponentialRampToValueAtTime(time,t+dur)
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*.24);g.gain.exponentialRampToValueAtTime(.0001,t+dur)
  o.connect(q).connect(g).connect(bus);o.start(t);o.stop(t+dur+.01)
 }
 function play(k,step=0){
   if(!s.sound||!prime())return
   if(k==='step'){brush(350,100,0,.16,.16);brush(2400,340,.065,.23,.10);return}
   if(k==='turn'){brush(420,4700,0,.41,.25);brush(2700,320,.13,.45,.2);return}
   if(k==='air')brush(250,800,0,1.8,.15)
   if(k==='horn'){tone(293.66,0,1,.19,[1,.49,.37,.16]);tone(440,.36,1.6,.2,[1,.5,.23,.09]);return}
   const seq={start:[196,293.66,392],arrive:[293.66,440,587.33,659.25],mark:[523.25,783.99],find:[392,493.88,659.25],finish:[196,293.66,493.88,587.33,783.99],air:[246.94,329.63,493.88],bless:[[293.66,369.99],[329.63,440],[392,493.88,587.33]][step],pick:[493.88]}
   ;(seq[k]||seq.pick).forEach((n,i)=>tone(n,i*.115,1.8-i*.082,.135))
 }
 function mute(){ctx?.suspend()}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)mute()})
 return {play,prime,mute}
})()

