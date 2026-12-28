const $=s=>document.querySelector(s)
const stories=[
 ['灯看不见海','你每天照着我的画，自己看得见海吗？','我只看得见窗玻璃上，有一盏跟我一样的灯。','那我画给你。白色的地方是浪，别涂满了。','第一张海。小灯特意给浪留了白。'],
 ['纸船的船票','我想坐床头那艘船，去灯塔看看。','我算过了，纸船连一小勺布丁都载不动。','那就把影子放上去。小灯，帮我照一下。','两张船票，乘客的重量都是零。'],
 ['一朵很像你的云','我今天看到一朵特别像你的云。','有灯罩吗？还是有一根长长的电线？','都没有。它一直跟着我，把很晒的那段路遮住了。','她在云边描了一圈金色。'],
 ['灯塔的回信','昨晚我用手遮住你三次，灯塔也闪了三次。','它每隔几秒就会亮一次，已经亮了好多年。','我知道呀。那我们明天也准时回信吧。','约好了，还是三下。']
]
const key='lamplight.sketches.1'
let state={chapter:0,drawings:[]},persistent=true
try{
 const s=JSON.parse(localStorage.getItem(key))
 if(s&&Number.isInteger(s.chapter)&&s.chapter>=0&&s.chapter<stories.length&&Array.isArray(s.drawings))state=s
}catch{persistent=false}
function store(){
 try{localStorage.setItem(key,JSON.stringify(state));persistent=true}catch{persistent=false}
}
let line=-1,story=state.chapter,lit=0,done=!!state.read,quietTimer
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function pan(ratio,animate=false){
 const view=$('#view')
 view.scrollTo({left:$('#scene').clientWidth*ratio-view.clientWidth/2,behavior:animate&&!reduced.matches?'smooth':'instant'})
}
pan(.63)
window.addEventListener('resize',()=>pan(.63))
if(done)$('#call').textContent='再听一段'
const talk=$('#speech'),album=$('dialog'),pad=$('#pad'),pen=pad.getContext('2d')
function silence(){
 clearTimeout(quietTimer);talk.hidden=true;$('#call').hidden=false;line=-1
}
function speak(name,text,once=false){
 clearTimeout(quietTimer);talk.hidden=false;$('#call').hidden=true
 talk.querySelector('b').textContent=name;talk.querySelector('span').textContent=text
 if(name==='小灯')lit=performance.now()
 if(once){line=-1;quietTimer=setTimeout(silence,5200)}
}
function face(){
 toward=true;at=performance.now();rest=at+6700;button.setAttribute('aria-pressed','true')
}
function advance(){
 if(line<0){
  story=done?(story+1)%stories.length:story
  line=0;done=false
  face()
 }else line++
 if(line===3){
  done=true;state.read=true;state.chapter=Math.max(state.chapter,story);store();silence()
  $('#call').textContent='再听一段'
  openBook(story);return
 }
 if(line===2&&!toward)face()
 speak(line===1?'小灯':'大肥鱼',stories[story][line+1])
}
$('#lamp').onclick=$('#call').onclick=advance
talk.onclick=()=>line<0?silence():advance()
$('#fish').onclick=()=>{
 if(line>=0){advance();return}
 if(toward){turn();silence();return}
 face()
 const n=state.drawings.length
 speak('大肥鱼',n?'床头那张画，我和小灯都很喜欢。':'嘘，听。雨落在海里，和落在玻璃上，声音不一样。',true)
}
$('#frame').onclick=()=>openBook(state.drawings.length?count()-1:0)
$('#book').onclick=$('#paper').onclick=()=>openBook(count()-1)
function shine(c,t){
 const phase=(t-lit)/1000
 if(!reduced.matches&&phase<3)glow(350,410,220,.16+.14*Math.sin(phase*9))
 if(state.drawings.length){
  c.save();c.transform(86/800,-5/800,15/640,78/640,292,501)
  c.drawImage(mini,0,0);c.restore()
 }
 if(reduced.matches)return
 for(let j=0;j<13;j++){
  const u=(t*.00013+j*.317)%1
  const x=320+95*Math.sin(31*j+u*2),y=501-u*239
  glow(x,y,5,.55*Math.sin(Math.PI*u))
 }
}
const mini=document.createElement('canvas');mini.width=800;mini.height=640
let page=0,drawing=false,ink='#254a7a',strokes=[],drag=null
function paper(c){
 c.fillStyle='#fff9e9';c.fillRect(0,0,800,640)
 c.lineJoin='round';c.lineCap='round'
}
function trace(c,paths){
 paper(c)
 for(const s of paths){
  c.strokeStyle=s.ink;c.lineWidth=7;c.beginPath();c.moveTo(...s.p[0])
  for(const v of s.p)c.lineTo(...v)
  c.lineTo(s.p.at(-1)[0]+.2,s.p.at(-1)[1]);c.stroke()
 }
}
function hang(){if(state.drawings.length)trace(mini.getContext('2d'),state.drawings.at(-1).paths)}
hang()
function sketch(n){
 paper(pen)
 function stroke(path,color='#335880',w=6,fill=''){
  const d=new Path2D(path);pen.lineWidth=w;pen.strokeStyle=color
  if(fill){pen.fillStyle=fill;pen.fill(d)}
  pen.stroke(d)
 }
 const gold='#d69a3c',blue='#4674a0'
 for(let j=0;j<5;j++){
  let path='M '+(70+j*14)+' '+(408+j*34)
  for(let k=0;k<7;k++)path+=' q 21 '+(15+j%2*6)+' 44 0 t 44 0'
  stroke(path,j%2?blue:'#94b9c7',4+j%3)
 }
 if(n===0){
  stroke('M170 329 Q189 233 314 242 C442 247 436 348 546 299 Q564 216 639 236 Q631 285 596 304 Q664 308 665 359 Q583 382 549 343 C464 420 176 445 170 329Z',blue,7,'#a7d1df')
  stroke('M285 223 Q262 151 230 196 M285 223 Q304 131 343 175 M217 319 l1 3 M246 335 q21 25 40 -4','#284c75',10)
  stroke('M385 218 L401 175 L442 172 L407 150 L413 109 L382 137 L343 118 L358 158 L336 187 L374 182Z',gold,4,'#ffe29a')
 }else if(n===1){
  stroke('M125 283 L310 328 L409 156 L523 324 L697 263 L545 408 L281 408 Z',blue,6,'#f8dea7')
  stroke('M125 283 L364 384 L697 263 M310 328 L364 384 L409 156 L523 324',blue)
  stroke('M253 166 q30 -20 54 3 q14 -35 54 -16 M514 127 q37 -22 67 6 q15 -29 57 -14')
 }else if(n===2){
  stroke('M180 325 C65 313 130 178 236 214 C248 50 470 46 503 200 C650 95 764 306 611 324 Z',gold,9,'#f8e2a7')
  stroke('M304 240 q22 35 44 0 M437 240 q22 35 44 0 M380 272 q17 24 34 0')
 }else{
  stroke('M400 200 L366 412 H522 L480 200Z',blue,7,'#f8d3b6')
  stroke('M398 203 V137 H486 V203 Z M370 138 L444 74 L507 138Z',blue,7,'#ffdb7d')
  stroke('M349 168 L108 109 M349 175 L101 216 M530 177 L702 165',gold,9)
  stroke('M390 272 L489 232 M380 334 L501 290 M373 390 L509 350','#ca6350',22)
 }
}
const firstDrawing=()=>state.chapter+1+(state.voyage?1:0)
const count=()=>firstDrawing()+state.drawings.length
const isCard=()=>state.voyage&&page===state.chapter+1
function openBook(i){
 if(!album.open)album.showModal()
 page=i;paintPage()
}
function paintPage(){
 const custom=state.drawings[page-firstDrawing()]
 const entry=isCard()?['第三位乘客','我第一次看见海，想寄一张明信片。','寄给谁呀？','给第三位乘客。那双替我闪了三下的手。','纸船夜航  ·  '+state.voyage]:stories[page]
 $('#folio').textContent=drawing?'画给阁楼里的朋友':custom?custom.date:'蓝屿   /   雨夜手记'
 $('h1').textContent=drawing?'留一张画吧':custom?'床头的画':entry[0]
 const lines=drawing?['这里还有一张空白的。','我把灯调亮一点，你来画吧。']:custom?['这张要放在一睁眼就能看见的地方。','我给它留了床头那个相框。']:entry.slice(1,4)
 $('#lines').replaceChildren()
 lines.forEach((v,i)=>{
  const p=document.createElement('p'),b=document.createElement('strong')
  const lampFirst=isCard()&&!drawing
  b.textContent=(i+Number(lampFirst))%2?'小灯':'大肥鱼';p.append(b,v);$('#lines').append(p)
 })
 $('#num').textContent=(page+1)+' / '+count()
 $('#prev').disabled=!page;$('#next').disabled=page===count()-1
 for(const sel of ['#tools','#cancel','#save'])$(sel).hidden=!drawing
 for(const sel of ['nav','#create','#download'])$(sel).hidden=drawing
 pad.style.cursor=drawing?'crosshair':'default'
 $('#note').textContent=!persistent?'浏览器未能保存，请下载图片留念。':drawing?'用手指或鼠标画在纸上。':custom?(page===count()-1?'这一张在床头。':'夹在画册里。'):entry[4]
 if(drawing)trace(pen,strokes)
 else if(custom)trace(pen,custom.paths)
 else if(isCard())drawCard()
 else sketch(page)
}
$('#prev').onclick=()=>{page--;paintPage()}
$('#next').onclick=()=>{page++;paintPage()}
$('#create').onclick=()=>{drawing=true;paintPage()}
$('#close').onclick=()=>album.close()
album.onclose=()=>{drawing=false;drag=null}
$('#cancel').onclick=()=>{drawing=false;strokes=[];paintPage()}
$('#download').onclick=()=>{
 const a=document.createElement('a')
 a.href=(isCard()?postcard():pad).toDataURL()
 a.download='蓝屿-'+(isCard()?'第三位乘客':page+1)+'.png';a.click()
}
for(const b of document.querySelectorAll('[data-color]')){
 b.style.setProperty('--ink',b.dataset.color)
 b.onclick=()=>{ink=b.dataset.color;document.querySelectorAll('[data-color]').forEach(v=>v.setAttribute('aria-pressed',String(b===v)))}
}
$('[data-color]').click()
function point(e){
 const r=pad.getBoundingClientRect()
 return [Math.round((e.clientX-r.left)*800/r.width),Math.round((e.clientY-r.top)*640/r.height)]
}
pad.onpointerdown=e=>{
 if(!drawing||drag!==null)return
 pad.setPointerCapture(e.pointerId);drag=e.pointerId
 strokes.push({ink,p:[point(e)]});trace(pen,strokes)
}
pad.onpointermove=e=>{
 if(drag!==e.pointerId)return
 const p=strokes.at(-1).p,v=point(e),a=p.at(-1)
 if(Math.hypot(a[0]-v[0],a[1]-v[1])<2)return
 p.push(v);pen.beginPath();pen.moveTo(...a);pen.lineTo(...v);pen.stroke()
}
pad.onlostpointercapture=e=>{if(drag===e.pointerId)drag=null}
$('#undo').onclick=()=>{drag=null;strokes.pop();trace(pen,strokes)}
$('#save').onclick=()=>{
 if(!strokes.length){$('#note').textContent='先画一笔吧。';return}
 state.drawings.push({date:new Date().toLocaleDateString('zh-CN'),paths:strokes})
 store();hang();drawing=false;drag=null;strokes=[];page=count()-1;paintPage()
 album.close();face();pan(.31,true);speak('大肥鱼',persistent?'我把它放在床头了。小灯，今晚你负责照着它。':'我暂时留住了它。浏览器没能保存，记得从画册下载哦。',true)
}
// A quiet room can carry on a conversation by itself. Any input takes priority.
let idleTimer
function waitForRoom(delay=60000){
 clearTimeout(idleTimer)
 if(reduced.matches||document.hidden)return
 idleTimer=setTimeout(()=>{
  if(album.open||$('#voyage').open||line>=0||!talk.hidden||document.hidden)return
  advance()
  function listen(){
   if(album.open||$('#voyage').open||line<0||document.hidden)return
   if(line<2){advance();idleTimer=setTimeout(listen,5600)}
   else{
    done=true;state.read=true;state.chapter=Math.max(state.chapter,story);store()
    silence();$('#call').textContent='再听一段';waitForRoom(100000)
   }
  }
  idleTimer=setTimeout(listen,5600)
 },delay)
}
for(const event of ['pointerdown','keydown','visibilitychange'])document.addEventListener(event,()=>waitForRoom())
waitForRoom(16000)
let audio
$('#sound').onclick=async()=>{
 if(!audio){
  audio=new AudioContext()
  const b=audio.createBuffer(2,audio.sampleRate*6,audio.sampleRate)
  for(let j=0;j<2;j++){
   const v=b.getChannelData(j)
   let slow=0
   for(let i=0;i<v.length;i++){
    slow=.967*slow+.033*(Math.random()*2-1)
    v[i]=.31*slow+.026*(Math.random()*2-1)
   }
  }
  const source=audio.createBufferSource();source.buffer=b;source.loop=true
  const filter=audio.createBiquadFilter();filter.frequency.value=4100
  source.connect(filter).connect(audio.destination);source.start();await audio.resume()
 }else if(audio.state==='running')await audio.suspend()
 else await audio.resume()
 $('#sound').setAttribute('aria-pressed',String(audio.state==='running'))
}
