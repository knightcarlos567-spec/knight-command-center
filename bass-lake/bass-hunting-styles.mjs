import {edible} from './weather-biology.mjs';
// Authored demonstration of opportunistic loose aggregation, not a claim of
// cooperative hunting or a calibrated natural density. Positions are in metres.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const zero=()=>({x:0,y:0,z:0});
const limit=(v,max)=>{const d=Math.hypot(v.x,v.y,v.z),k=d>max?max/d:1;return {x:v.x*k,y:v.y*k,z:v.z*k}};
export function swept(a,b,wet){const n=Math.max(1,Math.ceil(dist(a,b)/.06));for(let i=1;i<=n;i++){const p=mix(a,b,i/n);if(!wet(p.x,p.y,p.z))return false}return true}
export function wolfSpecs(){
 return Array.from({length:20},(_,i)=>({id:'wolf',key:'wolf-'+i,species:'largemouth-bass',inches:15.5+(i%6)*.38,length:(15.5+(i%6)*.38)*.0254,weightLb:2+(i%6)*.2,body:1+.035*(i%4),height:2.7,period:65,radius:2,phase:i*2.39996,huntingStyle:'roaming-pack'}));
}
export function planWolfPack(ground,wetFor){
 const specs=wolfSpecs();
 // A wide loop through the deeper portions and outside weed lines.
 const sites=[[-8,-12],[-7,-23],[0,-30],[8,-25],[9,-15],[5,-10],[0,-13]];
 for(const lift of [0,.55,1.1,1.65]){
  const route=sites.map(([x,z])=>({x,z,y:ground(x,z)+2.7+lift}));
  for(let start=0;start<route.length;start++){
   const a=route[start],b=route[(start+1)%route.length],heading=Math.atan2(b.x-a.x,b.z-a.z),result=[];
   for(const r of specs){
    const i=result.length,angle=i*2.39996,rad=.43*Math.sqrt(i+1),dx=rad*Math.cos(angle),dz=rad*Math.sin(angle);
    let pos=null;
    for(const dy of [0,.35,-.35,.7,-.7,1.05]){
     const p={x:a.x+dx,y:a.y+.22*Math.sin(angle)+dy,z:a.z+dz};
     if(wetFor(r,p)&&result.every(q=>dist(q.position,p)>.34)){pos=p;break}
    }
    if(!pos)break;
    result.push({...r,x:pos.x,z:pos.z,height:pos.y-ground(pos.x,pos.z),position:pos,heading});
   }
   if(result.length===20)return {route,start,members:result};
  }
 }
 throw Error('No safe start for 20 roaming bass');
}
export function chooseAmbush(r,start,cover,ground,wet){
 const candidates=[];
 for(const c of cover){
  if(Math.hypot(c.x-r.x,c.z-r.z)>r.radius+1.4)continue;
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4,offset=.46+r.length*.4,x=c.x+Math.cos(a)*offset,z=c.z+Math.sin(a)*offset;
   if(Math.hypot(x-r.x,z-r.z)>r.radius+.25)continue;
   const p={x,y:ground(x,z)+Math.max(.35,Math.min(1.15,(c.height??.7)*.68)),z};
   if(wet(p.x,p.y,p.z)&&swept(start,p,wet))candidates.push({...p,coverKind:c.kind??'weeds',cost:dist(start,p)});
  }
 }
 candidates.sort((a,b)=>a.cost-b.cost);
 return candidates[0]??{...start,coverKind:'open-water-fallback'};
}
// Intercept a short distance ahead of moving prey. The body center stops
// short of prey so the mouth, rather than the torso, performs the strike.
export function interceptCenter(p,q,length,lead=.18){
 const vx=q.velocity?.x??0,vy=q.velocity?.y??0,vz=q.velocity?.z??0;
 const x=q.x+vx*lead,y=q.y+vy*lead,z=q.z+vz*lead;
 const dx=x-p.x,dy=y-p.y,dz=z-p.z,d=Math.hypot(dx,dy,dz),k=d>1e-6?Math.max(0,d-length*.48)/d:0;
 return {x:p.x+dx*k,y:p.y+dy*k,z:p.z+dz*k};
}
// Limit simultaneous pursuit of the same prey, favor closer predators.
// This is an individual opportunity model, not deliberate team tactics.
export function allocatePursuits(members,preyFor,maxPerPrey=2,maxHunters=7){
 const offers=members.flatMap(f=>(preyFor(f.key)??[]).filter(q=>q.id).map(q=>({key:f.key,q,d:dist(f.position,q)}))).sort((a,b)=>a.d-b.d||a.key.localeCompare(b.key));
 const used=new Map(),assigned=new Map();
 for(const o of offers){if(assigned.size>=maxHunters)break;if(assigned.has(o.key)||(used.get(o.q.id)??0)>=maxPerPrey)continue;assigned.set(o.key,o.q);used.set(o.q.id,(used.get(o.q.id)??0)+1)}
 return assigned;
}
export function stepAmbush(state,dt,{wet,home,prey=[],feeding=false,drive=1}){
 const p=state.position;let mode=state.mode,elapsed=state.elapsed+dt,velocity=state.velocity,target=home;
 const nearest=prey.filter(q=>edible(state.length,q)&&dist(q,home)<2.0*Math.min(1.45,drive)&&dist(q,p)<1.7*Math.min(1.5,drive)&&swept(p,q,wet)).sort((a,b)=>dist(a,p)-dist(b,p))[0];
 if(feeding){mode='approach';target=p;}
 else if(mode==='recover'&&(elapsed<2.0||dist(p,home)>.4)){target=home;}
 else if(nearest&&(mode==='hold'||mode==='approach'||dist(p,home)<.4)){
  if(mode!=='approach'){mode='approach';elapsed=0}
  const intercept=interceptCenter(p,nearest,state.length,.12);target=swept(p,intercept,wet)?intercept:nearest;
  if(elapsed>3.4){mode='recover';elapsed=0;target=home}
 }else{mode=dist(p,home)<.12?'hold':'recover';if(mode!==state.mode)elapsed=0;}
 const gap={x:target.x-p.x,y:target.y-p.y,z:target.z-p.z};
 const speed=mode==='approach'?Math.min(1.65,state.length*2.1*drive):mode==='hold'?.08:.34;
 const desired=limit({x:gap.x*2.7,y:gap.y*2.7,z:gap.z*2.7},speed);
 velocity=mix(velocity,desired,Math.min(1,dt*(mode==='approach'?6:3)));
 let next={x:p.x+velocity.x*dt,y:p.y+velocity.y*dt,z:p.z+velocity.z*dt};
 if(!swept(p,next,wet)){next=p;velocity=zero();mode='recover';elapsed=0}
 return {...state,position:next,velocity,mode,elapsed,clock:state.clock+dt};
}
export function stepWolfPack(members,route,index,dt,{wet,prey=[],time=0,feeding=()=>false,preyFor=null}){
 if(!members.length)return {index,members:[]};
 const c=members.reduce((a,f)=>({x:a.x+f.position.x/members.length,y:a.y+f.position.y/members.length,z:a.z+f.position.z/members.length}),zero());
 if(dist(c,route[index])<1.8)index=(index+1)%route.length;
 const dest=route[index],heading=Math.atan2(dest.x-c.x,dest.z-c.z);
 const nearby=prey.filter(q=>q.length<.17&&dist(q,c)<4.5);
 const assigned=preyFor?allocatePursuits(members,preyFor):null;
 // Hypothesis: independently pursuing fish converge on a dense nearby school.
 // Non-hunting members press its perimeter from below, not a scripted kill.
 const forage=nearby.filter(q=>q.species!=='largemouth-bass'&&q.species!=='crayfish');
 const center=forage.length>=18?forage.reduce((a,q)=>({x:a.x+q.x/forage.length,y:a.y+q.y/forage.length,z:a.z+q.z/forage.length}),zero()):null;
 const cluster=center?forage.filter(q=>dist(q,center)<2.5):[];
 const ball=cluster.length>=18?center:null;
 const result=members.map((f,i)=>{
  const p=f.position,angle=i*2.39996+time*.032,rad=.45*Math.sqrt(i+1);
  const offset={x:Math.cos(angle)*rad,y:.22*Math.sin(angle*2),z:Math.sin(angle)*rad};
  const target={x:dest.x+offset.x,y:dest.y+offset.y,z:dest.z+offset.z};
  let mode='patrol',q=target;
  const hunt=(Math.sin(time*.29+i*1.83)>.02);
  const drive=Math.max(.12,Math.min(1.9,f.drive??1));
  const cruise=(.48+.11*Math.sin(time*.9+i*2.39996)+.035*Math.cos(time*.41+i))*(.45+.55*Math.min(1,drive));
  const nearest=(preyFor||hunt)?(assigned?(assigned.has(f.key)?[assigned.get(f.key)]:[]):nearby).filter(q=>edible(f.length,q)&&dist(p,q)<2.6*Math.min(1.4,drive)&&swept(p,q,(x,y,z)=>wet(f,x,y,z))).sort((a,b)=>dist(a,p)-dist(b,p))[0]:null;
  if(feeding(f.key)){mode='approach';q=p}else if(nearest){mode='approach';const intercept=interceptCenter(p,nearest,f.length);q=swept(p,intercept,(x,y,z)=>wet(f,x,y,z))?intercept:nearest}
  else if(ball&&drive>.45&&f.huntAllowed!==false&&i%3!==0){const a=i*2.39996;q={x:ball.x+Math.cos(a)*1.3,y:Math.max(p.y-.6,ball.y-.65),z:ball.z+Math.sin(a)*1.3};if(!swept(p,q,(x,y,z)=>wet(f,x,y,z)))q=target;else mode='pressure';}
  else if(f.mode==='approach'||f.mode==='regroup'){mode=dist(p,c)>2.6?'regroup':'patrol';if(mode==='regroup')q={x:c.x+offset.x,y:c.y+offset.y,z:c.z+offset.z}}
  let desired=limit({x:(q.x-p.x)*1.5,y:(q.y-p.y)*1.5,z:(q.z-p.z)*1.5},mode==='approach'?Math.min(1.8,1.05*drive):mode==='regroup'?.72:cruise);
  for(const g of members){if(g.key===f.key)continue;const d=dist(p,g.position);if(d<.65&&d>.0001){const k=(.65-d)/d*1.8;desired.x+=(p.x-g.position.x)*k;desired.y+=(p.y-g.position.y)*k;desired.z+=(p.z-g.position.z)*k}}
  desired=limit(desired,mode==='approach'?Math.min(1.9,1.15*drive):mode==='regroup'?.78:cruise+.10);
  let velocity=mix(f.velocity,desired,Math.min(1,dt*4)),next={x:p.x+velocity.x*dt,y:p.y+velocity.y*dt,z:p.z+velocity.z*dt};
  const safe=(a,b)=>swept(a,b,(x,y,z)=>wet(f,x,y,z));
  if(!safe(p,next)){
   let found=false;for(const a of [.75,-.75,1.5,-1.5,Math.PI]){const vx=velocity.x*Math.cos(a)-velocity.z*Math.sin(a),vz=velocity.x*Math.sin(a)+velocity.z*Math.cos(a),v={x:vx*.65,y:.10,z:vz*.65},n={x:p.x+v.x*dt,y:p.y+v.y*dt,z:p.z+v.z*dt};if(safe(p,n)){velocity=v;next=n;found=true;break}}
   if(!found){velocity=zero();next=p}
  }
  return {...f,position:next,velocity,mode,heading,preyId:mode==='approach'?nearest?.id??null:null};
 });
 return {index,members:result};
}

// A larger bass may displace a smaller one at close range. This is a
// scenario rule, not a guarantee of universal territorial dominance.
export function yieldToLargeBass(position,length,dominant,dt,wet){
 if(!dominant||dominant.length<length*1.3||dt<=0)return null;
 const dx=position.x-dominant.x,dy=position.y-dominant.y,dz=position.z-dominant.z,d=Math.hypot(dx,dy,dz);
 if(d>1.6||d<1e-6)return null;
 const velocity={x:dx/d*.44,y:dy/d*.44,z:dz/d*.44},next={x:position.x+velocity.x*dt,y:position.y+velocity.y*dt,z:position.z+velocity.z*dt};
 return swept(position,next,wet)?{position:next,velocity,mode:'yield-cover'}:null;
}
