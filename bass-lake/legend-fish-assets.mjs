// Original trophy-only meshes. +Z snout, -Z tail. Profile sections are
// normalized artist targets based on the species references, not measured scans.
const P={
 'channel-catfish':{w:[.07,.115,.127,.111,.085,.053,.024],h:[.033,.066,.094,.108,.095,.062,.028],color:[.42,.46,.43],back:[.18,.24,.25],belly:[.80,.79,.70],eye:[.14,.45,.010],fork:.092,rate:.75},
 'bluegill':{w:[.018,.048,.079,.083,.066,.041,.021],h:[.020,.091,.175,.205,.166,.081,.025],color:[.52,.61,.35],back:[.19,.29,.20],belly:[.85,.65,.28],eye:[.13,.42,.018],fork:.041,rate:1.25},
 'black-crappie-preview':{w:[.026,.052,.065,.074,.060,.037,.019],h:[.025,.087,.145,.178,.145,.073,.025],color:[.67,.72,.63],back:[.25,.36,.28],belly:[.85,.86,.76],eye:[.13,.46,.020],fork:.045,rate:1.05},
 'common-carp':{w:[.028,.066,.105,.126,.105,.067,.026],h:[.025,.081,.135,.165,.145,.078,.032],color:[.63,.49,.25],back:[.26,.25,.13],belly:[.85,.75,.49],eye:[.16,.43,.011],fork:.070,rate:.75},
 'rainbow-trout':{w:[.018,.051,.080,.090,.076,.046,.023],h:[.019,.065,.113,.133,.109,.065,.027],color:[.68,.72,.66],back:[.24,.36,.28],belly:[.88,.89,.83],eye:[.14,.38,.013],fork:.046,rate:1.1}
};
const knots=[0,.11,.25,.43,.62,.81,1],clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},gauss=x=>Math.exp(-x*x);
function interp(values,t){let i=0;while(i<knots.length-2&&t>knots[i+1])i++;const u=clamp((t-knots[i])/(knots[i+1]-knots[i]));const a=values[i],b=values[i+1],d=(b-a)/(knots[i+1]-knots[i]),m0=i===0?d:(b-values[i-1])/(knots[i+1]-knots[i-1]),m1=i===knots.length-2?d:(values[i+2]-a)/(knots[i+2]-knots[i]);const h=knots[i+1]-knots[i];return Math.max(.008,(2*u**3-3*u*u+1)*a+(u**3-2*u*u+u)*h*m0+(-2*u**3+3*u*u)*b+(u**3-u*u)*h*m1)}
const hash=(x,y)=>{const n=Math.sin(x*127.1+y*311.7+13.9)*43758.5453;return n-Math.floor(n)};
function noise(x,y){const i=Math.floor(x),j=Math.floor(y),u=smooth(0,1,x-i),v=smooth(0,1,y-j);return mix(mix(hash(i,j),hash(i+1,j),u),mix(hash(i,j+1),hash(i+1,j+1),u),v)}
export const heroSpecies=Object.freeze(Object.keys(P));
export function heroSection(species,t){const p=P[species];if(!p)throw Error('Unknown hero species '+species);return {w:interp(p.w,t),h:interp(p.h,t)}}
function skin(T,species,p){
 const W=1024,H=512,data=new Uint8Array(W*H*4),bump=new Uint8Array(data.length),rough=new Uint8Array(data.length),cat=species==='channel-catfish',blue=species==='bluegill',crap=species==='black-crappie-preview',carp=species==='common-carp',trout=species==='rainbow-trout';
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const t=(i+.5)/W,a=(j+.5)/H*Math.PI*2,y=Math.cos(a),flank=Math.abs(Math.sin(a)),back=smooth(.05,.95,y),belly=smooth(.05,.95,-y),body=smooth(.19,.30,t)*(1-smooth(.85,.98,t)),n=noise(t*32,j/H*35),n2=noise(t*78,j/H*93);
  let c=p.color.map((v,k)=>mix(mix(v,p.back[k],back*.85),p.belly[k],belly*.86));
  const field=noise(t*20,j/H*25),cellX=t*(carp?39:trout?100:60),cellY=j/H*(carp?23:trout?62:38),row=Math.floor(cellY),xx=(cellX+.5*(row%2))%1,yy=cellY%1,r=Math.hypot((xx-.20)*.9,(yy-.5)*1.1),rim=(1-smooth(.025,.10,Math.abs(r-.46)))*smooth(.12,.45,xx);
  const scales=cat?0:body,plate=smooth(.12,.8,xx)*(1-smooth(.38,.56,r)),seed=hash(Math.floor(cellX+.5*(row%2)),row),pattern=(n-.5)*.10+(n2-.5)*.045+scales*((seed-.5)*.12+plate*.10-rim*(carp?.23:.13));
  if(blue){const bar=gauss(Math.sin(t*26+noise(t*12,j/H*5)*.55)/.35)*body*flank;c=c.map(v=>v*(1-.24*bar));const ear=gauss((t-.265)/.029)*gauss((y-.16)/.30)*flank,cheek=gauss((t-.17)/.09)*flank; c=c.map((v,k)=>mix(mix(v,[.31,.53,.57][k],cheek*.43),[.035,.047,.039][k],ear*.96));}
  if(crap){const blot=smooth(.53,.76,field*.45+n*.35+n2*.20)*body*flank;c=c.map(v=>v*(1-.72*blot));}
  if(trout){const pink=gauss((y+.05)/.32)*flank*smooth(.04,.20,t)*(1-smooth(.86,1,t)),spot=smooth(.74,.88,n2)*smooth(-.55,.1,y)*smooth(.06,.16,t);c=c.map((v,k)=>mix(v,[.72,.36,.46][k],pink*.60)*(1-.70*spot));}
  if(cat){const dots=smooth(.77,.91,n2)*body*flank;c=c.map(v=>v*(1-.23*dots));}
  if(carp)c=c.map((v,k)=>v*(1+.10*(field-.5))+.018*body*(k===0?1:0));
  const gill=gauss((t-(.25-.035*y))/.005)*flank;c=c.map(v=>clamp(v*(1+pattern-.11*gill)));
  const k=(j*W+i)*4;data.set([...c.map(v=>Math.round(v*255)),255],k);const b=Math.round(255*clamp(.5+scales*(.12*plate-.14*rim)+.012*(n2-.5)));bump.set([b,b,b,255],k);const rgh=Math.round(255*clamp((cat?.48:.53)+scales*(.08*rim-.09*plate)+.06*(n-.5)));rough.set([rgh,rgh,rgh,255],k);
 }
 function tex(bytes,srgb){const t=new T.DataTexture(bytes,W,H,T.RGBAFormat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
 return {map:tex(data,true),bumpMap:tex(bump,false),roughnessMap:tex(rough,false)};
}
export function buildLegendFish(T,species){
 const p=P[species];if(!p)throw Error('Unknown hero species '+species);const cat=species==='channel-catfish',blue=species==='bluegill',crap=species==='black-crappie-preview',carp=species==='common-carp',trout=species==='rainbow-trout';
 const scene=new T.Group(),body=new T.Group();body.name='LegendBody';scene.add(body);scene.userData.legendSpecies=species;
 const point=(t,a)=>{const {w,h}=heroSection(species,t),s=Math.sin(a),y=Math.cos(a),head=1-smooth(.05,.24,t);return [w*s*(cat?1+.17*head:1),h*y*(cat&&y>0?1-.28*head:1)-(carp?.014:.006)*Math.sin(Math.PI*t),.48-.86*t]};
 const R=88,S=48,pos=[],uv=[],idx=[];for(let i=0;i<=R;i++)for(let j=0;j<=S;j++){pos.push(...point(i/R,j/S*2*Math.PI));uv.push(i/R,j/S);if(i<R&&j<S){const k=i*(S+1)+j;idx.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1)}}
 for(const row of [0,R]){const n=pos.length/3;pos.push(0,0,.48-.86*row/R);uv.push(row/R,.5);for(let j=0;j<S;j++){const k=row*(S+1)+j;idx.push(...(row===0?[n,k+1,k]:[n,k,k+1]))}}
 function mesh(positions,indices,mat,texcoords=null,colors=null){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));if(texcoords)g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return new T.Mesh(g,mat)}
 const material=new T.MeshStandardMaterial({...skin(T,species,p),color:0xffffff,roughness:1,metalness:0,bumpScale:cat?.00018:carp?.002:.0011,side:T.DoubleSide});material.name='LegendSkin_'+species;body.add(mesh(pos,idx,material,uv));
 const finmat=new T.MeshStandardMaterial({vertexColors:true,roughness:.66,transparent:true,opacity:.93,side:T.DoubleSide});finmat.name='LegendFin_'+species;
 // Each fin is a multi-ray curved membrane, not a single flat triangle.
 function fan(parent,name,base,edge,count=19,curve=.007){const q=[],ix=[],cols=[];for(let i=0;i<count;i++){const t=i/(count-1),a=base(t),b=edge(t);for(let j=0;j<=6;j++){const u=j/6,v=a.map((x,k)=>mix(x,b[k],u));v[0]+=curve*Math.sin(Math.PI*u)*Math.sin(Math.PI*t);q.push(...v);const ray=.88+.035*Math.cos(i*Math.PI)+.08*u;const color=carp?[.47,.34,.20]:blue?[.40,.44,.22]:cat?[.36,.39,.37]:[.44,.49,.43];cols.push(...color.map(x=>x*ray));if(i<count-1&&j<6){const k=i*7+j;ix.push(k,k+1,k+7,k+1,k+8,k+7)}}}const f=mesh(q,ix,finmat,null,cols);f.name=name;parent.add(f);return f}
 const dorsal=(start,end,height,name)=>fan(body,name,t=>{const u=mix(start,end,t);return point(u,0)},t=>{const u=mix(start,end,t),q=point(u,0);q[1]+=height*Math.pow(Math.sin(Math.PI*t),.72);q[2]-=.012*Math.sin(Math.PI*t);return q},23,.004);
 const anal=(start,end,height)=>fan(body,'Anal',t=>point(mix(start,end,t),Math.PI),t=>{const q=point(mix(start,end,t),Math.PI);q[1]-=height*Math.sin(Math.PI*t);return q},22,.004);
 if(cat){dorsal(.25,.42,.099,'Dorsal');dorsal(.78,.89,.036,'Adipose');anal(.52,.88,.075)}
 else if(trout){dorsal(.36,.54,.083,'Dorsal');dorsal(.80,.89,.027,'Adipose');anal(.68,.83,.046)}
 else if(carp){dorsal(.28,.76,.105,'LongDorsal');anal(.70,.86,.056)}
 else {dorsal(.25,.55,blue?.087:.078,'SpinyDorsal');dorsal(.55,.83,blue?.065:.101,'SoftDorsal');anal(.49,.83,blue?.076:.103)}
 const tail=new T.Group();tail.name='LegendTail';tail.position.z=-.38;body.add(tail);fan(tail,'Caudal',t=>[0,mix(-p.h[6],p.h[6],t),0],t=>[0,(t-.5)*(cat?.275:blue?.225:.240),-.16+p.fork*(1-Math.abs(2*t-1))],29,.005);
 for(const s of [-1,1]){
  const t0=.30,root=point(t0,s*Math.PI*.63);fan(body,'Pectoral'+s,t=>[root[0],root[1]-.014*t,root[2]-.028*t],t=>[root[0]+s*.055*Math.sin(Math.PI*t),root[1]-.085*Math.sin(Math.PI*t),root[2]-.13*t],17,s*.008);
  const u=blue||crap?.37:.55,base=point(u,s*Math.PI*.80);fan(body,'Pelvic'+s,t=>[base[0],base[1],base[2]-.03*t],t=>[base[0]+s*.035*Math.sin(Math.PI*t),base[1]-.065*Math.sin(Math.PI*t),base[2]-.10*t],15,s*.006);
  const eyePos=point(p.eye[0],s*Math.acos(p.eye[1])),eye=new T.Group();eye.position.set(eyePos[0]+s*.001,eyePos[1],eyePos[2]);eye.rotation.y=s*(Math.PI/2-.18);body.add(eye);
  for(const [name,col,r,z,flat] of [['EyeSocket',0x202a21,p.eye[2]*1.12,0,.58],['Iris',carp?0x967141:0x806c42,p.eye[2],p.eye[2]*.45,.50],['Pupil',0x0c1311,p.eye[2]*.72,p.eye[2]*.82,.42]]){const m=new T.MeshStandardMaterial({color:col,roughness:.24}),o=new T.Mesh(new T.SphereGeometry(r,18,12),m);o.name=name;o.position.z=z;o.scale.z=flat;eye.add(o)}
 }
 const mouthMat=new T.MeshStandardMaterial({color:0x3d3629,roughness:.72}),lipMat=new T.MeshStandardMaterial({color:carp?0x897048:cat?0x747c70:0x7c816a,roughness:.65});
 function tube(points,r,mat,name){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const o=new T.Mesh(new T.TubeGeometry(curve,24,r,6,false),mat);o.name=name;body.add(o)}
 for(const s of [-1,1]){
  const seam=Array.from({length:13},(_,i)=>{const t=i/12*(crap?.19:cat?.20:trout?.17:.095),q=point(t,s*(Math.PI*.55+.16*i/12));q[0]+=s*.0008;return q});tube(seam,carp?.0025:.0009,mouthMat,'JawSeam');if(carp||cat)tube(seam.map(q=>[q[0],q[1]-.006,q[2]]),carp?.0045:.0025,lipMat,'LowerLip');
  const gill=Array.from({length:20},(_,i)=>{const u=i/19,a=s*(.39+2.34*u),t=.255+.037*Math.sin(Math.PI*u),q=point(t,a);q[0]+=s*.0008;return q});tube(gill,.00065,mouthMat,'GillCover');
  if(cat||carp){const barbels=cat?[[.052,-.013,.145],[.026,.021,.065],[.025,-.030,.083],[.011,-.038,.064]]:[[.028,-.018,.050],[.015,-.022,.035]];for(const [x,y,len] of barbels){const z=.463; tube([[s*x,y,z],[s*(x+len*.32),y-.011,z-len*.12],[s*(x+len*.55),y-.035,z-len*.67]],cat?.0015:.0013,lipMat,'Barbel');}}
 }
 const finTracks=[];for(const s of [-1,1]){const name='Pectoral'+s,o=body.getObjectByName(name);if(o){const p=point(.30,s*Math.PI*.63);o.geometry.translate(-p[0],-p[1],-p[2]);o.position.set(...p);finTracks.push(new T.NumberKeyframeTrack(name+'.rotation[z]',[0,.25,.5,.75,1],[0,.07*s,0,-.07*s,0]));}}const swim=new T.NumberKeyframeTrack('LegendTail.rotation[y]',[0,.125,.25,.375,.5,.625,.75,.875,1],[0,.106,.15,.106,0,-.106,-.15,-.106,0].map(v=>v*p.rate)),idle=new T.NumberKeyframeTrack('LegendTail.rotation[y]',[0,.25,.5,.75,1],[0,.025,0,-.025,0].map(v=>v*p.rate));
 return {scene,tail,animations:[new T.AnimationClip('Swim',1,[swim,...finTracks]),new T.AnimationClip('Idle',1,[idle])]};
}
