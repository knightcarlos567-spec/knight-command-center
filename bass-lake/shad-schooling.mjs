import {forageProfiles,nearestForageThreat} from './forage-behavior.mjs';
// Deterministic schooling prototype; numerical coefficients require calibration.
export function stepShadSchool(fish,dt,context={}){
 // Illustrative local flocking coefficients in metres and seconds; not calibrated fish biology.
 const {target=null,threat=null,current={x:0,y:0,z:0},isWet=()=>true,natural=false,time=0,profile='legacy',predators=[],clear=()=>true}=context;
 const traits=forageProfiles[profile]??{cohesion:.65,alignment:.7,spacing:.24,cruise:.36,alarmRange:3,escape:1.15,accel:4};
 const vec=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k]));
 if(!Array.isArray(fish)||fish.length>256||!Number.isFinite(dt)||dt<0||dt>.1||!vec(current)||(target!==null&&!vec(target))||(threat!==null&&!vec(threat))||typeof isWet!=='function')throw new RangeError('Invalid school step');
 if(!Number.isFinite(time)||fish.some(f=>!vec(f)||!vec(f.velocity)))throw new RangeError('Invalid fish state');
 const norm=(x,y,z)=>{const d=Math.hypot(x,y,z);return d>1e-9?[x/d,y/d,z/d]:[0,0,0]};
 const limit=(x,y,z,max)=>{const d=Math.hypot(x,y,z),s=d>max?max/d:1;return [x*s,y*s,z*s]};
 return fish.map((f,i)=>{
  if(!dt)return {...f,velocity:{...f.velocity}};
  let cx=0,cy=0,cz=0,ax=0,ay=0,az=0,sx=0,sy=0,sz=0,n=0,neighborAlarm=0;
  for(let j=0;j<fish.length;j++){
   if(j===i)continue;const g=fish[j],dx=g.x-f.x,dy=g.y-f.y,dz=g.z-f.z,d=Math.hypot(dx,dy,dz);
   if(d>1.8)continue;
   if(natural&&d<.70)neighborAlarm=Math.max(neighborAlarm,(g.alarm??0)*(1-d/1.1));
   cx+=dx;cy+=dy;cz+=dz;ax+=g.velocity.x;ay+=g.velocity.y;az+=g.velocity.z;n++;
   if(d<traits.spacing){
    const [ux,uy,uz]=d>1e-9?norm(-dx,-dy,-dz):[i<j?-1:1,0,0],w=1-d/traits.spacing;
    sx+=ux*w;sy+=uy*w;sz+=uz*w;
   }
  }
  let vx=0,vy=0,vz=0;
  if(n){vx=traits.cohesion*cx/n+traits.alignment*(ax/n-f.velocity.x);vy=traits.cohesion*cy/n+traits.alignment*(ay/n-f.velocity.y);vz=traits.cohesion*cz/n+traits.alignment*(az/n-f.velocity.z);}
  vx+=3*sx;vy+=3*sy;vz+=3*sz;
  const priorAlarm=f.alarm??0;
  if(natural&&priorAlarm>.16){vx*=.35;vy*=.35;vz*=.35;}
  const phase=Number.isFinite(f.phase)?f.phase:i*2.39996;
  if(natural){
   // A subtle independent vertical glide and changing propulsion, not random jitter.
   vy+=.075*Math.sin(time*.9+phase);
   const [hx,hy,hz]=norm(f.velocity.x,f.velocity.y,f.velocity.z);
   const cruise=traits.cruise+.10*Math.sin(time*.71+phase)+.035*Math.cos(time*1.4+phase);
   const drive=(cruise-Math.hypot(f.velocity.x,f.velocity.y,f.velocity.z))*.65;
   vx+=hx*drive;vy+=hy*drive;vz+=hz*drive;
  }
  if(target){const [x,y,z]=norm(target.x-f.x,target.y-f.y,target.z-f.z);const pull=natural?.65*(1-Math.min(.95,priorAlarm)): .7;vx+=pull*x;vy+=pull*y;vz+=pull*z;}
  const local=predators.length?nearestForageThreat(f,.0762,predators,traits.alarmRange,clear):threat;
  let alarm=profile==='legacy'?0:Math.max(0,(f.alarm??0)-dt*.48);
  if(natural&&profile!=='legacy')alarm=Math.max(alarm,neighborAlarm*.88);
  if(local){const dx=f.x-local.x,dy=f.y-local.y,dz=f.z-local.z,d=Math.hypot(dx,dy,dz);alarm=Math.max(alarm,Math.max(0,1-d/traits.alarmRange));const [x,y,z]=d>1e-9?norm(dx,dy,dz):[1,0,0];const side=natural?Math.sin(phase)*.50:0;vx+=traits.accel*alarm*(x+side*z);vy+=traits.accel*alarm*(y+(natural?.15*Math.cos(phase):0));vz+=traits.accel*alarm*(z-side*x);}
  // Multiple locally visible predators can compress a school and drive it
  // upward when pressure comes from below. No forced surface or capture.
  if(natural&&profile!=='legacy'&&local&&n>3){
   let below=0,around=0;
   for(const q of predators){if(q.length<.19)continue;const dx=q.x-f.x,dy=q.y-f.y,dz=q.z-f.z,d=Math.hypot(dx,dy,dz);if(d<2.5&&clear(f,q)){around++;if(dy<-.20)below++;}}
   if(around>=3){const squeeze=.95*alarm;vx+=cx/n*squeeze;vy+=cy/n*squeeze;vz+=cz/n*squeeze;if(below>=2&&isWet(f.x,f.y+.18,f.z))vy+=Math.min(.7,.16*below)*alarm;}
  }
  [vx,vy,vz]=limit(vx,vy,vz,traits.accel);
  [vx,vy,vz]=limit(f.velocity.x+vx*dt,f.velocity.y+vy*dt,f.velocity.z+vz*dt,.65+traits.escape*alarm);
  // Current is advection, not part of the animal's self-propelled velocity.
  const next={x:f.x+(vx+current.x)*dt,y:f.y+(vy+current.y)*dt,z:f.z+(vz+current.z)*dt};
  // Test intermediate points to avoid stepping through small solid obstacles.
  const wet=[.25,.5,.75,1].every(t=>isWet(f.x+(next.x-f.x)*t,f.y+(next.y-f.y)*t,f.z+(next.z-f.z)*t));
  if(wet)return {...f,...next,alarm,mode:alarm>.12?'escape':priorAlarm>.03?'regroup':'school',velocity:{x:vx,y:vy,z:vz}};
  if(natural){
   // Search small alternating turns when the forward path is blocked. Every
   // candidate uses the same swept wetness gate; no position snapping.
   const sign=Math.sin(phase)>0?1:-1;
   for(const a of [sign*.7,-sign*.7,sign*1.5,-sign*1.5,Math.PI]){
    const ux=(vx*Math.cos(a)-vz*Math.sin(a))*.65,uz=(vx*Math.sin(a)+vz*Math.cos(a))*.65;
    const q={x:f.x+(ux+current.x)*dt,y:f.y,z:f.z+(uz+current.z)*dt};
    if([.25,.5,.75,1].every(t=>isWet(f.x+(q.x-f.x)*t,f.y,f.z+(q.z-f.z)*t)))return {...f,...q,alarm,mode:alarm>.12?'escape':'school',velocity:{x:ux,y:0,z:uz}};
   }
  }
  return {...f,alarm,mode:alarm>.12?'escape':'school',velocity:{x:0,y:0,z:0}};
 });
}
