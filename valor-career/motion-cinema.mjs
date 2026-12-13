import {makeRig} from './motion-rig.mjs';
// Original game art, created for Knights of Valor. Image-based 2.5D cinematic; no external requests.
import side from './art-side.mjs';
import pov from './art-pov.mjs';
import knight from './art-knight.mjs';
import opponent from './art-opponent.mjs';
import {cinema as fallbackCinema} from './cinema.mjs';
export function motionCinema(canvas,shot){
 const g=canvas.getContext('2d'), W=canvas.width,H=canvas.height,TAU=2*Math.PI;
 const fallback=fallbackCinema(canvas,shot);
 const imgs={}; let loaded=false,audio=null,failed=false;
 const ready=Promise.all(Object.entries({side,pov,knight,opponent}).map(([k,src])=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>{imgs[k]=i;resolve()};i.onerror=reject;i.src=src}))).then(()=>{loaded=true;canvas.dataset.art='ready';canvas.dataset.motion='articulated';return true}).catch(()=>{failed=true;canvas.dataset.art='fallback';return false});
 const cache=new Map(),rigs=new Map();
 function recolor(img,color,enemy=false){const key=img.src.slice(0,50)+img.width+'|'+color+'|'+enemy;if(cache.has(key))return cache.get(key);const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d');x.drawImage(img,0,0);const p=x.getImageData(0,0,c.width,c.height),d=p.data;const rgb=/^#[a-f0-9]{6}$/i.test(color)?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)):[143,43,50];
 for(let i=0;i<d.length;i+=4){const r=d[i],v=d[i+1],b=d[i+2];if(d[i+3]&&r>v*1.3&&r>b*1.18&&r-v>24&&v<b*1.5){const lum=(r+v+b)/3/85;d[i]=Math.min(255,rgb[0]*lum);d[i+1]=Math.min(255,rgb[1]*lum);d[i+2]=Math.min(255,rgb[2]*lum)}else if(enemy&&d[i+3]&&Math.max(r,v,b)-Math.min(r,v,b)<25){d[i]=Math.min(255,r*1.35+12);d[i+1]=Math.min(255,v*1.38+12);d[i+2]=Math.min(255,b*1.45+15)}}x.putImageData(p,0,0);cache.set(key,c);return c}
 function cover(img,x,y,w,h){const a=img.width/img.height,b=w/h;let sx=0,sy=0,sw=img.width,sh=img.height;if(a>b){sw=sh*b;sx=(img.width-sw)/2}else{sh=sw/b;sy=(img.height-sh)*.58}g.drawImage(img,sx,sy,sw,sh,x,y,w,h)}
 function line(x,y,X,Y,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
 function path(d,fill,stroke,w=1){const p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}}
 function ellipse(x,y,rx,ry,c){g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function gradient(x,y,X,Y,stops){const a=g.createLinearGradient(x,y,X,Y);stops.forEach(([p,c])=>a.addColorStop(p,c));return a}
 function lance(x,y,dir,drop,len,broken=false){g.save();g.translate(x,y);g.scale(dir,1);g.rotate(-Math.PI/2+drop);const l=broken?len*.33:len;line(-10,3,l,3,'#382819',8);line(-10,0,l,0,'#d9b67d',5);for(let j=20;j<l-6;j+=23)line(j,0,j+8,0,'#743737',5);if(!broken)path('M'+(l-4)+' -4l12 4 -12 4z','#d6d7d1','#605e57');g.restore()}
 function dust(x,y,dir,t,scale=1){if(t<=0)return;for(let i=0;i<12;i++){const f=(t*2+i*.27)%1;const px=x-dir*(20+f*100+i*4)*scale,py=y-(f*14+(i%3)*3)*scale;ellipse(px,py,(4+f*18)*scale,(2+f*8)*scale,'rgba(198,166,117,'+(.16*(1-f))+')')}}
 function rig(color,enemy){const k=color+'|'+enemy;if(!rigs.has(k))rigs.set(k,makeRig(recolor(imgs.knight,color,enemy)));return rigs.get(k)}
 function mount(x,y,h,dir,t,color,enemy,drop,broken=false,riderless=false){
  const image=recolor(imgs.knight,color,enemy),model=rig(color,enemy),w=h*model.width/model.height;
  const phase=t*2.25+(enemy?.27:0),moving=t>0,air=moving?Math.max(0,Math.sin(phase*Math.PI*2+.7)):0;
  const bob=moving?-8*air+Math.cos(phase*Math.PI*2)*2:0,pitch=moving?Math.sin(phase*Math.PI*2)*.035:0;
  ellipse(x,y+2,w*.35,8+air*2,'#251a1768');dust(x-dir*w*.25,y,dir,t,h/250);
  g.save();g.translate(x,y+bob);g.scale(dir,1);g.rotate(pitch);
  if(!moving&&!riderless)g.drawImage(image,-w/2,-h,w,h);
  else{g.save();g.translate(-w/2,-h);g.scale(h/model.height,h/model.height);model.draw(g,{phase,moving,riderless});g.restore()}
  if(!riderless)lance(w*.11,-h*.66,1,drop,h*.65,broken);
  g.restore();
 }
 function fallenKnight(x,y,dir,color,enemy,t){
  const model=rig(color,enemy),u=Math.max(0,Math.min(1,t/1.0)),air=Math.sin(Math.PI*u);
  const dx=dir*(28*u+64*u*u),dy=-95*air+78*u,rot=dir*(.15+1.45*u);
  ellipse(x+dx,y+95,35+u*12,7,'#1d171b55');
  g.save();g.translate(x+dx,y+dy);g.rotate(rot);g.scale(dir,1);
  // Pivot around the saddle; the detached rider travels separately from the horse.
  const scale=.45;g.translate(-280*scale,-265*scale);g.scale(scale,scale);g.drawImage(model.rider,0,0);g.restore();
 }
 function splinters(t,r){
  if(!r||t<0||t>.9)return;
  for(const [dir,hit] of [[1,r.player],[-1,r.enemy]]){if(!hit.broken)continue;for(let i=0;i<19;i++){
   const a=(i*2.399)+dir*.7,v=45+(i*43)%160,px=480+Math.cos(a)*t*v+dir*t*55,py=292+Math.sin(a)*t*v*.7+92*t*t;
   g.save();g.globalAlpha=1-t/.95;line(px,py,px+Math.cos(a+t*4)*(6+i%13),py+Math.sin(a+t*4)*(6+i%13),i%2?'#d2af76':'#936540',2.2);g.restore()
  }}
 }
 function foreground(t){const steel=gradient(390,420,570,510,[[0,'#1a2025'],[.25,'#666a68'],[.39,'#272a2e'],[.61,'#c0bcab'],[1,'#292b2b']]);g.save();g.translate(Math.sin(t*25)*4,Math.cos(t*25)*5);path('M361 510Q359 468 389 435L411 402 416 371 435 386 456 415 480 413 507 375 525 406 530 437Q565 468 562 510Z',gradient(410,401,535,510,[[0,'#111514'],[.5,'#55534a'],[1,'#1a1d1e']]),'#111719',2);path('M409 418L432 399 459 434 479 434 512 401 530 429 514 495 461 505 419 480Z',steel,'#9c8b70',1.5);line(430,459,399,510,'#725b41',5);line(514,459,551,510,'#725b41',5);path('M693 510L703 452 724 439 754 451 793 510Z',steel,'#d2c9b3',2);for(let i=0;i<4;i++)line(708+i*8,458+i*4,720+i*8,479+i*4,'#b9b4a0',2);line(735,474,511,235,'#39251b',20);line(735,469,511,230,'#d3ad73',12);for(let i=1;i<6;i++){let p=i/7;line(735+(511-735)*p,469+(230-469)*p,735+(511-735)*(p+.035),469+(230-469)*(p+.035),'#852e32',10*(1-p*.7));}g.restore()}
 function draw(t=0,r=null,color='#8f2b32',enemy='#315e8e'){
  if(!loaded){fallback.draw(t,r,color,enemy);return}
  const fp=t>=2.15&&t<3.65,after=Math.max(0,t-3.65),hit=!!(r?.player.points||r?.enemy.points);
  shot.textContent=fp?'RIDER VIEW':t>=3.65&&t<4.45?(hit?'SLOW-MOTION IMPACT':'CLEAN PASS'):t>=4.45?'AFTERMATH':t>0?'THE CHARGE':'THE LISTS';
  g.save();
  if(fp){
   const p=Math.max(0,(t-2.15)/1.5),zoom=1+p*.13,bob=Math.sin(t*TAU*2.25)*4*p;
   g.translate(W/2,H/2+bob);g.scale(zoom,zoom);g.translate(-W/2,-H/2);cover(imgs.pov,0,0,W,H);
   const h=45+Math.pow(p,2.1)*390,x=470-Math.pow(p,1.6)*68,y=244+Math.pow(p,1.55)*250,im=recolor(imgs.opponent,enemy,true),w=h*im.width/im.height;
   ellipse(x,y+1,w*.42,4+p*7,'#241b1677');g.drawImage(im,x-w/2+Math.sin(t*14)*p*4,y-h,w,h);
   const lx=x+w*.22,ly=y-h*.66;line(lx,ly,x+w*(.35+p*.4),y-h*(.48-p*.12),'#523c26',3+10*p);line(lx,ly-1,x+w*(.35+p*.4),y-h*(.48-p*.12)-1,'#d3bb8f',2+6*p);
   foreground(t);
  }else{
   const charge=t<2.15?Math.pow(t/2.15,1.18):1,p=Math.min(1,after/1.45);
   const zoom=t<2.15?1+charge*.06:1+Math.max(0,1-after/1.15)*.20;
   const shake=hit&&after>0&&after<.34?(1-after/.34)*Math.sin(after*97)*8:0;
   g.translate(W/2+shake,H/2+shake*.42);g.scale(zoom,zoom);g.translate(-W/2,-H/2);cover(imgs.side,0,0,W,H);
   const left=t<2.15?135+charge*270:405+p*390,right=t<2.15?825-charge*270:555-p*390;
   const speed=t>=4.95?0:t,fall=t>=3.73,playerFall=fall&&r?.fallen,enemyFall=fall&&r?.opponentFallen;
   // Far lane drawn first; both horses continue past each other, even if a knight falls.
   mount(right,408,234,-1,speed,enemy,true,Math.min(1.54,t*1.65),!!(r?.enemy.broken&&after>0),enemyFall);
   mount(left,439,251,1,speed,color,false,Math.min(1.54,t*1.65),!!(r?.player.broken&&after>0),playerFall);
   if(enemyFall)fallenKnight(555,322,-1,enemy,true,after);
   if(playerFall)fallenKnight(405,347,1,color,false,after);
   if(r&&after>0)splinters(after,r);
   if(hit&&after>0&&after<.18){g.fillStyle='rgba(255,225,177,'+(.13*(1-after/.18))+')';g.fillRect(-30,-30,W+60,H+60)}
  }
  g.restore();
  if(r&&t>=4.45){g.fillStyle='#1b1714e6';g.fillRect(180,18,600,65);g.fillStyle='#f0d6a0';g.font='bold 24px Georgia';g.textAlign='center';g.fillText(r.fallen&&r.opponentFallen?'Both riders unhorsed':r.fallen?'Shadow Knight unhorsed':r.opponentFallen?'Opponent unhorsed':'Both riders remain mounted',480,46);g.font='18px Georgia';g.fillText(r.player.points+'  –  '+r.enemy.points+' points',480,70);g.textAlign='start'}
  const v=g.createRadialGradient(W/2,H/2,120,W/2,H/2,570);v.addColorStop(0,'#0000');v.addColorStop(1,'#120e0c68');g.fillStyle=v;g.fillRect(0,0,W,H)
 }
 function sound(freq,dur,volume=.045){if(!audio)return;try{const o=audio.createOscillator(),a=audio.createGain(),now=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(25,freq*.34),now+dur);a.gain.setValueAtTime(volume,now);a.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(a).connect(audio.destination);o.start();o.stop(now+dur)}catch{}}
 async function play(r,color,enemy){await ready;if(failed)return fallback.play(r,color,enemy);try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume()}catch{}const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;return new Promise((resolve,reject)=>{let start=performance.now(),last=-1,hit=false;function frame(now){try{let t=reduce?5.2:Math.min(5.2,(now-start)/1000);if(t<3.65&&Math.floor(t*6)>last){last=Math.floor(t*6);sound(95,.12)}if(t>=3.65&&!hit){hit=true;if(r.player.points||r.enemy.points)sound(330,.32,.1)}draw(t,r,color,enemy);if(t<5.2)requestAnimationFrame(frame);else resolve()}catch(e){reject(e)}}requestAnimationFrame(frame)})}
 return {ready,draw,play};
}
