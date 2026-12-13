// Bounded deterministic movement; no browser or rendering dependency.
function safeSwimStep(position,dx,dy,dz,ground,ceiling,blocked,bounds=null){
 const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
 const p={x:position.x,y:position.y,z:position.z};
 function tryMove(x,y,z){
  x=clamp(x,bounds?.minX??-20,bounds?.maxX??20);z=clamp(z,bounds?.minZ??-38,bounds?.maxZ??14);const floor=ground(x,z)+(bounds?.clearance??.65);if(floor>ceiling)return;y=clamp(y,floor,ceiling);
  if(!blocked(x,y,z)){p.x=x;p.y=y;p.z=z}
 }
 tryMove(p.x,p.y+dy,p.z);tryMove(p.x+dx,p.y,p.z);tryMove(p.x,p.y,p.z+dz);return p;
}
export function advanceSwimmer(position,vx,vy,vz,dt,ground,ceiling,blocked,bounds=null){
 const elapsed=Number.isFinite(dt)?Math.min(.20,Math.max(0,dt)):0;
 const steps=Math.max(1,Math.ceil(elapsed/.05)),step=elapsed/steps;
 let p=position;
 for(let i=0;i<steps;i++)p=safeSwimStep(p,vx*step,vy*step,vz*step,ground,ceiling,blocked,bounds);
 return p;
}
