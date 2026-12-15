// Observer-only tracking: never modifies fish, feeding, or simulation time.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function clearTrackLine(a,b,wet,step=.12){
 const n=Math.max(1,Math.ceil(dist(a,b)/step));
 for(let i=0;i<=n;i++){const q=mix(a,b,i/n);if(!wet(q.x,q.y,q.z))return false}return true;
}
export const followDistances=Object.freeze([.58,.78,1,1.35,1.8]);
export function trackingView(target,previous,{wet,ground,ceiling,dt=.05,initial=false,pack=false,distanceScale=1,face=false}){
 const scale=Number.isFinite(distanceScale)?Math.max(.58,Math.min(1.8,distanceScale)):1;
 const t={x:target.x,y:target.y,z:target.z},length=target.length;
 const standard=pack?Math.max(1.8,length*5.2):Math.max(.65,length*2.7);
 const base=Math.max(length*1.25,.36,standard*scale);
 const bearing=previous?Math.atan2(previous.x-t.x,previous.z-t.z):target.yaw+Math.PI/2;
 const rear=target.yaw+Math.PI-.28;
 const front=target.yaw+.72;const preferred=face?(initial?front:bearing+wrap(front-bearing)*Math.min(1,dt*2.5)):pack?(initial?rear:bearing+wrap(rear-bearing)*Math.min(1,dt*2.5)):initial?target.yaw+Math.PI/2:bearing;
 const candidates=[];
 for(const d of (pack?[base,base*1.35,Math.max(length*1.25,base*.72),Math.max(length*1.25,base*.48)]:[base,Math.max(base*1.35,.50),Math.max(.36,length*1.25,base*.72),Math.max(.36,length*1.25,base*.48)])){
  for(const offset of [0,.40,-.40,.80,-.80,1.35,-1.35,Math.PI]){
   const a=preferred+offset,x=t.x+Math.sin(a)*d,z=t.z+Math.cos(a)*d;
   const y=Math.min(ceiling-.025,Math.max(t.y+d*(pack?.30:.16),ground(x,z)+.30));
   const p={x,y,z};
   if(!clearTrackLine(p,t,wet))continue;
   if(!initial&&previous&&!clearTrackLine(previous,p,wet))continue;
   candidates.push({p,cost:Math.abs(wrap(a-preferred))*.65+Math.abs(d-base)*.8+(previous&&!initial?dist(p,previous)*.32:0)});
   if(d===base&&offset===0)break;
  }
  if(candidates.length&&candidates[0].cost<.6)break;
 }
 candidates.sort((a,b)=>a.cost-b.cost);
 const desired=candidates[0]?.p;
 if(!desired)return previous?{position:{...previous},visible:clearTrackLine(previous,t,wet),obstructed:true}:null;
 let position=desired;
 if(previous&&!initial){
  // Maintain framing while the fish turns; avoid snapping around its changing yaw.
  const f=1-Math.exp(-Math.min(.20,Math.max(0,dt))*7.5);
  const smoothed=mix(previous,desired,f);
  if(clearTrackLine(previous,smoothed,wet)&&clearTrackLine(smoothed,t,wet))position=smoothed;
  else if(clearTrackLine(previous,t,wet))position={...previous};
 }
 return {position,visible:clearTrackLine(position,t,wet),obstructed:false};
}
export function createFishFollow(){
 let key=null,frames=0,visible=false,obstructed=false,target=null,reason='manual';
 const settings={bertha:2,pack:2};const mode=()=>key?.startsWith('wolf-')?'pack':'bertha';
 return {
  start(id){key=id;frames=0;target=null;visible=false;obstructed=false;reason='tracking';},
  stop(why='manual'){key=null;target=null;visible=false;obstructed=false;reason=why;},
  key:()=>key,
  distanceIndex:(kind=mode())=>settings[kind]??2,
  distanceScale:(kind=mode())=>followDistances[settings[kind]??2],
  adjustDistance(delta){if(!key||!Number.isFinite(delta))return false;const kind=mode(),old=settings[kind];settings[kind]=Math.max(0,Math.min(followDistances.length-1,old+Math.sign(delta)));return old!==settings[kind]},
  update(dt,lookup,position,context){
   if(!key)return null;
   const p=lookup(key);if(!p){this.stop('fish unavailable');return null}
   const view=trackingView(p,position,{...context,dt,distanceScale:context.face?Math.min(.78,followDistances[settings[mode()]]):followDistances[settings[mode()]]});target={x:p.x,y:p.y,z:p.z};frames++;
   visible=!!view?.visible;obstructed=!!view?.obstructed;
   return view?{...view,target}:null;
  },
  metrics:()=>({key,active:!!key,frames,visible,obstructed,target,reason,distanceIndex:settings[mode()],distanceScale:followDistances[settings[mode()]]})
 };
}

// Choose a middle-ranked fish along the pack's average direction, then favor
// proximity to the group centroid. Lock the individual identity until released.
export function middlePackCandidates(members){
 if(!members.length)return [];
 const c=members.reduce((v,p)=>({x:v.x+p.x/members.length,y:v.y+p.y/members.length,z:v.z+p.z/members.length}),{x:0,y:0,z:0});
 let dx=0,dz=0;for(const p of members){dx+=Math.sin(p.yaw);dz+=Math.cos(p.yaw)}
 if(Math.hypot(dx,dz)<.01){dx=Math.sin(members[0].yaw);dz=Math.cos(members[0].yaw)}
 const n=Math.hypot(dx,dz);dx/=n;dz/=n;
 const sorted=[...members].sort((a,b)=>((a.x-b.x)*dx+(a.z-b.z)*dz)||a.key.localeCompare(b.key));
 const middle=(sorted.length-1)/2;
 return sorted.map((p,i)=>({p,cost:Math.abs(i-middle)*1.2+dist(p,c)*.35})).sort((a,b)=>a.cost-b.cost).map(v=>v.p);
}
export function packLookTarget(target,members,eye){
 const heading={x:Math.sin(target.yaw),z:Math.cos(target.yaw)};
 const ahead=members.filter(p=>p.key!==target.key&&dist(p,target)<5&&((p.x-target.x)*heading.x+(p.z-target.z)*heading.z)>.25);
 // A short look-ahead includes the leaders without losing the anchor fish.
 const lead=ahead.length?Math.min(.85,ahead.reduce((s,p)=>s+(p.x-target.x)*heading.x+(p.z-target.z)*heading.z,0)/ahead.length*.38):.28;
 const d=Math.max(.25,dist(eye,target)),offset=Math.min(lead,d*.30);
 return {x:target.x+heading.x*offset,y:target.y+.04,z:target.z+heading.z*offset};
}
