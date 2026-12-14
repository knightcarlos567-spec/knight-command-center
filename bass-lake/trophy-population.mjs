import {legendFor} from './lake-legends.mjs';
import {regionalBass,bounds as lakeBounds} from './expanded-terrain.mjs';
// Authored demonstration population, not a survey or calibrated carrying capacity.
// Trophy weight is an explicit scenario setting, not a length-derived measurement.
export const bassClasses=Object.freeze([
 {id:'fingerling',inches:3,count:5,body:1,period:6},
 {id:'juvenile',inches:6,count:4,body:1,period:9},
 {id:'subadult',inches:10,count:3,body:1,period:12},
 {id:'adult',inches:16,count:2,body:1,period:16},
 {id:'large',inches:25,count:1,body:1.22,period:32,weightLb:10,displayName:'Old Henry'},
 {id:'trophy',inches:31,count:1,body:1.43,period:46,weightLb:20,sex:'female'}
]);
const basSites=[[-1.4,-3.5,1.25],[1.1,-7,1.4],[-3.6,-9.5,1.2],[3,-13,1.5],[-4,-17,1.65],[1.4,-8.5,2.15]];
export function populationSites(){
 const specs=[];
 bassClasses.forEach((cl,k)=>{
  const [x,z,h]=basSites[k];
  for(let i=0;i<cl.count;i++){
   const a=i*2.39996,offset=cl.count===1?0:.45+.25*i;
   specs.push({...cl,species:'largemouth-bass',key:cl.id+'-'+i,length:cl.inches*.0254,x:x+Math.cos(a)*offset,z:z+Math.sin(a)*offset,height:h,phase:a,radius:cl.id==='trophy'?2.8:.38+.045*k});
  }
 });
 for(let i=0;i<3;i++)specs.push({id:'catfish',species:'channel-catfish',key:'catfish-'+i,inches:14+i*5,length:(14+i*5)*.0254,body:1,x:2-i*2,z:-5-i*7,height:.28,phase:i*2.4,period:28+i*4,radius:.65});
 specs.push({id:'catfish',species:'channel-catfish',key:'catfish-giant',inches:36,length:36*.0254,weightLb:20,body:1.08,x:6,z:-24,height:.42,phase:1.6,period:45,radius:1.2});
 // Two separate brush-associated crappie groups, provisional visual adaptation.
 for(let g=0;g<2;g++)for(let i=0;i<6;i++){
  const a=i*2.39996;
  const inches=g===0&&i===0?legendFor('crappie-0-0').inches:7+(i%4);
  specs.push({id:'crappie',species:'black-crappie-preview',key:'crappie-'+g+'-'+i,inches,length:inches*.0254,body:1,school:g,x:(g?2.2:-2.4)+.38*Math.cos(a),z:(g?-12.5:-6.5)+.38*Math.sin(a),height:1.7+.13*Math.sin(a),phase:a,period:13+g*2,radius:.4});
 }
 return specs;
}
export function habitatPosition(r,t,ground){
 const a=r.phase+t*Math.PI*2,x=r.x+r.radius*Math.cos(a),z=r.z+r.radius*.67*Math.sin(a);
 return {x,y:ground(x,z)+r.height+(r.species==='channel-catfish'?0:.055*Math.sin(a*2)),z};
}
export function clearFish(r,p,ground,blocked,ceiling=7.1){
 const margin=Math.max(.055,r.length*.56),b=r.bounds??lakeBounds;
 if(![p.x,p.y,p.z].every(Number.isFinite)||p.x<(r.region?b.minX:-19)+margin||p.x>(r.region?b.maxX:19)-margin||p.z<(r.region?b.minZ:-37)+margin||p.z>(r.region?b.maxZ:13)-margin||p.y>ceiling-margin||p.y<ground(p.x,p.z)+Math.min(r.height*.55,margin))return false;
 const lateral=margin*.75;
 return [[0,0],[lateral,0],[-lateral,0],[0,lateral],[0,-lateral]].every(([dx,dz])=>!blocked(p.x+dx,p.y,p.z+dz));
}
export function planPopulation(ground,blocked,expanded=false,world=null){
 const result=[];
 for(const spec of [...populationSites(),...(expanded?(world?.regionalBass??regionalBass)(ground).map(r=>({...r,bounds:world?.bounds??lakeBounds})):[])]){
  let chosen=null;
  for(const [dx,dz] of [[0,0],[.7,0],[-.7,0],[0,.8],[0,-.8],[1.4,0],[-1.4,0],[0,1.6],[0,-1.6],[2.4,0],[-2.4,0]]){
   for(const lift of spec.species==='channel-catfish'?[0]:[0,.35,.7]){
    for(const radius of spec.id==='trophy'?[spec.radius,2.2,1.6,1.0,.48]:legendFor(spec.key)?[spec.radius,.35,.16]:[spec.radius]){
    const r={...spec,x:spec.x+dx,z:spec.z+dz,height:spec.height+lift,radius};
    if(Array.from({length:96},(_,i)=>habitatPosition(r,i/96,ground)).every(p=>clearFish(r,p,ground,blocked))){chosen=r;break;}
    }
    if(chosen)break;
   }
   if(chosen)break;
  }
  if(chosen)result.push(chosen);
 }
 return result;
}
