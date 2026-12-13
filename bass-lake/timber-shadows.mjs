// Bounded, static soft-shadow approximation for submerged timber. Not volumetric ray tracing.
export function bakeTimberShadows(bytes,N,segments,ground,sun){
 if(bytes.length!==N*N*4||!Number.isInteger(N)||N<1||N>2048||sun.y<=0)throw new RangeError('Shadow atlas inputs');
 const minX=-20,minZ=-40,spanX=40,spanZ=56;
 let stamped=0,peak=0;
 function stamp(x,z,radius,strength){
  const range=radius*2.6;
  const x0=Math.max(0,Math.floor((x-range-minX)/spanX*N)),x1=Math.min(N-1,Math.ceil((x+range-minX)/spanX*N));
  const z0=Math.max(0,Math.floor((z-range-minZ)/spanZ*N)),z1=Math.min(N-1,Math.ceil((z+range-minZ)/spanZ*N));
  for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
   const dx=minX+(i+.5)*spanX/N-x,dz=minZ+(j+.5)*spanZ/N-z,q=(dx*dx+dz*dz)/(radius*radius);
   if(q>=6.76)continue;
   const v=Math.round(255*strength*Math.exp(-q*.5)),k=(j*N+i)*4+1;
   bytes[k]=Math.max(bytes[k],v);peak=Math.max(peak,v);
  }
 }
 for(const {a,b,r} of segments){
  if(![a.x,a.y,a.z,b.x,b.y,b.z,r].every(Number.isFinite)||r<=0)continue;
  const length=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z),steps=Math.min(48,Math.max(1,Math.ceil(length/.12)));
  for(let i=0;i<=steps;i++){
   const t=i/steps,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;
   let h=Math.max(0,y-ground(x,z));
   // Iterate to approximately intersect the varying lakebed, not an imaginary flat plane.
   for(let j=0;j<3;j++)h=Math.max(0,y-ground(x-sun.x/sun.y*h,z-sun.z/sun.y*h));
   const px=x-sun.x/sun.y*h,pz=z-sun.z/sun.y*h,spread=.055+r*.68+h*.10;
   const strength=Math.min(.72,.76*r/(r+.075+h*.10));
   stamp(px,pz,spread,strength);stamped++;
  }
 }
 return {casters:segments.length,stamps:stamped,peak};
}
