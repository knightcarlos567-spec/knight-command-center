// Restored from approved timber source at 990b6f9dcc0190da3c640a53d09843ead21150af.
// Independent random stream preserves existing lakebed and vegetation placement.
// This is procedural habitat geometry, not a surveyed real lake.
export function restoreTimber(T,scene,ground,habitatCollision,renderer,shadowSegments=null){
 let seed=41829;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const dummy=new T.Object3D(),c=new T.Color();
const woodCanvas=document.createElement('canvas');woodCanvas.width=256;woodCanvas.height=512;
const wc=woodCanvas.getContext('2d');wc.fillStyle='#777064';wc.fillRect(0,0,256,512);
for(let i=0;i<440;i++){const x=rand()*256,w=.5+rand()*5;wc.strokeStyle=['#403b30','#9a8b71','#5c5548','#aaa08a'][i%4];wc.globalAlpha=.2+rand()*.5;wc.lineWidth=w;wc.beginPath();wc.moveTo(x,0);for(let y=0;y<=512;y+=16)wc.lineTo(x+Math.sin(y*.023+i)*3+Math.sin(y*.06+i)*1.5,y);wc.stroke()}wc.globalAlpha=1;
const bark=new T.CanvasTexture(woodCanvas);bark.wrapS=bark.wrapT=T.RepeatWrapping;bark.colorSpace=T.SRGBColorSpace;
bark.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());const woodMat=new T.MeshStandardMaterial({map:bark,bumpMap:bark,bumpScale:.045,roughness:.98});woodMat.userData.habitat='wood';
// Curved, tapered woody skeleton; coherent attachment points and terrain-following roots.
// Keep the existing instanced cylinder batches instead of adding one draw call per branch.
const limbs=[];let collisionSegments=0;const V=(x,y,z)=>new T.Vector3(x,y,z);
function limb(a,b,r1,r2){if(a.distanceToSquared(b)>.000001){limbs.push({a,b,r1,r2});if(shadowSegments&&r1>=.04)shadowSegments.push({a:{x:a.x,y:a.y,z:a.z},b:{x:b.x,y:b.y,z:b.z},r:Math.max(r1,r2)});if(r1>=.065){habitatCollision.capsule(a,b,Math.max(r1,r2));collisionSegments++}}}
function curvedLimb(a,b,r1,r2,bend,steps){
 const axis=b.clone().sub(a), side=V(-axis.z,0,axis.x);
 if(side.lengthSq()<.001)side.set(1,0,0);side.normalize();
 const point=t=>a.clone().lerp(b,t).addScaledVector(side,Math.sin(Math.PI*t)*bend);
 let prev=point(0);for(let k=1;k<=steps;k++){const t=k/steps,q=point(t);limb(prev,q,T.MathUtils.lerp(r1,r2,(k-1)/steps),T.MathUtils.lerp(r1,r2,t));prev=q}
 return point;
}
for(let i=0;i<8;i++){
 const x=(i%2?-1:1)*(3+rand()*10),z=-3-i*3+rand()*2,base=V(x,ground(x,z)-.13,z);
 const top=base.clone().add(V((rand()-.5)*2.0,2.2+rand()*2.9,(rand()-.5)*2)),rad=.19+rand()*.25;
 const trunk=curvedLimb(base,top,rad,rad*.22,(rand()-.5)*.85,5);
 for(let j=0;j<4+(i%3);j++){
  const t=.22+j*.115,origin=trunk(t),angle=j*2.399+i+rand()*.65,len=.75+rand()*1.65;
  const tip=origin.clone().add(V(Math.cos(angle)*len,.32+rand()*1.12,Math.sin(angle)*len));
  const branch=curvedLimb(origin,tip,rad*(.34-.11*t),.018,(rand()-.5)*.42,3);
  const fork=branch(.56),dir=angle+(j%2?-.65:.72),fl=.3+rand()*.75;
  curvedLimb(fork,fork.clone().add(V(Math.cos(dir)*fl,.25+rand()*.48,Math.sin(dir)*fl)),.036,.007,(rand()-.5)*.18,2);
 }
 for(let j=0;j<5+(i%3);j++){
  const angle=j*6.283/(5+i%3)+i+rand()*.32,len=.75+rand()*1.5,rx=x+Math.cos(angle)*len,rz=z+Math.sin(angle)*len;
  const start=trunk(.09),mid=V(T.MathUtils.lerp(x,rx,.48),0,T.MathUtils.lerp(z,rz,.48));mid.y=ground(mid.x,mid.z)+.14+rand()*.13;
  const root=V(rx,ground(rx,rz)-.025,rz);
  curvedLimb(start,mid,rad*.45,rad*.22,.09,2);
  curvedLimb(mid,root,rad*.22,.012,(rand()-.5)*.16,2);
  if(j%2===0){const fx=mid.x+Math.cos(angle+.8)*.65,fz=mid.z+Math.sin(angle+.8)*.65;curvedLimb(mid,V(fx,ground(fx,fz),fz),rad*.12,.009,.05,2)}
 }
}
for(let i=0;i<6;i++){
 const x=(rand()-.5)*15,z=-4-i*3,angle=rand()*6.283,len=2.8+rand()*3,rad=.17+rand()*.24;
 const a=V(x,ground(x,z)+rad*.55,z),ex=x+Math.cos(angle)*len,ez=z+Math.sin(angle)*len,b=V(ex,ground(ex,ez)+rad*.48,ez);
 const log=curvedLimb(a,b,rad,rad*.42,(rand()-.5)*.4,5);
 for(let j=0;j<4;j++){const o=log(.15+j*.20),ang=angle+(j%2?-1:1)*(1.0+rand()*.7),l=.55+rand()*.85;
 const q=o.clone().add(V(Math.cos(ang)*l,.18+rand()*.65,Math.sin(ang)*l));curvedLimb(o,q,rad*.25,.014,(rand()-.5)*.22,3)}
}
for(let i=0;i<5;i++){
 const x=(rand()-.5)*20,z=-7-i*4;
 for(let j=0;j<10;j++){
  const ax=x+(rand()-.5)*1.8,az=z+(rand()-.5)*1.8,a=V(ax,ground(ax,az)+.025,az);
  const b=a.clone().add(V((rand()-.5)*3,.18+rand()*1.2,(rand()-.5)*3));
  const twig=curvedLimb(a,b,.026+rand()*.038,.006,(rand()-.5)*.36,3);
  const fork=twig(.61);curvedLimb(fork,fork.clone().add(V((rand()-.5)*.75,.15+rand()*.4,(rand()-.5)*.75)),.018,.004,.06,2);
 }
}
// Add a foreground inspection grove, without changing the recovered legacy timber.
const foregroundLogs=[[-3.1,2.2,-1.35,-1.3,.28],[3.4,-.7,1.8,-4.8,.24]];
for(const [x,z,ex,ez,rad] of foregroundLogs){
 const a=V(x,ground(x,z)+rad*.65,z),b=V(ex,ground(ex,ez)+rad*.50,ez);
 const log=curvedLimb(a,b,rad,rad*.48,.19,6);
 for(let j=0;j<5;j++){
  const o=log(.12+j*.16),side=j%2?-1:1,q=o.clone().add(V(side*(.45+rand()*.9),.25+rand()*.7,-.25-rand()*.55));
  const fork=curvedLimb(o,q,rad*.30,.019,(rand()-.5)*.18,3)(.6);
  curvedLimb(fork,fork.clone().add(V(side*.32,.27,-.36)),.027,.007,.06,2);
 }
 const root=log(.025);
 for(let j=0;j<7;j++){
  const ang=j*Math.PI*2/7,len=.48+rand()*.62,rx=x+Math.cos(ang)*len,rz=z+Math.sin(ang)*len;
  const mid=V((x+rx)/2,ground((x+rx)/2,(z+rz)/2)+.22,(z+rz)/2);
  curvedLimb(root,mid,rad*.42,rad*.19,.08,2);
  curvedLimb(mid,V(rx,ground(rx,rz)-.02,rz),rad*.19,.014,.05,2);
 }
}
for(const [x,z] of [[-3.6,-2.1],[3.2,-2.6]]){
 for(let j=0;j<11;j++){
  const ax=x+(rand()-.5)*1.35,az=z+(rand()-.5)*1.5,a=V(ax,ground(ax,az)+.035,az);
  const b=a.clone().add(V((rand()-.5)*1.8,.24+rand()*.9,(rand()-.5)*1.75));
  const twig=curvedLimb(a,b,.035+rand()*.043,.009,(rand()-.5)*.25,3);
  const fork=twig(.55);curvedLimb(fork,fork.clone().add(V((rand()-.5)*.7,.17+rand()*.35,(rand()-.5)*.7)),.022,.005,.06,2);
 }
}
// Combine branches into radius-ratio buckets to minimize mobile draw calls.
const axis=V(0,1,0),delta=new T.Vector3(),groups=new Map();
 // Spatial culling and closer taper ratios retain connected limb joints.
 for(const l of limbs){const ratio=Math.max(.1,Math.min(1,Math.round(l.r2/l.r1*10)/10)),key=ratio+':'+Math.floor((l.a.x+l.b.x)/16)+':'+Math.floor((l.a.z+l.b.z)/16);
  if(!groups.has(key))groups.set(key,{ratio,limbs:[]});groups.get(key).limbs.push(l);}
 const geometries=new Map();
 for(const {ratio,limbs:batch} of groups.values()){
  if(!geometries.has(ratio))geometries.set(ratio,new T.CylinderGeometry(ratio,1,1,12,2));
  const mesh=new T.InstancedMesh(geometries.get(ratio),woodMat,batch.length);mesh.name='Restored submerged timber';
  batch.forEach((l,i)=>{delta.subVectors(l.b,l.a);dummy.position.copy(l.a).lerp(l.b,.5);dummy.quaternion.setFromUnitVectors(axis,delta.clone().normalize());dummy.scale.set(l.r1,delta.length()+.008,l.r1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);c.setHSL(.075+rand()*.045,.18,.43+rand()*.20);mesh.setColorAt(i,c)});
  mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;mesh.computeBoundingSphere();scene.add(mesh);
 }
 const probe=limbs.find(l=>l.r1>=.15);const midpoint=probe.a.clone().lerp(probe.b,.5);
 return {standingTrees:8,fallenLogs:8,brushPiles:7,segments:limbs.length,collisionSegments,batches:groups.size,collisionProbe:habitatCollision.blocked(midpoint.x,midpoint.y,midpoint.z)};

}
