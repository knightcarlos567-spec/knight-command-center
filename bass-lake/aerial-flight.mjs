// Shared aerial navigation, metres; no changes to fish or simulation clock.
export function advanceFlight(p,{forward=0,side=0,vertical=0,yaw=0},dt,bounds,ground){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),t=clamp(dt,0,.15),speed=clamp(3+(p.y-8)*.65,4,48),n=Math.max(1,Math.hypot(forward,side));
 const x=clamp(p.x+(-Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed*t/n,bounds.minX,bounds.maxX),z=clamp(p.z+(-Math.cos(yaw)*forward-Math.sin(yaw)*side)*speed*t/n,bounds.minZ,bounds.maxZ);
 return {x,z,y:clamp(p.y+vertical*Math.max(3,speed*.5)*t,Math.max(9.2,ground(x,z)+1.2),110)};
}
export function flightAt(x,z,altitude=12){return {x,z,y:8+altitude}}
