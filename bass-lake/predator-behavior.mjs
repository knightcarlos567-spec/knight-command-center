import {edible} from './weather-biology.mjs';
// Illustrative freshwater predator behavior. No population, consumption or
// predation-rate claims. Capture/kill events are deliberately not implemented.
const vec=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k]));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const blend=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const limit=(v,m)=>{const d=Math.hypot(v.x,v.y,v.z),k=d>m?m/d:1;return {x:v.x*k,y:v.y*k,z:v.z*k};};
const zero=()=>({x:0,y:0,z:0});
function safe(a,b,wet){
 const n=Math.max(1,Math.ceil(dist(a,b)/.035));
 for(let i=0;i<=n;i++){const p=blend(a,b,i/n);if(!wet(p.x,p.y,p.z))return false;}
 return true;
}
export function createPredator(species,home,length=.45){
 if(!['largemouth-bass','channel-catfish'].includes(species)||!vec(home)||!Number.isFinite(length)||length<.075||length>(species==='channel-catfish'?1.3:.9))throw RangeError('Invalid predator');
 return {species,home:{...home},position:{...home},velocity:zero(),length,mode:'hold',elapsed:0,clock:0,visits:0};
}
export function stepPredator(state,dt,{wet=()=>true,ground=()=>0,prey=[],patrol=[],strikeFraction=.7,drive=1,feeding=false}={}){
 if(!Number.isFinite(dt)||dt<0||dt>.1||!vec(state.position)||!vec(state.velocity)||!vec(state.home)||!['largemouth-bass','channel-catfish'].includes(state.species))throw RangeError('Invalid predator step');
 if(!dt)return {...state,position:{...state.position},velocity:{...state.velocity}};
 drive=Number.isFinite(drive)?Math.max(0,Math.min(1.4,drive)):1;
 const p=state.position,cat=state.species==='channel-catfish',clock=state.clock+dt;
 let mode=state.mode,elapsed=state.elapsed+dt,visits=state.visits,target=state.home;
 const nearest=prey.filter(q=>vec(q)&&Number.isFinite(q.length)&&edible(state.length,q)&&dist(p,q)<2.4*Math.min(1.4,drive)&&(!cat||q.y-ground(q.x,q.z)<.55)&&safe(p,q,wet)).sort((a,b)=>dist(p,a)-dist(p,b))[0];
 const change=m=>{if(m!==mode){mode=m;elapsed=0;}};
 if(mode==='approach'&&!feeding&&(!nearest||elapsed>4))change('recover');
 if(mode==='recover'&&elapsed>4)change('hold');
 if(mode==='hold'&&(cat||elapsed>(state.length>.65?18:5)))change('patrol');
 if(mode==='hold'&&!cat&&nearest&&dist(p,nearest)<1.6*Math.min(1.4,drive))change('approach');
 if(mode==='patrol'&&!cat&&nearest&&dist(p,nearest)<1.35*Math.min(1.4,drive))change('approach');
 if(mode==='patrol'){
  target=patrol.length?patrol[visits%patrol.length]:state.home;
  if(dist(p,target)<.24&&patrol.length){visits++;target=patrol[visits%patrol.length];}
 }else if(mode==='approach'&&nearest){const d=dist(p,nearest);const lead=.12;const ahead={x:nearest.x+(Number.isFinite(nearest.velocity?.x)?nearest.velocity.x:0)*lead,y:nearest.y+(Number.isFinite(nearest.velocity?.y)?nearest.velocity.y:0)*lead,z:nearest.z+(Number.isFinite(nearest.velocity?.z)?nearest.velocity.z:0)*lead};const gap=dist(p,ahead),k=gap>1e-6?Math.max(0,gap-state.length*.46)/gap:0;target=blend(p,ahead,k);if(!safe(p,target,wet))target=blend(p,nearest,d>0?Math.max(0,d-state.length*.46)/d:0);}
 if(feeding&&!cat){mode='approach';target=p;}
 if(cat)target={...target,y:ground(target.x,target.z)+Math.max(.28,state.length*.46)};
 let delta={x:target.x-p.x,y:target.y-p.y,z:target.z-p.z};
 const speed=(mode==='approach'?Math.min(1.55,.74*drive):mode==='patrol'?(cat?.20:.32*(.45+.55*Math.min(1,drive))):.15)*(state.length>.65?.62:state.length<.1?.55:1);
 let desired=limit({x:delta.x*1.6,y:delta.y*1.6,z:delta.z*1.6},speed);
 let velocity=blend(state.velocity,desired,Math.min(1,dt*2.8));
 let next={x:p.x+velocity.x*dt,y:p.y+velocity.y*dt,z:p.z+velocity.z*dt};
 if(cat){next.y=ground(next.x,next.z)+Math.max(.28,state.length*.46);velocity.y=(next.y-p.y)/dt;}
 if(!safe(p,next,wet)){next={...p};velocity=zero();change('recover');}
 return {...state,position:next,velocity,clock,elapsed,mode,visits};
}
