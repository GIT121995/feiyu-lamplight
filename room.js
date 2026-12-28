const room=new Image(),sheet=new Image(),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),button=document.querySelector('#fish');
room.src='art/room.png';sheet.src='art/turn.png';
const poses=[];
function prep(k){
 const a=document.createElement('canvas');a.width=530;a.height=519;
 const c=a.getContext('2d');
 c.drawImage(sheet,512*(k%3)+2,Math.floor(k/3)*512+2,508,508,0,0,530,519);
 c.globalCompositeOperation='destination-in';
 function mask(x1,y1,x2,y2,stops){
 const g=c.createLinearGradient(x1,y1,x2,y2);
 for(const [t,v] of stops)g.addColorStop(t,'rgba(0,0,0,'+v+')');
 c.fillStyle=g;c.fillRect(0,0,530,519)}
 mask(0,0,530,0,[[0,0],[.046,1],[.93,1],[.975,.98],[1,0]]);
 mask(0,0,0,519,[[0,.85],[.01,1],[.78,1],[.84,.35],[.87,0],[1,0]]);
 return a
}
let at=-1e6,toward=false,rest=0;
function turn(){
 let now=performance.now();
 if(now-at<500)return;
 toward=!toward;at=now;rest=toward?now+6400:0;
 button.setAttribute('aria-pressed',String(toward))
}

function pose(now){
 const dt=now-at
 if(toward&&now>=rest){toward=false;at=now;button.setAttribute('aria-pressed','false');return 5}
 if(toward){
 if(dt<68)return 2;if(dt<165)return 3;if(dt<328)return 4;
 if(dt>3100&&dt<3210)return 4;
 return 5
 }
 if(dt<108)return 4;if(dt<206)return 3;
 return dt>780&&dt<3700?1:2
}
let seed=782
function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const drops=Array.from({length:490},()=>[470+rand()*1010,rand()*580,300+rand()*620,9+rand()*40,.08+.38*rand(),.6+rand()*1.3])
const beads=Array.from({length:83},()=>[490+rand()*960,rand()*600,rand()*5,1.1+rand()*2])
const glass=new Path2D('M526 150 L570 163 596 159 601 123 544 119 558 81 618 68 625 0 558 451 491 447 501 332 516 295 498 291 514 203Z M657 0 L734 0 709 188 639 169Z M632 190 L704 206 667 425 609 432Z M754 0 L1407 0 Q1450 152 1463 410 L1381 411 1352 464 1294 442 1256 368 1285 287 1206 220 1154 109 1093 80 1066 0 921 0 904 81 839 144 798 292 763 411 691 463Z')
function glow(x,y,r,v){
 let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,210,116,'+v+')');g.addColorStop(1,'rgba(255,177,49,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function rain(t){
 ctx.save();ctx.clip(glass);
 ctx.strokeStyle='#dcf5ff';ctx.lineCap='round'
 for(const [x,y,v,l,a,w] of drops){
 const h=(y+v*t)%580-50,xx=x-h*.112+4*Math.sin(t*1.3+y)
 ctx.globalAlpha=a;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(xx,h);ctx.lineTo(xx-l*.112,h+l);ctx.stroke()
 }
 for(const [x,y,p,r] of beads){
 const q=t*.62+p,u=q%1,fall=Math.floor(q)+Math.pow(Math.max(0,u-.58)/.42,2)
 const yy=(y+fall*38)%600-60,xx=x+Math.sin(y+fall)*1.7
 ctx.globalAlpha=.36;ctx.lineWidth=r*.54;ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx,yy-10*r);ctx.stroke()
 ctx.fillStyle='#e8ffff';ctx.beginPath();ctx.ellipse(xx,yy,r*.72,r,0,0,Math.PI*2);ctx.fill()
 }
 ctx.restore()
 glow(1298,151,32,.20+.19*Math.cos(t*1.7));glow(349,411,143,.12+.025*Math.sin(t*2.45)+.012*Math.sin(t*5.85))
}
function render(time,k){
 ctx.drawImage(room,0,0);if(k!==5)ctx.drawImage(poses[k],749,11);rain(time/1000);shine(ctx,time)
}
Promise.all([room.decode(),sheet.decode()]).then(()=>{
 for(let i=0;i<6;i++)poses.push(prep(i))
 function animate(t){
 if(!document.hidden&&!$('#voyage').open&&t-last>=1000/32){render(reduced.matches?0:t,pose(t));last=t}
 requestAnimationFrame(animate)
 }
 let last=-1000;animate(performance.now())
})
