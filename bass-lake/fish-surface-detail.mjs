// Original deterministic fin membranes; no external image, model or paid assets.
// UV: u follows the ordered fin rays, v runs from root to trailing margin.
const cache=new WeakMap();
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
export function finMembrane(T,{rays=18,kind='soft',pigment=[139,132,93]}={}){
 let atlas=cache.get(T);if(!atlas){atlas=new Map();cache.set(T,atlas)}
 const key=[rays,kind,...pigment].join(':');if(atlas.has(key))return atlas.get(key);
 const W=128,H=128,data=new Uint8Array(W*H*4),stiff=kind==='spiny',caudal=kind==='caudal';
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W,v=(y+.5)/H,field=u*rays+.055*Math.sin(v*4+u*8)*v;
  const f=field-Math.floor(field),dist=Math.min(f,1-f);
  const ray=1-smooth(.045,.20,dist),branch=(1-smooth(.015,.10,Math.abs(f-.5)))*smooth(.62,.88,v);
  const cross=.5+.5*Math.sin(v*(stiff?51:76)+u*51+Math.sin(u*25)),grain=.5+.5*Math.sin(u*219+Math.sin(v*56)*3)*Math.cos(v*149-u*13);
  const rim=smooth(.88,.99,v)*(.65+.35*Math.sin(u*19)**2);
  const contrast=(.91+.17*ray+.07*branch+.07*cross+.055*grain)*(1-rim*(caudal?.28:.12));
  const opacity=clamp((stiff?.80:.64)+.15*(1-v)+.19*ray+.07*branch-.15*smooth(.43,.98,v)+.045*grain,.43,.98);
  const i=(y*W+x)*4;for(let k=0;k<3;k++)data[i+k]=Math.round(clamp(pigment[k]*contrast,0,255));data[i+3]=Math.round(opacity*255);
 }
 const map=new T.DataTexture(data,W,H,T.RGBAFormat);map.colorSpace=T.SRGBColorSpace;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;atlas.set(key,map);return map;
}
export function membraneMaterial(T,{rays=18,kind='soft',pigment=[139,132,93],name='Fin'}={}){
 const m=new T.MeshStandardMaterial({map:finMembrane(T,{rays,kind,pigment}),color:0xffffff,roughness:.60,vertexColors:true,transparent:true,depthWrite:false,alphaTest:.10,side:T.DoubleSide,forceSinglePass:true});
 m.name=name;m.userData={rays,kind,anatomicalMembrane:true};return m;
}
