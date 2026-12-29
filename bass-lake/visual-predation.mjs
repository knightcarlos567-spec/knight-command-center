import {edible} from './weather-biology.mjs';
import {mealEnergy} from './fish-metabolism.mjs';
// Slow-motion illustrative ram/suction sequence, not measured biomechanics.
// A successful strike uses the real prey entity, actual head alignment and
// collision-checked draw. The same mouth envelope drives the visual model.
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const forward=p=>{const pitch=Number.isFinite(p.pitch)?p.pitch:0;return {x:Math.sin(p.yaw)*Math.cos(pitch),y:-Math.sin(pitch),z:Math.cos(p.yaw)*Math.cos(pitch)}};
export function mouthPosition(p,pose={gape:0,protrusion:0}){
 const f=forward(p),reach=p.length*(.48+.035*(pose.protrusion??0)),drop=p.length*.027*(pose.gape??0);
 return {x:p.x+f.x*reach,y:p.y+f.y*reach-drop,z:p.z+f.z*reach};
}
function aligned(p,q,min=.35){const f=forward(p),dx=q.x-p.x,dy=q.y-p.y,dz=q.z-p.z,d=Math.hypot(dx,dy,dz);return d>0&&(dx*f.x+dy*f.y+dz*f.z)/d>=min}
export function feedingEnvelope(stage,elapsed,length=.45){
 const size=Math.max(.85,Math.min(1.25,Math.pow(length/.45,.22)));
 const t=elapsed/size;
 if(stage==='aim')return {stage,gape:.09*ease(t/.10),flare:.12,throat:.05,protrusion:.10*ease(t/.10)};
 if(stage==='suction'){
  const open=ease(t/.105),gape=.09+.91*open*(1-.30*ease((t-.18)/.18));
  return {stage,gape,flare:ease((t-.025)/.13),throat:.9*ease((t-.015)/.12),protrusion:.15+.85*open};
 }
 if(stage==='swallow')return {stage,gape:.55*(1-ease(t/.21)),flare:.80*(1-ease(t/.36)),throat:.78*Math.sin(Math.PI*clamp(t/.42)),protrusion:.55*(1-ease(t/.16))};
 if(stage==='miss')return {stage,gape:.45*(1-ease(t/.20)),flare:.45*(1-ease(t/.23)),throat:.20*(1-ease(t/.20)),protrusion:.3*(1-ease(t/.16))};
 return {stage,gape:0,flare:0,throat:0,protrusion:0};
}
export function createVisualPredation({getActivity=()=> 'normal'}={}){
 const cooldown=new Map(),active=new Map(),events=[],byPredator=new Map(),mealLedger=new Map();
 let clock=0,total=0,attempts=0,misses=0;
 function fail(s){if(s.stage==='miss')return;s.stage='miss';s.since=clock;misses++}
 function pose(key){const s=active.get(key);return s?{...feedingEnvelope(s.stage,clock-s.since,s.length),targetId:s.stage==='aim'||s.stage==='suction'?s.prey:null}:feedingEnvelope('idle',0)}
 function step(dt,predators,prey,capture,clear,pull=()=>false){
  if(!Number.isFinite(dt)||dt<0||dt>.25)throw RangeError('Invalid visual interaction step');
  clock+=dt;
  const available=new Map(prey.map(p=>[p.id,p])),reserved=new Set([...active.values()].filter(s=>s.stage==='aim'||s.stage==='suction').map(s=>s.prey));
  const predByKey=new Map(predators.map(p=>[p.key,p]));
  for(const [key,s] of active){
   const elapsed=clock-s.since;
   if(s.stage==='swallow'||s.stage==='miss'){
    if(elapsed>=(s.stage==='swallow'?.52:.28)){active.delete(key);cooldown.set(key,clock+(s.stage==='swallow'?({inactive:18,normal:12,active:9,aggressive:6,frenzy:4}[getActivity()]??12):2))}
    continue;
   }
   const p=predByKey.get(key),q=available.get(s.prey);
   if(!p||!q||!Number.isFinite(p.yaw)||!aligned(p,q,.20)){fail(s);reserved.delete(s.prey);continue}
   const mouth=mouthPosition(p,pose(key)),d=dist(mouth,q);
   if(d>Math.max(.075,p.length*.34)||!clear(mouth,q)){fail(s);reserved.delete(s.prey);continue}
   if(s.stage==='aim'){
    if(elapsed>=.13){s.stage='suction';s.since=clock}
    continue;
   }
   if(elapsed>.50){fail(s);reserved.delete(s.prey);continue}
   const shape=pose(key);
   // Capture only near the actual oral opening and after sufficient expansion.
   if(d<=Math.max(.024,p.length*.075)&&shape.gape>=.46&&elapsed>=.08&&capture(q.id)){
    available.delete(q.id);reserved.delete(q.id);s.stage='swallow';s.since=clock;total++;byPredator.set(key,(byPredator.get(key)??0)+1);
    const meal=mealEnergy(q.length,p.length,q.species);mealLedger.set(key,(mealLedger.get(key)??0)+meal);
    events.push({time:clock,predator:key,mealEnergy:meal,prey:q.id,preySpecies:q.species??'unknown',length:q.length,position:{x:q.x,y:q.y,z:q.z},sequence:'aim-suction-swallow'});
    if(events.length>40)events.shift();
   }else if(shape.gape>.20){
    // Strongest inflow occurs during expansion; distance and size limit pull.
    const speed=p.length*(.7+2.7*shape.gape)*Math.max(.2,1-d/Math.max(.1,p.length*.4));
    pull(q.id,mouth,Math.min(d,dt*speed),dt);
   }
  }
  for(const p of predators){
   if(getActivity()==='inactive'||p.species!=='largemouth-bass'||p.huntAllowed===false||p.mode!=='approach'||p.length<.18||!Number.isFinite(p.yaw)||active.has(p.key)||clock<(cooldown.get(p.key)??0))continue;
   const mouth=mouthPosition(p);let best=null,range=Math.max(.055,p.length*.24);
   for(const q of available.values()){
    if(q.id===p.key||reserved.has(q.id)||!edible(p.length,q)||!aligned(p,q,.55))continue;
    if(p.targetId&&q.id!==p.targetId)continue;
    const d=dist(mouth,q);if(d>range||!clear(mouth,q))continue;best=q;range=d;
   }
   if(best){active.set(p.key,{prey:best.id,stage:'aim',since:clock,length:p.length});reserved.add(best.id);attempts++}
  }
 }
 return {step,pose,counts:()=>Object.fromEntries(byPredator),mealEnergy:()=>Object.fromEntries(mealLedger),captureCount:()=>total,snapshot:()=>({clock,captures:total,attempts,misses,capturesByPredator:Object.fromEntries(byPredator),mealEnergyByPredator:Object.fromEntries(mealLedger),active:[...active.keys()].map(key=>({key,...pose(key)})),recentEvents:events.map(e=>({...e})),feedingDetail:'mouth-aligned, phased jaw/gill/throat expansion, suction, swallow and missed-strike closure'})};
}
