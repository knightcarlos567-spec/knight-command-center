// Observer-only tracking: never modifies fish, feeding, or simulation time.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function clearTrackLine(a,b,wet,step=.12){
 const n=Math.max(1,Math.ceil(dist(a,b)/step));
 for(let i=0;i<=n;i++){const q=mix(a,b,i/n);if(!wet(q.x,q.y,q.z))return false}return true;
}
export function trackingView(target,previous,{wet,ground,ceiling,dt=.05,initial=false}){
 const t={x:target.x,y:target.y,z:target.z},length=target.length;
 const base=Math.max(.65,length*2.7);
 const bearing=previous?Math.atan2(previous.x-t.x,previous.z-t.z):target.yaw+Math.PI/2;
 const preferred=initial?target.yaw+Math.PI/2:bearing;
 const candidates=[];
 for(const d of [base,Math.max(.85,length*3.7),Math.max(.42,length*1.7),Math.max(.36,length*1.25)]){
  for(const offset of [0,.40,-.40,.80,-.80,1.35,-1.35,Math.PI]){
   const a=preferred+offset,x=t.x+Math.sin(a)*d,z=t.z+Math.cos(a)*d;
   const y=Math.min(ceiling-.025,Math.max(t.y+d*.16,ground(x,z)+.30));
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
 return {
  start(id){key=id;frames=0;target=null;visible=false;obstructed=false;reason='tracking';},
  stop(why='manual'){key=null;target=null;visible=false;obstructed=false;reason=why;},
  key:()=>key,
  update(dt,lookup,position,context){
   if(!key)return null;
   const p=lookup(key);if(!p){this.stop('fish unavailable');return null}
   const view=trackingView(p,position,{...context,dt});target={x:p.x,y:p.y,z:p.z};frames++;
   visible=!!view?.visible;obstructed=!!view?.obstructed;
   return view?{...view,target}:null;
  },
  metrics:()=>({key,active:!!key,frames,visible,obstructed,target,reason})
 };
}
