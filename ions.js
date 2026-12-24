// Coordinates follow the facade's 1774 × 887 viewBox.
const ionLayer=$('ions'),ion=ionLayer.getContext('2d')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const coils=[
 // centre, axis rotation, length, radius, turns, phase, speed, occlusion
 [1072,109,0,234,80,2.18,0,1.67,(x,y)=>Math.abs(x)<(y>22?42:29)],
 [1243,141,.75,194,163,1.56,2,1.32,(x,y)=>Math.hypot(x/139,y/74)<1],
 [941,769,-Math.PI/2,458,94,2.38,4,1.48,(x,y)=>Math.abs(x)<66&&Math.abs(y)<202]
]
function drawIons(t){
 if(!document.body.classList.contains('high'))return
 if(reduced.matches)t=0
 const c=ion
 c.clearRect(0,0,ionLayer.width,ionLayer.height)
 c.save()
 c.translate(-650,70)
 c.lineJoin=c.lineCap='round'
 for(const [cx,cy,angle,len,radius,turns,phase,speed,hidden] of coils){
  c.save();c.translate(cx,cy);c.rotate(angle)
  const noise=(v,seed)=>{
   const k=Math.floor(v)
   const sample=i=>Math.sin(1.93*i+0.37*i*i+seed+phase+3*t)*.6+Math.sin(2.73*i+0.14*i*i+seed*3-5*t)*.4
   return sample(k)*(1-v+k)+sample(k+1)*(v-k)
  }
  const point=u=>{
   const theta=u*turns*2*Math.PI+phase-t*speed+.34*noise(u*7,2)
   const z=Math.sin(theta),w=Math.sin(Math.PI*u)
   const radiusNow=radius*(.54+.46*w)+16*noise(u*19,5)
   const x=radiusNow*Math.cos(theta)+13*noise(u*48,9)
   const y=(u-.5)*len+z*radius*.17+15*noise(u*29,12)+7*noise(u*60,7)
   const display=cy===769?Math.min(1,Math.max(0,(Math.abs(y)-51)/31,(Math.abs(x)-26)/19)):1
   return {x,y,z,fade:Math.min(1,8*w)*display}
  }
  const lines=Array.from({length:8},()=>new Path2D())
  let prev=point(0)
  for(let i=1;i<=240;i++){
   const p=point(i/240)
   if(p.fade>0&&(p.z>=0||!hidden(p.x,p.y))){
    const lum=p.fade*(.62+.36*p.z)
    const line=lines[Math.floor(lum*8)]
    line.moveTo(prev.x,prev.y);line.lineTo(p.x,p.y)
   }
   prev=p
  }
  for(const [width,col] of [[34,'#ff9e0019'],[21,'#ffac004d'],[10,'#ffca3c'],[5,'#fff9cd']]){
   c.strokeStyle=col
   lines.forEach((path,i)=>{c.globalAlpha=(i+.5)/8;c.lineWidth=width*(.62+.05*i);c.stroke(path)})
  }
  for(let k=1;k<=8;k++){
   const p=point(k/9),pulse=Math.max(0,Math.sin(t*3+k*13+phase))
   if(p.z<0||!pulse||cy===769&&Math.abs(p.y)<91)continue
   c.globalAlpha=p.fade*pulse*.9
   const side=Math.sign(p.x),dy=18*noise(k,4)
   c.beginPath();c.moveTo(p.x,p.y)
   c.lineTo(p.x+side*15,p.y+dy)
   c.lineTo(p.x+side*19,p.y+dy-9)
   c.lineTo(p.x+side*(30+10*pulse),p.y+dy*1.6)
   c.strokeStyle='#ffae2666';c.lineWidth=7;c.stroke()
   c.strokeStyle='#ffe786';c.lineWidth=3;c.stroke()
  }
  for(let k=0;k<14;k++){
   const u=(k*.381966+t*.12)%1,p=point(u)
   if(p.z<0)continue
   const a=t*2+k*31
   c.globalAlpha=p.fade*p.z*(.5+.5*Math.sin(a))
   c.fillStyle='#ffe88a';c.beginPath()
   c.arc(p.x+12*Math.sin(k*57),p.y+13*Math.cos(k*11),k%3?1.8:3,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 c.restore()
}

