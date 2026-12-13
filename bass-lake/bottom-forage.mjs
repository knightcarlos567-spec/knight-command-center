// Qualitative benthic behavior. Distances in metres; authored speed and
// escape timing, not a measured crayfish biomechanics model.
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function stepCrayfish(s,dt,{ground,wet,home,food=null,predators=[],length=.1}){
 const p=s.position,threat=predators.filter(q=>q.length>length*2.5&&distance(q,p)<.85).sort((a,b)=>distance(a,p)-distance(b,p))[0];
 let alarm=Math.max(0,(s.alarm??0)-dt*.85),mode='browse',target=food??home;
 if(threat){alarm=1;mode='tail-flip';const dx=p.x-threat.x,dz=p.z-threat.z,r=Math.hypot(dx,dz)||1;target={x:p.x+dx/r*.48,z:p.z+dz/r*.48};}
 else if(alarm>.15){mode='shelter';target=home;}
 const dx=target.x-p.x,dz=target.z-p.z,r=Math.hypot(dx,dz),speed=mode==='tail-flip'?.65:mode==='shelter'?.17:.085,k=r?Math.min(speed/r,2):0;
 const x=p.x+dx*k*dt,z=p.z+dz*k*dt;
 const base=ground(x,z)+.006,y=mode==='tail-flip'?Math.min(base+.13,Math.max(base,p.y+dt*.35)):Math.max(base,p.y-dt*.45);
 const q={x,y,z};
 const clear=[.25,.5,.75,1].every(a=>wet(p.x+(q.x-p.x)*a,p.y+(q.y-p.y)*a,p.z+(q.z-p.z)*a));
 const position=clear?q:p;
 const velocity=dt>0?{x:(position.x-p.x)/dt,y:(position.y-p.y)/dt,z:(position.z-p.z)/dt}:{x:0,y:0,z:0};
 return {position,velocity,alarm,mode};
}
// Convert a bottom-grounded model origin to its edible body centre.
export function forageCentre(species,p,length){return {x:p.x,y:p.y+(species==='crayfish'?length*.25:0),z:p.z}}
