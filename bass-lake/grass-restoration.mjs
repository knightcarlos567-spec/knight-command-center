// Additive Phase 2 vegetation; no changes to original seeded layout.
// Generic habitat, not a surveyed lake or species distribution.
export function augmentGrass(layout,ground,gravel,blocked=()=>false,seed=71941){
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const range=(a,b)=>a+(b-a)*rand(),grass=[...layout.grass],added=[],cells=new Map(),cell=.15;
 const key=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);
 const insert=p=>{const k=key(p.x,p.z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)};
 grass.forEach(insert);
 const near=(x,z,r)=>{const ix=Math.floor(x/cell),iz=Math.floor(z/cell);for(let a=ix-2;a<=ix+2;a++)for(let b=iz-2;b<=iz+2;b++)if(cells.get(a+':'+b)?.some(p=>Math.hypot(x-p.x,z-p.z)<r))return true;return false};
 // Denser banks, irregular cover edges, and a clear meandering central swim lane.
 const beds=[[-2.5,3.1,1.45,1.3,130],[2.5,2.3,1.5,1.5,135],[-3.6,-.5,2,1.65,170],[3.6,-2,2.05,1.75,170],[-3.4,-5,2.1,1.9,155],[3.7,-7,2.2,2,155],[-5,-10,2.7,2.1,135],[5.5,-13,2.8,2.3,135],[-8,-19,3,2.6,100],[8,-24,3,2.6,100]];
 for(const [cx,cz,rx,rz,target] of beds){
  const phase=range(0,6.283),yaw=range(-.5,.5),ca=Math.cos(yaw),sa=Math.sin(yaw);
  let count=0;
  for(let attempt=0;attempt<target*20&&count<target;attempt++){
   const a=range(0,6.283),r=Math.sqrt(rand()),edge=1+.16*Math.sin(3*a+phase)+.10*Math.cos(5*a-phase),u=rx*r*Math.cos(a)*edge,v=rz*r*Math.sin(a)*edge;
   const x=cx+ca*u-sa*v,z=cz+sa*u+ca*v,y=ground(x,z);
   if(x<=-19||x>=19||z<=-37||z>=13||Math.abs(x-.42*Math.sin(z*.31))<.92||gravel(x,z)>.79)continue;
   if(near(x,z,.10)||layout.rocks.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.055)||layout.twigs.some(p=>Math.hypot(x-p.x,z-p.z)<.14)||layout.leaves.some(p=>Math.hypot(x-p.x,z-p.z)<.09))continue;
   if(blocked(x,y+.08,z)||blocked(x,y+.26,z))continue;
   const slope=Math.hypot(ground(x+.3,z)-ground(x-.3,z),ground(x,z+.3)-ground(x,z-.3))/.6;
   if(slope>.65||rand()>(.30+.70*Math.min(1,(1-r)/.40))*(1-.40*gravel(x,z)))continue;
   const kind=rand()<.12?'broad':'ribbon',height=kind==='broad'?range(.14,.25):range(.22,.53)*(1-.22*r);
   const p={x,y,z,kind,height,yaw:range(0,6.283),tone:rand(),blades:Math.floor(range(5,8)),bed:true,restoration:true};
   grass.push(p);added.push(p);insert(p);count++;
  }
 }
 return {...layout,grass,restorationCount:added.length};
}

// Tall freshwater cover in irregular patches, leaving navigable channels between beds.
// Additional layout is deterministic and does not mutate the approved baseline.
export function addLakeCover(layout,ground,gravel,blocked=()=>false,seed=491730){
 let state=seed>>>0;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const grass=[...layout.grass],added=[],beds=[
 [-3.1,3.4,1.35,1.35,60],[2.85,3.4,1.25,1.15,55],
 [-3.9,-.8,1.6,1.4,65],[4.2,-1.9,1.6,1.4,65],
 [-4.2,-5.5,1.9,1.6,65],[4.1,-7.5,1.8,1.6,65],
 [-6.4,-12,2.2,1.9,45],[6.8,-15,2.2,1.9,45]
 ];
 const cells=new Map(),cell=.22,key=(x,z)=>Math.floor(x/cell)+':'+Math.floor(z/cell);
 function insert(p){const k=key(p.x,p.z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(p)}
 grass.forEach(insert);
 function crowded(x,z){const ix=Math.floor(x/cell),iz=Math.floor(z/cell);for(let a=ix-1;a<=ix+1;a++)for(let b=iz-1;b<=iz+1;b++)if(cells.get(a+':'+b)?.some(p=>Math.hypot(p.x-x,p.z-z)<.145))return true;return false}
 for(const [cx,cz,rx,rz,target] of beds){
  let count=0;for(let i=0;i<target*24&&count<target;i++){
   const a=rand()*Math.PI*2,r=Math.sqrt(rand()),x=cx+rx*r*Math.cos(a),z=cz+rz*r*Math.sin(a),y=ground(x,z);
   if(Math.abs(x-.42*Math.sin(z*.31))<1.20||gravel(x,z)>.82||crowded(x,z)||layout.rocks.some(p=>Math.hypot(x-p.x,z-p.z)<p.r+.09))continue;
   const slope=Math.hypot(ground(x+.3,z)-ground(x-.3,z),ground(x,z+.3)-ground(x,z-.3))/.6;if(slope>.72)continue;
   const broad=rand()<.30,height=broad?.45+rand()*.38:.62+rand()*.48;
   if([.08,.30,height*.70].some(h=>blocked(x,y+h,z)))continue;
   const p={x,y,z,kind:broad?'broad':'ribbon',height,yaw:rand()*Math.PI*2,tone:rand(),blades:broad?5:6,bed:true,restoration:true,tallCover:true};
   grass.push(p);added.push(p);insert(p);count++;
  }
 }
 return {...layout,grass,extraCoverCount:added.length,coverBedCount:beds.length};
}
