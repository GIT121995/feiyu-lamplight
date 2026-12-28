// All coordinates are in the native pixel space of each painting.
const voyage=$('#voyage'),water=$('#water'),sea=water.getContext('2d')
const message=$('#message'),send=$('#send'),receive=$('#receive'),deck=$('#deck')
const wide={
 image:new Image(),lamp:[559,653],tower:[1171,365],horizon:592,
 stars:[[163,151],[247,215],[290,251],[407,247],[601,269],[748,199],[808,180],[895,180]]
}
const tall={
 image:new Image(),lamp:[344,1090],tower:[696,813],horizon:1014,
 stars:[[136,474],[198,514],[231,550],[319,545],[465,565],[576,503],[624,495],[690,491]]
}
// A data URL keeps the postcard canvas exportable even on file://.
wide.image.src=nightPNG
tall.image.src='art/tall.png'
const portrait=matchMedia('(aspect-ratio < 3/4)')
let scene,flashes=[],echo=[],lastFrame=-100,received=false
function compose(){
 scene=portrait.matches?tall:wide
 water.width=scene.image.naturalWidth
 water.height=scene.image.naturalHeight
}
portrait.addEventListener('change',()=>{if(voyage.open)compose()})

function light(x,y,r,a){
 const g=sea.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba(255,251,201,'+a+')')
 g.addColorStop(.34,'rgba(255,190,77,'+a*.62+')')
 g.addColorStop(1,'rgba(255,157,65,0)')
 sea.fillStyle=g;sea.fillRect(x-r,y-r,2*r,2*r)
}
function pulse(t,events){
 return events.reduce((v,start)=>{
  const u=(t-start)/470
  return u>0&&u<1?Math.max(v,Math.sin(Math.PI*Math.sqrt(u))**2):v
 },0)
}
function beam(from,to,power){
 if(!power)return
 const [x,y]=from,dx=to[0]-x,dy=to[1]-y,d=Math.hypot(dx,dy)
 sea.save();sea.translate(x,y);sea.rotate(Math.atan2(dy,dx))
 const g=sea.createLinearGradient(0,0,d,0)
 g.addColorStop(0,'rgba(255,240,155,'+power*.66+')')
 g.addColorStop(1,'rgba(255,223,139,0)')
 sea.fillStyle=g;sea.beginPath();sea.moveTo(0,-6);sea.lineTo(d,-119)
 sea.lineTo(d,119);sea.lineTo(0,6);sea.fill();sea.restore()
 light(x,y,138,power*.36);light(x,y,40,power*.38)
}
function paintSea(time){
 const {image,lamp,tower,horizon,stars}=scene
 sea.drawImage(image,0,0)
 sea.save();sea.globalCompositeOperation='lighter'
 const t=reduced.matches?0:time/1000
 const outgoing=pulse(time,flashes),reply=pulse(time,echo)
 light(...lamp,65,.09+outgoing*.17)
 light(...tower,87,.14+reply*.7)
 if(!reduced.matches){
  beam(lamp,tower,outgoing);beam(tower,lamp,reply)
  // Short horizontal glints follow both paths of reflected light.
  for(let i=0;i<164;i++){
   const near=i%2,origin=near?lamp:tower
   const start=near?water.height*(scene===wide ? .8 : .72):horizon
   const y=start+(water.height-start)*((i*.61803)%1)
   const x=origin[0]-(near?water.width*.09:0)+Math.sin(i*51.21)*(66+(y-start)*.16)
   const a=(.5+.5*Math.sin(t*(2+i%4)+i*19))**5
   sea.fillStyle='rgba(255,201,105,'+a*(.26+(near?outgoing:reply)*.55)+')'
   sea.fillRect(x+Math.sin(t+i)*9,y,5+i%26,1+i%3)
  }
  stars.forEach(([x,y],i)=>{
   const v=(.5+.5*Math.sin(t*1.6-i*.8))**5
   light(x,y,27,v*.66)
   sea.fillStyle='rgba(255,238,169,'+v*.8+')'
   sea.fillRect(x-13,y,26,1);sea.fillRect(x,y-16,1,32)
  })
 }
 sea.restore()
}
function sailFrame(now){
 if(!voyage.open)return
 if(now-lastFrame>=40){
  paintSea(now);lastFrame=now
  if(echo.length&&!received){
   const n=echo.filter(t=>now>=t).length
   const answer=['','一。','一、二。','一、二、三。它记得！'][n]
   if(n&&message.textContent!==answer)message.textContent=answer
   if(now>echo[2]+900){
    received=true;state.voyage ||= new Date().toLocaleDateString('zh-CN');store()
    message.textContent='“船上有三位。晚安，好梦。”'
    send.hidden=true;receive.hidden=false;receive.focus({preventScroll:true})
   }
  }
 }
 requestAnimationFrame(sailFrame)
}
function signal(){
 const now=performance.now()
 if(flashes.length===3)return
 // Rapid taps queue distinct flashes so a double tap still reads as two.
 flashes.push(Math.max(now,(flashes.at(-1)??-500)+480))
 send.querySelectorAll('i')[flashes.length-1].classList.add('on')
 message.textContent=['','第一下，说我们出发了。','第二下，说船上有两位。','第三下，问它看见了吗？'][flashes.length]
 if(flashes.length===3){
  send.setAttribute('aria-disabled','true');deck.disabled=true
  echo=[flashes[2]+1400]
  for(let i=1;i<3;i++)echo.push(echo[i-1]+Math.min(1900,Math.max(550,flashes[i]-flashes[i-1])))
 }
}
send.onclick=deck.onclick=signal
$('#sail').onclick=$('#boat').onclick=async()=>{
 if(voyage.open)return
 try{await Promise.all([wide.image.decode(),tall.image.decode()])}
 catch{speak('小灯','夜航图没能打开，重新载入后再试试吧。',true);return}
 if(voyage.open)return
 clearTimeout(idleTimer)
 flashes=[];echo=[];received=false;deck.disabled=false
 send.hidden=false;receive.hidden=true;send.removeAttribute('aria-disabled')
 for(const dot of send.querySelectorAll('i'))dot.classList.remove('on')
 message.textContent='陪我闪三下灯，看看那边有人吗？'
 voyage.showModal();compose();paintSea(performance.now())
 requestAnimationFrame(sailFrame)
}
$('#home').onclick=()=>voyage.close()
voyage.onclose=()=>waitForRoom()
receive.onclick=()=>{voyage.close();openBook(state.chapter+1)}

// A printable keepsake. Keep the original painting clear of all controls.
function postcard(){
 const card=document.createElement('canvas');card.width=1600;card.height=1280
 const c=card.getContext('2d')
 c.fillStyle='#fff9e9';c.fillRect(0,0,1600,1280)
 c.drawImage(wide.image,32,32)
 c.font='bold 47px "STKaiti",KaiTi,serif';c.fillStyle='#263e61'
 c.fillText('我终于看见海了。原来我也能在海上发光。',72,1156)
 c.font='30px serif';c.fillStyle='#835331'
 c.fillText('小灯    写于蓝屿的纸船上      /      '+state.voyage,75,1220)
 c.translate(1440,1167);c.rotate(-.19)
 c.strokeStyle=c.fillStyle='#b0523f';c.lineWidth=3
 for(const r of [77,85]){c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.stroke()}
 c.textAlign='center';c.font='bold 31px serif';c.fillText('蓝 屿',0,-22)
 c.stroke(new Path2D('M-48 -7 L0 12 48 -7 29 32 -29 32 Z M-29 32 0 12 29 32'))
 c.font='18px serif';c.fillText('夜 航',0,58)
 return card
}
function drawCard(){
 if(wide.image.naturalWidth)pen.drawImage(postcard(),0,0,800,640)
 else{
  paper(pen)
  wide.image.decode().then(()=>{if(isCard()&&!drawing)drawCard()})
   .catch(()=>{$('#note').textContent='图片未载入，请刷新后重试。'})
 }
}
