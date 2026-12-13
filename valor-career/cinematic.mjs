// Original procedural artwork. No external assets or licensing dependencies.
const W=960,H=540;
const palette={Crimson:'#982e3b',Azure:'#32659b',Silver:'#a3a9b3',Gold:'#ba8a37',Green:'#4f7149'};
const path=(g,d,fill,stroke='#292320',width=1.4)=>{const p=new Path2D(d);if(fill){g.fillStyle=fill;g.fill(p)}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}};
const grad=(g,x,y,x2,y2,stops)=>{const a=g.createLinearGradient(x,y,x2,y2);stops.forEach(([n,c])=>a.addColorStop(n,c));return a};
function ellipse(g,x,y,a,b,c){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill()}
function line(g,x,y,a,b,c,w=2){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
function banner(g,x,y,col){line(g,x,y-12,x,y+114,'#4c3628',5);path(g,`M${x+2} ${y}h39v63l-19 -10 -20 10z`,col,'#d7ae68',2);path(g,`M${x+21} ${y+12}l8 14 -8 16 -8 -16z`,'#d8b16f',null)}
function landscape(g,fp,t){g.fillStyle=grad(g,0,0,0,H,[[0,'#182b40'],[.44,'#b7b9ac'],[.65,'#e8c99a'],[1,'#a17b54']]);g.fillRect(0,0,W,H);
ellipse(g,760,92,48,48,'#f5ddab55');path(g,'M0 190L115 112 235 194 342 126 445 200 590 128 751 209 866 132 960 191V290H0Z','#727c7c',null);
for(let i=0;i<6;i++){const x=i*170-20,y=150-(i%3)*16;g.fillStyle='#77786e';g.fillRect(x,y,122,145);g.fillStyle='#b2ab92';g.fillRect(x,y,122,6);for(let j=0;j<5;j++)g.fillRect(x+j*25,y-12,13,12);for(let j=0;j<3;j++)path(g,`M${x+22+j*35} ${y+45}q8 -18 16 0v24h-16z`,'#393e3d',null)}
g.fillStyle='#473e34';g.fillRect(0,240,W,50);for(let i=0;i<120;i++){const x=i*9%W,y=235+(i%4)*11;ellipse(g,x,y,4,6,['#4d3730','#93816c','#6e4f42','#68716e'][i%4]);g.fillStyle=['#5a3540','#655c43','#435971'][i%3];g.fillRect(x-4,y+5,8,11)}for(let i=0;i<6;i++)banner(g,30+i*180,155,i%2?'#6c2631':'#294b6b');
g.fillStyle=grad(g,0,290,0,H,[[0,'#ad9064'],[1,'#735039']]);g.fillRect(0,290,W,250);
for(let i=0;i<125;i++){const x=(i*137+(fp?t*80:0))%W,y=295+i*29%244;line(g,x,y,x+3+i%12,y,'#c7a57755',1)}
if(fp){for(const q of [-1,1]){line(g,480+q*8,290,480+q*400,H,'#473421',12);line(g,480+q*8,286,480+q*400,H-5,'#c6a16c',5)}line(g,480,285,720,H,'#4e3528',7)}
else{g.fillStyle='#453025';g.fillRect(0,352,W,16);g.fillStyle='#c6a272';g.fillRect(0,349,W,5);for(let i=0;i<13;i++){g.fillStyle='#57402e';g.fillRect(i*80,347,7,38)}}
}
function rider(g,x,y,scale,dir,col,phase,drop=1,fall=0,broken=false){g.save();g.translate(x,y);g.scale(dir*scale,scale);const step=phase*20;const bob=Math.sin(step*2)*3;g.translate(0,bob);
ellipse(g,0,86,105,10,'#201a1680');const horse=grad(g,0,-95,0,65,[[0,'#64656a'],[.3,'#35363a'],[.7,'#18191c'],[1,'#3c3b3a']]);const steel=grad(g,-45,-115,48,5,[[0,'#34363c'],[.23,'#aeb4b8'],[.38,'#41464c'],[.72,'#11151b'],[1,'#83898c']]);const gold='#c7a26b';
for(let j=0;j<4;j++){const rear=j<2,px=rear?-52:50,a=Math.sin(step+j*1.8)*.64;g.save();g.translate(px+(j%2)*9,24);g.rotate(a);path(g,'M-11 -9Q-17 15 -7 35L-10 59 -4 66 6 64 5 47 10 22 12 0Z',j%2?'#383b40':'#202226','#141418');g.translate(0,29);g.rotate(-a*.7+.2);path(g,'M-6 -2L-5 27 -12 43H6L10 32 4 -3Z',horse,'#1b1b1b');g.restore()}
path(g,'M-76 -16Q-104 -11 -112 24Q-116 47 -140 52Q-115 58 -98 29L-75 3Z','#22242a');
path(g,'M-76 -25Q-57 -49 -18 -37Q15 -48 48 -28Q75 -15 78 13Q65 44 27 43L-34 37Q-73 43 -87 12Q-91 -8 -76 -25Z',horse,'#17181a',2);
path(g,'M42 -24Q52 -57 72 -78L91 -82 110 -67 116 -51 105 -41 88 -44 80 -15 64 13 39 10Z',horse,'#1c1e23',2);
path(g,'M70 -75L67 -96 77 -84 88 -100 94 -81','#2b2c31','#141414');
path(g,'M65 -75Q54 -47 39 -28L51 -14 73 -55 85 -78Z','#121318',null);
path(g,'M77 -79L100 -73 111 -58 105 -43 90 -48 83 -60Z',steel,gold,1.7);
ellipse(g,98,-65,3,2,'#07090b');line(g,90,-50,113,-56,gold,2);line(g,94,-55,31,-65,'#221915',2);
path(g,'M-73 -19Q-31 -31 13 -26L40 -6 31 41 -2 34 -23 44 -48 33 -75 40Z',col,gold,2);
path(g,'M-47 -12L-40 17 -23 28 -6 17 1 -12 -23 -6Z','#26272b',gold,1.4);path(g,'M-24 -1l7 9 -7 11 -7 -11z',gold,null);
path(g,'M33 -23L56 -30 70 -16 60 14 36 23 27 7Z',steel,gold,1.5);
path(g,'M-33 -41Q-14 -52 12 -40L26 -20H-38Z','#49372e',gold,2);
g.save();g.translate(-8,-43);if(fall){g.translate(-fall*75,-fall*12);g.rotate(-fall*1.6)}
path(g,'M-9 -74Q-30 -60 -35 -23Q-66 -8 -88 -22L-70 4Q-39 14 -12 -12L10 -58Z',col,'#47252a',1.6);
path(g,'M-11 -4L-6 24 -21 49 -32 49 -29 39 -19 22 -26 -1Z',steel,'#17191d',2);
path(g,'M-17 -68Q0 -82 19 -65L25 -27 11 -8 -14 -9 -28 -27Z',steel,'#191b1e',2);
path(g,'M-18 -55L18 -54 11 -32 -12 -31Z','#30363c',gold,1);
for(let j=0;j<3;j++)line(g,-13,-27+j*5,12,-27+j*5,'#93969a',1);
path(g,'M-24 -69Q-12 -86 3 -77L-2 -57 -24 -50 -30 -59Z',steel,gold,1.2);
path(g,'M-14 -82Q-20 -100 -4 -109Q16 -118 26 -97L24 -81 14 -71 -8 -73Z',steel,'#121416',2);
path(g,'M-13 -92L25 -92 29 -84 9 -77 -10 -83Z','#171a1f',gold,1);line(g,-8,-88,23,-88,'#0d0e10',3);line(g,5,-108,5,-94,gold,1.3);
path(g,'M-4 -109Q-15 -128 -44 -119L-23 -109 -15 -99Z',col,null);
path(g,'M15 -65Q34 -64 37 -47L30 -35 14 -45 9 -57Z',steel,'#26292d',2);
path(g,'M27 -49L48 -41 50 -28 37 -25 22 -37Z',steel,'#26292d',2);
path(g,'M16 -52L42 -47 46 -21 34 -4 14 -13 7 -33Z',col,gold,2);path(g,'M25 -42l8 12 -8 14 -8 -14z',gold,null);
g.save();g.translate(42,-37);g.rotate(-Math.PI/2*(1-drop));const len=broken?56:190;path(g,`M-12 -4L${len-8} -2 ${len} 0 ${len-8} 2 -12 4Z`,grad(g,0,-4,0,4,[[0,'#eed6a8'],[.5,'#9f7348'],[1,'#513b26']]),'#45301e',.8);ellipse(g,8,0,4,8,gold);g.restore();g.restore();g.restore();}
function hud(g,title,subtitle){g.fillStyle='#11151bdb';g.fillRect(0,0,W,64);g.fillStyle='#dcbf82';g.font='bold 21px Georgia';g.fillText(title,22,27);g.fillStyle='#e4ded1';g.font='14px system-ui';g.fillText(subtitle,23,49)}
export function scene(canvas,t=0,result=null,opponent={},colors='Crimson'){const g=canvas.getContext('2d');g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);const fp=t>=2.1&&t<4.05,impact=t>=4.05&&t<4.65,after=t>=4.65;landscape(g,fp,t);
const player=palette[colors]||palette.Crimson,enemy=palette[opponent.colors]||palette.Azure;const name=opponent.name||'Rival knight';
if(fp){const z=(t-2.1)/1.95;const s=.24+z*.93;g.save();g.translate(0,Math.sin(t*23)*5);rider(g,530-z*33,315+z*64,s,-1,enemy,t,1);path(g,'M0 540L130 438 203 419 287 540Z','#292b30','#727578',3);path(g,'M353 540Q358 449 409 445L422 398 445 436 476 432 508 400 513 457 560 540Z','#25262b','#5c5e61',3);path(g,'M433 458L487 458 509 493 460 505Z','#666a70','#c4a46e',2);path(g,'M960 540L682 476 600 434 560 465 748 540Z','#3c4148','#8a8d90',3);line(g,720,489,496,322,'#d7b77b',12);line(g,720,486,496,320,'#f6dfaf',3);g.restore();hud(g,'Through the visor',name+' approaches');}
else{let p=Math.min(1,t/4.05),a=Math.max(0,(t-4.05)/1.45);const offset=after?Math.min(a,1)*205:0;const x=140+270*p+offset,y=820-270*p-offset;rider(g,x,365,.87,1,player,t,Math.min(1,t/.8),after&&result?.fallen?Math.min(a,1):0,!!result?.player?.broken&&t>=4.05);rider(g,y,335,.81,-1,enemy,t,Math.min(1,t/.8),after&&result?.opponentFallen?Math.min(a,1):0,!!result?.enemy?.broken&&t>=4.05);
if(impact&&result&&(result.player.points||result.enemy.points)){const f=(t-4.05)/.6;for(let i=0;i<26;i++){const ang=i*2.399;const d=f*(25+i*3);line(g,480+Math.cos(ang)*d,292+Math.sin(ang)*d,480+Math.cos(ang)*(d+12),292+Math.sin(ang)*(d+12),i%3?'#e0b47b':'#f8e6bc',2)}}
hud(g,after?'The aftermath':impact?'Impact':t>0?'The charge':'The lists',after?(result?.fallen?'Your knight is down. ': '')+(result?.opponentFallen?'Opponent unhorsed.':'')+(!result?.fallen&&!result?.opponentFallen?'Both riders remain mounted.':'') : 'Shadow Knight  /  '+name);}
if(after&&result){g.fillStyle='#151718df';g.fillRect(25,465,910,55);g.font='bold 19px Georgia';g.fillStyle='#efd095';g.fillText('Pass score  '+result.player.points+' : '+result.enemy.points+'   •   '+result.outcome,43,498)}
}
export function sound(){let ctx;try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctx=new C();ctx.resume();}catch{return null}const tone=(when,f,d,v,type='triangle')=>{const o=ctx.createOscillator(),a=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f,when);o.frequency.exponentialRampToValueAtTime(Math.max(25,f*.55),when+d);a.gain.setValueAtTime(v,when);a.gain.exponentialRampToValueAtTime(.001,when+d);o.connect(a);a.connect(ctx.destination);o.start(when);o.stop(when+d)};const start=ctx.currentTime;for(let i=0;i<20;i++)tone(start+i*.19,65+i%2*30,.12,.045);tone(start+4.05,170,.38,.06,'sawtooth');tone(start+4.08,85,.3,.07);setTimeout(()=>ctx.close().catch(()=>{}),5900);return ctx;}
