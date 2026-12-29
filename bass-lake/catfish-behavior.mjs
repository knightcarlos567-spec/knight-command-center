// Channel catfish bottom-search preview. Qualitative references:
// https://www.ncwildlife.gov/species/channel-catfish
// https://mdc.mo.gov/discover-nature/field-guide/channel-catfish
// https://fisheries.tamu.edu/pond-management/species/channel-catfish/
// Numeric thresholds are authored demonstration parameters, not field measurements.
// Food cues are read-only; no predation, scent transport or nutrient removal.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
export function stepCatfish(state,dt,{ground,wet,patrol=[],cues=[],light=.65,tempC=24}){
 if(!Number.isFinite(dt)||dt<0||dt>.1||!Number.isFinite(light)||typeof wet!=='function'||typeof ground!=='function')throw RangeError('Invalid catfish step');
 if(!dt)return {...state,position:{...state.position},velocity:{...state.velocity}};
 const p=state.position,clock=state.clock+dt;
 let mode=state.mode,elapsed=state.elapsed+dt,visits=state.visits;
 const change=m=>{if(m!==mode){mode=m;elapsed=0;}};
 const bottom=(x,z)=>ground(x,z)+Math.max(.28,state.length*.46);
 const clear=(a,b)=>{
  const n=Math.max(1,Math.ceil(dist(a,b)/.035));
  for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=bottom(x,z);if(!wet(x,y,z))return false;}
  return true;
 };
 const cue=cues.filter(q=>q&&[q.x,q.y,q.z].every(Number.isFinite)&&dist(p,q)<1.15&&q.y-ground(q.x,q.z)<.55).map(q=>({x:q.x,y:bottom(q.x,q.z),z:q.z})).filter(q=>clear(p,q)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 const night=1-Math.max(0,Math.min(1,light));
 if(mode==='hold')change('search');
 if(mode==='search'&&cue&&dist(p,cue)<.85)change('investigate');
 if(mode==='investigate'&&(!cue||elapsed>3.8||dist(p,cue)<.18))change('rest');
 if(mode==='search'&&elapsed>14+night*8)change('rest');
 if(mode==='rest'&&elapsed>3+(1-night)*4)change('search');
 let target=patrol.length?patrol[visits%patrol.length]:state.home;
 if(mode==='search'&&dist(p,target)<.18&&patrol.length){visits++;target=patrol[visits%patrol.length];}
 if(mode==='investigate'&&cue)target=cue;
 if(mode==='rest')target=p;
 const thermal=Math.max(.15,Math.min(1.15,Math.pow(2,(tempC-24)/10)));const speed=(mode==='rest'?0:mode==='investigate'?.15:.16+.08*night)*thermal;
 const dx=target.x-p.x,dz=target.z-p.z,len=Math.hypot(dx,dz),scale=len>1e-8?Math.min(speed,len*1.3)/len:0;
 const f=Math.min(1,dt*3.2);
 let vx=state.velocity.x+(dx*scale-state.velocity.x)*f,vz=state.velocity.z+(dz*scale-state.velocity.z)*f;
 let next={x:p.x+vx*dt,z:p.z+vz*dt};next.y=bottom(next.x,next.z);
 if(!clear(p,next)){next={...p};vx=0;vz=0;visits++;change('search');}
 return {...state,position:next,velocity:{x:vx,y:(next.y-p.y)/dt,z:vz},mode,clock,elapsed,visits,bottomCue:mode==='investigate'&&cue?{x:cue.x,y:cue.y,z:cue.z}:null};
}
