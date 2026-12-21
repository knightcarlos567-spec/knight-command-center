import {scaleField} from './fish-scale-field.mjs';
import {skinNormalTexture} from './fish-skin-relief.mjs?v=realism-6a';
import {membraneMaterial} from './fish-surface-detail.mjs';
// Original trophy-only meshes. +Z snout, -Z tail. Profile sections are
// normalized artist targets based on the species references, not measured scans.
const P={
 'channel-catfish':{w:[.07,.115,.127,.111,.085,.053,.024],h:[.033,.066,.094,.108,.095,.062,.028],color:[.42,.46,.43],back:[.18,.24,.25],belly:[.80,.79,.70],eye:[.14,.45,.010],fork:.092,rate:.75},
 'bluegill':{w:[.018,.048,.079,.083,.066,.041,.021],h:[.020,.091,.175,.205,.166,.081,.025],color:[.52,.61,.35],back:[.19,.29,.20],belly:[.85,.65,.28],eye:[.13,.42,.018],fork:.041,rate:1.25},
 'black-crappie-preview':{w:[.026,.052,.065,.074,.060,.037,.019],h:[.025,.064,.142,.178,.145,.073,.025],color:[.67,.72,.63],back:[.25,.36,.28],belly:[.85,.86,.76],eye:[.13,.46,.020],fork:.045,rate:1.05},
 'common-carp':{w:[.028,.066,.105,.126,.105,.067,.026],h:[.025,.081,.135,.165,.145,.078,.032],color:[.63,.49,.25],back:[.26,.25,.13],belly:[.85,.75,.49],eye:[.16,.43,.011],fork:.070,rate:.75},
 'rainbow-trout':{w:[.018,.051,.080,.090,.076,.046,.023],h:[.019,.058,.096,.111,.093,.057,.027],color:[.68,.72,.66],back:[.24,.36,.28],belly:[.88,.89,.83],eye:[.14,.38,.013],fork:.046,rate:1.1}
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
  const field=noise(t*20,j/H*25),cellX=t*(carp?39:trout?100:65)+.16*noise(t*39,j/H*31),cellY=j/H*(carp?23:trout?62:40)+.19*noise(t*25,j/H*43);
  const {seed,edge:rim,plate,teeth}=scaleField(cellX,cellY,hash,{ctenoid:blue||crap});
  const scales=cat?0:body,pattern=(n-.5)*.10+(n2-.5)*.045+scales*((seed-.5)*.12+plate*.09-rim*(carp?.20:.11)-teeth*.018);
  if(blue){const bar=gauss(Math.sin(t*26+noise(t*12,j/H*5)*.55)/.35)*body*flank;c=c.map(v=>v*(1-.24*bar));const ear=gauss((t-.265)/.029)*gauss((y-.16)/.30)*flank,cheek=gauss((t-.17)/.09)*flank; c=c.map((v,k)=>mix(mix(v,[.31,.53,.57][k],cheek*.43),[.035,.047,.039][k],ear*.96));}
  if(crap){const blot=smooth(.49,.69,field*.45+n*.35+n2*.20)*body*flank;c=c.map(v=>v*(1-.79*blot));}
  if(trout){const pink=gauss((y+.05)/.32)*flank*smooth(.04,.20,t)*(1-smooth(.86,1,t)),spot=smooth(.74,.88,n2)*smooth(-.55,.1,y)*smooth(.06,.16,t);c=c.map((v,k)=>mix(v,[.72,.36,.46][k],pink*.60)*(1-.70*spot));}
  if(cat){const dots=smooth(.77,.91,n2)*body*flank;c=c.map(v=>v*(1-.23*dots));}
  if(carp)c=c.map((v,k)=>v*(1+.10*(field-.5))+.018*body*(k===0?1:0));
  const gill=gauss((t-(.25-.035*y))/.005)*flank;c=c.map(v=>clamp(v*(1+pattern-.11*gill)));
  const k=(j*W+i)*4;data.set([...c.map(v=>Math.round(v*255)),255],k);const b=Math.round(255*clamp(.5+scales*(.14*plate-.13*rim-.02*teeth)+.012*(n2-.5)));bump.set([b,b,b,255],k);const rgh=Math.round(255*clamp((cat?.37:.42)+scales*(.16*rim-.13*plate)+.09*(n-.5),.27,.75));rough.set([rgh,rgh,rgh,255],k);
 }
 function tex(bytes,srgb){const t=new T.DataTexture(bytes,W,H,T.RGBAFormat);t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=T.ClampToEdgeWrapping;t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
 return {map:tex(data,true),normalMap:skinNormalTexture(T,bump,W,H,{strength:cat?.16:carp?1.1:.85,bodyCircumference:blue||crap?.85:.68}),normalScale:new T.Vector2(.85,.85),roughnessMap:tex(rough,false)};
}
export function buildLegendFish(T,species){
 const p=P[species];if(!p)throw Error('Unknown hero species '+species);const cat=species==='channel-catfish',blue=species==='bluegill',crap=species==='black-crappie-preview',carp=species==='common-carp',trout=species==='rainbow-trout';
 const scene=new T.Group(),body=new T.Group();body.name='LegendBody';scene.add(body);scene.userData.legendSpecies=species;
 const point=(t,a)=>{const {w,h}=heroSection(species,t),s=Math.sin(a),y=Math.cos(a),head=1-smooth(.05,.24,t);return [w*s*(cat?1+.17*head:1),h*y*(cat&&y>0?1-.28*head:1)-(carp?.014:.006)*Math.sin(Math.PI*t),.48-.86*t]};
 const R=88,S=48,pos=[],uv=[],idx=[];for(let i=0;i<=R;i++)for(let j=0;j<=S;j++){pos.push(...point(i/R,j/S*2*Math.PI));uv.push(i/R,j/S);if(i<R&&j<S){const k=i*(S+1)+j;idx.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1)}}
 // Shared vertices at the first ring form a rounded, species-specific
 // snout rather than a flat cylindrical end cap. Retain narrow panfish
 // jaws and the broad, flattened catfish muzzle.
 const capAdvance=cat?.019:carp?.023:crap?.030:trout?.032:.019;
 const capPoint=(r,a)=>{const q=point(0,a);return [q[0]*r,q[1]*r,q[2]+capAdvance*(1-r*r)]};
 let ring=0;for(let layer=1;layer<=5;layer++){const r=1-layer/6,next=pos.length/3;
  for(let j=0;j<=S;j++){pos.push(...capPoint(r,j/S*2*Math.PI));uv.push(0,j/S)}
  for(let j=0;j<S;j++)idx.push(ring+j,next+j,ring+j+1,ring+j+1,next+j,next+j+1);
  ring=next;
 }
 const apex=pos.length/3;pos.push(...capPoint(0,0));uv.push(0,.25);for(let j=0;j<S;j++)idx.push(apex,ring+j+1,ring+j);
 const n=pos.length/3;pos.push(0,0,.48-.86);uv.push(1,.5);for(let j=0;j<S;j++){const k=R*(S+1)+j;idx.push(n,k,k+1)}
 function mesh(positions,indices,mat,texcoords=null,colors=null){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));if(texcoords)g.setAttribute('uv',new T.Float32BufferAttribute(texcoords,2));if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return new T.Mesh(g,mat)}
 const material=new T.MeshStandardMaterial({...skin(T,species,p),color:0xffffff,roughness:1,metalness:0,bumpScale:cat?.00018:carp?.002:.0011,side:T.DoubleSide});material.name='LegendSkin_'+species;const skinMesh=mesh(pos,idx,material,uv);skinMesh.name='LegendSkinMesh';body.add(skinMesh);
 // Weld the normals at UV-only duplicates around the dorsal seam. All
 // rings (body plus rounded snout) keep separate UVs but identical shading.
 {const n=skinMesh.geometry.attributes.normal;
 for(let i=0;i<=R+5;i++){const a=i*(S+1),b=a+S;
  const q=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();
  n.setXYZ(a,q.x,q.y,q.z);n.setXYZ(b,q.x,q.y,q.z);
 }}
 // Each fin is a multi-ray curved membrane, not a single flat triangle.
 function fan(parent,name,base,edge,count=19,curve=.007){const q=[],ix=[],cols=[],uv=[];for(let i=0;i<count;i++){const t=i/(count-1),a=base(t),b=edge(t);for(let j=0;j<=6;j++){const u=j/6,v=a.map((x,k)=>mix(x,b[k],u));v[0]+=curve*Math.sin(Math.PI*u)*Math.sin(Math.PI*t);q.push(...v);uv.push(t,u);const ray=.76+.13*Math.cos(i*Math.PI)+.11*u;cols.push(ray,ray,ray);if(i<count-1&&j<6){const k=i*7+j;ix.push(k,k+1,k+7,k+1,k+8,k+7)}}}const pigment=carp?[145,100,63]:blue?[128,132,82]:cat?[122,132,125]:trout?[133,144,138]:[142,148,117];const kind=name==='Caudal'?'caudal':name==='SpinyDorsal'||name==='LongDorsal'?'spiny':'soft';const f=mesh(q,ix,membraneMaterial(T,{rays:Math.max(8,Math.round(count*.72)),kind,pigment,name:'LegendFin_'+species}),uv,cols);f.name=name;parent.add(f);return f}
 const dorsal=(start,end,height,name,spines=0)=>fan(body,name,t=>point(mix(start,end,t),0),t=>{const q=point(mix(start,end,t),0);const arch=carp&&name==='LongDorsal'?Math.pow(Math.sin(Math.PI*t),.46)*(1.36-.86*t):cat&&name==='Dorsal'?Math.min(t/.20,1)*Math.pow(1-t,.72)*1.35:Math.pow(Math.sin(Math.PI*t),.72);const ray=spines?(.91+.09*Math.cos(t*spines*2*Math.PI)):1;q[1]+=height*arch*ray;q[2]-=.012*Math.sin(Math.PI*t);return q},spines?Math.max(17,spines*2+1):23,.004);
 const anal=(start,end,height)=>fan(body,'Anal',t=>point(mix(start,end,t),Math.PI),t=>{const q=point(mix(start,end,t),Math.PI);q[1]-=height*Math.sin(Math.PI*t);return q},22,.004);
 if(cat){dorsal(.25,.42,.099,'Dorsal',1);dorsal(.78,.89,.036,'Adipose');anal(.52,.88,.075)}
 else if(trout){dorsal(.36,.54,.083,'Dorsal');dorsal(.80,.89,.027,'Adipose');anal(.68,.83,.046)}
 else if(carp){dorsal(.28,.76,.105,'LongDorsal');anal(.70,.86,.056)}
 else {
  const split=blue?.54:.49,start=blue?.23:.25,end=.83,spines=blue?10:8;
  fan(body,'SpinyDorsal',t=>point(mix(start,split,t),0),t=>{const q=point(mix(start,split,t),0);q[1]+=(blue?.085:.077)*Math.min(1,t*4)*(.92+.08*Math.cos(2*Math.PI*spines*t));return q},2*spines+1,.004);
  fan(body,'SoftDorsal',t=>point(mix(split,end,t),0),t=>{const q=point(mix(split,end,t),0);q[1]+=(blue?.085:.077)*(1-t)+(blue?.025:.060)*Math.sin(Math.PI*t);q[2]-=.015*Math.sin(Math.PI*t);return q},23,.004);
  anal(blue?.54:.47,.83,blue?.076:.103);
 }
 const tail=new T.Group();tail.name='LegendTail';tail.position.z=-.38;body.add(tail);fan(tail,'Caudal',t=>[0,mix(-p.h[6],p.h[6],t),0],t=>{const q=2*t-1,round=Math.pow(Math.sin(Math.PI*t),.42);return [0,q*(cat?.142:blue?.114:.120),-(trout?.123:.12)-.041*round+(trout?.023:p.fork)*Math.exp(-Math.pow(q/(cat?.39:.32),2))]},29,.005);
 for(const s of [-1,1]){
  const t0=.30,root=point(t0,s*Math.PI*.63);fan(body,'Pectoral'+s,t=>[root[0],root[1]-.014*t,root[2]-.028*t],t=>{const v=Math.sin(Math.PI*t);return [root[0]+s*.060*v,root[1]-.014*t-(blue?.078:.105)*v*(.35+.65*t),root[2]-.028*t-(blue?.185:.14)*v*(1.24-.48*t)]},17,s*.008);
  const u=blue||crap?.37:.55,base=point(u,s*Math.PI*.80);fan(body,'Pelvic'+s,t=>[base[0],base[1],base[2]-.03*t],t=>{const v=Math.sin(Math.PI*t);return [base[0]+s*.035*v,base[1]-.065*v,base[2]-.03*t-.085*v]},15,s*.006);
  const eyePos=point(p.eye[0],s*Math.acos(p.eye[1])),eye=new T.Group();eye.position.set(eyePos[0]+s*.001,eyePos[1],eyePos[2]);eye.rotation.y=s*(Math.PI/2-.18);body.add(eye);
  for(const [name,col,r,z,flat] of [['EyeSocket',0x202a21,p.eye[2]*1.12,0,.58],['Iris',carp?0x967141:trout?0x8a794b:0x776748,p.eye[2],p.eye[2]*.45,.50],['Pupil',0x0c1311,p.eye[2]*.77,p.eye[2]*.82,.42]]){const m=new T.MeshStandardMaterial({color:col,roughness:name==='Pupil'?.12:.24}),o=new T.Mesh(new T.SphereGeometry(r,18,12),m);if(name==='Iris'){const a=o.geometry.attributes.position,colors=[];for(let k=0;k<a.count;k++){const theta=Math.atan2(a.getY(k),a.getX(k)),rho=Math.hypot(a.getX(k),a.getY(k))/r,t=(.82+.105*Math.sin(theta*31+rho*5)+.065*Math.cos(theta*47-rho*9))*(1-.23*smooth(.78,1,rho));colors.push(t,t*.98,t*.88)}o.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));m.vertexColors=true}o.name=name;o.position.z=z;o.scale.z=flat;eye.add(o)}
 }
 // Bluegill's opercular extension is a dark structural flap, not just a painted spot.
 if(blue){const m=new T.MeshStandardMaterial({color:0x171f17,roughness:.7,side:T.DoubleSide});
 for(const s of [-1,1]){const t=.283,a=s*Math.acos(.16),q=point(t,a),points=[[q[0]+s*.0025,q[1],q[2]]],ix=[];
  for(let j=0;j<=24;j++){const v=j/24*2*Math.PI,r=point(t+.037*Math.cos(v),a+s*.115*Math.sin(v));points.push([r[0]+s*.0025,r[1],r[2]]);if(j<24)ix.push(0,j+1,j+2);}
  const flap=mesh(points.flat(),ix,m);flap.name='OpercularFlap'+s;body.add(flap);}}
 const mouthMat=new T.MeshStandardMaterial({color:0x3d3629,roughness:.72}),lipMat=new T.MeshStandardMaterial({color:carp?0x897048:cat?0x747c70:0x7c816a,roughness:.65});
 function tube(points,r,mat,name){const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));const o=new T.Mesh(new T.TubeGeometry(curve,24,r,6,false),mat);o.name=name;body.add(o)}
 // Continue the two side jaw seams across the rounded snout; the lips
 // should not vanish when the viewer moves from the flank to the front.
 const a0=Math.PI*.55,tip=point(0,a0),w0=point(0,Math.PI/2)[0],h0=Math.abs(point(0,Math.PI)[1]),ym=tip[1]/h0;
 tube(Array.from({length:17},(_,i)=>{const x=tip[0]*(2*i/16-1),xn=x/w0,r=Math.min(1,Math.hypot(xn,ym)),a=Math.atan2(xn,ym),q=capPoint(r,a);q[2]+=.0006;return q}),carp?.0019:cat?.0011:.00075,mouthMat,'FrontJawSeam');

 for(const s of [-1,1]){
  const seam=Array.from({length:13},(_,i)=>{const t=i/12*(crap?.215:cat?.20:trout?.17:blue?.065:.095),q=point(t,s*(Math.PI*.55+.16*i/12));q[0]+=s*.0008;return q});tube(seam,carp?.0025:.0009,mouthMat,'JawSeam');if(carp||cat)tube(seam.map(q=>[q[0],q[1]-.006,q[2]]),carp?.0045:.0025,lipMat,'LowerLip');
  const gill=Array.from({length:20},(_,i)=>{const u=i/19,a=s*(.39+2.34*u),t=.255+.037*Math.sin(Math.PI*u),q=point(t,a);q[0]+=s*.0008;return q});tube(gill,.00065,mouthMat,'GillCover'+s);
  if(cat||carp){const barbels=cat?[[.052,-.013,.195],[.026,.021,.078],[.025,-.030,.102],[.011,-.038,.078]]:[[.028,-.018,.050],[.015,-.022,.035]];for(const [x,y,len] of barbels){const z=.463; tube([[s*x,y,z],[s*(x+len*.32),y-.011,z-len*.12],[s*(x+len*.55),y-.035-len*.12,z-len*.67]],cat?.0015:.0013,lipMat,'Barbel');}}
 }
 // Rear-body deformation and tail-root translation share one wave. The
 // peduncle stays connected through the cycle; anterior head/eye/barbel meshes
 // remain stable, and the pectoral fins provide low-speed posture control.
 const gait=cat?{amp:.046,wave:4.8}:carp?{amp:.042,wave:4.1}:trout?{amp:.048,wave:4.6}:crap?{amp:.028,wave:3.7}:{amp:.025,wave:3.4};
 const bend=(z,phase)=>{const k=smooth(0,1,(.08-z)/.46);return gait.amp*k*k*Math.sin(phase-gait.wave*k)};
 const flexMeshes=body.children.filter(o=>o.isMesh&&(o===skinMesh||['SpinyDorsal','SoftDorsal','Dorsal','LongDorsal','Adipose','Anal'].includes(o.name)));
 for(const o of flexMeshes){
  const g=o.geometry,p=g.attributes.position,n=g.attributes.normal;g.morphTargetsRelative=true;g.morphAttributes.position=[];g.morphAttributes.normal=[];
  for(const phase of [0,Math.PI/2]){const pp=[],nn=[];for(let i=0;i<p.count;i++){const z=p.getZ(i),dx=bend(z,phase),d=(bend(z+.001,phase)-bend(z-.001,phase))/.002,v=new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)-d*n.getX(i)).normalize();pp.push(dx,0,0);nn.push(v.x-n.getX(i),v.y-n.getY(i),v.z-n.getZ(i));}
   g.morphAttributes.position.push(new T.Float32BufferAttribute(pp,3));g.morphAttributes.normal.push(new T.Float32BufferAttribute(nn,3));}
  if(o===skinMesh){
   const respiration=[],normals=[];for(let i=0;i<p.count;i++){const z=p.getZ(i),x=p.getX(i),y=p.getY(i),mask=gauss((z-.25)/.048)*smooth(.014,.05,Math.abs(x))*gauss((y+.010)/.09),amount=(cat?.0035:blue||crap?.0028:.003)*mask;respiration.push(Math.sign(x)*amount,0,0);normals.push(0,0,0)}
   g.morphAttributes.position.push(new T.Float32BufferAttribute(respiration,3));
   const breath=g.clone(),bp=breath.attributes.position;
   for(let i=0;i<bp.count;i++)bp.setXYZ(i,p.getX(i)+respiration[i*3],p.getY(i),p.getZ(i));
   breath.computeVertexNormals();const bn=breath.attributes.normal;
   for(let i=0;i<=R+5;i++){const a=i*(S+1),b=a+S,q=new T.Vector3(bn.getX(a)+bn.getX(b),bn.getY(a)+bn.getY(b),bn.getZ(a)+bn.getZ(b)).normalize();bn.setXYZ(a,q.x,q.y,q.z);bn.setXYZ(b,q.x,q.y,q.z);}
   for(let i=0;i<p.count;i++){normals[i*3]=bn.getX(i)-n.getX(i);normals[i*3+1]=bn.getY(i)-n.getY(i);normals[i*3+2]=bn.getZ(i)-n.getZ(i);}
   g.morphAttributes.normal.push(new T.Float32BufferAttribute(normals,3));breath.dispose();
  }
  o.updateMorphTargets();g.computeBoundingSphere();
 }
 const gillSeams=body.children.filter(o=>o.name.startsWith('GillCover'));
 for(const o of gillSeams){const g=o.geometry,p=g.attributes.position,disp=[],norm=[];for(let i=0;i<p.count;i++){const z=p.getZ(i),x=p.getX(i),y=p.getY(i),mask=gauss((z-.25)/.048)*smooth(.014,.05,Math.abs(x))*gauss((y+.010)/.09),amount=(cat?.0035:blue||crap?.0028:.003)*mask;disp.push(Math.sign(x)*amount,0,0);norm.push(0,0,0)}g.morphTargetsRelative=true;g.morphAttributes.position=[new T.Float32BufferAttribute(disp,3)];g.morphAttributes.normal=[new T.Float32BufferAttribute(norm,3)];o.updateMorphTargets()}
 const fins=[];for(const s of [-1,1]){const name='Pectoral'+s,o=body.getObjectByName(name);if(o){const q=point(.30,s*Math.PI*.63);o.geometry.translate(-q[0],-q[1],-q[2]);o.position.set(...q);fins.push({name,s})}}
 function cycle(name,strength,pace){
  const duration=1/(p.rate*pace),times=Array.from({length:17},(_,i)=>duration*i/16),phase=i=>i/16*2*Math.PI,tracks=[];
  const vals=f=>times.map((_,i)=>f(phase(i)));
  for(const o of flexMeshes)for(const k of [0,1])tracks.push(new T.NumberKeyframeTrack(o.name+'.morphTargetInfluences['+k+']',times,vals(a=>strength*(k?Math.sin(a):Math.cos(a)))));
  // Respiratory movement is independent of tail amplitude; gill expansion
  // continues while the fish holds still, with species-specific cadence.
  const breathing=vals(a=>.5-.5*Math.cos(a*(name==='Idle'?2:1)));tracks.push(new T.NumberKeyframeTrack('LegendSkinMesh.morphTargetInfluences[2]',times,breathing));for(const gill of gillSeams)tracks.push(new T.NumberKeyframeTrack(gill.name+'.morphTargetInfluences[0]',times,breathing));
  tracks.push(new T.NumberKeyframeTrack('LegendTail.position[x]',times,vals(a=>strength*bend(-.38,a))));
  tracks.push(new T.NumberKeyframeTrack('LegendTail.rotation[y]',times,vals(a=>strength*.23*Math.sin(a-gait.wave-.8))));
  for(const {name:finName,s} of fins)tracks.push(new T.NumberKeyframeTrack(finName+'.rotation[z]',times,vals(a=>s*(.045+.075*Math.sin(a+s*.65))*(name==='Idle'?.8:1))));
  return new T.AnimationClip(name,duration,tracks);
 }
 return {scene,tail,animations:[cycle('Swim',1,1),cycle('Idle',.16,.44)]};
}
