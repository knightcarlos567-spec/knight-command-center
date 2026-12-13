// Phase Two: deterministic, sparse, generic freshwater microhabitat.
// This is illustrative habitat, not a surveyed lake or species inventory.
export function layoutMicroHabitat(ground,gravel,seed=19281,dense=true){
 let state=seed>>>0;
 const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const rocks=[],grass=[],twigs=[],leaves=[];
 const range=(a,b)=>a+(b-a)*rand();
 const point=(x,z)=>({x,z,y:ground(x,z)});
 const near=(a,b,r)=>Math.hypot(a.x-b.x,a.z-b.z)<r;
 const valid=(x,z)=>x>-19&&x<19&&z>-37&&z<13;
 // Irregular stone groups, with isolated pieces and ample bare sediment.
 for(let i=0;i<66;i++){
  const x=i<3?[-.62,.68,1.1][i]:range(-18,18),z=i<3?[3.9,3.3,1.8][i]:range(-35,12);
  const count=i<3?3:Math.floor(range(1,5));
  for(let k=0;k<count;k++){
   const a=range(0,Math.PI*2),d=range(0,.48),px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;
   if(!valid(px,pz)||(i>=3&&rand()>.38+.55*gravel(px,pz)))continue;
   const r=range(.035,.15),p={...point(px,pz),r,ry:r*range(.42,.73),rz:r*range(.65,1.05),yaw:range(0,6.283),tone:rand()};
   if(!rocks.some(q=>near(p,q,(p.r+q.r)*.8)))rocks.push(p);
  }
 }
 // Irregular patches of short freshwater grasses with open sand corridors.
 // Additional pockets follow the near-to-middle swimming corridor, not a uniform lawn.
 const pockets=[[-.42,4.30,.24,7,'ribbon'],[.55,3.48,.34,9,'ribbon'],[-1.35,.70,.48,10,'broad'],
  [-.72,1.8,.50,13,'ribbon'],[1.25,.1,.58,12,'ribbon'],[-2.1,-2.2,.68,14,'ribbon'],
  [.1,-4.0,.63,12,'ribbon'],[2.0,-6.7,.74,13,'ribbon'],[-1.3,-8.9,.85,12,'ribbon']];
 for(let i=0;i<30;i++){
  const local=pockets[i];
  const x=local?local[0]:range(-17,17),z=local?local[1]:range(-33,10);
  const kind=local?local[4]:(i%6===0?'broad':'ribbon');
  const count=local?local[3]:Math.floor(range(3,9));
  const radius=local?local[2]:range(.22,.52),angle=range(0,6.283),ca=Math.cos(angle),sa=Math.sin(angle);
  for(let k=0;k<count;k++){
   const theta=range(0,6.283),d=radius*Math.sqrt(rand()),u=Math.cos(theta)*d,v=Math.sin(theta)*d*.60;
   const px=x+ca*u-sa*v,pz=z+sa*u+ca*v;
   if(!valid(px,pz)||rocks.some(q=>near({x:px,z:pz},q,q.r+.04)))continue;
   if(grass.some(q=>near({x:px,z:pz},q,.055)))continue;
   if(!local&&gravel(px,pz)>.80)continue;
   const height=kind==='broad'?range(.085,.17):range(.13,.27);
   grass.push({...point(px,pz),kind,height,yaw:range(0,6.283),tone:rand(),blades:Math.floor(range(4,7))});
  }
 }
 for(let i=0;i<75;i++){
  const x=i<3?[-.2,.45,-1.15][i]:range(-18,18),z=i<3?[3.7,2.6,2.3][i]:range(-34,11);
  if(rocks.some(q=>near({x,z},q,q.r+.13))||grass.some(q=>near({x,z},q,.13)))continue;
  const yaw=range(0,6.283),length=range(.065,.24);
  const endX=x+Math.cos(yaw)*length,endZ=z+Math.sin(yaw)*length;
  if(!valid(endX,endZ))continue;
  if(i%3===0)twigs.push({...point(x,z),endX,endZ,endY:ground(endX,endZ),r:range(.003,.009),tone:rand()});
  else leaves.push({...point(x,z),yaw,length:range(.035,.11),width:range(.015,.045),tone:rand()});
 }
 // Preserve the original inspection garden; grow additional irregular colonies
 // throughout the navigable lake. Suitability is relative to this fictional lake,
 // not a claim that a particular real species grows at these depths.
 const candidates=[];
 for(let i=0;i<110;i++){
  const x=range(-18,18),z=range(-35,11),y=ground(x,z),depth=8-y;
  const slope=Math.hypot(ground(x+.3,z)-ground(x-.3,z),ground(x,z+.3)-ground(x,z-.3))/.6;
  const sediment=gravel(x,z);
  const light=Math.exp(-.22*Math.max(0,depth-6));
  const score=light*(1-.68*sediment)*Math.exp(-2.2*slope)*range(.68,1.32);
  if(score>.19&&depth>0)candidates.push({x,z,score});
 }
 candidates.sort((a,b)=>b.score-a.score);
 const centers=[];
 for(const center of candidates){
  if(grass.length>=320||centers.length>=22)break;
  if(centers.some(p=>near(p,center,2.0)))continue;
  if(grass.some(p=>near(p,center,.85)))continue;
  centers.push(center);
  const radius=range(.45,1.25),yaw=range(0,Math.PI*2),ca=Math.cos(yaw),sa=Math.sin(yaw);
  const count=Math.floor(range(12,26));
  for(let k=0;k<count&&grass.length<320;k++){
   const theta=range(0,Math.PI*2),r=radius*Math.sqrt(rand());
   const u=r*Math.cos(theta),v=r*Math.sin(theta)*range(.40,.85);
   const x=center.x+ca*u-sa*v,z=center.z+sa*u+ca*v;
   if(!valid(x,z)||gravel(x,z)>.82||rocks.some(q=>near({x,z},q,q.r+.04))||
      grass.some(q=>near({x,z},q,.065))||twigs.some(q=>near({x,z},q,.16))||
      leaves.some(q=>near({x,z},q,.10)))continue;
   const kind=rand()<.13?'broad':'ribbon';
   grass.push({...point(x,z),kind,height:kind==='broad'?range(.085,.17):range(.12,.27),
    yaw:range(0,Math.PI*2),tone:rand(),blades:Math.floor(range(4,7))});
  }
 }
 // Step Two: irregular beds with dense cores, feathered margins and clear sand lanes.
 // Existing Step One objects retain exactly the same positions and dimensions.
 if(dense){
  const beds=[[-1.8,2.6,1.15,.68,52],[1.9,1.35,1.4,.85,64],
   [-2.7,-1.2,1.8,.95,82],[2.8,-3.3,1.95,1.15,92],
   [-3.1,-6.2,2.2,1.25,100],[3.3,-9.8,2.35,1.30,105],
   [-5.2,-13.1,2.0,1.25,86],[5.4,-15.8,2.25,1.45,94],
   [-8.2,-22.1,2.6,1.50,104],[9.1,-26.8,2.5,1.65,106]];
  // The existing 320 clumps remain unchanged; additions use a bounded budget.
  const baseline=grass.length,maxPlants=baseline+650;
  const corridor=z=>.42*Math.sin(z*.31);
  const totalWeight=beds.reduce((sum,bed)=>sum+bed[4],0);
  for(const [cx,cz,rx,rz,weight] of beds){
   if(grass.length>=maxPlants)break;
   const target=Math.floor(650*weight/totalWeight);
   const yaw=range(-.62,.62),ca=Math.cos(yaw),sa=Math.sin(yaw),phase=range(0,Math.PI*2);
   let accepted=0;
   for(let attempt=0;attempt<target*12&&accepted<target&&grass.length<maxPlants;attempt++){
    const theta=range(0,Math.PI*2),r=Math.sqrt(rand());
    const outline=1+.17*Math.sin(3*theta+phase)+.09*Math.cos(5*theta-phase);
    const compact=.78;
    const u=Math.cos(theta)*r*rx*outline*compact,v=Math.sin(theta)*r*rz*outline*compact;
    const x=cx+ca*u-sa*v,z=cz+sa*u+ca*v;
    if(!valid(x,z)||Math.abs(x-corridor(z))<.82)continue;
    const y=ground(x,z),depth=8-y;
    const slope=Math.hypot(ground(x+.3,z)-ground(x-.3,z),ground(x,z+.3)-ground(x,z-.3))/.6;
    const sediment=gravel(x,z);
    if(depth<=0||sediment>.82||slope>.75)continue;
    const edge=Math.max(0,Math.min(1,(1-r)/.45));
    const suitability=Math.exp(-.17*Math.max(0,depth-6))*(1-.55*sediment)*Math.exp(-1.6*slope);
    // Thin out margins, preserve gravel islands and vary density inside each colony.
    if(rand()>(.19+.81*edge)*(.40+.60*suitability))continue;
    if(rocks.some(q=>near({x,z},q,q.r+.04))||grass.some(q=>near({x,z},q,.085))||
       twigs.some(q=>near({x,z},q,.15))||leaves.some(q=>near({x,z},q,.08)))continue;
    const kind=rand()<.06?'broad':'ribbon';
    const height=kind==='broad'?range(.085,.17):.17+.25*(.26*rand()+.74*edge);
    grass.push({...point(x,z),kind,height,yaw:range(0,Math.PI*2),tone:rand(),
      blades:kind==='broad'?Math.floor(range(4,7)):Math.floor(range(6,9)),bed:true});accepted++;
   }
  }
 }
 return {rocks,grass,twigs,leaves};
}
// Sample an individual rooted leaf. Broad leaves have a narrow basal stem;
// grass ribbons flare gently and taper to a pointed tip. Growth and aging vary per blade.
export function sampleMicroLeaf(p,blade,t,side){
 const broad=p.kind==='broad';
 const v=Math.sin(p.x*17.31+p.z*9.73+blade*4.13);
 const age=.5+.5*Math.sin(p.x*12.7-p.z*8.31+blade*5.13+p.tone*7);
 const a=p.yaw+blade*2.39996+.55*v,dx=Math.cos(a),dz=Math.sin(a);
 const h=p.height*(.54+.46*Math.sin((blade+1)*1.73+p.tone*3)**2);
 const lean=h*(broad?.85:(p.bed?.65:.88))*(.75+.32*v)*(p.restoration?1.04+.18*age:1);
 const bend=lean*t**1.7,curve=.13*h*v*Math.sin(Math.PI*t)*t;
 const px=p.x+dx*bend-dz*curve,pz=p.z+dz*bend+dx*curve;
 const py=p.y-.008+h*(t-.23*t*t*t-(p.restoration&&!broad?.10*age*t**5:0));
 const w=(broad?.018:(p.bed?.0082:.0068))*(.75+.34*(v+1))*(p.restoration?1.18+.22*age:1);
 const bladeT=Math.max(0,(t-.24)/.76);
 const outline=broad?(t<.24?.14+.12*t: .17*(1-bladeT)+Math.sin(Math.PI*bladeT)**.78):
  (.22+.78*Math.sin(Math.PI*Math.min(1,t/.82))**.75)*(1-t**2.1)**.78;
 const width=w*Math.max(.008,outline)*(1+.065*Math.sin(t*23+v*3));
 const twist=.56*v*t+.20*Math.sin(t*5+v)*t+(p.restoration?.15*Math.sin(t*7+blade)*t*t:0);
 const edge=side*width;
 const rib=width*.27*(1-side*side)*Math.sin(Math.PI*t);
 const curled=edge*Math.sin(twist)+width*.09*side*side*Math.sin(t*7+v);
 const senescent=age>.88?(age-.88)/.12:0;
 const tip=Math.max(0,(t-.68)/.32)*senescent;
 const vein=broad?.012*Math.exp(-side*side*22)+.004*Math.cos(36*t+Math.abs(side)*6):.005*(1-Math.abs(side));
 return {x:px-dz*edge*Math.cos(twist),y:py+rib+curled,z:pz+dx*edge*Math.cos(twist),
  hue:.19+.065*p.tone-.10*tip+.009*side-(p.realism?.022:p.hero?.035:0),
  saturation:.23+.13*p.tone-.05*tip+(p.realism?.12:p.hero?.23:0),
  lightness:.075+.089*Math.sin(t*Math.PI*.82)+.022*p.tone+vein-.009*Math.abs(side)+.016*tip+(p.realism?-.019+.010*age:p.hero?.025:0)};
}
export function buildMicroHabitat(T,scene,ground,gravel,enabled=true,preparedLayout=null){
 const layout=enabled?(preparedLayout??layoutMicroHabitat(ground,gravel)):{rocks:[],grass:[],twigs:[],leaves:[]};
 const counts=Object.fromEntries(Object.entries(layout).map(([k,v])=>[k,enabled?v.length:0]));
 if(!enabled)return counts;
 const c=new T.Color(),dummy=new T.Object3D(),up=new T.Vector3(0,1,0);
 const addInstances=(geo,mat,items,configure)=>{
  if(!items.length)return;
  // Cull spatially separated rock groups without reducing geometry, shading,
  // counts, or placement. Small debris retains the previous single batch.
  const groups=new Map();
  const cell=12;
  for(const p of items){
   const key=mat.userData.habitat==='rock'?Math.floor(p.x/cell)+':'+Math.floor(p.z/cell):'all';
   if(!groups.has(key))groups.set(key,[]);
   groups.get(key).push(p);
  }
  for(const group of groups.values()){
   const mesh=new T.InstancedMesh(geo,mat,group.length);
   group.forEach((p,i)=>{configure(p);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,c)});
   mesh.computeBoundingSphere();scene.add(mesh);
  }
 };
 function stoneGeometry(variant){
 const rockGeo=new T.SphereGeometry(1,20,12),rp=rockGeo.attributes.position,rc=[];
 const phase=variant*1.71;
 for(let i=0;i<rp.count;i++){
  const x=rp.getX(i),y=rp.getY(i),z=rp.getZ(i);
  // Direction-dependent erosion: irregular shoulders, broad worn planes and localized chips.
  // Keep vertices within the previous conservative placement envelope; do not change instance positions.
  const f=1+.10*Math.sin(3*x+2*z+phase)*Math.cos(4*y-phase)+.035*Math.sin(7*z-2*x+phase)+.018*Math.cos(11*x+8*y-9*z);
  const flatten=[.08,.12,.19,.24][variant];
  const facet=[.05,.13,.09,.17][variant];
  const wear=v=>v*(1-facet)+facet*Math.sign(v)*Math.sqrt(Math.abs(v));
  const chip=Math.pow(Math.max(0,Math.sin(5*x-3*z+phase)*Math.cos(4*y+phase)),5)*.065;
  const px=wear(x)*f*(1-chip),pz=wear(z)*f*(1-chip);
  const crown=y*f-flatten*Math.max(0,y)**2-chip*Math.max(0,y);
  rp.setXYZ(i,px,crown,pz);
  const grain=.5+.5*Math.sin(17*x+11*z+phase)*Math.cos(13*y-7*z);
  const seam=.5+.5*Math.sin(12*(y+.20*x-.13*z)+1.4*Math.sin(5*x+phase));
  const vein=T.MathUtils.smoothstep(seam,.86,.99)*.17;
  const patch=.5+.5*Math.sin(4.7*x+3.1*z+phase)*Math.cos(5.2*y-2.4*z-phase);
  const film=T.MathUtils.smoothstep(patch,.50,.88)*T.MathUtils.smoothstep(y,-.50,.30)*(.58+.25*(1-grain));
  const shade=(.65+.35*T.MathUtils.smoothstep(y,-.65,.55))*(.72+.28*grain)*(1-chip*1.8);
  rc.push(shade*(1-.39*film)+vein,shade*(.96+.02*film)+vein*.82,shade*(.89-.48*film)+vein*.64);
 }
 rockGeo.setAttribute('color',new T.Float32BufferAttribute(rc,3));
 rockGeo.computeVertexNormals();rockGeo.computeBoundingSphere();return rockGeo;}

 const rockMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.97});
 rockMat.userData.habitat='rock';
 for(let variant=0;variant<4;variant++)addInstances(stoneGeometry(variant),rockMat,layout.rocks.filter(p=>Math.min(3,Math.floor(p.tone*4))===variant),p=>{
  dummy.position.set(p.x,p.y-p.ry*.14,p.z);
  dummy.rotation.set(.13*Math.sin(p.yaw),p.yaw,.16*Math.cos(p.yaw));
  dummy.scale.set(p.r,p.ry,p.rz);
  const mineral=(Math.sin(p.x*37.2+p.z*19.7)*.5+.5);c.setHSL(.045+.065*mineral,.035+.15*mineral,.21+.25*p.tone);
 });
 // Spatial batches allow the renderer to cull vegetation behind the swimmer.
 // A shared material keeps shader compilation independent of batch count.
 const plantMat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.93});
 plantMat.userData.habitat='plant';
 function ribbons(items,kind){
  const pos=[],col=[],flex=[],idx=[];
  for(const p of items){
   for(let blade=0;blade<p.blades;blade++){
    const start=pos.length/3,steps=kind==='broad'?12:(p.realism?10:p.bed?5:9),across=kind==='broad'?4:2,stride=across+1;
    for(let j=0;j<=steps;j++){
     const t=j/steps;
     for(let k=0;k<=across;k++){
      const side=2*k/across-1,v=sampleMicroLeaf(p,blade,t,side);
      pos.push(v.x,v.y,v.z);c.setHSL(v.hue,v.saturation,v.lightness);
      col.push(c.r,c.g,c.b);flex.push(t);
     }
     if(j<steps)for(let k=0;k<across;k++){const a=start+j*stride+k;idx.push(a,a+1,a+stride,a+1,a+stride+1,a+stride)}
    }
   }
  }
  if(!pos.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  g.setAttribute('plantFlex',new T.Float32BufferAttribute(flex,1));g.setIndex(idx);g.computeVertexNormals();
  g.computeBoundingSphere();g.boundingSphere.radius+=.05;
  scene.add(new T.Mesh(g,plantMat));
 }
 const plantBatches=new Map();
 for(const p of layout.grass){
  const key=p.kind+':'+Math.floor(p.x/8)+':'+Math.floor(p.z/8);
  if(!plantBatches.has(key))plantBatches.set(key,[]);
  plantBatches.get(key).push(p);
 }
 for(const batch of plantBatches.values())ribbons(batch,batch[0].kind);
 const woodMat=new T.MeshStandardMaterial({roughness:1});woodMat.userData.habitat='wood';
 const a=new T.Vector3(),b=new T.Vector3(),axis=new T.Vector3();
 const twigGeo=new T.CylinderGeometry(.36,1,1,9,6),tp=twigGeo.attributes.position,tc=[];
 for(let i=0;i<tp.count;i++){
  const x=tp.getX(i),y=tp.getY(i),z=tp.getZ(i),ang=Math.atan2(z,x),t=y+.5;
  const bend=.23*Math.sin(Math.PI*t)+.075*Math.sin(2*Math.PI*t);
  const knot=.16*Math.exp(-((t-.36)**2)/.012);
  const bark=1+.11*Math.sin(ang*3+t*2)+.06*Math.cos(ang*7-t*3)+knot;
  tp.setXYZ(i,x*bark+bend,y,z*bark+.09*Math.sin(Math.PI*t));
  const groove=.5+.5*Math.cos(ang*5+1.4*Math.sin(t*5));
  const exposed=T.MathUtils.smoothstep(.5+.5*Math.sin(ang*2+t*9),.64,.92);
  const film=T.MathUtils.smoothstep(.5+.5*Math.cos(ang*2-t*7),.65,.95)*.48;
  const v=.64+.22*groove+.16*exposed;
  tc.push(v*(1-.22*film),v*(.88+.08*film),v*(.74-.18*film));
 }
 twigGeo.setAttribute('color',new T.Float32BufferAttribute(tc,3));twigGeo.computeVertexNormals();twigGeo.computeBoundingSphere();woodMat.vertexColors=true;
 addInstances(twigGeo,woodMat,layout.twigs,p=>{
  a.set(p.x,p.y+p.r*.45,p.z);b.set(p.endX,p.endY+p.r*.45,p.endZ);
  axis.subVectors(b,a);dummy.position.copy(a).addScaledVector(axis,.5);
  dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set(p.r,axis.length(),p.r);
  c.setHSL(.055+.025*p.tone,.20+.11*p.tone,.15+.12*p.tone);
 });
 // Broken side shoots, visual-only; do not modify the approved placement RNG.
 const shoots=layout.twigs.filter(p=>p.tone>.48).map(p=>{
  const dx=p.endX-p.x,dz=p.endZ-p.z,side=p.tone>.74?1:-1;
  const x=p.x+dx*.48,z=p.z+dz*.48;
  const endX=x+dx*.29-dz*.40*side,endZ=z+dz*.29+dx*.40*side;
  return {x,z,y:ground(x,z),endX,endZ,endY:ground(endX,endZ),r:p.r*.49,tone:p.tone};
 }).filter(p=>p.endX>-19&&p.endX<19&&p.endZ>-37&&p.endZ<13);
 addInstances(twigGeo,woodMat,shoots,p=>{
  a.set(p.x,p.y+p.r*.8,p.z);b.set(p.endX,p.endY+p.r*.45,p.endZ);
  axis.subVectors(b,a);dummy.position.copy(a).addScaledVector(axis,.5);
  dummy.quaternion.setFromUnitVectors(up,axis.clone().normalize());dummy.scale.set(p.r,axis.length(),p.r);
  c.setHSL(.061,.23,.16+.10*p.tone);
 });
 // Decaying leaves follow the terrain instead of floating over it.
 const lp=[],lc=[],li=[];
 for(const p of layout.leaves){
  const start=lp.length/3,dx=Math.cos(p.yaw),dz=Math.sin(p.yaw);
  const rows=10,across=4,stride=across+1,phase=p.tone*6.283;
  for(let j=0;j<=rows;j++){
   const t=j/rows,spread=Math.max(.012,Math.sin(t*Math.PI)**.82)*p.width*.5;
   for(let k=0;k<=across;k++){
    const side=2*k/across-1;
    const margin=1+.10*Math.sin(34*t+phase+side*2)-.20*T.MathUtils.smoothstep(Math.sin(t*21+phase+side*4),.70,1)*Math.abs(side);
    const bend=p.width*.14*Math.sin(Math.PI*t)*Math.sin(phase);
    const offset=spread*side*margin+bend;
    const x=p.x+dx*p.length*t-dz*offset,z=p.z+dz*p.length*t+dx*offset;
    const curled=.007*Math.abs(side)**2*(.5+.5*Math.sin(t*13+phase+side*2));
    const midrib=.005*(1-Math.abs(side))*Math.sin(t*Math.PI);
    lp.push(x,ground(x,z)+.003+curled+midrib,z);
    const decay=.5+.5*Math.sin(t*18+phase)*Math.cos(side*4-phase);
    const vein=side===0?.035: .016*Math.max(0,Math.cos(t*45-Math.abs(side)*5));
    c.setHSL(.045+.075*p.tone-.018*decay,.18+.20*p.tone,.13+.10*p.tone+vein-.047*decay);lc.push(c.r,c.g,c.b);
   }
   if(j<rows){for(let k=0;k<across;k++){const a=start+j*stride+k;li.push(a,a+stride,a+1,a+1,a+stride,a+stride+1)}}
  }
 }
 if(lp.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lp,3));g.setAttribute('color',new T.Float32BufferAttribute(lc,3));g.setIndex(li);g.computeVertexNormals();
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1});m.userData.habitat='wood';scene.add(new T.Mesh(g,m));
 }
 return counts;
}
