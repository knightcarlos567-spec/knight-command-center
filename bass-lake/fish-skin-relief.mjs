// Convert the authored, length/circumference UV height field into a tangent-space
// normal map. Micron-scale relief is filtered by mipmaps; it does not deform the
// swimming silhouette or add mobile triangles. No photo/scan claim.
export function skinNormalTexture(T,height,width,rows,{strength=1,bodyCircumference=.72}={}){
 if(height.length!==width*rows*4||width<2||rows<2)throw Error('Invalid fish relief field');
 const bytes=new Uint8Array(height.length);
 const sample=(x,y)=>height[4*((y+rows)%rows*width+Math.max(0,Math.min(width-1,x)))]/255;
 const du=width*.5*strength*.0024,dv=rows*.5*strength*.0024/bodyCircumference;
 for(let y=0;y<rows;y++)for(let x=0;x<width;x++){
  const nx=-(sample(x+1,y)-sample(x-1,y))*du,ny=-(sample(x,y+1)-sample(x,y-1))*dv,n=1/Math.hypot(nx,ny,1),i=(y*width+x)*4;
  bytes[i]=Math.round(127.5*(1+nx*n));bytes[i+1]=Math.round(127.5*(1+ny*n));bytes[i+2]=Math.round(127.5*(1+n));bytes[i+3]=255;
 }
 const tex=new T.DataTexture(bytes,width,rows,T.RGBAFormat);tex.colorSpace=T.NoColorSpace;tex.wrapS=T.ClampToEdgeWrapping;tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
