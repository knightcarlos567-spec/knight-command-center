// Local illustrative feeding patches, distinct from the nutrient-equivalent
// population model. Finite renewable visual food units, not literal biomass.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const diets={shad:['plankton'],shiner:['plankton','insect'],bluegill:['insect','plankton'],crayfish:['detritus','insect','worm'],'common-carp':['worm','detritus','insect'],'rainbow-trout':['insect','plankton','worm']};
export function createFoodField({ground,wet,cover=[],seed=37,world=null}){
 let serial=seed,clock=0,consumed=0,renewed=0;const patches=[],meals={shad:0,shiner:0,bluegill:0,crayfish:0,'common-carp':0,'rainbow-trout':0},lastMeal=new Map();
 const rand=()=>{serial=(Math.imul(serial,1664525)+1013904223)>>>0;return serial/4294967296};
 function add(kind,p,capacity){if(wet(p.x,p.y,p.z))patches.push({...p,id:kind+'-'+patches.length,kind,stock:capacity,capacity})}
 // Pelagic plankton patches at several water-column heights.
 for(let z=3;z>=-30;z-=4)for(const x of [-6,-2,2,6]){
  const px=x+(rand()-.5)*1.4,pz=z+(rand()-.5)*1.2;
  for(const height of [1.7,2.8])add('plankton',{x:px,y:ground(px,pz)+height,z:pz},3);
 }
 // Aquatic nymphs and larvae are associated with submerged vegetation.
 // Do not put them inside solid geometry; try nearby exposed leaf edges.
 for(const c of cover.filter((_,i)=>i%7===0).slice(0,68)){
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=c.x+.18*Math.cos(a),z=c.z+.18*Math.sin(a),y=ground(x,z)+.55;
   if(wet(x,y,z)){add('insect',{x,y,z},2);add('plankton',{x,y:y+.35,z},2);add('detritus',{x,y:ground(x,z)+.42,z},1.5);break}}
 }
 // Bottom food patches represent detritus and attached organic material.
 for(let z=3;z>=-31;z-=3.5)for(const x of [-6,-2,2,6]){
  const px=x+(rand()-.5)*.8,pz=z+(rand()-.5)*.8;
  add('detritus',{x:px,y:ground(px,pz)+.42,z:pz},2.5);
  add('worm',{x:px+.12,y:ground(px+.12,pz)+.38,z:pz},1.5);
 }
 if(world){for(const [x,z,h] of [...world.forageSites(false),...world.forageSites(true)]){const bottom=ground(x,z);for(let j=0;j<4;j++){const px=x+(rand()-.5)*3,pz=z+(rand()-.5)*3,y=Math.min(6.8,ground(px,pz)+h);add('plankton',{x:px,y,z:pz},3);add('detritus',{x:px,y:ground(px,pz)+.42,z:pz},2.5);add('worm',{x:px+.15,y:ground(px+.15,pz)+.38,z:pz},1.5);if(8-bottom<9)add('insect',{x:px,y:ground(px,pz)+.65,z:pz},2)}}}
 const total0=patches.reduce((s,p)=>s+p.stock,0),byId=new Map(patches.map(p=>[p.id,p])),buckets=new Map(),cell=4;
 for(const [i,p] of patches.entries()){const key=Math.floor(p.x/cell)+','+Math.floor(p.z/cell);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push({p,i})}
 function nearby(p,max){if(!Number.isFinite(max)||max>40)return patches;const found=[];for(let x=Math.floor((p.x-max)/cell);x<=Math.floor((p.x+max)/cell);x++)for(let z=Math.floor((p.z-max)/cell);z<=Math.floor((p.z+max)/cell);z++)found.push(...(buckets.get(x+','+z)??[]));return found.sort((a,b)=>a.i-b.i).map(q=>q.p)}
 function target(species,p,max=2.8,clear=()=>true){
  let best=null,score=-Infinity;
  for(const q of nearby(p,max)){if(!diets[species]?.includes(q.kind)||q.stock<.12)continue;const d=species==='crayfish'?Math.hypot(p.x-q.x,p.z-q.z):dist(p,q);if(d>max)continue;const s=q.stock/q.capacity-.25*d+(species==='shiner'&&q.kind==='insect'?.15:0);if(s>score&&clear(p,q)){best=q;score=s}}
  return best?{id:best.id,kind:best.kind,x:best.x,y:best.y,z:best.z}:null;
 }
 function eat(species,id,p,patchId){
  if(!diets[species]||!id||clock-(lastMeal.get(id)??-100)<1.4)return false;
  const q=byId.get(patchId);if(!q||!diets[species].includes(q.kind)||q.stock<.08||(species==='crayfish'?Math.hypot(p.x-q.x,p.z-q.z):dist(p,q))>(q.kind==='plankton'?.24:.16))return false;
  q.stock-=.08;consumed+=.08;meals[species]++;lastMeal.set(id,clock);return true;
 }
 function update(dt,{light=.6,oxygen=6,sample=null}={}){
  if(!Number.isFinite(dt)||dt<0||dt>.25)throw RangeError('Invalid food field step');clock+=dt;
  for(const p of patches){if(p.stock>=p.capacity)continue;const e=sample?.(p.x,p.y,p.z),o=clamp((e?.oxygenMgL??oxygen)/6,0,1),l=e?.relativeLight??light;const gain=Math.min(p.capacity-p.stock,dt*(p.kind==='plankton'?.012+.028*clamp(l,0,1):.018)*o);p.stock+=gain;renewed+=gain}
  if(lastMeal.size>512)for(const [k,t] of lastMeal)if(clock-t>20)lastMeal.delete(k);
 }
 return {target,eat,update,patches:()=>patches.map(p=>({...p})),snapshot:()=>({clock,patchCount:patches.length,planktonPatches:patches.filter(p=>p.kind==='plankton').length,insectPatches:patches.filter(p=>p.kind==='insect').length,wormPatches:patches.filter(p=>p.kind==='worm').length,detritusPatches:patches.filter(p=>p.kind==='detritus').length,stock:patches.reduce((s,p)=>s+p.stock,0),initialStock:total0,consumed,renewed,meals:{...meals},allBounded:patches.every(p=>p.stock>=0&&p.stock<=p.capacity+1e-9),units:'renewable illustrative food units; separate from pooled ecology'})};
}
