const sky=$('sky').getContext('2d'),snow=$('flakes').getContext('2d'),r=Math.random
const stars=Array.from({length:1700},()=>[r(),r()*.57,r()**5*1.35+.25,r()*10])
const farSnow=$('farSnow').getContext('2d')
const flakes=Array.from({length:430},()=>({x:r(),y:r(),z:r()**3*1.9+.45,p:r()*10}))
let snowTime=0
const auroraCanvas=$('auroraA')
const auroraMotion=matchMedia('(prefers-reduced-motion: reduce)')
let auroraGL,auroraTime,auroraFallback
function initAurora(){
 const gl=auroraCanvas.getContext('webgl',{alpha:true,premultipliedAlpha:false,antialias:false,preserveDrawingBuffer:false})
 if(!gl)return false
 const vertex='attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}'
 const fragment=`
 precision highp float;
 uniform float time;
 uniform vec2 resolution;
 float hash(float x){return fract(sin(x*127.1+311.7)*43758.5453);}
 float field(float x){
  float k=floor(x),f=fract(x);
  return mix(hash(k),hash(k+1.),f*f*(3.-2.*f));
 }
 float heightAt(float x,float layer){
  return 158.+55.*sin(x*5.+.35*sin(time*.22))+16.*sin(14.*x+time*.23)+6.*sin(33.*x-time*.3)+layer*44.;
 }
 float profile(float u){
  if(u<0.||u>1.)return 0.;
  if(u<.5)return mix(0.,.22,u/.5);
  if(u<.79)return mix(.22,.65,(u-.5)/.29);
  if(u<.88)return mix(.65,.96,(u-.79)/.09);
  if(u<.91)return mix(.96,.28,(u-.88)/.03);
  return mix(.28,0.,(u-.91)/.09);
 }
 vec4 ray(vec2 pixel,float layer){
  // Solve the original 0.24 horizontal shear at the lower edge of each ray.
  float x=pixel.x/660.;
  for(int n=0;n<3;n++)x=(pixel.x-.24*(pixel.y-heightAt(x,layer)))/660.;
  float i=x*660.,y=heightAt(x,layer),len=180.+45.*sin(x*17.-time*.25);
  float pink=1./(1.+exp((x-.35)*17.));
  vec3 color=layer>.5?vec3(66.,240.,186.):vec3(75.+172.*pink,248.-166.*pink,191.);
  float folds=field(i*.027+layer*14.+time*.035);
  float rays=field(i*.12+layer*7.-time*.065);
  float fine=field(i*.39+layer*3.+time*.06);
  float alpha=(.38+.32*folds+.18*rays+.08*fine)*(.46+.54*smoothstep(.15,.83,folds));
  alpha*=.74+.26*sin(x*16.+time*.31);
  alpha*=layer>.5?.24:1.;
  alpha*=clamp(min(5.*x,5.-5.*x),0.,1.);
  float core=profile((pixel.y-y+len)/(len+24.));
  float glow=profile((pixel.y-y+len+8.)/(len+40.));
  alpha*=min(1.,core+glow*.38);
  return vec4(color/255.*alpha,alpha);
 }
 vec4 curtain(vec2 p){
  vec4 a=ray(p,0.),b=ray(p,1.);
  return b+a*(1.-b.a);
 }
 void main(){
  vec2 p=vec2(gl_FragCoord.x/resolution.x*660.,(1.-gl_FragCoord.y/resolution.y)*320.);
  vec4 total=curtain(p);
  gl_FragColor=vec4(total.rgb/max(total.a,.0001),1.-pow(1.-total.a,1.55));
 }`
 function shader(type,source){
  const item=gl.createShader(type);gl.shaderSource(item,source);gl.compileShader(item)
  if(!gl.getShaderParameter(item,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(item))
  return item
 }
 try{
  const program=gl.createProgram()
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW)
  const position=gl.getAttribLocation(program,'position')
  gl.enableVertexAttribArray(position);gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0)
  gl.uniform2f(gl.getUniformLocation(program,'resolution'),auroraCanvas.width,auroraCanvas.height)
  gl.viewport(0,0,auroraCanvas.width,auroraCanvas.height)
  auroraTime=gl.getUniformLocation(program,'time');auroraGL=gl
  return true
 }catch{return false}
}
function setupFallback(){
 // The same ray formula uses cached gradient strips when WebGL is unavailable.
 const canvas=$('auroraB')
 canvas.width=660;canvas.height=320;canvas.hidden=false;auroraCanvas.hidden=true
 const ctx=canvas.getContext('2d'),texture=document.createElement('canvas')
 texture.width=661;texture.height=128
 const colors=texture.getContext('2d')
 for(let i=0;i<660;i++){
  const pink=1/(1+Math.exp((i/660-.35)*17))
  const c=Math.round(75+172*pink)+','+Math.round(248-166*pink)+',191'
  const g=colors.createLinearGradient(0,0,0,128)
  for(const [k,v] of [[0,0],[.5,.22],[.79,.65],[.88,.96],[.91,.28],[1,0]])g.addColorStop(k,'rgba('+c+','+v+')')
  colors.fillStyle=g;colors.fillRect(i,0,1,128)
 }
 const green=colors.createLinearGradient(0,0,0,128)
 for(const [k,v] of [[0,0],[.5,.22],[.79,.65],[.88,.96],[.91,.28],[1,0]])green.addColorStop(k,'rgba(66,240,186,'+v+')')
 colors.fillStyle=green;colors.fillRect(660,0,1,128)
 auroraFallback={ctx,texture}
}
auroraCanvas.width=660;auroraCanvas.height=320
if(!initAurora())setupFallback()
auroraCanvas.addEventListener('webglcontextlost',event=>{event.preventDefault();auroraGL=null;setupFallback()})
function drawAurora(t){
 if(auroraMotion.matches)t=0
 if(auroraGL){
  auroraGL.uniform1f(auroraTime,t)
  auroraGL.drawArrays(auroraGL.TRIANGLE_STRIP,0,4)
  return
 }
 const {ctx:a,texture}=auroraFallback
 a.resetTransform();a.clearRect(0,0,660,320)
 const s=Math.sin
 const hash=x=>{const h=s(x*127.1+311.7)*43758.5453;return h-Math.floor(h)}
 const field=x=>{const k=Math.floor(x),f=x-k;return hash(k)+(hash(k+1)-hash(k))*f*f*(3-2*f)}
 const smooth=x=>{const u=Math.max(0,Math.min(1,(x-.15)/.68));return u*u*(3-2*u)}
 for(let j=0;j<2;j++)for(let i=0;i<660;i++){
  const x=i/660,y=158+55*s(x*5+.35*s(t*.22))+16*s(14*x+t*.23)+6*s(33*x-t*.3)+j*44
  const l=180+45*s(x*17-t*.25)
  const folds=field(i*.027+j*14+t*.035),rays=field(i*.12+j*7-t*.065),fine=field(i*.39+j*3+t*.06)
  a.globalAlpha=Math.min(1,(.38+.32*folds+.18*rays+.08*fine)*(.46+.54*smooth(folds))*(.74+.26*s(x*16+t*.31))*1.55)*(j?.24:1)*Math.min(1,5*x,5-5*x)
  a.setTransform(1,0,.24,1,-.24*y,0);a.drawImage(texture,j?660:i,0,1,128,i,y-l,1.3,l+24)
 }
 a.resetTransform();a.globalAlpha=1
}
let last=0,lastSky=0
const snowBursts=[]
function resizeScene(){
 const panel=Math.min(350,Math.round(innerWidth*.386))
 const shift=panel/2+innerWidth*.01
 const factor=Math.min(innerWidth/1104,innerHeight/756,(innerWidth-2*shift-16)/656)
 document.documentElement.style.setProperty('--panel-width',panel+'px')
 document.documentElement.style.setProperty('--camera-shift',shift+'px')
 document.documentElement.style.setProperty('--scene-scale',factor)
 const width=Math.max(1544,Math.ceil((innerWidth+2*shift+4)/factor))
 const height=Math.max(756,Math.ceil((innerHeight+2)/factor))
 $('world').style.width=width+'px'
 $('world').style.height=height+'px'
 const texture=$('snowTexture')
 texture.setAttribute('x',719-width/2)
 texture.setAttribute('y',449-height*.6)
 texture.setAttribute('width',width+2)
 texture.setAttribute('height',height*1.2+2)
 const density=width*height/(1544*756)
 while(stars.length<Math.min(9500,1700*density))stars.push([r(),r()*.57,r()**5*1.35+.25,r()*10])
 while(flakes.length<Math.min(2200,430*density))flakes.push({x:r(),y:r(),z:r()**3*1.9+.45,p:r()*10})
 stars.length=Math.min(stars.length,Math.ceil(1700*density))
 flakes.length=Math.min(flakes.length,Math.ceil(430*density))
}
window.addEventListener('resize',resizeScene)
resizeScene()
let snowSound,satelliteSignal
const skyIntervals={satellite:[75,150],meteor:[43,125],comet:[100,240],glint:[60,180]}
const skyEventTimes=Object.fromEntries(Object.entries(skyIntervals).map(([kind,[lower,upper]])=>[kind,lower*.35+r()*(upper-lower)*.5]))
async function playEffect(file){
 if(!audio||state.muted||!state.catVolume)return
 try{
  await audio.resume()
  const load=()=>fetch('https://polar.invalid/'+file).then(r=>{
   if(!r.ok)throw Error(file)
   return r.arrayBuffer()
  }).then(b=>audio.decodeAudioData(b))
  const buffer=await (file==='snow.wav'?(snowSound??=load()):(satelliteSignal??=load()))
  const source=audio.createBufferSource(),volume=audio.createGain()
  source.buffer=buffer;source.playbackRate.value=file==='snow.wav'?.92+r()*.16:1
  volume.gain.value=state.catVolume*.012
  source.connect(volume).connect(audio.destination);source.start()
 }catch{if(file==='snow.wav')snowSound=null;else satelliteSignal=null}
}
const playSnow=()=>playEffect('snow.wav')
const playSatelliteSignal=()=>playEffect('beep.wav')
$('world').addEventListener('click',e=>{
 if(e.target.closest('#house,button'))return
 const bounds=$('world').getBoundingClientRect()
 const x=(e.clientX-bounds.left)*$('world').clientWidth/bounds.width
 const y=(e.clientY-bounds.top)*$('world').clientHeight/bounds.height
 if(y<$('world').clientHeight/2+45)return
 for(let i=0;i<13;i++)snowBursts.push({x,y,vx:(r()-.5)*95,vy:-15-r()*48,life:.45+r()*.55,age:0,size:.8+r()*1.7})
 if(snowBursts.length>130)snowBursts.splice(0,snowBursts.length-130)
 playSnow()
})
function createSatellite(){
 if($('satellite'))return
 const satellite=document.createElement('button')
 satellite.id='satellite';satellite.setAttribute('aria-label','Спутник')
 satellite.innerHTML='<svg viewBox="0 0 90 45"><g transform="rotate(-15 45 22)"><path fill="#385a79" stroke="#92bbd7" d="M2 12h26v21H2zm60 0h26v21H62z"/><path stroke="#8ab6db" d="M10 12v21m9-21v21m51-21v21m9-21v21M2 22h26m34 0h26"/><path stroke="#c5d6e5" stroke-width="2" d="M28 22h34"/><rect x="34" y="12" width="22" height="22" rx="3" fill="#c6d6e3"/><path fill="#6c8aa4" d="M34 12h22l-5 7H39z"/><path stroke="#dcecff" d="M45 12V3"/><circle cx="45" cy="3" r="2" fill="#fff5a9"/></g></svg>'
 satellite.onclick=playSatelliteSignal
 $('skyEvents').append(satellite)
 const distance=$('world').clientWidth+160
 const trajectory=Array.from({length:121},(_,i)=>{
  const u=i/120,x='calc('+100*u+'cqw + '+(160*u-80)+'px)',y=193+340*u*(1-u)
  const angle=Math.atan2(340*(2*u-1),distance)*180/Math.PI
  return {transform:'translate3d('+x+',calc(50cqh - '+y+'px),0) rotate('+angle+'deg)'}
 })
 const flight=satellite.animate(trajectory,{duration:distance*22,easing:'linear',fill:'forwards'})
 flight.onfinish=()=>satellite.remove()
}
function createSkyVisitor(kind){
 if(kind==='satellite'){createSatellite();return}
 const effect=document.createElement('div')
 effect.className='skyVisitor '+kind
 effect.setAttribute('aria-hidden','true')
 $('skyEvents').append(effect)
 const w=$('world').clientWidth,h=$('world').clientHeight
 const x=kind==='glint'?w/2-300+r()*600:-150,y=h/2-305+r()*35
 const endX=kind==='glint'?x:w+150
 const endY=y+(kind==='glint'?0:kind==='comet'?65:210)
 const angle=Math.atan2(endY-y,endX-x)*180/Math.PI
 const transform=(px,py)=>'translate3d('+100*px/w+'cqw,calc(50cqh + '+(py-h/2)+'px),0) rotate('+angle+'deg)'
 const start=transform(x,y),end=transform(endX,endY)
 const flight=effect.animate([
  {transform:start,opacity:kind==='glint'?0:.95,offset:0},
  {transform:transform(x+(endX-x)*.12,y+(endY-y)*.12),opacity:.95,offset:.12},
  {transform:transform(x+(endX-x)*.86,y+(endY-y)*.86),opacity:.95,offset:.86},
  {transform:end,opacity:kind==='glint'?0:.95,offset:1}
 ],{duration:kind==='comet'?w*11:kind==='glint'?1600:w*3.1,easing:'linear',fill:'forwards'})
 flight.onfinish=()=>effect.remove()
}
function scheduleSkyEvent(t){
 for(const [kind,[lower,upper]] of Object.entries(skyIntervals)){
  if(t>=skyEventTimes[kind]){
   skyEventTimes[kind]=t+lower+r()*(upper-lower)
   createSkyVisitor(kind)
  }
 }
}
function frame(ms){
 requestAnimationFrame(frame)
 if(ms-last<32)return
 const dt=Math.min(.08,(ms-last)/1000)
 snowTime+=dt
 last=ms
 drawIons(ms/1000)
 drawAurora(ms/1000)
 const t=ms/1000,w=$('world').clientWidth,h=$('world').clientHeight,s=Math.sin
 const resized=sky.canvas.width!==w||sky.canvas.height!==h
 if(resized)for(let ctx of [sky,snow,farSnow]){ctx.canvas.width=w;ctx.canvas.height=h}
 if(resized||ms-lastSky>=80){
 lastSky=ms
 let g=sky.createLinearGradient(0,0,0,h/2+68)
 g.addColorStop(0,'#03081b');g.addColorStop(.52,'#17213e');g.addColorStop(1,'#775572')
 sky.fillStyle=g;sky.fillRect(0,0,w,h)
 sky.fillStyle='#071121';sky.fillRect(0,h/2+100,w,h)
 sky.fillStyle='#e2f6ff'
 for(let [x,y,z,p] of stars){
 if(y*h>h/2+68)continue
 sky.globalAlpha=(.64+.35*s(t*1.7+p*7))*(1-y)
 sky.fillRect(x*w,y*h,z,z)
 if(z>1.5){sky.globalAlpha*=.4;sky.fillRect(x*w-3,y*h,8,1);sky.fillRect(x*w,y*h-3,1,8)}
 }
 sky.globalAlpha=1;sky.globalCompositeOperation='source-over'
 }
 scheduleSkyEvent(t)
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
 for(let i=snowBursts.length-1;i>=0;i--){
  const p=snowBursts[i];p.age+=dt
  if(p.age>=p.life){snowBursts.splice(i,1);continue}
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=115*dt
  snow.globalAlpha=.72*(1-p.age/p.life)
  snow.fillStyle='#dbeaff';snow.beginPath();snow.ellipse(p.x,p.y,p.size,p.size*.65,0,0,Math.PI*2);snow.fill()
 }
 snow.globalAlpha=1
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
 if(!audio||!state?.power)return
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
 for(const [key,node,mult] of [['volume',gain,.0012],['music',musicGain,.006],['catVolume',catGain,.043]]){
  node.gain.setTargetAtTime(state.muted||(!state.power&&key!=='volume')?0:state[key]*mult,audio.currentTime,.12)
  $(key).value=state[key]
 }
 $('sound').classList.toggle('muted',state.muted)
}
