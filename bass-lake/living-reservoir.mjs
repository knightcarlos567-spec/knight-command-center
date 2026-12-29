// Fictional, research-informed reservoir; all dimensions in metres.
// 366 x 549 m bounding rectangle, not a surveyed lake.
export const bounds=Object.freeze({minX:-183,maxX:183,minZ:-397,maxZ:152});
export const surface=8;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sq=x=>x*x;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
export function shoreRadius(x,z){const u=x/183,v=(z+122.5)/274.5,a=Math.atan2(v,u);return Math.hypot(u,v)/(1+.055*Math.sin(3*a)+.04*Math.cos(5*a)+.025*Math.sin(9*a))}
export function bankDepth(inland){
 const knots=[[0,0],[.045,3.048],[.065,6.096],[.105,6.35],[.19,12.192],[.34,16],[1,16]];
 if(inland<=0)return inland*55;
 for(let i=1;i<knots.length;i++){const [x,b]=knots[i],[a,y]=knots[i-1];if(inland<=x)return lerp(y,b,(inland-a)/(x-a));}
 return 16;
}
export function expandedHeight(x,z,original){
 const r=shoreRadius(x,z),inland=1-r;
 const channelX=-18+24*Math.sin((z+150)*.018);
 const creek=6.8*Math.exp(-sq((x-channelX)/13))*Math.exp(-sq((z+215)/112));
 const hole=14.2*Math.exp(-sq((x-62)/32)-sq((z+250)/39));
 const hole2=11.2*Math.exp(-sq((x+70)/26)-sq((z+295)/32));
 const point=3.2*Math.exp(-sq((x+95)/24)-sq((z+125)/55));
 const small=.35*Math.sin(x*.16+z*.09)+.24*Math.cos(z*.21-x*.13);
 const depth=clamp(bankDepth(inland)+smooth(.22,.48,inland)*(creek+hole+hole2-point+small),-3,30.48);
 // Preserve all previous central fish routes and authored close-up habitat.
 const core=Math.max(Math.abs(x)-20,-38-z,z-14);
 const blend=smooth(0,24,core);
 return original*(1-blend)+(8-depth)*blend;
}
export function lakeDepth(x,z,ground){return Math.max(0,8-ground(x,z))}
export function wetColumn(x,z,ground,clearance=.30,ceiling=7.7){return x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ&&ground(x,z)+clearance<=ceiling}
export function regionAt(x,z){return 'tile-'+Math.floor(x/32)+':'+Math.floor(z/32)}
// Stable shoreline locations located by tracing radial depth contours.
export function contourPoint(angle,depth){
 let lo=.0,hi=1.25;
 for(let i=0;i<32;i++){const r=(lo+hi)/2,x=183*r*Math.cos(angle),z=-122.5+274.5*r*Math.sin(angle);const d=bankDepth(1-shoreRadius(x,z));if(d>depth)lo=r;else hi=r}
 const r=(lo+hi)/2;return {x:183*r*Math.cos(angle),z:-122.5+274.5*r*Math.sin(angle)};
}
const lily=contourPoint(1.22,1.55),shallow=contourPoint(2.05,1.8),ledge=contourPoint(.2,6.8);
export const destinations=Object.freeze([
 {id:'home',name:'Original habitat',x:0,z:5,depth:5.5,look:[0,-4]},
 {id:'lilies',name:'Lily Pad Cove',...lily,depth:1,look:[lily.x+1,lily.z+2]},
 {id:'shallows',name:'Shallow flats',...shallow,depth:1,look:[shallow.x+2,shallow.z-2]},
 {id:'ledge',name:'Rocky shelf',...ledge,depth:5.6,look:[ledge.x-8,ledge.z]},
 {id:'timber',name:'Flooded forest',x:-90,z:-150,depth:9,look:[-100,-158]},
 {id:'channel',name:'Creek channel',x:-32,z:-205,depth:19,look:[-32,-215]},
 {id:'basin',name:'Deep basin',x:62,z:-250,depth:26,look:[62,-260]}
]);
export function safeDestination(site,ground,blocked=()=>false){
 for(const r of [0,1,2,3,5,7,10])for(let i=0;i<(r?16:1);i++){const a=i*Math.PI/8,x=site.x+Math.cos(a)*r,z=site.z+Math.sin(a)*r;if(!wetColumn(x,z,ground,.42,7.7))continue;const y=clamp(8-site.depth,ground(x,z)+.42,7.7);if(!blocked(x,y,z))return {x,y,z,depth:8-y}}
 return null;
}
export const waterProfile=Object.freeze({mixedDepthM:3,transitionM:8,lightExtinctionPerM:.48,bottomOxygenMgL:4.2});
export function plantSites(ground,seed=8811){
 let state=seed>>>0;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const pads=[],reeds=[],rocks=[],timber=[],grass=[],benthos=[];
 const push=(a,p)=>a.push({...p,y:ground(p.x,p.z),region:regionAt(p.x,p.z)});
 // Irregular stretches of bare shore alternate with vegetation colonies.
 for(let i=0;i<96;i++){
  const angle=i*Math.PI*2/96+.012*(rand()-.5);
  const pad=contourPoint(angle,1.4),reed=contourPoint(angle,.55),weed=contourPoint(angle,3.7);
  const pMask=.55*Math.sin(angle*5+.8)+.30*Math.cos(angle*9-.6)+.15*Math.sin(angle*17);
  const rMask=.58*Math.cos(angle*4-.7)+.29*Math.sin(angle*11)+.13*Math.cos(angle*19);
  const wMask=.55*Math.sin(angle*3-1)+.32*Math.cos(angle*7)+.13*Math.sin(angle*15);
  for(let j=0;j<(pMask>-.02?145:0);j++){const a=rand()*6.283,r=Math.sqrt(rand())*10,x=pad.x+Math.cos(a)*r,z=pad.z+Math.sin(a)*r,d=lakeDepth(x,z,ground);if(d>.35&&d<2.6&&pads.every(p=>Math.hypot(p.x-x,p.z-z)>.40))push(pads,{x,z,radius:.17+rand()*.18,angle:rand()*6.28});}
  for(let j=0;j<(rMask>.08?120:0);j++){const x=reed.x+(rand()-.5)*13,z=reed.z+(rand()-.5)*13,d=lakeDepth(x,z,ground);if(d>.04&&d<1.1)push(reeds,{x,z,height:.8+rand()*1.3,angle:rand()*6.28});}
  for(let j=0;j<(wMask>-.25?185:8);j++){const x=weed.x+(rand()-.5)*20,z=weed.z+(rand()-.5)*20,d=lakeDepth(x,z,ground);if(d>.6&&d<9&&rand()<Math.exp(-.19*Math.max(0,d-3)))push(grass,{x,z,height:.3+rand()*1.1,angle:rand()*6.28});}
  // Rocky stretches include partly exposed boulders, and shallow rubble.
  if(pMask<-.20&&rMask<.15){const bank=contourPoint(angle,.45);for(let j=0;j<12;j++){const x=bank.x+(rand()-.5)*8,z=bank.z+(rand()-.5)*8,d=8-ground(x,z);if(d>-.6&&d<2.3)push(rocks,{x,z,radius:j%4===0?1.1+rand()*.65:.13+rand()*.5,angle:rand()*6.28});}}
 }
 for(let i=0;i<48;i++){const a=i*2.39996,r=.27+.50*rand(),cx=183*r*Math.cos(a),cz=-122.5+274.5*r*Math.sin(a);
  for(let j=0;j<31;j++){const x=cx+(rand()-.5)*20,z=cz+(rand()-.5)*20,d=lakeDepth(x,z,ground);if(d>3)push(rocks,{x,z,radius:j%3===0?.15+rand()*.42:.35+rand()*2,angle:rand()*6.28});}
  for(let j=0;j<12;j++){const x=cx+(rand()-.5)*18,z=cz+(rand()-.5)*18,d=lakeDepth(x,z,ground);if(d>3.5)push(timber,{x,z,height:Math.min(d-.5,2+rand()*8),radius:.12+rand()*.34,angle:rand()*6.28,fallen:j%3===0});}
 }
 for(let i=0;i<1000;i++){const x=bounds.minX+rand()*(bounds.maxX-bounds.minX),z=bounds.minZ+rand()*(bounds.maxZ-bounds.minZ),d=lakeDepth(x,z,ground);if(d>1)push(benthos,{x,z,radius:.04+rand()*.08,angle:rand()*6.28,kind:d>9?'larvae':'crayfish'});}
 return {pads,reeds,rocks,timber,grass,benthos};
}
export function regionalBass(ground){
 const specs=[];
 const sites=[...destinations.slice(1,5).map(s=>[s.x,s.z]),...[.15,1.7,3.2,4.8].map(a=>{const p=contourPoint(a,5);return [p.x,p.z]})];
 for(const [x,z] of sites)for(let i=0;i<5;i++){const a=i*2.39996,px=x+Math.cos(a)*i*.9,pz=z+Math.sin(a)*i*.9,d=lakeDepth(px,pz,ground),inches=[6,12,20,9,16][i];if(d<1.3)continue;specs.push({id:inches<10?'juvenile':inches<15?'subadult':'large',key:'reservoir-bass-'+specs.length,species:'largemouth-bass',inches,length:inches*.0254,body:1,x:px,z:pz,height:Math.min(d-.8,1+i*.3),phase:a,period:30+i*6,radius:.5+i*.4,region:regionAt(px,pz)});}
 // Deep, oxygenated channel catfish and suspended crappie.
 for(let i=0;i<6;i++){const x=-32+i*2,z=-205+i*3,d=lakeDepth(x,z,ground),inches=14+i*2;if(d<5)continue;specs.push({id:'catfish',key:'reservoir-catfish-'+i,species:'channel-catfish',inches,length:inches*.0254,body:1,x,z,height:.42,phase:i,period:40,radius:.6,region:regionAt(x,z)});}
 return specs;
}
export function forageSites(shiner){
 const sites=[];
 for(let i=0;i<12;i++){const a=i*2.39996,p=contourPoint(a,shiner?3.2:8.5);sites.push([p.x,p.z,shiner?.8:3.5]);}
 if(!shiner)sites.push([-32,-205,5],[62,-250,10],[-90,-150,4]);
 return sites;
}
export function measureReservoir(ground,step=4){
 let count=0,sum=0,max=0;for(let x=bounds.minX;x<=bounds.maxX;x+=step)for(let z=bounds.minZ;z<=bounds.maxZ;z+=step){const d=lakeDepth(x,z,ground);if(d>0){count++;sum+=d;max=Math.max(max,d)}}
 return {meanDepthM:sum/count,maxDepthM:max,wetAreaM2:count*step*step};
}
