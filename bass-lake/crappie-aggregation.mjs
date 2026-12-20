// Loose cover-associated crappie aggregations, not a measured biological model.
// NJ Fish & Wildlife: https://dep.nj.gov/njfw/fishing/freshwater/black-crappie/
// SC DNR: https://dnr.sc.gov/fish/species/blackcrappie.html
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const limit=(v,max)=>{const k=Math.min(1,max/Math.max(1e-9,Math.hypot(v.x,v.y,v.z)));return {x:v.x*k,y:v.y*k,z:v.z*k};};
export function stepCrappieGroup(fish,dt,{time=0,wet=()=>true,predators=[]}={}){
 if(!Number.isFinite(dt)||dt<0||dt>.1||!Number.isFinite(time))throw RangeError('Invalid crappie step');
 return fish.map((f,i)=>{
  const p=f.position,h=f.home,phase=f.phase??i*2.39996;
  const anchor={x:h.x+.22*Math.sin(time*.19+phase),y:h.y+.09*Math.sin(time*.27+phase),z:h.z+.22*Math.cos(time*.19+phase)};
  let a={x:(anchor.x-p.x)*.85,y:(anchor.y-p.y)*.85,z:(anchor.z-p.z)*.85};
  for(const g of fish){
   if(g===f)continue;
   const d=dist(p,g.position),minimum=(f.length+g.length)*.60;
   // Loose aggregation: weak local alignment outside the personal-space zone.
   if(d>=minimum&&d<.65){const w=.12*(1-d/.65);a.x+=(g.velocity.x-f.velocity.x)*w;a.y+=(g.velocity.y-f.velocity.y)*w;a.z+=(g.velocity.z-f.velocity.z)*w;}
   if(d<minimum){const q=Math.max(.01,d),w=.55*(1-d/minimum);if(d<1e-6){const sign=fish.indexOf(g)>i?1:-1;a.x+=sign*w;}else{a.x+=(p.x-g.position.x)/q*w;a.y+=(p.y-g.position.y)/q*w;a.z+=(p.z-g.position.z)/q*w;}}
  }
  let fleeing=false;
  for(const predator of predators){if(!Number.isFinite(predator.length)||predator.length<f.length*2.5||predator.huntAllowed===false)continue;const d=dist(p,predator);if(d>.001&&d<.85){const w=.85*(1-d/.85)/d;a.x+=(p.x-predator.x)*w;a.y+=(p.y-predator.y)*w;a.z+=(p.z-predator.z)*w;fleeing=true;}}
  const cap=fleeing?.30:.18;
  const desired=limit(a,cap),v=limit({x:f.velocity.x+(desired.x-f.velocity.x)*dt*2.5,y:f.velocity.y+(desired.y-f.velocity.y)*dt*2.5,z:f.velocity.z+(desired.z-f.velocity.z)*dt*2.5},cap);
  const next={x:p.x+v.x*dt,y:p.y+v.y*dt,z:p.z+v.z*dt};
  const safe=dist(next,h)<.85&&[.25,.5,.75,1].every(t=>wet(f.key,p.x+(next.x-p.x)*t,p.y+(next.y-p.y)*t,p.z+(next.z-p.z)*t));
  return {...f,position:safe?next:{...p},velocity:safe?v:{x:0,y:0,z:0}};
 });
}
// Restrict the rare trophy fish to its authored private territory, including
// its entire proposed movement. No position snapping or prey consumption.
export function boundTrophyStep(previous,next,territory,radius=1.8){
 if(Math.hypot(next.position.x-territory.x,next.position.z-territory.z)<=radius)return next;
 return {...previous,clock:next.clock,elapsed:0,mode:'recover',velocity:{x:0,y:0,z:0}};
}
