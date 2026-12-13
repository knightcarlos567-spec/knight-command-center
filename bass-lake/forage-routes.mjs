// World-anchored, illustrative pelagic routes. No surveyed population claims.
// Route candidates remain in open water and are accepted only if swept paths are clear.
export function planForageRoutes(ground,wet,expanded=false,large=false,shiner=false,expandedLake=false,world=null){
 const routes=[];
 const sites=shiner?[[2.9,3.3,1.55],[-4.2,-5.3,1.8],[4.2,-10,1.9],[-4.7,-16,1.85],[3.6,-24,2.1]]:[[0,1.9,1.65],[.4,-8,1.85],[-.5,-18,2.05]];
 if(!shiner&&(expanded||large))sites.push([-.35,-3.2,2.25],[6.8,-12,2.25],[-7.4,-23,2.5]);
 if(!shiner&&large)sites.push([-5.1,-5.8,2.65],[4.2,-17.1,2.65],[-3.2,-13.1,2.8],[5.5,-26.1,2.7]);
 if(world)sites.push(...world.forageSites(shiner));else if(expandedLake)sites.push(...(shiner?[[14,48,.65],[-26,40,.7]]:[[32,-38,2.6],[-8,-74,5.2],[24,-78,5.8]]));
 for(const [cx,cz,h] of sites){
  for(const lift of [0,.35,.7,1.05]){
   const pts=[[cx-.46,cz+.85],[cx+.46,cz+.85],[cx+.65,cz-.85],[cx-.55,cz-.85]].map(([x,z])=>({x,y:ground(x,z)+h+lift,z}));
   const safe=pts.every((a,i)=>{
    const b=pts[(i+1)%pts.length];
    const steps=Math.ceil(Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)/.1);
    for(let j=0;j<=steps;j++){const t=j/Math.max(1,steps);const x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;
     for(const [dx,dy,dz] of [[0,0,0],[.28,0,0],[-.28,0,0],[0,.18,0],[0,-.18,0],[0,0,.28],[0,0,-.28]])if(!wet(x+dx,y+dy,z+dz))return false;
    }return true;
   });
   if(safe){routes.push(pts);break;}
  }
 }
 return routes;
}
export function advanceRoute(route,index,fish){
 if(!route.length||!fish.length)return index;
 const c=fish.reduce((s,p)=>({x:s.x+p.x/ fish.length,y:s.y+p.y/fish.length,z:s.z+p.z/fish.length}),{x:0,y:0,z:0});
 const p=route[index];return Math.hypot(c.x-p.x,c.y-p.y,c.z-p.z)<.35?(index+1)%route.length:index;
}

// Blend toward the next waypoint only when the shortcut is clear. This rounds
// corners without teleporting fish or abandoning collision-aware navigation.
export function glideTarget(route,index,fish,wet){
 const a=route[index],b=route[(index+1)%route.length];
 if(!a||!b||!fish.length)return a;
 const c=fish.reduce((s,p)=>({x:s.x+p.x/fish.length,y:s.y+p.y/fish.length,z:s.z+p.z/fish.length}),{x:0,y:0,z:0});
 const d=Math.hypot(c.x-a.x,c.y-a.y,c.z-a.z),blend=Math.max(0,1-d/.65)*.22;
 const t={x:a.x+(b.x-a.x)*blend,y:a.y+(b.y-a.y)*blend,z:a.z+(b.z-a.z)*blend};
 const steps=Math.max(1,Math.ceil(Math.hypot(t.x-c.x,t.y-c.y,t.z-c.z)/.10));
 for(let i=1;i<=steps;i++){const q=i/steps;if(!wet(c.x+(t.x-c.x)*q,c.y+(t.y-c.y)*q,c.z+(t.z-c.z)*q))return a;}
 return t;
}
