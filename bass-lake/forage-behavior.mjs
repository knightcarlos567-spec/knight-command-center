// Qualitative forage behaviors; species-specific parameters are authored,
// not measured escape speeds or experimentally calibrated feeding rates.
export const forageProfiles=Object.freeze({
 shad:Object.freeze({cohesion:.92,alignment:1.05,spacing:.17,cruise:.38,alarmRange:2.1,escape:1.30,accel:5.2,coverBias:0,food:'plankton'}),
 shiner:Object.freeze({cohesion:.58,alignment:.72,spacing:.23,cruise:.30,alarmRange:1.65,escape:1.12,accel:4.6,coverBias:.75,food:'plankton-and-small-invertebrates'}),
 bluegill:Object.freeze({cohesion:.25,alignment:.30,spacing:.28,cruise:.21,alarmRange:1.45,escape:.95,accel:4.0,coverBias:1,food:'aquatic-invertebrates'})
});
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function nearestForageThreat(p,length,predators,range,clear=()=>true){
 let best=null,d=range;
 for(const q of predators){if(q.length<length*2.5)continue;const x=dist(p,q);if(x<d&&clear(p,q)){best=q;d=x}}
 return best;
}
export function stepCoverFish(p,dt,{home,routeTarget,predators=[],wet,cover=[],length=.0762,ground=()=>0,neighbors=[]}){
 const profile=forageProfiles.bluegill;
 const safe=(a,b)=>[.25,.5,.75,1].every(t=>wet(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t));
 const threat=nearestForageThreat(p,length,predators,profile.alarmRange);
 const alarm=Math.max(0,Math.min(1,(p.alarm??0)+dt*(threat?4:-.65)));
 let target=routeTarget,mode='browse';
 if(threat||alarm>.15){
  const candidates=[home,...cover.filter(c=>Math.hypot(c.x-home.x,c.z-home.z)<1.7).map(c=>({x:c.x,z:c.z,y:ground(c.x,c.z)+.58}))].filter(q=>safe(p,q));
  if(threat)candidates.sort((a,b)=>(dist(b,threat)-.35*dist(p,b))-(dist(a,threat)-.35*dist(p,a)));
  target=candidates[0]??home;mode=threat?'escape':'shelter';
  if(threat&&dist(p,threat)<.65&&dist(p,target)<.20){
   const dx=p.x-threat.x,dz=p.z-threat.z,len=Math.hypot(dx,dz)||1;
   const q={x:p.x+dx/len*.45,y:p.y+.10,z:p.z+dz/len*.45};
   if(safe(p,q))target=q;
  }
 }
 const near=neighbors.filter(q=>q!==p&&dist(p,q)<.65&&dist(p,q)>.001);
 if(mode==='browse'&&near.length){const shift={x:0,y:0,z:0};for(const q of near){const d=dist(p,q),w=d<profile.spacing?-.6:.15;for(const k of ['x','y','z'])shift[k]+=(q[k]-p[k])*w/near.length;}const q={x:target.x+shift.x,y:target.y+shift.y,z:target.z+shift.z};if(safe(p,q))target=q;}
 const gap={x:target.x-p.x,y:target.y-p.y,z:target.z-p.z},d=Math.hypot(gap.x,gap.y,gap.z),max=mode==='escape'?profile.escape:mode==='shelter'?.28:profile.cruise;
 const k=d?Math.min(1.9,max/d):0,old=p.velocity??{x:0,y:0,z:0},blend=Math.min(1,dt*(mode==='escape'?7:3));
 let velocity={x:old.x+(gap.x*k-old.x)*blend,y:old.y+(gap.y*k-old.y)*blend,z:old.z+(gap.z*k-old.z)*blend};
 let next={x:p.x+velocity.x*dt,y:p.y+velocity.y*dt,z:p.z+velocity.z*dt};
 if(!safe(p,next)){next={x:p.x,y:p.y,z:p.z};velocity={x:0,y:0,z:0}}
 return {...next,velocity,alarm,mode};
}
