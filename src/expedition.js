const hatCatalog=[
 ['sombrero','Сомбреро','<ellipse cx="60" cy="33" rx="53" ry="12" fill="#e2b765"/><path d="M37 33 46 8Q60 1 74 8L83 33Z" fill="#ffdb8d"/><path d="M41 25h38v7H41z" fill="#b34b48"/><path d="M13 35q47 20 94 0" fill="none" stroke="#ad6b42" stroke-width="3"/>'],
 ['astronaut','Шлем космонавта','<rect x="24" y="1" width="72" height="46" rx="21" fill="#13273e"/><path d="M46 1h28Q96 1 96 23T74 47H46Q24 47 24 23T46 1ZM46 8q-15 0-15 15t15 16h28q15 0 15-16T74 8Z" fill="#dbeafb" fill-rule="evenodd" stroke="#6b8da9" stroke-width="1.5"/><path d="M37 18q3-7 12-8h8L41 24Z" fill="#75bada" opacity=".65"/><path d="M25 29h7m56 0h7" stroke="#e98766" stroke-width="3"/><path d="M46 43h28" stroke="#91afc8" stroke-width="3"/>'],
 ['beanie','Вязаная шапка','<path d="M27 34Q25 6 55 5Q91 5 93 34Z" fill="#b54f66"/><rect x="24" y="30" width="72" height="12" rx="5" fill="#d47281"/><circle cx="60" cy="5" r="8" fill="#df9ca2"/><path d="M39 29V17m14 12V12m14 17V12m14 17V18" stroke="#95364e" stroke-width="3"/>'],
 ['wizard','Шляпа волшебника','<path d="M29 36 66 2 85 12 70 15 89 36Z" fill="#6f629b"/><ellipse cx="60" cy="38" rx="50" ry="8" fill="#514778"/><path d="M46 26h34l4 9H37z" fill="#dbb65d"/><path d="M63 16l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#ffe4a0"/>'],
 ['pirate','Пиратская треуголка','<path d="M9 34 21 9 44 20 60 4 76 20 99 9 111 34Q60 51 9 34Z" fill="#34394b" stroke="#d3ac69" stroke-width="3"/><circle cx="60" cy="24" r="7" fill="#f3e5cf"/><path d="M54 31h12" stroke="#f3e5cf" stroke-width="5"/>'],
 ['crown','Корона','<path d="M22 9 39 22 60 3 81 22 98 9 91 40H29Z" fill="#f3c64d" stroke="#8c6437" stroke-width="2"/><path d="M31 34h58" stroke="#ffed9f" stroke-width="4"/><circle cx="60" cy="26" r="6" fill="#a95466"/>'],
 ['beret','Берет','<ellipse cx="60" cy="25" rx="45" ry="17" fill="#41696a"/><path d="M20 31q40 14 80-2v8H20z" fill="#254c55"/><path d="M58 10l5-8" stroke="#41696a" stroke-width="6"/>'],
 ['chef','Колпак повара','<path d="M36 28Q15 23 25 10Q32 0 46 9Q60-2 74 9Q92 0 98 15Q103 27 85 29L82 42H38Z" fill="#f4eee3" stroke="#9eaaae" stroke-width="2"/><path d="M40 31h40" stroke="#b2c2cb" stroke-width="3"/>'],
 ['cowboy','Ковбойская шляпа','<path d="M7 25Q23 44 44 31H76Q96 44 113 25L103 39Q60 52 17 39Z" fill="#b17c4d"/><path d="M36 36 39 8 53 13 61 6 70 13 83 8 86 36Z" fill="#d4ab73"/><path d="M39 29h44v7H39z" fill="#60463c"/>'],
 ['top','Цилиндр','<ellipse cx="60" cy="38" rx="48" ry="8" fill="#37465c"/><path d="M35 37V4h50v33Z" fill="#485773"/><path d="M35 29h50v8H35z" fill="#b75865"/><path d="M41 7v20" stroke="#8290a6" stroke-width="5"/>'],
 ['bucket','Панама','<path d="M33 5h54l7 25 20 12H6l20-12Z" fill="#a7b98a"/><path d="M27 29h66l7 6H21z" fill="#71835f"/><path d="M43 10h34" stroke="#cfdbb0" stroke-width="3"/>'],
 ['cap','Бейсболка','<path d="M25 35Q25 5 60 5Q90 5 94 35Z" fill="#4a8fbc"/><path d="M24 33q-22 0-22 8h85l7-7z" fill="#35678e"/><path d="M60 7v24" stroke="#76bad7" stroke-width="2"/>'],
 ['viking','Шлем викинга','<path d="M31 30Q12 26 8 4Q27 8 40 22M89 30Q108 26 112 4Q93 8 80 22" fill="#e9d7b6" stroke="#b3a58f" stroke-width="2"/><path d="M27 41V24Q60-4 93 24v17Z" fill="#7f899f"/><path d="M55 10h10v31H55z" fill="#c0cbd9"/>'],
 ['flower','Цветочный венок','<path d="M17 33q43-32 86 0" fill="none" stroke="#65a578" stroke-width="6"/><g fill="#e48c9f"><circle cx="23" cy="27" r="10"/><circle cx="44" cy="16" r="10"/><circle cx="76" cy="16" r="10"/><circle cx="97" cy="27" r="10"/></g><circle cx="60" cy="13" r="11" fill="#eec36e"/><g fill="#fff1ba"><circle cx="23" cy="27" r="3"/><circle cx="44" cy="16" r="3"/><circle cx="60" cy="13" r="3"/><circle cx="76" cy="16" r="3"/><circle cx="97" cy="27" r="3"/></g>'],
 ['ushanka','Ушанка','<rect x="30" y="6" width="60" height="34" rx="12" fill="#927b6c"/><rect x="35" y="21" width="50" height="18" rx="3" fill="#d0bcab"/><path d="M31 20H19v23h16V20m50 0h16v23H85Z" fill="#bba28c"/>'],
 ['santa','Новогодний колпак','<path d="M27 36Q43 1 67 5Q93 10 101 26L73 19 90 36Z" fill="#c85a5f"/><rect x="23" y="32" width="72" height="11" rx="5" fill="#f5eee4"/><circle cx="102" cy="26" r="8" fill="#fff5df"/>'],
 ['detective','Шляпа детектива','<ellipse cx="60" cy="38" rx="49" ry="7" fill="#837458"/><path d="M26 37 37 9 57 17 81 9 94 37Z" fill="#ad9d7c"/><path d="M31 28h59v8H31z" fill="#5b5146"/>'],
 ['sailor','Бескозырка','<ellipse cx="60" cy="20" rx="43" ry="16" fill="#ebeff0"/><rect x="29" y="29" width="62" height="10" rx="3" fill="#2f5275"/><path d="M60 13v13m-8-7h16" stroke="#4b86a3" stroke-width="3"/>'],
 ['frog','Лягушачья шапка','<path d="M27 40Q18 19 42 13Q60 4 78 13Q102 19 93 40Z" fill="#76b384"/><circle cx="38" cy="12" r="11" fill="#8ecba0"/><circle cx="82" cy="12" r="11" fill="#8ecba0"/><circle cx="38" cy="12" r="4" fill="#355747"/><circle cx="82" cy="12" r="4" fill="#355747"/>'],
 ['pilot','Шлем пилота','<path d="M30 42V23Q33 4 60 4Q87 4 90 23v19H78V29H42v13Z" fill="#9c674b"/><rect x="32" y="14" width="24" height="15" rx="5" fill="#6babc0" stroke="#d4bd9e" stroke-width="4"/><rect x="64" y="14" width="24" height="15" rx="5" fill="#6babc0" stroke="#d4bd9e" stroke-width="4"/>']
]
const HOUR=3600000,DAY=24*HOUR
const hatDetails=[
 '<path d="M25 35l8-3 8 4 8-3 8 4 8-4 8 3 8-4 8 2" stroke="#a97145" stroke-width="1.5" fill="none"/>',
 '<path d="M32 13Q39 3 52 6M81 13l7 6" fill="none" stroke="#fff" stroke-width="2"/><circle cx="87" cy="33" r="3" fill="#e1ae6d"/>',
 '<path d="M29 34h62m-54 4h46" stroke="#ffd0cc" stroke-width="1.2" stroke-dasharray="3 3"/>',
 '<path d="M55 8l-9 13M37 38h45" stroke="#bfa9ee" stroke-width="2" fill="none"/><circle cx="76" cy="25" r="2" fill="#ffe4a0"/>',
 '<path d="M18 29q42 17 84 0" fill="none" stroke="#ad805a" stroke-width="2"/><circle cx="58" cy="22" r="1.5" fill="#4a4052"/><circle cx="63" cy="22" r="1.5" fill="#4a4052"/>',
 '<path d="M34 14l5 8M60 7v11M86 14l-5 8" stroke="#fff0b1" stroke-width="2"/><path d="M60 20l5 6-5 6-5-6Z" fill="#f3a6a8"/>',
 '<path d="M25 22q25-21 56-9" fill="none" stroke="#8db0a1" stroke-width="3"/><path d="M39 36h42" stroke="#9ec5b5" stroke-dasharray="2 3" fill="none"/>',
 '<path d="M44 11q-5 7 0 15M74 11q5 7 0 15" stroke="#c2c6c1" stroke-width="2" fill="none"/><path d="M39 35h43" fill="none" stroke="#fff" stroke-width="2"/>',
 '<path d="M10 30q20 13 34 3h31q17 10 34-3" stroke="#f3cb8b" stroke-width="2" fill="none"/><circle cx="60" cy="32" r="3" fill="#e9b65e"/>',
 '<path d="M42 8h37M25 39q35 10 70 0" stroke="#8e9bb0" stroke-width="2" fill="none"/><rect x="57" y="31" width="9" height="5" rx="1" fill="#e3b976"/>',
 '<path d="M29 32h62M20 39h80" stroke="#dae2bd" stroke-width="1.6" stroke-dasharray="3 2" fill="none"/><circle cx="76" cy="18" r="3" fill="#688767"/>',
 '<path d="M39 14q-8 9-10 18M71 10q13 5 17 19" fill="none" stroke="#abd7e6" stroke-width="2"/><path d="M45 27l5-8 5 8z" fill="#dbeaf2"/>',
 '<path d="M31 34h22m14 0h22" stroke="#56647a" stroke-width="3"/><circle cx="40" cy="34" r="2" fill="#d9e3ea"/><circle cx="80" cy="34" r="2" fill="#d9e3ea"/>',
 '<path d="M18 37q40 8 86-3" stroke="#8bb68b" stroke-width="3" fill="none"/><g fill="#f5c2d1"><circle cx="23" cy="24" r="3"/><circle cx="44" cy="13" r="3"/><circle cx="76" cy="13" r="3"/><circle cx="97" cy="24" r="3"/></g>',
 '<path d="M39 24h42M39 31h42" stroke="#ecd7bb" stroke-width="2" stroke-dasharray="2 2"/><path d="M25 24v15m70-15v15" stroke="#ddc3ab" stroke-width="2"/>',
 '<path d="M32 29q16-13 30-19" stroke="#ec9993" stroke-width="3" fill="none"/><path d="M32 37h55" stroke="#fff9ee" stroke-width="2" stroke-dasharray="5 2"/>',
 '<path d="M38 14l19 8 22-8M30 37h61" stroke="#e2c7a2" stroke-width="2" fill="none"/><path d="M73 33h12" stroke="#d1ac69" stroke-width="3"/>',
 '<path d="M23 18q35-15 74 0" stroke="#fff" stroke-width="2" fill="none"/><path d="M60 13v13m-8-7h16" stroke="#557eab" stroke-width="3"/>',
 '<path d="M38 24q22-10 44 0" stroke="#afe1a2" stroke-width="3" fill="none"/><circle cx="34" cy="9" r="2" fill="#fff"/><circle cx="78" cy="9" r="2" fill="#fff"/>',
 '<path d="M37 18l10-2m22 2 10-2" stroke="#d2f3ff" stroke-width="2"/><path d="M52 24h16M35 32h7m36 0h7" stroke="#f2bc86" stroke-width="2"/>'
]
function hatArt(id){
 const index=hatCatalog.findIndex(h=>h[0]===id)
 return index<0?'':hatCatalog[index][2]+hatDetails[index]
}
function formatDuration(ms){
 const minutes=Math.max(0,Math.ceil(ms/60000))
 return Math.floor(minutes/60)+'ч '+String(minutes%60).padStart(2,'0')+'м'
}
function normalizeExpedition(){
 state.hats??=[]
 state.equippedHat??=null
 state.expedition??=null
 state.nextExpedition??=0
}
function drawEquippedHat(){
 const hat=hatCatalog.find(([id])=>id===state.equippedHat&&state.hats.includes(id))
 const markup=hat?hatArt(hat[0]):''
 const key=hat?hat[0]:'none'
 if($('hatOnCat').dataset.hat!==key){
  $('hatOnCat').innerHTML=markup
  $('hatOnCat').dataset.hat=key
  $('catArt').dataset.hat=key
  const helmet=key==='astronaut',wide=['sombrero','pirate','wizard','cowboy'].includes(key)
  const scale=helmet?1.48:wide?1.42:key==='pilot'?1.31:1.13
  const heightScale=helmet||key==='pilot'?scale:.78
  const x=key==='cap'?108:112,y=helmet?146:key==='pilot'?132:key==='ushanka'?115:wide?106:100
  $('hatOnCat').setAttribute('transform','translate('+x+' '+y+') scale('+scale+' '+heightScale+') translate(-60 -'+(helmet?46:40)+')')
 }
}
function canDepart(now){
 return state.power>=18&&!state.expedition&&now>=state.nextExpedition&&state.hats.length<hatCatalog.length
}
function refreshExpeditionButton(now){
 const available=canDepart(now)
 $('wardrobeExpedition').disabled=!available
 $('wardrobeExpeditionHint').textContent=state.expedition?'Пушин уже в экспедиции.':state.hats.length===hatCatalog.length?'Все головные уборы собраны.':state.nextExpedition>now?'Следующая экспедиция через '+formatDuration(state.nextExpedition-now)+'.':state.power<18?'Нужно зарядить станцию до 90%.':'Пушин вернётся через час с новой шапкой.'
}
function updateExpedition(now){
 normalizeExpedition()
 if(state.expedition&&now>=state.expedition.end){
  const id=state.expedition.hat
  if(!state.hats.includes(id)&&hatCatalog.some(h=>h[0]===id)){
   state.hats.push(id)
   state.lastHat=id
  }
  state.expedition=null
  save()
  if($('wardrobeDialog').open)renderWardrobe()
 }
 const away=!!state.expedition
 document.body.classList.toggle('away',away)
 $('cat').disabled=away||!state.power
 $('expeditionButton').hidden=!canDepart(now)
 refreshExpeditionButton(now)
 const detail=$('expeditionDetails')
 let text=''
 if(away){
  const seconds=Math.max(0,Math.ceil((state.expedition.end-now)/1000))
  $('comfort').textContent='Пушин в экспедиции · '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
 }
 detail.hidden=!text
 if(detail.textContent!==text)detail.textContent=text
 $('wardrobe').title=state.nextExpedition>now?'Коллекция · следующая экспедиция через '+formatDuration(state.nextExpedition-now):'Походное снаряжение и шапки'
 const found=hatCatalog.find(h=>h[0]===state.lastHat)
 $('returnNotice').hidden=!found||away
 if(found&&$('returnHat').dataset.hat!==found[0]){
  $('returnHat').dataset.hat=found[0]
  $('returnHat').innerHTML=hatArt(found[0])
  $('returnName').textContent=found[1]
 }
 drawEquippedHat()
}
function depart(now=Date.now()){
 tick(now)
 if(!canDepart(now))return false
 const options=hatCatalog.filter(([id])=>!state.hats.includes(id))
 state.expedition={end:now+HOUR,hat:options[Math.floor(Math.random()*options.length)][0]}
 state.nextExpedition=now+DAY
 state.lastHat=null
 updateExpedition(now);save()
 return true
}
$('expeditionButton').onclick=()=>depart()
$('wardrobeExpedition').onclick=()=>{if(depart())$('wardrobeDialog').close()}
function renderWardrobe(){
 normalizeExpedition()
 refreshExpeditionButton(Date.now())
 $('hatCount').textContent='Найдено '+state.hats.length+' из '+hatCatalog.length
 const grid=$('hatGrid')
 grid.replaceChildren()
 const empty=document.createElement('button')
 empty.className='hatChoice empty'+(!state.equippedHat?' active':'')
 empty.innerHTML='<svg viewBox="0 0 120 48"><path d="M45 24a15 15 0 1 1 30 0 15 15 0 0 1-30 0M49 13l22 22" fill="none" stroke="#b0c9df" stroke-width="3"/></svg><span>Пусто</span>'
 empty.onclick=()=>{state.equippedHat=null;drawEquippedHat();save();renderWardrobe()}
 grid.append(empty)
 for(const [id,name,art] of hatCatalog){
  const found=state.hats.includes(id),control=document.createElement('button')
  control.className='hatChoice'+(state.equippedHat===id?' active':'')
  control.disabled=!found
  control.innerHTML='<svg viewBox="-5 -8 130 58" aria-hidden="true">'+hatArt(id)+'</svg><span></span>'
  control.querySelector('span').textContent=found?name:'?'
  control.title=found?name:'Найдите в экспедиции'
  control.onclick=()=>{state.equippedHat=id;drawEquippedHat();save();renderWardrobe()}
  grid.append(control)
 }
}
$('wardrobe').onclick=()=>{
 if(state.expedition)return
 renderWardrobe();$('wardrobeDialog').showModal()
}
$('dismissReturn').onclick=()=>{
 state.lastHat=null
 $('returnNotice').hidden=true
 save()
}



