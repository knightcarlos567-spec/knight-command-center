// Illustrative habitat-specific routes; no claim of measured fish density or behavior.
const sites={
 bluegill:[[1.45,2.7,.82],[-1.25,-2.6,1.05],[2.4,-7.1,.95],[-2.5,-11.8,1.25],[5,-17,1.15],[-5,-21,1.35]],
 crayfish:[[-1.15,3.35,.07],[1.15,-.7,.07],[-2.2,-6.5,.07],[2.7,-11.2,.07]]
};
export function habitatRoutePoint(route,t,ground){
 const angle=route.phase+t*2*Math.PI,x=route.x+route.radius*Math.cos(angle),z=route.z+route.radius*.72*Math.sin(angle);
 return {x,y:ground(x,z)+route.height+(route.species==='bluegill'?.085*Math.sin(angle*2):0),z};
}
export function planSpeciesRoutes(species,ground,blocked,abundant=false,world=null){
 if(!sites[species])throw Error('Unknown species');
 const out=[];
 const aquatic=species==='bluegill';
 // Preserve the original six/four routes; add independent cover pockets and bottom sites.
 const added=species==='bluegill'?[
 [-3.8,2.4,1.1],[3.7,1.4,1.15],[-4.5,-2,1.15],[4.8,-3.5,1.25],
 [-5.7,-6.3,1.2],[5.5,-7.2,1.3],[-6.3,-10.3,1.3],[6.4,-11.6,1.4],
 [-1.3,-14.2,1.3],[3.3,-15,1.4],[-7.5,-15.7,1.5],[7.3,-18.2,1.4],
 [-1.5,-20,1.55],[2.5,-22,1.45],[-7.6,-24,1.45],[7.6,-25.4,1.5],
 [-4.1,-29,1.45],[4.6,-30,1.55]
 ]:[
 [-3.5,3.8,.07],[3.4,3.0,.07],[-4.1,.3,.07],[3.8,-1.8,.07],
 [-5.1,-3.4,.07],[5.7,-4.8,.07],[-6.2,-7,.07],[5.8,-8.5,.07],
 [-4.6,-11,.07],[5.2,-13,.07],[-1.5,-14.6,.07],[3.3,-16.5,.07],
 [-6.8,-17.8,.07],[7.0,-19.2,.07],[-1.6,-20.8,.07],[2.6,-23,.07],
 [-7.1,-24.8,.07],[7.1,-26.2,.07],[-4.4,-29,.07],[4.4,-31,.07],[-2.8,1.8,.07],[2.8,-4.4,.07],[-3.2,-8.5,.07],[3.2,-12.8,.07],[-3.6,-18.2,.07],[3.6,-25,.07]
 ];
 const regional=world?world.forageSites(true).map(([x,z])=>[x,z,aquatic?.75:.07]):[];
 for(const [cx,cz,height] of [...(abundant?[...sites[species],...added]:sites[species]),...regional]){
  let found=null;
  for(const [dx,dz] of [[0,0],[.55,0],[-.55,0],[0,.65],[0,-.65],[.9,.7],[-.9,-.7],[1.5,0],[-1.5,0]]){
   for(const radius of aquatic?[.46,.32]:[.25,.16]){
    const r={species,bounds:world?.bounds,x:cx+dx,z:cz+dz,height,radius,phase:out.length*2.39996,period:aquatic?8+out.length*.8:19+out.length*2};
    const safe=Array.from({length:120},(_,i)=>habitatRoutePoint(r,i/120,ground)).every(p=>speciesPointSafe(r,p,ground,blocked));
    if(safe&&(!abundant||out.length<sites[species].length||out.every(q=>Math.hypot(q.x-r.x,q.z-r.z)>(aquatic?.85:.55)))){found=r;break;}
   }
   if(found)break;
  }
  if(found)out.push(found);
 }
 return out;
}
export function speciesPointSafe(route,p,ground,blocked){
 const bottom=ground(p.x,p.z),swim=route.species==='bluegill';
 if(![p.x,p.y,p.z,bottom].every(Number.isFinite)||p.x<(route.bounds?.minX??-19)||p.x>(route.bounds?.maxX??19)||p.z<(route.bounds?.minZ??-37)||p.z>(route.bounds?.maxZ??13)||p.y>7.1||p.y<bottom+(swim?.45:.035))return false;
 const r=swim?.12:.085;
 return [[0,0],[r,0],[-r,0],[0,r],[0,-r]].every(([dx,dz])=>!blocked(p.x+dx,p.y,p.z+dz));
}
export function stepSpeciesRoute(route,phase,dt,ground,blocked){
 const next=phase+Math.min(.1,Math.max(0,dt))/route.period;
 // Sweep intermediate points before accepting a movement. Ground height is sampled continuously.
 for(let i=1;i<=4;i++)if(!speciesPointSafe(route,habitatRoutePoint(route,phase+(next-phase)*i/4,ground),ground,blocked))return phase;
 return next;
}
