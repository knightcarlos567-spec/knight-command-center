// Low-cost world-space contact shading, derived from actual placed habitat.
// A single 1024x1024 byte texture, no per-frame shadow render.
export function bakeContactAtlas({layout,segments,size=1024,minX=-416,minZ=-416,span=832}){
 const data=new Uint8Array(size*size),scale=size/span;
 function stamp(x,z,rx,rz,angle,strength){
  if(![x,z,rx,rz,angle,strength].every(Number.isFinite)||rx<=0||rz<=0)return;
  const cx=(x-minX)*scale-.5,cy=(z-minZ)*scale-.5,r=Math.max(rx,rz)*scale*2,co=Math.cos(angle),si=Math.sin(angle);
  for(let j=Math.max(0,Math.floor(cy-r));j<=Math.min(size-1,Math.ceil(cy+r));j++)for(let i=Math.max(0,Math.floor(cx-r));i<=Math.min(size-1,Math.ceil(cx+r));i++){
   const dx=(i-cx)/scale,dz=(j-cy)/scale,u=(dx*co+dz*si)/rx,v=(-dx*si+dz*co)/rz,q=u*u+v*v;
   if(q>4)continue;const val=Math.round(255*strength*Math.max(0,(Math.exp(-q)-Math.exp(-4))/(1-Math.exp(-4))));const k=j*size+i;data[k]=Math.max(data[k],val);
  }
 }
 for(const r of layout.rocks)stamp(r.x,r.z,Math.max(.65,r.radius*.85),Math.max(.65,r.radius*.68),r.angle,.70);
 for(const s of [...segments.values()].flat()){
  const dx=s.b.x-s.a.x,dz=s.b.z-s.a.z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.65));
  for(let i=0;i<=n;i++){const t=i/n;stamp(s.a.x+dx*t,s.a.z+dz*t,Math.max(.50,s.r*1.4),Math.max(.50,s.r*1.4),0,.48);}
 }
 for(const p of layout.grass??[])stamp(p.x,p.z,.75,.75,0,.13);
 for(const p of layout.pads??[])stamp(p.x,p.z,.75,.75,0,.18);
 return {data,size,minX,minZ,span,nonzero:data.reduce((s,v)=>s+Number(v>0),0)};
}
