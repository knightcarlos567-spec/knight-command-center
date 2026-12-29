// Fictional reservoir extension, coordinates in metres. No surveyed bathymetry.
export const bounds=Object.freeze({minX:-61,maxX:61,minZ:-123,maxZ:60});
export const surface=8;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const sq=x=>x*x;
export function shoreRadius(x,z){const u=x/61,v=(z+31.5)/91.5,a=Math.atan2(v,u);return Math.hypot(u,v)/(1+.045*Math.sin(3*a)+.035*Math.cos(5*a))}
export function expandedHeight(x,z,original){
 // Keep the established central fish territories and cover intact.
 const core=Math.max(Math.abs(x)-20,-38-z,z-14);
 const blend=smooth(0,12,core);
 const r=shoreRadius(x,z);
 const shallow=8.8-15.6*(1-smooth(.52,1.015,r));
 const channelX=9*Math.sin((z+50)*.045)-8;
 const channel=8.5*Math.exp(-sq((x-channelX)/9))*Math.exp(-sq((z+77)/28));
 const pocket=9.1*Math.exp(-sq((x-25)/12)-sq((z+77)/14));
 const point=1.8*Math.exp(-sq((x+27)/12)-sq((z+37)/17));
 const texture=(.28*Math.sin(x*.25+z*.1)+.20*Math.cos(z*.19-x*.2))*(1-smooth(.88,1,r));
 const outer=Math.max(-19.5,shallow-channel-pocket+point+texture);
 return original*(1-blend)+outer*blend;
}
export function lakeDepth(x,z,ground){return Math.max(0,surface-ground(x,z))}
export function wetColumn(x,z,ground,clearance=.30,ceiling=7.70){return x>=bounds.minX&&x<=bounds.maxX&&z>=bounds.minZ&&z<=bounds.maxZ&&ground(x,z)+clearance<=ceiling}
export function regionAt(x,z){if(z>22||Math.abs(x)>43)return 'shore';if(z<-60)return 'deep';if(x<-20)return 'timber';if(x>20)return 'ledge';return 'central'}
export const destinations=Object.freeze([
 {id:'home',name:'Original habitat',x:0,z:5,depth:5.5,look:[0,-4]},
 {id:'lilies',name:'Lily Pad Cove',x:15,z:52,depth:1.1,look:[13,56]},
 {id:'shallows',name:'Shallow flats',x:-28,z:42,depth:1.0,look:[-32,45]},
 {id:'ledge',name:'Rocky point',x:32,z:-38,depth:5.8,look:[39,-39]},
 {id:'timber',name:'Flooded timber',x:-30,z:-45,depth:8,look:[-34,-49]},
 {id:'channel',name:'Creek channel',x:-7,z:-76,depth:19,look:[-8,-87]},
 {id:'basin',name:'Deep basin',x:24,z:-78,depth:21,look:[24,-88]}
]);
export function safeDestination(site,ground,blocked=()=>false){
 for(const r of [0,1,2,3,5,7])for(let i=0;i<(r?12:1);i++){
  const a=i*Math.PI/6,x=site.x+Math.cos(a)*r,z=site.z+Math.sin(a)*r;
  if(!wetColumn(x,z,ground,.42,7.70))continue;
  const y=clamp(surface-site.depth,ground(x,z)+.42,7.70);
  if(!blocked(x,y,z))return {x,y,z,depth:surface-y};
 }return null;
}
export function regionalBass(ground){
 const specs=[];
 for(const [region,x,z,inches,height,n] of [['shore',12,49,6,.65,3],['shore',-26,39,10,.8,2],['ledge',32,-39,18,1.2,2],['timber',-29,-47,22,1.25,2],['deep',-8,-73,16,4.5,2]]){
  for(let i=0;i<n;i++){const a=i*2.39996,px=x+Math.cos(a)*i*.9,pz=z+Math.sin(a)*i*.9;
   const h=Math.min(height,Math.max(.22,lakeDepth(px,pz,ground)-.7));
   specs.push({id:inches<9?'juvenile':inches<13?'subadult':inches>20?'large':'adult',key:'regional-'+region+'-'+specs.length,species:'largemouth-bass',inches,length:inches*.0254,body:inches>20?1.12:1,x:px,z:pz,height:h,phase:a,period:30+i*6,radius:inches<13?.55:1.6,region});
  }
 }return specs;
}
export function plantSites(ground,seed=77931){
 let state=seed>>>0;const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
 const pads=[],reeds=[],rocks=[],timber=[];
 for(const [cx,cz] of [[15,53],[-27,43],[42,19],[-48,-20],[29,-101],[0,55],[-40,30],[49,-5],[-48,-65],[12,-113]]){
  for(let i=0;i<180;i++){
   const a=rand()*Math.PI*2,r=Math.sqrt(rand())*9,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r,d=lakeDepth(x,z,ground);
   if(d>.35&&d<2.4&&pads.every(p=>Math.hypot(p.x-x,p.z-z)>.45))pads.push({x,z,y:ground(x,z),radius:.17+rand()*.17,angle:rand()*6.28,region:regionAt(x,z)});
   if(d>.04&&d<1.05&&reeds.every(p=>Math.hypot(p.x-x,p.z-z)>.35))reeds.push({x,z,y:ground(x,z),height:.8+rand()*.8,angle:rand()*6.28,region:regionAt(x,z)});
  }
 }
 for(const [cx,cz] of [[34,-38],[-33,-54],[-10,-79],[24,-81],[38,12]]){
  for(let i=0;i<28;i++){const x=cx+(rand()-.5)*13,z=cz+(rand()-.5)*13;if(lakeDepth(x,z,ground)>2)rocks.push({x,z,y:ground(x,z),radius:.3+rand()*1.3,angle:rand()*6.28,region:regionAt(x,z)});}
 }
 for(const [cx,cz] of [[-32,-47],[-33,-57],[32,-55]]){
  for(let i=0;i<15;i++){const x=cx+(rand()-.5)*11,z=cz+(rand()-.5)*11,d=lakeDepth(x,z,ground);if(d>4)timber.push({x,z,y:ground(x,z),height:Math.min(d-.5,2+rand()*5),radius:.10+rand()*.20,angle:rand()*6.28,fallen:i%4===0,region:regionAt(x,z)});}
 }
 return {pads,reeds,rocks,timber};
}
