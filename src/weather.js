const sky=$('sky').getContext('2d'),snow=$('flakes').getContext('2d'),r=Math.random
const stars=Array.from({length:1700},()=>[r(),r()*.57,r()**5*1.35+.25,r()*10])
const farSnow=$('farSnow').getContext('2d')
const flakes=Array.from({length:430},()=>({x:r(),y:r(),z:r()**3*1.9+.45,p:r()*10}))
let snowTime=0
const curtain=document.createElement('canvas'),a=curtain.getContext('2d')
curtain.width=660;curtain.height=320
let last=0
function frame(ms){
 requestAnimationFrame(frame)
 if(ms-last<32)return
 const dt=Math.min(.08,(ms-last)/1000)
 snowTime+=dt
 last=ms
 drawIons(ms/1000)
 const t=ms/1000,w=$('world').clientWidth,h=innerHeight,s=Math.sin
 if(sky.canvas.width!==w||sky.canvas.height!==h)for(let ctx of [sky,snow,farSnow]){ctx.canvas.width=w;ctx.canvas.height=h}
 let g=sky.createLinearGradient(0,0,0,h*.59)
 g.addColorStop(0,'#03081b');g.addColorStop(.52,'#17213e');g.addColorStop(1,'#775572')
 sky.fillStyle=g;sky.fillRect(0,0,w,h)
 a.clearRect(0,0,660,320)
 for(let j=0;j<2;j++)for(let i=-40;i<700;i++){
 let x=i/660,y=158+55*s(x*5+.35*s(t*.22))+16*s(14*x+t*.23)+6*s(33*x-t*.3)+j*44
 let l=180+45*s(x*17-t*.25),pink=1/(1+Math.exp((x-.35)*17)),c=j?'66,240,186':Math.round(75+172*pink)+','+Math.round(248-166*pink)+',191'
 let b=a.createLinearGradient(0,y-l,0,y+23)
 for(let [k,v] of [[0,0],[.5,.22],[.79,.65],[.88,.96],[.91,.28],[1,0]])b.addColorStop(k,'rgba('+c+','+v+')')
 a.globalAlpha=(.52+.13*s(i*.19+t)+.08*s(i*.69-t)+.1*rNoise(i,t))*(.64+.35*s(x*16+t*.31))*(j?.24:1)*Math.min(1,Math.max(0,5*x),Math.max(0,5-5*x))
 a.fillStyle=b;a.setTransform(1,0,.24,1,-.24*y,0);a.fillRect(i,y-l,1.3,l+24)
 }
 a.resetTransform()
 sky.globalCompositeOperation='screen'
 for(let blur of [20,2]){sky.filter='blur('+blur+'px)';sky.drawImage(curtain,0,0,w,h*.7)}
 sky.filter='none';sky.fillStyle='#e2f6ff'
 for(let [x,y,z,p] of stars){
 sky.globalAlpha=(.64+.35*s(t*1.7+p*7))*(1-y)
 sky.fillRect(x*w,y*h,z,z)
 if(z>1.5){sky.globalAlpha*=.4;sky.fillRect(x*w-3,y*h,8,1);sky.fillRect(x*w,y*h-3,1,8)}
 }
 sky.globalAlpha=1;sky.globalCompositeOperation='source-over'
 for(const ctx of [farSnow,snow]){
  ctx.clearRect(0,0,w,h)
  ctx.fillStyle='#e1eeff'
 }
 // Keep normalized positions through resizes. Each flake stays in one depth layer.
 for(const flake of flakes){
  const {z,p}=flake,ctx=z<1.6?farSnow:snow
  const dx=18+22*z+22.4*Math.cos(snowTime*.7+p)+17.6*Math.cos(snowTime*.44)
  flake.x=(1+flake.x+dt*dx/(w+20))%1
  flake.y=(flake.y+dt*(13+18*z+8*Math.cos(p+snowTime))/(h+20))%1
  ctx.globalAlpha=(.21+.15*z+.1*s(p+snowTime))*(ctx===snow?.78:1)
  ctx.beginPath()
  ctx.ellipse(flake.x*(w+20)-10,flake.y*(h+20)-10,z*1.45,z*.7,.6,0,Math.PI*2)
  ctx.fill()
 }
}
function rNoise(i,t){return Math.sin(i*1.7+Math.sin(i*.22+t))}
requestAnimationFrame(frame)
let audio,gain,musicGain,catGain,ambientReady
let channel=0,radioTimer,radioRequest=0,spaceReady
const channels=[]
function loopChannel(index,buffer){
 const source=audio.createBufferSource(),mix=audio.createGain()
 source.buffer=buffer;source.loop=true;source.loopStart=index?0:2
 mix.gain.value=0
 source.connect(mix).connect(musicGain);source.start()
 return mix
}
async function loadSpace(){
 const response=await fetch('https://polar.invalid/space.mp3')
 if(!response.ok)throw Error('space.mp3')
 return audio.decodeAudioData(await response.arrayBuffer())
}
$('dish').onclick=async()=>{
 if(!audio)return
 const request=++radioRequest
 channel=1-channel
 const label=$('radioLabel')
 label.textContent=channel?'Space':'Фоновая музыка'
 label.hidden=false
 clearTimeout(radioTimer);radioTimer=setTimeout(()=>label.hidden=true,2300)
 try{
  await audio.resume()
  await ambientReady
  if(request!==radioRequest)return
  if(channel&&!channels[1]){
   const buffer=await (spaceReady??=loadSpace())
   if(request!==radioRequest)return
   channels[1]=loopChannel(1,buffer)
  }
  const now=audio.currentTime
  channels.forEach((mix,i)=>{
   mix.gain.cancelAndHoldAtTime(now)
   mix.gain.linearRampToValueAtTime(i===channel?1:0,now+1.6)
  })
 }catch{
  if(request!==radioRequest)return
  channel=0;spaceReady=null
  warn('Не удалось переключить музыку.')
 }
}
async function playAmbient(){
 const response=await fetch('https://polar.invalid/ambient.wav')
 const buffer=await audio.decodeAudioData(await response.arrayBuffer())
 const blend=Math.floor(buffer.sampleRate*2)
 for(let c=0;c<buffer.numberOfChannels;c++){
  const d=buffer.getChannelData(c)
  for(let i=0;i<blend;i++){
   const k=i/(blend-1),j=d.length-blend+i
   d[j]=d[j]*(1-k)+d[i]*k
  }
 }
 channels[0]=loopChannel(0,buffer)
 channels[0].gain.value=1
 return true
}
function wind(){
 if(!audio){
 audio=new AudioContext()
 musicGain=audio.createGain();musicGain.gain.value=0;musicGain.connect(audio.destination)
 catGain=audio.createGain();catGain.connect(audio.destination)
 ambientReady=playAmbient().catch(()=>false)
 const buf=audio.createBuffer(1,audio.sampleRate*8,audio.sampleRate),d=buf.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=r()*2-1
 let src=audio.createBufferSource();src.buffer=buf;src.loop=true
 gain=audio.createGain();gain.gain.value=0;gain.connect(audio.destination)
 for(let [freq,depth,rate] of [[320,130,.09],[880,230,.055]]){
 let f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=freq===320?.85:9
 let l=audio.createOscillator(),v=audio.createGain();v.gain.value=depth;l.frequency.value=rate;l.connect(v).connect(f.frequency);l.start()
 src.connect(f).connect(gain)
 }
 src.start()
 }
 audio.resume()
 for(const [key,node,mult] of [['volume',gain,.0012],['music',musicGain,.006],['catVolume',catGain,.025]]){
  node.gain.setTargetAtTime(state.muted?0:state[key]*mult,audio.currentTime,.12)
  $(key).value=state[key]
 }
 $('sound').classList.toggle('muted',state.muted)
}
