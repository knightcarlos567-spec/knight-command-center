import {bounds,destinations,safeDestination,lakeDepth,wetColumn} from './expanded-terrain.mjs';
export const startOptions=Object.freeze([
 {id:'home',name:'Original habitat',description:'Familiar underwater garden'},
 {id:'shallows',name:'Shallow flats',description:'Near the shoreline'},
 {id:'lilies',name:'Lily Pad Cove',description:'Under floating leaves and stems'},
 {id:'ledge',name:'Rocky point',description:'Rock piles and drop-offs'},
 {id:'timber',name:'Flooded timber',description:'Submerged trees and branches'},
 {id:'channel',name:'Creek channel',description:'Deep underwater creek bed'},
 {id:'basin',name:'Deep basin',description:'Open deep-water pocket'},
 {id:'deepest',name:'Deepest water',description:'Near the deepest accessible lakebed'}
]);
export function deepestStart(ground,blocked=()=>false,world=null){
 const area=world?.bounds??bounds,isWet=world?.wetColumn??wetColumn;
 // Search the rendered terrain, then refine around the deepest accessible sample.
 let best=null;
 const inspect=(x,z)=>{
  if(!isWet(x,z,ground,.65,7.7))return;
  const bottom=ground(x,z),y=bottom+.85;
  if(y>=7.7||blocked(x,y,z)||blocked(x,y+.30,z))return;
  if(!best||bottom<best.bottom)best={x,y,z,bottom,depth:8-y};
 };
 for(let x=area.minX;x<=area.maxX;x+=1)for(let z=area.minZ;z<=area.maxZ;z+=1)inspect(x,z);
 if(!best)return null;
 const coarse={...best};
 for(let x=coarse.x-1;x<=coarse.x+1;x+=.125)for(let z=coarse.z-1;z<=coarse.z+1;z+=.125)inspect(x,z);
 return best;
}
export function chooseStart(id,ground,blocked=()=>false,world=null){
 const locations=world?.destinations??destinations,safe=world?.safeDestination??safeDestination;
 const requested=startOptions.find(s=>s.id===id)??startOptions[0];
 const site=locations.find(s=>s.id===requested.id);
 let p=requested.id==='deepest'?deepestStart(ground,blocked,world):safe(site,ground,blocked);
 const fallback=!p;
 const actual=fallback?'home':requested.id;
 if(!p)p=safe(locations[0],ground,blocked);
 if(!p)return null;
 const look=fallback?locations[0].look:site?.look??[p.x,p.z-8];
 const pitch=actual==='lilies'?.38:actual==='shallows'?.18:actual==='basin'?.14:actual==='deepest'?.10:actual==='home'?-.32:-.10;
 return {requested:requested.id,id:actual,name:startOptions.find(s=>s.id===actual).name,position:[p.x,p.y,p.z],yaw:Math.atan2(p.x-look[0],p.z-look[1]),pitch,depth:8-p.y,bottomDepth:lakeDepth(p.x,p.z,ground),fallback};
}
