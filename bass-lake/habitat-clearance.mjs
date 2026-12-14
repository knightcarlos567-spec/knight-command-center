// Deterministic clearance pass for generated regional habitat.
// Conservative horizontal bounds include the full rock radius, trunks, branches and a small visual gap.
export function pointSegmentDistance(x,z,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,den=dx*dx+dz*dz,t=den?Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/den)):0;
 return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
}
export function timberSegments(p,ground){
 const start={x:p.x,y:p.y+(p.fallen?p.radius*.65:.08),z:p.z};
 const x=p.x+Math.cos(p.angle)*p.height,z=p.z+Math.sin(p.angle)*p.height;
 const end=p.fallen?{x,y:ground(x,z)+Math.max(.08,p.radius*.48),z}:{x:p.x+.25,y:p.y+p.height,z:p.z-.12};
 const out=[{a:start,b:end,r:p.radius}];
 for(let i=0;i<3;i++){const t=.35+i*.17,q={x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t,z:start.z+(end.z-start.z)*t},ang=p.angle+i*2.1;
  const x=q.x+Math.cos(ang)*1.1,z=q.z+Math.sin(ang)*1.1,y=Math.min(7.7,q.y+.9);
  if(y>ground(x,z)+.12)out.push({a:q,b:{x,y,z},r:p.radius*.38});
 }
 return out;
}
const overlaps=(r,s,gap=.12)=>pointSegmentDistance(r.x,r.z,s.a,s.b)<r.radius+s.r+gap;
const inCore=(x,z,pad=0)=>Math.abs(x)<20+pad&&z>-38-pad&&z<14+pad;
export function clearRegionalHabitat(layout,ground){
 const report={removedRocks:0,removedTimber:0,removedPlants:0,removedBranches:0};
 const rocks=[];
 for(const p of layout.rocks){
  const edge=[0,Math.PI/2,Math.PI,Math.PI*1.5].map(a=>ground(p.x+Math.cos(a)*p.radius*.8,p.z+Math.sin(a)*p.radius*.8));
  if(inCore(p.x,p.z,p.radius)||edge.some(y=>Math.abs(y-p.y)>p.radius*.72)||rocks.some(q=>Math.hypot(p.x-q.x,p.z-q.z)<p.radius+q.radius+.08)){report.removedRocks++;continue}
  rocks.push(p);
 }
 const timber=[],segments=new Map();
 for(const p of layout.timber){
  const parts=timberSegments(p,ground),trunk=parts[0];
  const n=Math.max(4,Math.ceil(Math.hypot(trunk.b.x-trunk.a.x,trunk.b.z-trunk.a.z)/.25));
  let bad=false;
  for(let i=0;i<=n;i++){const t=i/n,x=trunk.a.x+(trunk.b.x-trunk.a.x)*t,z=trunk.a.z+(trunk.b.z-trunk.a.z)*t,y=trunk.a.y+(trunk.b.y-trunk.a.y)*t;
   if(inCore(x,z,p.radius+1.3)||y>7.9||(p.fallen&&(y<ground(x,z)-p.radius*.15||y>ground(x,z)+p.radius+.65))){bad=true;break}
  }
  if(bad||rocks.some(r=>overlaps(r,trunk))){report.removedTimber++;continue}
  const valid=[trunk,...parts.slice(1).filter(s=>!rocks.some(r=>overlaps(r,s))&&[.25,.5,.75,1].every(t=>s.a.y+(s.b.y-s.a.y)*t>=ground(s.a.x+(s.b.x-s.a.x)*t,s.a.z+(s.b.z-s.a.z)*t)-.03))];
  report.removedBranches+=parts.length-valid.length;
  timber.push(p);segments.set(p,valid);
 }
 const wood=[...segments.values()].flat();
 const keep=p=>!inCore(p.x,p.z,.2)&&!rocks.some(r=>Math.hypot(p.x-r.x,p.z-r.z)<r.radius+.12)&&!wood.some(s=>pointSegmentDistance(p.x,p.z,s.a,s.b)<s.r+.12);
 const result={...layout,rocks,timber};
 for(const k of ['pads','reeds','grass'])if(layout[k]){result[k]=layout[k].filter(keep);report.removedPlants+=layout[k].length-result[k].length}
 return {layout:result,segments,report};
}
// Check authored foreground rock against previously registered solid timber and cover.
export function rockClear(blocked,x,y,z,r){
 const limit=r*1.18,step=Math.min(.12,Math.max(.035,r*.25)),n=Math.ceil(limit/step);
 for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){const dx=i*step,dz=j*step;if(Math.hypot(dx,dz)>limit)continue;for(let k=-n;k<=n;k++){const dy=k*step;if(Math.hypot(dx,dz,dy)>limit)continue;if(blocked(x+dx,y+dy,z+dz))return false}}
 return true;
}
