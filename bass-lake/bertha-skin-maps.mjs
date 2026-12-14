// Original authored texture atlas, not a photograph. Independent albedo,
// micro-relief and roughness maps, with deterministic scale-level variation.
// A single 1024 x 512 atlas per channel keeps the mobile texture budget bounded.
export function berthaSkinMaps(T){
 const W=1024,H=512,albedo=new Uint8Array(W*H*4),height=new Uint8Array(W*H*4),rough=new Uint8Array(W*H*4);
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7+31.73)*43758.5453123;return n-Math.floor(n)};
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W,v=(y+.5)/H,z=.50-u*.905,theta=v*2*Math.PI,flank=Math.abs(Math.sin(theta)),top=Math.cos(theta),belly=smooth(.25,.92,-top),back=smooth(.08,.95,top);
  const n=.57*noise(u*18,v*23)+.30*noise(u*47,v*61)+.13*noise(u*116,v*143);
  const mottle=noise(u*27,v*31);
  const head=1-smooth(.22,.32,z),tail=smooth(-.405,-.32,z),trunk=head*tail;
  // Dark irregular lateral pigment, not a smooth uniform stripe.
  const bandCenter=.16+.06*Math.sin(z*15)+.12*(noise(u*20,9)-.5);
  const band=(1-smooth(.12,.34,Math.abs(top-bandCenter)))*flank*trunk*smooth(.17,.60,noise(u*19,3)+.23*noise(u*53,7));
  const dorsalSpeck=smooth(.50,.85,mottle)*back;
  let c=[mix(143,58,back),mix(152,75,back),mix(99,41,back)];
  c=c.map((a,i)=>mix(a,[207,205,178][i],belly*.91));
  c=c.map((a,i)=>mix(a,[47,64,35][i],band*.82+dorsalSpeck*.12));
  // Staggered overlapping scales. Relief is a broad ramp and a fine rim,
  // not bright isolated points. Natural irregularity is baked per scale.
  const row=v*44,iy=Math.floor(row),col=u*79+(iy%2)*.5;
  const ix=Math.floor(col),sx=col-ix,sy=row-iy;
  const seed=hash(ix,iy),r=Math.hypot((sx-.24)*.86,(sy-.5)*1.08);
  const rim=(1-smooth(.018,.095,Math.abs(r-.46)))*smooth(.05,.42,sx);
  const plate=smooth(.14,.80,sx)*(1-smooth(.38,.56,r));
  const fine=noise(u*470,v*420)-.5;
  const lateralTop=.20+.055*Math.sin(z*9);
  const pore=(1-smooth(.013,.033,Math.abs(top-lateralTop)))*(1-smooth(.06,.22,Math.abs((u*70+.3)%1-.5)))*flank*trunk;
  const scaleTone=trunk*((seed-.5)*.085+rim*.065-plate*.025);
  const micro=(n-.5)*.19+fine*.035+scaleTone;
  c=c.map(a=>clamp(a*(1+micro)*(1-pore*.29),0,255));
  // Head mottling and subtle opercular shading.
  const cheek=(1-trunk)*flank*Math.exp(-Math.pow((z-.34)/.08,2))*Math.exp(-Math.pow((top+.10)/.65,2));
  c=c.map((a,i)=>mix(a,[153,158,112][i],cheek*.23));
  const h=clamp(.49+trunk*(plate*.105-rim*.095+(seed-.5)*.018)+fine*.014-pore*.12);
  const rgh=clamp(.58+trunk*(.07*rim-.075*plate)+.065*(n-.5)-belly*.045);
  const k=(y*W+x)*4;albedo.set([Math.round(c[0]),Math.round(c[1]),Math.round(c[2]),255],k);
  const hb=Math.round(h*255),rb=Math.round(rgh*255);height.set([hb,hb,hb,255],k);rough.set([rb,rb,rb,255],k);
 }
 function texture(data,srgb=false){const t=new T.DataTexture(data,W,H,T.RGBAFormat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
 return {map:texture(albedo,true),bumpMap:texture(height),roughnessMap:texture(rough)};
}
