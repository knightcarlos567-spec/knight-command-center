import {skinNormalTexture} from './fish-skin-relief.mjs?v=realism-5b';
import {faceField} from './bertha-face.mjs?v=species-anatomy-2';
// Original authored texture atlas, not a photograph. Independent albedo,
// micro-relief and roughness maps, with deterministic scale-level variation.
// A single 1024 x 512 atlas per channel keeps the mobile texture budget bounded.
export function berthaSkinMaps(T,section,{stage4=false,stage5=false,variant='trophy'}={}){
 const adult=variant==='adult',W=1024,H=512,albedo=new Uint8Array(W*H*4),height=new Uint8Array(W*H*4),rough=new Uint8Array(W*H*4);
 const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
 const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7+31.73)*43758.5453123;return n-Math.floor(n)};
 const noise=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)};
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=(x+.5)/W,v=(y+.5)/H,z=.50-u*.905,theta=v*2*Math.PI,flank=Math.abs(Math.sin(theta)),top=Math.cos(theta),belly=smooth(.25,.92,-top),back=smooth(.08,.95,top);
  const n=.57*noise(u*18,v*23)+.30*noise(u*47,v*61)+.13*noise(u*116,v*143);
  const mottle=noise(u*27,v*31);
  const head=1-smooth(.22,.32,z),tail=smooth(-.405,-.32,z),trunk=head*tail;
  // Dark irregular lateral pigment, not a smooth uniform stripe.
  const bandCenter=.15+.075*Math.sin(z*15+(adult?2.3:.1))+.22*(noise(u*20,v*9)-.5);
  const bandWidth=.15+.22*noise(u*21,v*12);const blot=.69*noise(u*23+(adult?4:0),v*13)+.22*noise(u*55,v*31)+.09*noise(u*111,v*79);const band=(1-smooth(bandWidth*.52,bandWidth,Math.abs(top-bandCenter)))*flank*trunk*smooth(.22,.62,blot);
  const dorsalSpeck=smooth(.50,.85,mottle)*back;
  let c=[mix(adult?150:159,47,back),mix(adult?158:162,65,back),mix(adult?123:116,39,back)];
  c=c.map((a,i)=>mix(a,[207,205,178][i],belly*.91));
  c=c.map((a,i)=>mix(a,[47,64,35][i],band*.83+dorsalSpeck*.33));
  // Staggered overlapping scales. Relief is a broad ramp and a fine rim,
  // not bright isolated points. Natural irregularity is baked per scale.
  const row=v*(adult?48:52)+.27*noise(u*23,v*38),iy=Math.floor(row),col=u*(adult?88:91)+(iy%2)*.5+.25*noise(u*39,v*27);
  const ix=Math.floor(col),sx=col-ix,sy=row-iy;
  const seed=hash(ix,iy),r=Math.hypot((sx-.24)*.86,(sy-.5)*1.08);
  const rim=(1-smooth(.018,.075,Math.abs(r-.46)))*smooth(.05,.42,sx);
  const plate=smooth(.14,.80,sx)*(1-smooth(.38,.56,r));
  const fine=noise(u*470,v*420)-.5;
  const lateralTop=.20+.055*Math.sin(z*9)+.013*(noise(u*54,v*7)-.5);
  const poreCell=u*70+.3;const poreSeed=hash(Math.floor(poreCell),7);const pore=(1-smooth(.009,.024,Math.abs(top-lateralTop)))*(1-smooth(.035,.16,Math.abs(poreCell%1-(.5+.14*(poreSeed-.5)))))*flank*trunk*(.55+.45*poreSeed);
  const scaleTone=trunk*((seed-.5)*.24-rim*.23+plate*.16);
  const fleck=trunk*flank*(1-back)*(1-belly)*smooth(.65,.86,noise(u*125,v*151));
  const lowerSpecks=trunk*flank*smooth(-.82,-.36,top)*(1-smooth(-.18,.06,top))*smooth(.74,.88,noise(u*173,v*188));
  const cheekGrain=(1-head)*flank*(noise(u*122,v*145)-.5);
  const micro=(n-.5)*.32+fine*.070+scaleTone-fleck*.21-lowerSpecks*.25+cheekGrain*.31;
  c=c.map(a=>clamp(a*(1+micro)*(1-pore*.18),0,255));
  // Head mottling and subtle opercular shading.
  const cheek=(1-trunk)*flank*Math.exp(-Math.pow((z-.34)/.08,2))*Math.exp(-Math.pow((top+.10)/.65,2));
  c=c.map((a,i)=>mix(a,[153,158,112][i],cheek*.16));
  // Head markings follow the actual sculpt, eliminating intersecting dotted tubes.
  let facialRelief=0;
  if(stage4&&section&&z>.19){const [,upper,lower]=section(z),yy=top*(top>=0?upper:-lower),f=faceField(z,yy,theta);const speck=smooth(.62,.85,noise(u*155,v*173))*f.cheek,aged=smooth(.40,.83,noise(u*48,v*69))*f.plate;const dark=clamp(.82*f.seam+.72*f.gill+.23*f.socket+.20*speck);const light=clamp(.25*f.lowerLip+.18*f.upperLip+.24*f.maxilla+.13*f.plate);c=c.map((p,i)=>mix(mix(p,[39,44,31][i],dark),[174,171,138][i],light));c=c.map((p,i)=>mix(p,[114,124,102][i],aged*.30));facialRelief=.06*f.lowerLip+.045*f.upperLip+.035*f.maxilla-.13*f.seam-.07*f.gill+.018*speck;}else if(section&&z>.195){const [,upper,lower]=section(z),yy=top*(top>=0?upper:-lower),a=Math.acos(clamp(top,-1,1));
   const jawPts=[[.284,-.065],[.316,-.061],[.365,-.048],[.410,-.036],[.450,-.026],[.478,-.017],[.498,-.009]];let jawY=-.065;
   for(let j=0;j<jawPts.length-1;j++)if(z>=jawPts[j][0]&&z<=jawPts[j+1][0]){const p=jawPts[j],q=jawPts[j+1];jawY=mix(p[1],q[1],(z-p[0])/(q[0]-p[0]));break;}
   const jawMask=smooth(.278,.294,z)*(1-smooth(.497,.503,z))*smooth(.23,.58,flank),seam=jawMask*(1-smooth(.0016,.0040,Math.abs(yy-jawY)));
   const lip=jawMask*Math.exp(-Math.pow((yy-jawY+.0048)/.004,2)),maxilla=jawMask*Math.exp(-Math.pow((yy-jawY-.009)/.007,2))*(1-smooth(.435,.495,z));
   const t=clamp((a-.38)/2.48),gillZ=.272-.041*Math.sin(Math.PI*t)+.018*t;
   const gillMask=smooth(.35,.50,a)*(1-smooth(2.73,2.89,a)),gill=gillMask*(1-smooth(.0018,.005,Math.abs(z-gillZ))),gillLip=gillMask*Math.exp(-Math.pow((z-gillZ-.006)/.005,2));
   c=c.map((p,i)=>mix(p,[47,50,35][i],seam*.85+gill*.47));c=c.map((p,i)=>mix(p,[168,164,130][i],lip*.23+maxilla*.13+gillLip*.12));facialRelief=.045*lip+.03*maxilla-.11*seam-.045*gill;
  }
  const h=clamp(.49+trunk*(plate*.19-rim*.16+(seed-.5)*.035)+fine*.014-pore*.12+facialRelief);
  const rgh=clamp(.42+trunk*(.19*rim-.14*plate)+.13*(n-.5)-belly*.06,.23,.74);
  const k=(y*W+x)*4;albedo.set([Math.round(c[0]),Math.round(c[1]),Math.round(c[2]),255],k);
  const hb=Math.round(h*255),rb=Math.round(rgh*255);height.set([hb,hb,hb,255],k);rough.set([rb,rb,rb,255],k);
 }
 // Blend the longitudinal dorsal seam on all maps without a visible hard join.
 for(const data of [albedo,height,rough])for(let y=0;y<4;y++){const w=(4-y)/8;for(let x=0;x<W;x++)for(let k=0;k<3;k++){const a=(y*W+x)*4+k,b=((H-1-y)*W+x)*4+k,lo=data[a],hi=data[b];data[a]=Math.round(mix(lo,hi,w));data[b]=Math.round(mix(hi,lo,w));}}
 function texture(data,srgb=false){const t=new T.DataTexture(data,W,H,T.RGBAFormat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
 // A split-jaw surface has duplicate tangent frames along the animated seam.
 // Its derivative bump field is continuous across those frames in WebKit;
 // a tangent-space normal map produced a false specular band at that seam.
 return {map:texture(albedo,true),...(stage4&&!stage5?{normalMap:skinNormalTexture(T,height,W,H,{strength:adult?.90:1.05}),normalScale:new T.Vector2(.92,.92)}:{bumpMap:texture(height)}),roughnessMap:texture(rough)};
}
