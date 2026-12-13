// Threadfin shad, Dorosoma petenense. Procedural 3D prototype.
// Anatomical reference: https://dnr.sc.gov/fish/species/threadfinshad.html
// https://tpwd.texas.gov/huntwild/wild/species/threadfinshad/
// Local +X runs from snout to tail, +Y is dorsal. Total length is in metres.
// Profiles are artistic approximations, not specimen morphometrics.
const profile=[
 [0,.008,.008,-.006],[.025,.032,.018,-.003],[.09,.065,.039,.002],
 [.17,.093,.045,0],[.27,.118,.052,-.006],[.38,.129,.053,-.009],
 [.49,.115,.046,-.007],[.60,.083,.035,-.003],[.70,.041,.023,.005],[.78,.020,.013,.010]
];
export function shadProfile(x){
 const t=Math.max(0,Math.min(.78,x));let i=0;
 while(i<profile.length-2&&t>profile[i+1][0])i++;
 const a=profile[i],b=profile[i+1],w=(t-a[0])/(b[0]-a[0]);
 const hermite=k=>{
  const prev=profile[Math.max(0,i-1)],next=profile[Math.min(profile.length-1,i+2)],h=b[0]-a[0];
  const d=(b[k]-a[k])/h;
  const m0=(b[k]-prev[k])/(b[0]-prev[0]),m1=(next[k]-a[k])/(next[0]-a[0]);
  const limited=m=>d===0||m*d<=0?0:Math.sign(d)*Math.min(Math.abs(m),2*Math.abs(d));
  const w2=w*w,w3=w2*w;
  return (2*w3-3*w2+1)*a[k]+(w3-2*w2+w)*h*limited(m0)+(-2*w3+3*w2)*b[k]+(w3-w2)*h*limited(m1);
 };
 return {height:hermite(1),width:hermite(2),center:hermite(3)};
}
export function shadBend(x,time,frequency=3,amplitude=.065){
 const t=Math.max(0,Math.min(1,(x-.18)/.82));
 return amplitude*t*t*Math.sin(2*Math.PI*(frequency*time-1.15*t));
}
export function createThreadfinShad(T,{lengthM=.12,juvenile=false}={}){
 if(!Number.isFinite(lengthM)||lengthM<=0||lengthM>.4)throw new RangeError('Invalid fish length');
 const root=new T.Group();root.name='Threadfin shad';root.scale.setScalar(lengthM);
 const animated=[],owned=new Set();
 function mesh(geo,mat,name,bend=true){
  const m=new T.Mesh(geo,mat);m.name=name;root.add(m);owned.add(geo);owned.add(mat);
  if(bend){animated.push({geo,rest:new Float32Array(geo.attributes.position.array)});m.frustumCulled=false;}
  return m;
 }
 // Staggered scale rows are painted in a seamless longitudinal/azimuthal atlas.
 const W=1024,H=512,rgba=new Uint8Array(W*H*4),bump=new Uint8Array(W*H*4);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const u=i/(W-1),v=j/(H-1),x=u*.78,angle=v*Math.PI*2,up=Math.cos(angle);
  const dorsal=Math.max(0,up)**2,ventral=Math.max(0,-up);
  const row=Math.floor(v*24),su=(u*43+(row%2)*.5)%1,sv=(v*24)%1;
  const edge=Math.max(0,1-Math.abs(su-(.12+.55*(sv-.5)**2))/.075);
  const sheen=.5+.5*Math.sin((Math.floor(u*43)*13+row*7)*2.17);
  const scales=x>.18?(1-Math.exp(-(x-.18)*45)):0;
  const spot=Math.exp(-((((x-.235)/.017)**2+((up-.43)/.15)**2)**2));
  const gillX=.179+.037*(1-up*up)+.016*up;
  const gill=Math.exp(-(((x-gillX)/.0038)**2))*.28;
  const gillRim=Math.exp(-(((x-gillX+.009)/.008)**2))*.16;
  const highlight=(26*sheen-38*edge)*scales,shade=1-.85*spot-gill+gillRim;
  const k=(j*W+i)*4;
  for(const [c,base,dark] of [[0,176,112],[1,192,87],[2,203,68]])rgba[k+c]=Math.max(0,Math.min(255,(base-dark*dorsal+12*ventral+highlight+Math.sin(u*18+v*12+c*2.1)*9*scales)*Math.max(.08,shade)));
  rgba[k+3]=255;const h=Math.round(128+(1-edge)*35*scales);bump[k]=bump[k+1]=bump[k+2]=h;bump[k+3]=255;
 }
 function tex(bytes,color){const t=new T.DataTexture(bytes,W,H,T.RGBAFormat);t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;if(color)t.colorSpace=T.SRGBColorSpace;owned.add(t);return t;}
 const bodyMat=new T.MeshStandardMaterial({map:tex(rgba,true),bumpMap:tex(bump,false),bumpScale:.0018,metalness:.22,roughness:.29});
 const pos=[],uv=[],idx=[],rings=72,sides=40;
 for(let i=0;i<=rings;i++){
  const x=.78*i/rings,p=shadProfile(x);
  for(let j=0;j<=sides;j++){const a=j/sides*2*Math.PI;pos.push(x,p.center+p.height*Math.cos(a),p.width*Math.sin(a));uv.push(i/rings,j/sides);}
 }
 for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){const a=i*(sides+1)+j,b=a+sides+1;idx.push(a,a+1,b,b,a+1,b+1);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 mesh(g,bodyMat,'silver scaled body');
 // Fine radial striations and translucent edges replace sparse solid triangle fins.
 const FW=256,FH=128,finPixels=new Uint8Array(FW*FH*4);
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){
  const u=x/(FW-1),v=y/(FH-1),rays=24,phase=u*rays-Math.floor(u*rays);
  const ray=Math.exp(-Math.pow((phase-.5)/.10,2));
  const edgeFade=Math.min(1,v*8,(1-v)*14+.08);
  const grain=.5+.5*Math.sin(u*117+v*53);
  const k=(y*FW+x)*4;
  finPixels[k]=Math.round(152+65*ray+12*grain);finPixels[k+1]=Math.round(155+65*ray+12*grain);finPixels[k+2]=Math.round(145+65*ray+12*grain);
  finPixels[k+3]=Math.round(255*edgeFade*(.28+.46*ray+.10*grain));
 }
 const finTex=new T.DataTexture(finPixels,FW,FH,T.RGBAFormat);finTex.colorSpace=T.SRGBColorSpace;finTex.magFilter=T.LinearFilter;finTex.minFilter=T.LinearMipmapLinearFilter;finTex.generateMipmaps=true;finTex.needsUpdate=true;owned.add(finTex);
 const finMat=new T.MeshStandardMaterial({color:0xd7ca80,map:finTex,side:T.DoubleSide,transparent:true,opacity:.94,depthWrite:false,roughness:.47});
 const dorsalMat=new T.MeshStandardMaterial({color:0xa6b8b6,map:finTex,side:T.DoubleSide,transparent:true,opacity:.9,depthWrite:false,roughness:.48});
 const filamentMat=new T.MeshStandardMaterial({color:0xb8b8a0,transparent:true,opacity:.85,roughness:.5});
 const darkMat=new T.MeshStandardMaterial({color:0x353637,roughness:.55});
 function tube(points,r,mat,name,bend=true){return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(5,points.length*3),r,5,false),mat,name,bend);}
 function fin(name,base,edge,mat){
  const outline=new T.CatmullRomCurve3(edge.map(p=>new T.Vector3(...p)),false,'centripetal');
  const p=[],uv=[],ind=[],radial=7,along=40;
  for(let r=0;r<=radial;r++)for(let j=0;j<=along;j++){
   const v=r/radial,u=j/along,q=outline.getPoint(u),t=Math.max(.001,v);
   const camber=.008*Math.sin(Math.PI*t)*Math.sin(Math.PI*u);
   p.push(base[0]+(q.x-base[0])*t,base[1]+(q.y-base[1])*t,base[2]+(q.z-base[2])*t+camber);
   uv.push(u,v);
  }
  for(let r=0;r<radial;r++)for(let j=0;j<along;j++){const a=r*(along+1)+j,b=a+along+1;ind.push(a,b,a+1,b,b+1,a+1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ind);geo.computeVertexNormals();mesh(geo,mat,name);
 }
 fin('forked caudal fin',[.768,.01,0],[[.785,.032,0],[.90,.102,0],[1,.135,0],[.955,.065,0],[.875,.006,0],[.95,-.07,0],[1,-.135,0],[.90,-.095,0],[.785,-.012,0]],finMat);
 fin('dorsal fin',[.37,.114,0],[[.32,.12,0],[.40,.244,0],[.45,.195,0],[.50,.15,0],[.53,.102,0]],dorsalMat);
 tube([[.51,.128,0],[.59,.165,0],[.69,.177,0],[.78,.164,0],[.86,.148,0]],.0015,filamentMat,'elongated dorsal filament');
 fin('anal fin',[.55,-.09,0],[[.51,-.103,0],[.59,-.17,0],[.64,-.13,0],[.70,-.065,0],[.73,-.025,0]],finMat);
 for(const side of [-1,1]){
  fin('pectoral fin',[.19,-.025,.040*side],[[.19,-.029,.043*side],[.32,-.065,.077*side],[.35,-.085,.069*side],[.25,-.070,.051*side]],finMat);
  fin('pelvic fin',[.38,-.12,.025*side],[[.38,-.12,.026*side],[.47,-.19,.036*side],[.48,-.145,.025*side]],finMat);
  const eyeR=juvenile?.034:.031;
  const iris=new T.MeshStandardMaterial({color:0xc8ba86,metalness:.28,roughness:.3});
  const pupil=new T.MeshStandardMaterial({color:0x080c0c,roughness:.12});
  const eye=mesh(new T.SphereGeometry(eyeR,20,12),iris,'eye iris',false);eye.position.set(.095,.018,.038*side);eye.scale.z=.43;
  const black=mesh(new T.SphereGeometry(eyeR*.72,20,12),pupil,'eye pupil',false);black.position.set(.095,.018,.049*side);black.scale.z=.29;
  tube([[.004,-.008,side*.006],[.026,-.014,side*.014],[.049,-.014,side*.025]],.0013,darkMat,'terminal mouth',false);
 }
 function animate(time,speed=1){
  if(!Number.isFinite(time)||!Number.isFinite(speed))return;
  const frequency=2.2+Math.max(0,Math.min(3,speed)),amp=.035+Math.max(0,Math.min(2,speed))*.022;
  for(const {geo,rest} of animated){const p=geo.attributes.position;
   for(let i=0;i<rest.length;i+=3){p.array[i]=rest[i];p.array[i+1]=rest[i+1];p.array[i+2]=rest[i+2]+shadBend(rest[i],time,frequency,amp);}
   p.needsUpdate=true;geo.computeVertexNormals();
  }
 }
 return {root,animate,dispose(){for(const resource of owned)resource.dispose();root.removeFromParent();}};
}
