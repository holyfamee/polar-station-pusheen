let n=1,category=0,index=1,count=1,busy=false,ack=null
const fresh=()=>({time:Date.now(),power:10,warmSince:Date.now(),subject:state?.subject||'inf',positions:{},done:[],viewed:[],hats:[],equippedHat:null,expedition:null,nextExpedition:0,volume:state?.volume??12,music:state?.music??14,catVolume:state?.catVolume??24,muted:state?.muted??false})
function save(callback){
 if(callback)ack=callback
 post('save'+JSON.stringify(state))
}
function button(label,fn,where){
 const b=document.createElement('button')
 b.textContent=label;b.onclick=fn
 b.style.animationDelay=Math.min(where.children.length*14,350)+'ms'
 where.append(b);return b
}
function hideWarning(){$('warning').hidePopover();$('warning').hidden=true}
function panel(on){$('panel').hidden=!on}
function types(){
 $('heading').textContent=books[state.subject]?.title||'Номер задания ЕГЭ'
 $('list').hidden=true;$('types').hidden=false
}
function setSubject(subject){
 state.subject=subject
 const book=books[subject]
 $('subject').textContent={calc:'МАТАН · ДЕМИДОВИЧ',zor:'МАТАН · ЗОРИЧ',math:'ЕГЭ · МАТЕМАТИКА',inf:'ЕГЭ · ИНФОРМАТИКА'}[subject]
 $('back').textContent=book?'‹ Все темы':'‹ Все типы'
 $('types').classList.toggle('themes',!!book)
 for(const opt of $('subjects').children)opt.setAttribute('aria-pressed',String(opt.dataset.subject===subject))
 base='https://'+subject+'-ege.sdamgia.ru'
 catalog=book?.catalog||null
 $('types').replaceChildren()
 if(book)catalog.forEach(({name},i)=>button(name,()=>browse(i,0,1),$('types')))
 else for(let i=1;i<=(subject==='math'?19:27);i++)button(i,()=>browse(i,0,1),$('types'))
 types()
}
function subjectMenu(open){
 open=open&&!busy
 $('subjects').hidden=!open
 $('subjectPicker').classList.toggle('open',open)
 $('subject').setAttribute('aria-expanded',String(open))
}
$('subjectPicker').onpointerenter=e=>{if(e.pointerType==='mouse')subjectMenu(true)}
$('subjectPicker').onpointerleave=e=>{if(e.pointerType==='mouse'&&!$('subjects').contains(document.activeElement))subjectMenu(false)}
$('subject').onclick=()=>subjectMenu(true)
$('subjectPicker').onfocusout=e=>{if(!$('subjectPicker').contains(e.relatedTarget))subjectMenu(false)}
document.addEventListener('pointerdown',e=>{if(!$('subjectPicker').contains(e.target))subjectMenu(false)})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('subjects').hidden){
  subjectMenu(false);$('subject').focus();e.stopImmediatePropagation()
 }
},true)
for(const opt of $('subjects').children)opt.onclick=()=>{
 subjectMenu(false)
 if(!busy&&state.subject!==opt.dataset.subject){setSubject(opt.dataset.subject);save();panel(true)}
}
$('solve').onclick=()=>{panel($('panel').hidden);types()}
let petTimer,purr,meow,voice,voiceGain
let catMode='sleep',activityTimer
function chooseActivity(){
 clearTimeout(activityTimer)
 const next={sleep:'phone',phone:'knead',knead:'sleep'}
 const delay=catMode==='knead'?16600:30000+Math.random()*18000
 activityTimer=setTimeout(()=>changeActivity(next[catMode]),delay)
}
function changeActivity(mode){
 if(state&&!state.power){chooseActivity();return}
 catMode=mode
 $('catArt').dataset.mode=mode
 chooseActivity()
}
$('cat').onclick=async()=>{
 if(!state?.power||state.expedition)return
 clearTimeout(petTimer)
 $('house').classList.remove('pet')
 void $('cat').offsetWidth
 $('house').classList.add('pet')
 petTimer=setTimeout(()=>$('house').classList.remove('pet'),3000)
 if(state.muted||!state.catVolume)return
 try{
 await audio.resume()
 purr??=fetch('https://polar.invalid/purr.wav').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b))
 meow??=fetch('https://polar.invalid/meow.wav').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b))
 const buffer=await (Math.random()<.27?meow:purr)
 if(!state.power||state.expedition)return
 const now=audio.currentTime
 if(voice&&voiceGain){
  voiceGain.gain.cancelAndHoldAtTime(now)
  voiceGain.gain.linearRampToValueAtTime(0,now+.22)
  try{voice.stop(now+.23)}catch{}
 }
 voice=audio.createBufferSource();voice.buffer=buffer
 voiceGain=audio.createGain()
 voiceGain.gain.setValueAtTime(0,now)
 voiceGain.gain.linearRampToValueAtTime(1,now+.10)
 voiceGain.gain.setValueAtTime(1,now+Math.max(.11,buffer.duration-.85))
 voiceGain.gain.linearRampToValueAtTime(0,now+buffer.duration)
 voice.connect(voiceGain).connect(catGain);voice.start()
 }catch{purr=null;meow=null;warn('Не удалось воспроизвести мурлыканье.')}
}
$('close').onclick=()=>panel(false)
$('back').onclick=types
$('prev').onclick=()=>browse(n,category,index-1)
$('next').onclick=()=>browse(n,category,index+1)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))panel(false)})
function eligible(id){
 return !state.done.includes(id)&&!state.viewed.includes(id)
}
$('source').onclick=e=>{
 if(task?.explanation){
  e?.preventDefault()
  showExplanation()
 }
 if(!task||!eligible(task.id))return
 state.viewed.push(task.id)
 $('note').textContent='Решение открыто. Можно тренироваться без начисления заряда.'
 mark()
 save()
}
function mark(){
 for(let b of $('ids').querySelectorAll('[data-id]')){
  const id=b.dataset.id
  const solved=state.done.includes(id),viewed=!solved&&state.viewed.includes(id)
  b.classList.toggle('done',solved)
  b.classList.toggle('viewed',viewed)
  b.title=solved?'Решено самостоятельно':viewed?'Открыто решение':''
 }
}
function loading(on){
 busy=on
 if(on)subjectMenu(false)
 for(const id of ['subject','solve','back','close'])$(id).disabled=on
 for(const id of ['types','cats','ids'])$(id).inert=on
 $('prev').disabled=on||index<=1
 $('next').disabled=on||index>=count
 $('randomTask').disabled=on||!catalog?.[n]?.topics?.length
}
// A repeatable permutation keeps the numbered buttons stable across restarts.
const taskOrders=new Map()
function taskOrder(topic){
 const key=state.subject+':'+topic.id+':'+topic.total
 if(taskOrders.has(key))return taskOrders.get(key)
 let seed=2166136261
 for(const ch of key)seed=Math.imul(seed^ch.charCodeAt(0),16777619)>>>0
 const order=Array.from({length:topic.total},(_,i)=>i+1)
 for(let i=order.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const j=seed%(i+1)
  ;[order[i],order[j]]=[order[j],order[i]]
 }
 taskOrders.set(key,order)
 return order
}
const taskPosition=(topic,number)=>state.subject+':'+topic.id+':'+number
async function randomTask(){
 if(busy||books[state.subject])return
 const topics=catalog?.[n]?.topics||[]
 const candidates=[]
 for(const topic of topics)for(let number=1;number<=topic.total;number++){
  const id=state.positions[taskPosition(topic,number)]
  if(!id||eligible(id))candidates.push({topic,number})
 }
 if(!candidates.length)for(const topic of topics)for(let number=1;number<=topic.total;number++)candidates.push({topic,number})
 if(!candidates.length)return
 const {topic,number}=pick(candidates)
 const slot=taskOrder(topic).indexOf(number)+1
 const targetCategory=topics.indexOf(topic),targetPage=Math.ceil(slot/25)
 if(category!==targetCategory||index!==targetPage)await browse(n,targetCategory,targetPage)
 const b=[...$('ids').children].find(b=>b.dataset.position===taskPosition(topic,number))
 if(b)await b.onclick()
}
$('randomTask').onclick=randomTask
async function selectTask(topic,number,b,label=number){
 if(busy)return
 if(topic.rows){openCard(calculusCard(topic,number));return}
 loading(true)
 b.classList.add('loading')
 $('topic').textContent='Загружаем задание № '+number+'…'
 try{
  const doc=await page('/task/'+topic.id+'/'+number)
  const [item]=parse(doc,n)
  if(!item)throw Error('missing')
  item.number=label
  b.dataset.id=item.id
  state.positions[b.dataset.position]=item.id
  mark()
  $('topic').textContent=catalog[n].name+' · +'+(taskCharge({n})*5).toLocaleString('ru-RU',{maximumFractionDigits:2})+'%'
  if(!$('panel').hidden&&!$('list').hidden)openCard(item)
 }catch{
  $('topic').textContent='Не удалось открыть задачу. Нажмите на номер ещё раз.'
 }finally{b.classList.remove('loading');loading(false)}
}
async function browse(type,c,p){
 if(busy)return
 n=type;category=c;index=p;count=1
 loading(true)
 $('types').hidden=true;$('list').hidden=false
 $('heading').textContent=books[state.subject]?catalog[n].name:'Задание '+n
 $('randomTask').hidden=!!books[state.subject]
 $('randomTask').disabled=true
 $('topic').textContent='Загружаем каталог…'
 $('cats').replaceChildren();$('ids').replaceChildren()
 $('pages').textContent=''
 try{
  catalog??=readCatalog(await page('/prob_catalog'))
  const {name,topics}=catalog[n],topic=topics[c]
  count=Math.ceil(topic.total/25)
  $('topic').textContent=topic.rows?books[state.subject].title+' · '+topic.name:name+' · +'+(taskCharge({n})*5).toLocaleString('ru-RU',{maximumFractionDigits:2})+'%'
  if(topics.length>1)topics.forEach((t,j)=>button(t.name||'Раздел '+(j+1),()=>browse(n,j,1),$('cats')).classList.toggle('active',c===j))
  for(let i=(p-1)*25+1;i<=Math.min(topic.total,p*25);i++){
   const number=topic.rows?i:taskOrder(topic)[i-1]
   const b=button(i,()=>selectTask(topic,number,b,i),$('ids'))
   if(topic.rows)b.dataset.id=bookId(topic,topic.rows[i-1])
   else{
    b.dataset.position=taskPosition(topic,number)
    b.dataset.id=state.positions[b.dataset.position]||''
   }
  }
  mark()
  $('pages').textContent=index+' из '+count
 }catch{
  catalog=null;$('topic').textContent='Не удалось загрузить каталог. Проверьте соединение.'
  button('Повторить',()=>browse(type,c,p),$('cats'))
 }finally{loading(false)}
}
let scale=100
function zoom(value,pointer){
 const box=$('body'),inner=box.firstElementChild
 if(!inner)return
 const bounds=box.getBoundingClientRect()
 const y=pointer?pointer.clientY-bounds.top:box.clientHeight/2
 const before=inner.getBoundingClientRect()
 const fraction=before.height?(bounds.top+y-before.top)/before.height:0
 scale=Math.max(60,Math.min(250,value))
 inner.style.zoom=scale/100
 if(before.height){
  const after=inner.getBoundingClientRect()
  box.scrollTop+=after.top+fraction*after.height-bounds.top-y
  if(scale===100)box.scrollLeft=0
 }
 $('normal').textContent=scale+'%'
 $('plus').disabled=scale===250
 $('minus').disabled=scale===60
}
$('plus').onclick=()=>zoom(scale+10)
$('minus').onclick=()=>zoom(scale-10)
$('normal').onclick=()=>zoom(100)
window.addEventListener('wheel',e=>{
 if(!e.ctrlKey)return
 e.preventDefault()
 if($('card').open&&$('body').contains(e.target))zoom(scale-Math.sign(e.deltaY)*10,e)
},{passive:false,capture:true})
function openCard(item){
 task=item
 $('input').value=''
 const multi=!item.ref&&multipleAnswers(item.key)
 $('answerHint').hidden=!multi
 $('input').placeholder=multi?'Например, 12 7':'Введите ответ'
 $('note').textContent=state.done.includes(item.id)?'Уже решено. Можно потренироваться ещё раз.':state.viewed.includes(item.id)?'Решение открыто. Тренировка без заряда.':''
 $('title').textContent=item.explanation?item.author+' · № '+item.ref:'Задание '+item.n+'  ·  № '+item.number
 const link=$('source')
 link.textContent=item.explanation?'Решение':'Решение ↗'
 link.title='Просмотр решения до верного ответа отключает начисление заряда за задачу'
 if(item.explanation){link.removeAttribute('href');link.tabIndex=0}
 else link.href=base+'/problem?id='+item.sourceId
 $('input').disabled=$('check').disabled=!item.key
 if(!item.key)$('note').textContent='Для этой задачи нет краткого ответа. Сверьте своё решение по ссылке «Решение».'
 const sheet=document.createElement('div')
 if(item.explanation){
  const explanation=document.createElement('div')
  explanation.className='explain';explanation.hidden=true;explanation.textContent=item.explanation
  item.body.className='exercise'
  const source=document.createElement('a')
  source.href=item.url+item.page
  source.textContent='Адаптация · № '+item.ref+' · Оригинал на с. '+item.page+' ↗'
  sheet.append(item.body,source,explanation)
  if(eligible(item.id))$('note').textContent='Введите точное число или дробь, например 0,5 или 1/2.'
  $('source').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('source').click()}}
 }else{
  $('source').onkeydown=null
  sheet.append(safe(item.body))
 }
 $('body').replaceChildren(sheet)
 zoom(100)
 for(let img of $('body').querySelectorAll('img'))img.onerror=()=>{
 let b=document.createElement('button');b.textContent='Повторить загрузку изображения'
 b.onclick=()=>{b.remove();img.src=img.src};img.after(b)}
 $('card').showModal();$('body').scrollTo(0,0)
}
$('check').onclick=()=>{
 if(!task||saving)return
 if(!(task.ref?sameNumber:match)($('input').value,task.key)){$('note').textContent='Пока неверно. Попробуйте ещё раз.';return}
 const charge=taskCharge(task)
 if(!reward(task.id,Date.now(),charge)){$('note').textContent=state.viewed.includes(task.id)?'Верно! После просмотра решения заряд не начисляется.':'Верно! За эту задачу заряд уже начислен.';return}
 let id=task.id
 saving=true;mark()
 $('note').textContent='Сохраняем…'
 save(()=>{saving=false;if(task?.id===id)$('note').textContent='Верно! '+(books[state.subject]?'':('Награда +'+(charge*5).toLocaleString('ru-RU',{maximumFractionDigits:2})+' п. п. '))+'Заряд станции — '+$('percent').textContent+'.'})
}
$('card').onclose=()=>{task=null;mark()}
$('gear').onclick=()=>{$('settings').showModal();$('cancel').click()}
$('cancel').onclick=()=>{$('reset').textContent='Сбросить прогресс';$('cancel').hidden=true}
$('reset').onclick=()=>{
 if($('cancel').hidden){$('reset').textContent='Да, сбросить';$('cancel').hidden=false;return}
 state=fresh();tick();mark();save();$('settings').close();panel(false)
}
$('sound').onclick=()=>{state.muted=!state.muted;wind();save()}
$('updateButton').onclick=()=>{
 if(saving||ack)return
 tick()
 $('updateButton').disabled=true
 save(()=>{
  $('updateButton').disabled=false
  $('updateDownloadStatus').textContent='Загружаем обновление…'
  $('updateProgress').value=0
  $('updateActions').hidden=true
  $('updateDialog').showModal()
  post('open-update')
 })
}
$('updateDialog').oncancel=e=>{if($('updateActions').hidden)e.preventDefault()}
$('updateClose').onclick=()=>$('updateDialog').close()
$('updateManual').onclick=()=>post('update-download-page')
for(const key of ['volume','music','catVolume']){
 $(key).oninput=()=>{state[key]=+$(key).value;state.muted=false;wind()}
 $(key).onchange=()=>save()
}
function init(data){
 state=data||fresh()
 state.positions??={}
 setSubject(['math','calc','zor'].includes(state.subject)?state.subject:'inf')
 state.viewed??=[]
 if(state.music===undefined){
  state.muted=state.volume===0
  state.catVolume=state.volume||24
  state.volume=state.volume===24||!state.volume?12:state.volume
  state.music=14
 }
 tick();wind();chooseActivity();$('solve').disabled=false
}
// TEST-BEGIN
let captured
async function shot(i){
 await new Promise(ok=>setTimeout(ok,i===8?1200:850))
 await new Promise(ok=>{captured=ok;post('shot'+i)})
}
async function test(){
 init()
 for(const [subject,weights] of Object.entries(examWeights)){
  if(weights.reduce((sum,value)=>sum+value,0)!==200)throw Error('exam charge '+subject)
  if(taskCharge({n:1},subject)>=taskCharge({n:weights.length},subject))throw Error('exam difficulty '+subject)
  const savedState=state
  state=fresh()
  state.power=0
  const now=state.time
  for(let n=1;n<=weights.length;n++){
   const charge=taskCharge({n},subject),before=state.power,id='exam-test:'+subject+':'+n
   if(!reward(id,now,charge)||Math.abs(state.power-before-charge)>1e-8||reward(id,now,charge))throw Error('exam award '+subject+' '+n)
  }
  if(Math.abs(state.power-20)>1e-8||$('percent').textContent!=='100%')throw Error('full exam '+subject)
  state=savedState
 }
 tick()
 if(taskCharge({ref:'1',n:1},'calc')!==1||taskCharge({ref:'1',n:1},'zor')!==1)throw Error('book charge')
 if($('auroraA').width!==660||$('auroraA').height!==320)throw Error('aurora textures')
 const sampleAurora=()=>{
  if(auroraGL){
   const bytes=new Uint8Array(64*64*4)
   auroraGL.readPixels(298,128,64,64,auroraGL.RGBA,auroraGL.UNSIGNED_BYTE,bytes)
   return bytes
  }
  return auroraFallback.ctx.getImageData(298,128,64,64).data
 }
 drawAurora(0)
 const initialLight=sampleAurora()
 if(!initialLight.some((value,i)=>i%4===3&&value>0))throw Error('empty aurora')
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  drawAurora(3)
  if(!sampleAurora().some((value,i)=>value!==initialLight[i]))throw Error('aurora animation')
 }
 const streakStart=Date.now()
 state=fresh()
 state.time=streakStart;state.power=20;delete state.warmSince
 tick(streakStart+24*HOUR)
 if(state.power!==10||state.warmSince!==streakStart||!$('streak').hidden||!$('streak').textContent.endsWith('1 день.'))throw Error('offline warm streak')
 state.power=20
 tick(streakStart+48*HOUR)
 if($('streak').hidden||!$('streak').textContent.endsWith('2 дня.'))throw Error('warm streak days')
 for(const [days,word] of [[5,'дней'],[11,'дней'],[21,'день'],[22,'дня'],[25,'дней']]){
  state.warmSince=state.time-days*DAY;tick(state.time)
  if(!$('streak').textContent.endsWith(days+' '+word+'.'))throw Error('streak grammar '+days)
 }
 state.warmSince=streakStart;tick(state.time)
 await shot(4)
 state=JSON.parse(JSON.stringify(state))
 tick(streakStart+72*HOUR)
 if(state.power!==0||state.warmSince!==null||!$('streak').hidden)throw Error('offline freeze streak')
 if(!reward('streak-test',streakStart+73*HOUR)||state.warmSince!==streakStart+73*HOUR||!$('streak').hidden)throw Error('thaw streak reset')
 state=fresh();tick()
 const testStart=state.time
 if(hatCatalog.length!==20||new Set(hatCatalog.map(h=>h[0])).size!==20)throw Error('hat catalog')
 state.power=17.99;tick(testStart)
 if(depart(testStart)||!$('expeditionButton').hidden||!$('wardrobeExpedition').disabled)throw Error('departure threshold')
 state.power=20;tick(testStart)
 if($('percent').textContent!=='100%'||$('batteryTime').textContent!=='48ч 00м'||$('wardrobeExpedition').disabled||!depart(testStart)||!$('cat').disabled||getComputedStyle($('trail')).display==='none')throw Error('departure')
 state=JSON.parse(JSON.stringify(state))
 tick(testStart+HOUR-1000)
 if(!state.expedition||state.hats.length)throw Error('early return')
 tick(testStart+HOUR)
 if(state.expedition||state.hats.length!==1||depart(testStart+HOUR)||$('returnNotice').hidden||getComputedStyle($('wardrobe')).visibility==='hidden')throw Error('return or cooldown')
 $('dismissReturn').click()
 if(!$('returnNotice').hidden||state.lastHat)throw Error('dismiss return')
 tick(testStart+HOUR+1000)
 if(state.hats.length!==1)throw Error('duplicate reward')
 renderWardrobe()
 if($('hatGrid').children.length!==21)throw Error('wardrobe')
 $('hatGrid').querySelector('button:not(.empty):not(:disabled)').click()
 if(!state.equippedHat||!$('hatOnCat').children.length)throw Error('equip')
 if(getComputedStyle($('catSpin')).transform!=='none')throw Error('hat changed cat size')
 $('hatGrid').firstElementChild.click()
 if(state.equippedHat||$('hatOnCat').children.length)throw Error('unequip')
 state=fresh()
 tick()
 const sample=document.createElement('div')
 sample.innerHTML='<span>Ответ: <b>а)</b> 12;</span><br><span>б)&nbsp;7</span>'
 const key=answerText(sample)
 for(const [input,expected,valid] of [
  ['12 7',key,true],['7 12',key,false],['127',key,false],['12',key,false],
  ['а) 12; б) 7',key,true],['x y','а) x; б) y',true],['3,5 -4','а) 3,5;б) −4',true],
  ['1 2 3','а)1 б)2 в)3',true],['5 9','1) 5; 2) 9',true],
  ['12\n7','12&7|7&12',true],['12 7','127',false],['5','4|5',true],
  ['(2;3)','(2;3)',true],['','а) 1; б) 2',false]
 ])if(match(input,expected)!==valid)throw Error('answer '+input)
 if(!multipleAnswers(key)||multipleAnswers('123|321'))throw Error('multi-answer hint')
 const body=document.createElement('p')
 body.textContent='а) Найдите 6 + 6.  б) Найдите 10 − 3.'
 openCard({id:'demo',sourceId:'1',n:1,number:1,body,key})
 if($('answerHint').hidden)throw Error('missing hint')
 $('input').value='7 12';$('check').click()
 if($('answerHint').hidden||state.done.length)throw Error('wrong order')
 $('input').value='12 7';$('check').click()
 if(!state.done.includes('demo'))throw Error('multipart check')
 $('card').close()
 await new Promise(ok=>setTimeout(ok,250))
 state=fresh()
 task={id:'a'}
 $('source').onclick()
 if(reward('a')||!state.viewed.includes('a'))throw Error('viewed')
 task={id:'b'}
 if(!reward('b'))throw Error('first answer')
 $('source').onclick()
 if(state.viewed.includes('b')||reward('b'))throw Error('solved')
 task=null
 state=fresh()
 tick()
 if(document.querySelector('#hud h1').textContent!=='Полярная станция Пушина'||getComputedStyle($('station')).userSelect!=='none'||document.querySelector('#world img'))throw Error('title')
 const drag=new Event('dragstart',{bubbles:true,cancelable:true})
 $('station').dispatchEvent(drag)
 if(!drag.defaultPrevented||getComputedStyle($('body')).userSelect!=='text')throw Error('selection')
 $('dish').classList.add('hover');await shot(6);$('dish').classList.remove('hover')
 changeActivity('phone');await shot(8)
 changeActivity('knead');await shot(7)
 if($('catArt').dataset.mode!=='knead')throw Error('cat activity')
 await $('cat').onclick();if(!voice)throw Error('audio')
 await Promise.all([purr,meow])
 await playSnow()
 if(!snowSound)throw Error('snow sound')
 await snowSound
 createSatellite()
 await $('satellite').onclick()
 if(!satelliteSignal||$('satellite').title||$('satelliteLabel'))throw Error('satellite')
 await satelliteSignal
 $('world').dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:80,clientY:innerHeight*.82}))
 if(!snowBursts.length)throw Error('snow particles')
 const oldChannel=channel,oldVoice=voice
 state.power=0;tick(state.time)
 await $('cat').onclick();await $('dish').onclick()
 await new Promise(ok=>setTimeout(ok,600))
 if(!$('cat').disabled||$('dish').title!=='Нет энергии'||channel!==oldChannel||voice!==oldVoice||musicGain.gain.value>.002||getComputedStyle($('catIce')).display==='none')throw Error('frozen interactions')
 await shot(5)
 state.power=10;tick(state.time)
 if($('cat').disabled||$('dish').title==='Нет энергии'||getComputedStyle($('catIce')).display!=='none')throw Error('thaw')
 $('solve').classList.add('hover');await shot(7);$('solve').classList.remove('hover')
 for(const p of [0,5,10,17.999,18,17,20]){
  state.power=p;tick(state.time)
  if(Math.abs(+$('chargeLight').style.opacity-p/20)>.00001)throw Error('brightness')
  if(document.body.classList.contains('high')!==(p>=18))throw Error('threshold')
 }
 await shot(1);state.power=10;tick(state.time)
 if(!await ambientReady)throw Error('ambient')
 for(const target of [1,0]){
  await $('dish').onclick()
  if(channel!==target||!channels[target])throw Error('radio '+target)
  await new Promise(ok=>setTimeout(ok,1800))
  if(Math.abs(channels[target].gain.value-1)>.01||channels[1-target].gain.value>.01)throw Error('fade '+target)
 }
 if((await spaceReady).duration<254)throw Error('short track')
 const x=id=>$(id).getBoundingClientRect().left
 for(const i of [1,2,3,0]){
  await new Promise(ok=>{captured=ok;post('layout'+i)})
  await shot('layout'+i)
  const bounds=$('world').getBoundingClientRect()
  if(bounds.left>0||bounds.right<innerWidth||bounds.top>0||bounds.bottom<innerHeight||
    Math.abs($('land').getBoundingClientRect().width/$('house').getBoundingClientRect().width-1544/607)>.01)
    throw Error('layout '+i)
 }
 const layers=['sky','land','house','flakes'],start=layers.map(x),startWidth=innerWidth,startHeight=innerHeight
 $('solve').click();await shot(3)
 const shift=$('panel').offsetWidth/2+innerWidth*.01
 if(innerWidth===startWidth&&innerHeight===startHeight&&layers.some((id,i)=>Math.abs(x(id)-start[i]+shift)>3))throw Error('camera')
 const worldBounds=$('world').getBoundingClientRect(),houseBounds=$('house').getBoundingClientRect()
 if(Math.abs(houseBounds.width/607-worldBounds.height/$('world').clientHeight)>.01||
  Math.abs(worldBounds.left+worldBounds.width/2-(innerWidth/2-shift))>3||
  worldBounds.right<innerWidth||worldBounds.left>0||worldBounds.top>0||worldBounds.bottom<innerHeight||
  $('wardrobe').getBoundingClientRect().right>x('panel'))throw Error('scene scale')
 await browse(1,0,1)
 if(!$('ids').children.length||task)throw Error('load')
 if($('types').offsetWidth)throw Error('types visible');await shot(4)
 const firstTopic=catalog[1].topics[0],order=taskOrder(firstTopic)
 if(new Set(order).size!==firstTopic.total||order.some(number=>number<1||number>firstTopic.total))throw Error('task permutation')
 await $('randomTask').onclick()
 if(!task?.key)throw Error('inf task')
 const wheel=el=>el.dispatchEvent(new WheelEvent('wheel',{ctrlKey:true,deltaY:-100,bubbles:true,cancelable:true}))
 const size=$('house').offsetWidth
 wheel($('house'));wheel($('input'))
 if(scale!==100)throw Error('global zoom')
 wheel($('body'));wheel($('body'))
 if(scale!==120||size!==$('house').offsetWidth)throw Error('zoom')
 await shot(9)
 $('normal').click()
 $('input').value='wrong';$('check').click()
 if(state.done.length)throw Error('wrong')
 $('input').value=task.key.split('|')[0].replaceAll('&',' ');$('check').click()
 if(state.power<10+taskCharge(task)-.01||state.done.length!==1)throw Error('check')
 if(reward(task.id))throw Error('duplicate')
 $('card').close()
 await new Promise(ok=>setTimeout(ok,100))
 subjectMenu(true)
 if($('subjects').hidden)throw Error('subject menu')
 $('subjects').querySelector('[data-subject=math]').click()
 if(!$('subjects').hidden||state.subject!=='math')throw Error('subject choice')
 await browse(1,0,1)
 const mathTopic=catalog[1].topics[0]
 const mathSlot=taskOrder(mathTopic).indexOf(7)+1
 await browse(1,0,Math.ceil(mathSlot/25))
 await selectTask(mathTopic,7,$('ids').children[(mathSlot-1)%25],7)
 const images=Array.from($('body').querySelectorAll('img'))
 await Promise.all(images.map(img=>img.decode()))
 for(const value of [60,120,250,100]){
  zoom(value)
  const box=$('body')
  if(box.scrollWidth>box.clientWidth+2)throw Error('text overflow '+value)
  for(const img of images){
   const rect=img.getBoundingClientRect()
   if(!rect.width||Math.abs(rect.height-rect.width*img.naturalHeight/img.naturalWidth)>2)throw Error('aspect '+value)
  }
 }
 await shot(8)
 if(!task?.id.startsWith('math:')||!task.key||task.number!==7)throw Error('math task')
 $('card').close()
 await new Promise(ok=>setTimeout(ok,100))
 setSubject('calc')
 if($('types').children.length!==8)throw Error('topics')
 const refs=new Set()
 for(const theme of [...calculusCatalog,...zorichCatalog])for(const topic of theme.topics){
  for(let i=1;i<=topic.total;i++){
   const item=calculusCard(topic,i)
   if(!sameNumber(item.key,item.key)||!item.body.textContent||!item.explanation||refs.has(item.id))throw Error('exercise')
   refs.add(item.id)
  }
 }
 if(refs.size!==88||[...refs].filter(id=>id.startsWith('zor:')).length!==44||!sameNumber('0,5','1/2')||!sameNumber('-2/4','−0.5')||sameNumber('1/0','1')||sameNumber('0.33','1/3'))throw Error('fractions')
 $('subjects').querySelector('[data-subject=zor]').click()
 if(state.subject!=='zor'||$('types').children.length!==8)throw Error('Zorich menu')
 await shot(4)
 await browse(2,0,1)
 await $('ids').children[3].onclick()
 if(task.id!=='zor:195:9a'||!sameNumber('1,5',task.key)||!$('body').querySelector('a').href.endsWith('#page=195'))throw Error('Zorich card')
 $('card').close()
 await new Promise(ok=>setTimeout(ok,100))
 await browse(2,0,1)
 await $('ids').firstChild.onclick()
 $('source').click()
 if(eligible(task.id)||$('body').querySelector('.explain').hidden)throw Error('solution')
 await shot(9)
 $('card').close();panel(false)
 for(const [power,label] of [[8,'Пушину тепло'],[4,'Пушину тепло'],[3.999,'Батарея скоро разрядится'],[2,'Батарея скоро разрядится'],[0,'Пушин замёрз, немедленно решите задачу!']]){
  state.power=power;tick(state.time)
  if($('comfort').textContent!==label)throw Error('comfort '+power)
  if(power===2)await shot(2)
 }
 await shot(5)
 $('gear').click();$('reset').click();$('reset').click()
 if(state.power!==10||state.done.length||document.body.classList.contains('cold'))throw Error('reset')
 const launch=Date.now()
 state.power=20;tick(launch)
 if(!depart(launch))throw Error('preview departure')
 await shot(7)
 tick(launch+HOUR)
 state.hats=Array.from(new Set([...state.hats,'sombrero','astronaut']))
 state.equippedHat='sombrero';drawEquippedHat();changeActivity('sleep')
 await shot(6)
 state.equippedHat='astronaut';drawEquippedHat();changeActivity('phone')
 await shot(9)
 renderWardrobe();$('wardrobeDialog').showModal()
 await shot(8)
 $('wardrobeDialog').close()
 state.warmSince=state.time-2*DAY;tick(state.time)
 await shot(6)
 post('result OK audio '+audio.state+' aurora '+(auroraGL?'WebGL':'Canvas'))
}
// TEST-END
chrome.webview.addEventListener('message',async e=>{
 let m=e.data
// TEST-BEGIN
 if(m==='captured')captured()
 if(m==='test'||m.startsWith('resume')){try{await test()}catch(err){post('result '+err.stack)};return}
// TEST-END
 if(m.startsWith('init')){
 try{
 init(m.length>4?JSON.parse(m.slice(4)):null)
 save();setInterval(()=>tick(),1000)
 post('check-update')
 setInterval(()=>post('check-update'),30*60*1000)
 }catch{warn('Не удалось открыть прогресс.')}
 }
 if(m==='saved'){ack?.();ack=null}
 if(m==='disk'){$('updateButton').disabled=false;warn('Не удалось сохранить прогресс. ');button('Повторить',()=>{hideWarning();save()},$('warning'))}
 if(m==='link'){warn('Не удалось открыть ссылку.');setTimeout(hideWarning,3000)}
 if(m==='update-available')$('updateButton').hidden=false
 if(m==='update-none')$('updateButton').hidden=true
 if(m.startsWith('update-progress:')){
  const percent=Number(m.slice(16))
  $('updateProgress').value=percent
  $('updateDownloadStatus').textContent='Загрузка обновления · '+percent+'%'
 }
 if(m==='update-installing'){
  $('updateProgress').value=100
  $('updateDownloadStatus').textContent='Устанавливаем обновление… Игра перезапустится.'
 }
 if(m.startsWith('update-error:')){
  $('updateDownloadStatus').textContent=m.slice(13)
  $('updateActions').hidden=false
 }
 if(m.startsWith('html'))resolvePage(new DOMParser().parseFromString(m.slice(4),'text/html'))
 if(m==='error')rejectPage(Error('network'))
})
post('start')
