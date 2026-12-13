import portrait from './gateway-art/signature-knight.mjs';
import {createHelmet} from './gateway-helmet.mjs';
import hall from './gateway-art/hall.mjs';
import forge from './gateway-art/forge.mjs';
import bass from './gateway-art/bass.mjs';
import field from './gateway-art/field.mjs';
import valor from './valor-career/art-side.mjs';
// Original procedural 3D helmet mesh. Canvas renderer, no dependencies or network calls.
const cv=document.getElementById('helm'),g=cv.getContext('2d'),toggle=document.getElementById('rotation');
const N=48,PI=Math.PI,TAU=2*PI;
const rings=[[-1.22,.12,.13,.01],[-1.15,.42,.40,0],[-1.02,.68,.58,0],[-.81,.79,.67,0],[-.48,.82,.72,0],[-.32,.83,.75,.025],[-.25,.84,.77,.035],[-.12,.84,.78,.045],[.02,.83,.79,.065],[.19,.80,.78,.08],[.39,.73,.72,.08],[.62,.60,.64,.035],[.87,.48,.55,-.01],[.94,.50,.56,-.01]];
const v=[],f=[];
for(const [y,rx,rz,z0] of rings){for(let j=0;j<N;j++){const a=j/N*TAU;const front=Math.max(0,Math.cos(a));const x=Math.sin(a)*rx,z=Math.cos(a)*rz+z0+(y>-.34&&y<.63?.09*front**6:0);v.push([x,y,z])}}
function face(ids,type='steel',phase=0){f.push({ids,type,phase})}
for(let k=0;k<rings.length-1;k++)for(let j=0;j<N;j++){const mid=((j+.5)/N*TAU+PI)%TAU-PI;const next=(j+1)%N;let type='steel';if(k===6&&Math.abs(mid)<1.19)type='slit';else if(k===5||k===7||k===12)type='trim';else if(k>=8&&k<=10&&Math.abs(mid)<.9)type='visor';face([k*N+j,k*N+next,(k+1)*N+next,(k+1)*N+j],type,j+k*3)}
face(Array.from({length:N},(_,i)=>i).reverse(),'steel');face(Array.from({length:N},(_,i)=>(rings.length-1)*N+i),'dark');
const rivets=[];
for(let j=0;j<N;j+=4){let a=j/N*TAU;for(const k of [5,12]){const p=v[k*N+j];rivets.push([p[0]*1.018,p[1],p[2]*1.018,.022])}}
for(let j=-5;j<=5;j+=2){let a=j/N*TAU;for(const k of [9,10]){const p=v[k*N+(j+N)%N];rivets.push([p[0]*1.018,p[1],p[2]*1.018,.024,'vent'])}}
let running=!matchMedia('(prefers-reduced-motion: reduce)').matches,angle=-.42,last=0,raf=0,visible=true;
function renderFallback(){
 if(!g)return;
 const C=Math.cos(angle),S=Math.sin(angle),tilt=-.075,ct=Math.cos(tilt),st=Math.sin(tilt);
 function rotate([x,y,z]){let X=x*C+z*S,Z=-x*S+z*C;return [X,y*ct-Z*st,y*st+Z*ct]}
 function project(p){const q=rotate(p),s=202/(1-q[2]*.12);return {x:270+q[0]*s,y:278+q[1]*s,z:q[2],q}}
 const ps=v.map(project);
 g.clearRect(0,0,540,540);
 let shadow=g.createRadialGradient(270,486,12,270,486,150);shadow.addColorStop(0,'#0008');shadow.addColorStop(1,'#0000');g.save();g.translate(0,350);g.scale(1,.28);g.fillStyle=shadow;g.fillRect(0,0,540,540);g.restore();
 const polys=f.map(o=>({...o,p:o.ids.map(i=>ps[i]),z:o.ids.reduce((sum,i)=>sum+ps[i].z,0)/o.ids.length})).sort((a,b)=>a.z-b.z);
 for(const o of polys){
  const [a,b,c]=o.p.map(p=>p.q),u=b.map((x,i)=>x-a[i]),w=c.map((x,i)=>x-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],len=Math.hypot(...n)||1;let [nx,ny,nz]=n.map(x=>x/len);if(nz<0){nx=-nx;ny=-ny;nz=-nz}
  const light=Math.max(0,nx*-.55+ny*-.42+nz*.72),rim=Math.pow(Math.max(0,nx*.78+nz*.22),8),spec=Math.pow(Math.max(0,nx*-.33+ny*-.27+nz*.9),20);
  const grain=Math.sin(o.phase*91.73)*3;let lum=32+light*102+spec*80+rim*42+grain;
  let rgb=o.type==='slit'?[8,7,6]:o.type==='dark'?[22,20,18]:o.type==='trim'?[lum*1.1+12,lum*.95+7,lum*.70]:[lum*.97,lum*.98,lum*.94];
  if(o.type==='visor')rgb=rgb.map(x=>x*.83+9);
  g.beginPath();o.p.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.fillStyle='rgb('+rgb.map(x=>Math.min(255,Math.max(0,Math.round(x)))).join(',')+')';g.fill();g.strokeStyle=g.fillStyle;g.lineWidth=.75;g.stroke();
 }
 // Small brass rivets and dark ventilation holes projected onto the same rotating surface.
 for(const r of rivets){const [x,y,z,rad,kind]=r,p=project([x,y,z]);if(p.z<.19)continue;const radius=rad*202/(1-p.z*.12);g.beginPath();g.arc(p.x,p.y,radius,0,TAU);g.fillStyle=kind==='vent'?'#151412':'#a18c61';g.fill();if(kind!=='vent'){g.beginPath();g.arc(p.x-radius*.25,p.y-radius*.3,radius*.42,0,TAU);g.fillStyle='#e8d3a5';g.fill()}}
}
let model=null;try{model=createHelmet()}catch{}cv.dataset.renderer=model?'webgl':'canvas';
function render(){if(model){try{model.render(angle);g.clearRect(0,0,540,540);g.drawImage(model.canvas,0,0);return}catch{model=null;cv.dataset.renderer='canvas'}}renderFallback()}
function state(){toggle.textContent=running?'Pause rotation':'Rotate helmet';toggle.setAttribute('aria-pressed',String(!running))}
function frame(now){if(!running||!visible||document.hidden){raf=0;return}if(last)angle+=(Math.min(50,now-last)/1000)*.43;last=now;render();raf=requestAnimationFrame(frame)}
function start(){if(running&&visible&&!document.hidden&&!raf){last=0;raf=requestAnimationFrame(frame)}}
toggle.onclick=()=>{running=!running;state();if(running)start();else{cancelAnimationFrame(raf);raf=0;render()}};
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else start()});
if('IntersectionObserver'in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)start();else{cancelAnimationFrame(raf);raf=0}},{threshold:.05}).observe(cv);
render();state();start();
const portraitImg=document.getElementById('signaturePortrait');
let portraitMode=false;
function portraitState(){portraitImg.hidden=!portraitMode;cv.hidden=portraitMode;toggle.textContent=portraitMode?'View rotating helmet':'Return to signature knight';toggle.setAttribute('aria-pressed',String(!portraitMode));if(portraitMode){running=false;cancelAnimationFrame(raf);raf=0}else{running=!matchMedia('(prefers-reduced-motion: reduce)').matches;render();start()}}
portraitImg.onload=()=>{portraitMode=true;portraitState();document.body.dataset.portrait='ready';toggle.onclick=()=>{portraitMode=!portraitMode;portraitState()}};portraitImg.onerror=()=>{document.body.dataset.portrait='fallback'};portraitImg.src=portrait;
const artwork=[['.entrance',hall],['.forge .station-art',forge],['.valor .station-art',valor],['.bass .station-art',bass],['.lake .station-art',field]];
Promise.all(artwork.map(([selector,src])=>new Promise(resolve=>{const image=new Image();image.onload=()=>{const el=document.querySelector(selector);el.style.setProperty('--scene','url("'+src+'")');el.classList.add('cinematic-art');resolve(true)};image.onerror=()=>resolve(false);image.src=src}))).then(results=>document.body.dataset.art=results.every(Boolean)?'ready':'partial');
