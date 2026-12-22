import {edible} from './weather-biology.mjs';
import {activityProfiles} from './deepwater-realism.mjs';
// Qualitative visual and short-range motion sensing. Authored parameters,
// not measured largemouth-bass sensory thresholds. No omniscient pursuit.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function createBassAwareness(phase=0){return {targetId:null,cue:'none',stage:'search',seenFor:0,lostFor:0,scanIn:Math.abs(Math.sin(phase))*.13,rest:0,captures:0,lookYaw:null,score:0}}
export function sensePrey(fish,prey,{clear=()=>true,light=.6,clarity=.65,rangeFactor=1}={}){
 const p=fish.position,range=rangeFactor*(.9+fish.length*3.6)*(.35+.65*Math.sqrt(clamp(light,0,1)))*(.5+.5*clamp(clarity,0,1));
 let best=null;
 for(const q of prey){
  if(!q.id||!Number.isFinite(q.length)||!edible(fish.length,q))continue;
  const d=dist(p,q);if(d>Math.max(range,.30+fish.length*.20)||d<.0001)continue;
  const yaw=Math.atan2(q.x-p.x,q.z-p.z),bearing=Math.abs(angle(fish.yaw,yaw));
  const motion=Math.hypot(q.velocity?.x??0,q.velocity?.y??0,q.velocity?.z??0);
  const visual=d<range&&bearing<2.32;
  const pressure=d<.30+fish.length*.20&&motion>.04;
  if(!visual&&!pressure)continue;
  if(!clear(p,q))continue;
  const score=(visual?1:.40)*(1-d/Math.max(range,.5))+.15*clamp(motion,0,1)+.08*(1-bearing/Math.PI)+(q.id===fish.targetId?.18:0);
  if(!best||score>best.score)best={id:q.id,yaw,score,cue:visual?'vision':'near-field-motion',distance:d};
 }
 return best;
}
export function stepBassAwareness(s,dt,fish,prey,{clear,light=.6,clarity=.65,captures=0,hunger=.5,activity='normal'}={}){
 if(!Number.isFinite(dt)||dt<0||dt>.1)throw RangeError('Invalid awareness step');
 const profile=activityProfiles[activity]??activityProfiles.normal;
 const next={...s,scanIn:s.scanIn-dt,rest:Math.max(0,s.rest-dt)};
 if(captures>s.captures){next.rest=(8+Math.min(10,fish.length*12))*profile.rest;next.targetId=null;next.seenFor=0;next.lookYaw=null}
 next.captures=captures;
 if(next.rest>0)return {...next,stage:'digest',cue:'none',targetId:null,score:0};
 if(next.scanIn<=0){
  const interval=.16;next.scanIn=interval;
  const found=sensePrey({...fish,targetId:next.targetId},prey,{clear,light,clarity,rangeFactor:profile.range});
  if(found){
   next.seenFor=next.targetId===found.id?next.seenFor+interval:interval;
   next.targetId=found.id;next.cue=found.cue;next.lookYaw=found.yaw;next.score=found.score;next.lostFor=0;
  }else{next.lostFor+=interval;next.seenFor=0;next.score=0;if(next.lostFor>.48){next.targetId=null;next.lookYaw=null;next.cue='none'}}
 }
 const target=prey.find(p=>p.id===next.targetId);
 if(!target){next.targetId=null;next.lookYaw=null;next.cue='none';next.seenFor=0;next.score=0;}
 const aligned=Number.isFinite(next.lookYaw)&&Math.abs(angle(fish.yaw,next.lookYaw))<.85;
 next.stage=!target?'search':next.lostFor>0?'reacquire':next.seenFor<.32/Math.max(.5,profile.drive)||!aligned||hunger<.18?'track':'pursue';
 return next;
}
