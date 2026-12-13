// Original vector-painted cinematic. No external art or audio dependencies.
export function cinema(canvas,shot){
const g=canvas.getContext('2d'),W=960,H=510;const tau=Math.PI*2;let audio=null;
function grad(x,y,a,b,colors){const q=g.createLinearGradient(x,y,a,b);colors.forEach(([t,c])=>q.addColorStop(t,c));return q}
function path(d,fill,stroke,width=1){const p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}}
function ellipse(x,y,rx,ry,fill){g.beginPath();g.ellipse(x,y,rx,ry,0,0,tau);g.fillStyle=fill;g.fill()}
function line(x,y,X,Y,c,w){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.stroke()}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
function landscape(fp,t){
rect(0,0,W,H,grad(0,0,0,H,[[0,'#394d5d'],[.35,'#a7afb0'],[.68,'#d6b78b'],[1,'#61503c']]));
ellipse(780,76,44,44,'#f2d8a5aa');
path('M0 200L100 130 170 163 253 96 330 170 410 123 490 190 570 113 680 176 770 126 960 198V300H0Z','#68746d');
for(let i=0;i<11;i++){let x=i*98-10,h=80+(i*29)%47;rect(x,230-h,78,h,'#766c5d');rect(x,230-h,78,9,'#a99b82');for(let j=0;j<4;j++)rect(x+j*21,218-h,13,15,'#81796b');for(let j=0;j<2;j++)rect(x+19+j*35,251-h,8,22,'#342f2b');}
for(let i=0;i<10;i++){let x=i*103;path('M'+x+' 216l45 -45 45 45z',i%2?'#8b433c':'#bc9e66','#d6c9ab');rect(x+4,216,82,38,i%2?'#633631':'#8c7857');}
rect(0,255,W,42,'#4a3b2d');for(let i=0;i<100;i++){const x=(i*73)%960,y=251+(i*19)%28;ellipse(x,y,4,5,['#a28e6c','#82644a','#4d5b61','#aeb4ad'][i%4]);rect(x-4,y+5,8,11,['#59433b','#6b3b3a','#74694d','#3a4849'][i%4])}
rect(0,298,W,212,grad(0,298,0,510,[[0,'#a68b61'],[1,'#66513b']]));
for(let i=0;i<150;i++){let x=(i*163+29)%960,y=310+(i*79)%200;line(x,y,x+4+(i%8),y+1,'#d0ac7a55',1)}
if(fp){path('M465 297L495 297 875 510H85Z','#bea07155');line(465,299,90,510,'#573a27',7);line(495,299,870,510,'#573a27',7);for(let j=0;j<10;j++){let p=j/10,y=297+213*p*p,x=480+390*p*p;line(x,y,x,y-18-40*p,'#5b422c',4+8*p);line(960-x,y,960-x,y-18-40*p,'#5b422c',4+8*p)}}else{line(0,348,W,348,'#d0ad77',8);line(0,354,W,354,'#65452e',5);for(let i=0;i<16;i++){let x=i*64;rect(x,335,8,57,'#62442d');if(i%2===0){path('M'+(x+8)+' 353h47v26l-23 -8 -24 8z',i%4?'#8e3635':'#385272','#d7b273',1)}}}
}
function steel(){return grad(-35,-95,45,-40,[[0,'#1b2025'],[.23,'#75818a'],[.43,'#252a30'],[.65,'#9aa1a1'],[1,'#20252a']])}
function rider(x,y,dir,scale,t,color,enemy,drop,fallen=0,broken=false){
g.save();g.translate(x,y);g.scale(dir*scale,scale);
const gait=t>0?Math.sin(t*22):0,bob=t>0?Math.cos(t*22)*4:0;
ellipse(-5,69,104,11,'#221b1880');g.translate(0,bob);
const coat=enemy?'#6b4936':'#222427',shine=enemy?'#a17b54':'#55595b';
const horse=grad(-60,-45,60,45,[[0,shine],[.4,coat],[1,'#19191a']]);
for(let i=0;i<4;i++){let a=i<2?-47:36,p=t>0?Math.sin(t*22+i*Math.PI*.72):0;let knee=a+p*27;line(a,16,knee,43,i%2?coat:shine,12);line(knee,43,a-p*16,65,coat,9);line(a-p*16,65,a-p*16+9,67,'#242020',8)}
path('M-64 -8Q-96 4 -104 36Q-108 9 -82 -24Z',coat);
path('M-73 -21Q-48 -44 7 -29L35 -27Q56 -17 55 4Q40 34 -19 28Q-68 37 -79 4Z',horse,'#161719',1.5);
path('M23 -20Q40 -43 49 -67L62 -79 82 -68 90 -48 79 -37 64 -40 54 -23 45 9Z',horse,'#1d1b19',1.5);
path('M51 -65L49 -86 58 -79 64 -89 67 -74Z',coat);
path('M48 -68Q30 -40 27 -17L39 -19 58 -61Z','#171719');ellipse(75,-58,2.5,2.5,'#e5bc79');ellipse(85,-45,2.8,1.5,'#181514');
path('M-61 -20Q-15 -38 31 -24L25 26 -8 36 -55 25Z',color,'#c7a367',2);
path('M-5 -17l11 10 -5 13 -6 -4 -6 4 -5 -13z','#d3b273');
path('M52 -65L63 -73 80 -63 83 -49 72 -48 65 -57 54 -52Z',steel(),'#9b8b74',1);line(61,-58,12,-42,'#b29665',2);
g.save();g.translate(-5,-27);if(fallen){g.translate(-fallen*45,fallen*54);g.rotate(-fallen*1.25)}
path('M-18 -55Q-48 -60 -80 -38L-64 -19 -88 -8Q-51 -19 -10 -23Z',color,'#291e1a',1);
path('M-15 -9L-25 18 -8 44 7 39 -4 16 14 -3Z',steel(),'#b3a58c',1.3);path('M-8 43l22 1 2 8h-27z','#383b3f');
path('M-24 -45Q-18 -62 4 -63Q28 -60 27 -43L15 -10 -18 -8Z',steel(),'#a6a196',1.5);
for(let i=0;i<4;i++)line(-16,-28+i*5,17,-29+i*5,'#b6b3a466',1.4);
ellipse(19,-48,13,11,steel());line(19,-44,38,-27,'#656b71',13);ellipse(38,-26,8,7,'#b5b8b6');
path('M-18 -73Q-18 -94 1 -97Q20 -96 23 -77L19 -63 -12 -61Z',steel(),'#bcb7a6',1.5);path('M-16 -83L21 -85 23 -78 -15 -76Z','#121419');line(3,-95,3,-66,'#b6aa91',1);
path('M-4 -97Q-22 -112 -41 -98Q-25 -105 -13 -94Z',color);
path('M-22 -42L-4 -37 -7 -10 -20 5 -34 -13 -36 -37Z',color,'#d2b276',2);
line(38,-26,38+Math.sin(drop)*(broken?42:146),-26-Math.cos(drop)*(broken?42:146),'#452d20',8);line(38,-28,38+Math.sin(drop)*(broken?42:146),-28-Math.cos(drop)*(broken?42:146),'#d9b87d',4);
g.restore();g.restore();
}
function draw(t=0,r=null,color='#8f2b32',enemy='#315e8e'){
const fp=t>=2.15&&t<3.65;landscape(fp,t);shot.textContent=fp?'RIDER VIEW':t>=3.65&&t<4.45?'THE IMPACT':t>=4.45?'AFTERMATH':t>0?'THE CHARGE':'THE LISTS';
if(fp){let q=(t-2.15)/1.5;g.save();g.translate(Math.sin(t*22)*3,Math.cos(t*22)*5);rider(490+q*48,296+q*32,-1,.20+q*1.22,t,enemy,true,1.48);path('M370 510Q372 414 438 408L457 370 477 390 492 365 515 410Q580 433 590 510Z','#24272a','#555a59',2);path('M660 510L694 448 753 464 782 510Z',steel(),'#d3cbb8',2);line(720,490,510,292,'#30211b',19);line(720,485,510,287,'#d3b37c',10);g.restore()}
else{const p=t<2.15?Math.min(.86,t/2.15*.86):Math.min(1,(t-3.65)/.7);const after=t>=3.65?Math.max(0,t-3.65):0;const x=t<2.15?125+p*300:425+after*145;const y=t<2.15?835-p*300:535-after*145;const motion=t>=4.8?0:t;const fall=Math.min(1,Math.max(0,(t-3.8)*1.6));
rider(x,344,1,.83,motion,color,false,Math.min(1.52,t*1.6),r?.fallen?fall:0,t>=3.65&&r?.player.broken);
rider(y,382,-1,.83,motion,enemy,true,Math.min(1.52,t*1.6),r?.opponentFallen?fall:0,t>=3.65&&r?.enemy.broken);
if(r&&t>=3.65&&t<4.35&&(r.player.broken||r.enemy.broken)){let d=(t-3.65)*90;for(let i=0;i<20;i++){const a=i*2.399;line(480+Math.cos(a)*d,315+Math.sin(a)*d,480+Math.cos(a)*(d+14),315+Math.sin(a)*(d+14),'#e4c28b',2.5)}}
if(r&&t>=4.45){rect(265,20,430,56,'#191817dd');g.fillStyle='#f0d6a0';g.font='bold 25px Georgia';g.textAlign='center';g.fillText(r.fallen&&r.opponentFallen?'Both riders unhorsed':r.fallen?'Shadow Knight unhorsed':r.opponentFallen?'Opponent unhorsed':'Both riders remain mounted',480,54);g.textAlign='start';}}
const vignette=g.createRadialGradient(480,240,180,480,255,550);vignette.addColorStop(0,'#0000');vignette.addColorStop(1,'#100e1080');rect(0,0,W,H,vignette);
}
function tone(freq,dur,vol=.045){if(!audio)return;try{const o=audio.createOscillator(),a=audio.createGain(),now=audio.currentTime;o.type='triangle';o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(Math.max(25,freq*.35),now+dur);a.gain.setValueAtTime(vol,now);a.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(a).connect(audio.destination);o.start();o.stop(now+dur)}catch{}}
async function play(r,color,enemy){try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume()}catch{}const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;return new Promise(resolve=>{let start=performance.now(),last=-1,impact=false;function frame(now){let t=reduce?5.2:Math.min(5.2,(now-start)/1000);if(t<3.65&&Math.floor(t*5)>last){last=Math.floor(t*5);tone(90,0.13)}if(t>=3.65&&!impact){impact=true;if(r.player.points||r.enemy.points)tone(330,.32,.12)}draw(t,r,color,enemy);if(t<5.2)requestAnimationFrame(frame);else resolve()}requestAnimationFrame(frame)})}
return {draw,play};
}
