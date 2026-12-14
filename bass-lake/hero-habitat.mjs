import {rockClear} from './habitat-clearance.mjs';
// Authored foreground cover: continuous tapered tubes with shared UVs and natural
// radius variation; the original lake and its collision geometry stay intact.
export function addHeroHabitat(T,scene,ground,collision,shadowSegments){
 let state=91345;const rand=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296};
 const V=(x,y,z)=>new T.Vector3(x,y,z),at=(x,z,h)=>V(x,ground(x,z)+h,z),up=V(0,1,0);
 const pos=[],uv=[],colors=[],idx=[];let paths=0,casters=0;
 const c=new T.Color();
 function tube(points,r0,r1,rough=.12,sides=10){
  const curve=new T.CatmullRomCurve3(points),len=curve.getLength(),steps=Math.max(5,Math.ceil(len/.13)),frames=curve.computeFrenetFrames(steps,false),start=pos.length/3;
  let prev=null,prevR=0;
  const phase=rand()*6.283;
  for(let i=0;i<=steps;i++){
   const t=i/steps,p=curve.getPointAt(t),r=T.MathUtils.lerp(r0,r1,t)*(1+rough*.55*Math.sin(t*13+phase)+rough*.30*Math.cos(t*29-phase));
   if(prev&&Math.max(r,prevR)>.055){collision.capsule(prev,p,Math.max(r,prevR));shadowSegments?.push({a:prev,b:p,r:Math.max(r,prevR)});casters++}
   for(let j=0;j<=sides;j++){
    const a=j/sides*Math.PI*2,rr=r*(1+rough*Math.sin(a*3+t*7+phase)+rough*.5*Math.cos(a*7-t*8)),v=p.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr);
    pos.push(v.x,v.y,v.z);uv.push(j/sides,t*len/1.5);
    const bark=.5+.5*Math.sin(a*5+t*14+phase),film=T.MathUtils.smoothstep(.5+.5*Math.sin(t*7+a*2+phase),.64,.91);
    c.setHSL(.08+.055*film,.18+.13*film,.48+.12*bark);colors.push(c.r,c.g,c.b);
    if(i<steps&&j<sides){const k=start+i*(sides+1)+j;idx.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)}
   }prev=p;prevR=r;
  }
  paths++;return curve;
 }
 // Left foreground trunk with fractured branches, not a pile of disconnected cylinders.
 const trunk=tube([at(-4.7,3.8,.34),at(-3.45,2.8,.44),at(-2.65,1.1,.38),at(-2.1,-.4,.26)],.47,.20,.15,16);
 for(let i=0;i<7;i++){
  const p=trunk.getPointAt(.12+i*.105),a=rand()*6.283,l=.4+rand()*.75;
  tube([p,p.clone().add(V(Math.cos(a)*l*.4,.35,Math.sin(a)*l*.4)),p.clone().add(V(Math.cos(a)*l,.48+rand()*.33,Math.sin(a)*l))],.09+rand()*.045,.012,.13,8);
 }
 // A tangled right-hand root wad with a leaning broken stump and attached roots.
 const base=at(3.8,-2.0,.10),crown=at(3.5,-2.5,1.68);
 tube([base,at(3.62,-2.24,.74),crown,at(3.15,-2.8,2.05)],.43,.11,.20,16);
 for(let i=0;i<15;i++){
  const a=i*2.39996+rand()*.35,l=.85+rand()*1.65,x=3.8+Math.cos(a)*l,z=-2+Math.sin(a)*l;
  const root=at(3.8+Math.cos(a)*.16,-2+Math.sin(a)*.16,.22+rand()*1.0),mid=at(3.8+Math.cos(a)*l*.45,-2+Math.sin(a)*l*.45,.30+rand()*.45),end=at(x,z,-.025);
  const path=tube([root,mid,end],.07+rand()*.10,.012,.21,10);
  for(let j=0;j<2;j++){const o=path.getPointAt(.42+j*.24),ang=a+(j?-.8:.9),d=.35+rand()*.6;const ex=o.x+Math.cos(ang)*d,ez=o.z+Math.sin(ang)*d;tube([o,V((o.x+ex)/2,ground((o.x+ex)/2,(o.z+ez)/2)+.16,(o.z+ez)/2),at(ex,ez,-.02)],.035,.006,.13,7);}
 }
 // Dense irregular brush against the left flank; a central fish corridor remains open.
 for(let i=0;i<18;i++){
  const x=-3.8+(rand()-.5)*1.7,z=-2.9+(rand()-.5)*2.0,a=rand()*6.283,l=.55+rand()*1.25;
  const p=at(x,z,.025),mid=p.clone().add(V(Math.cos(a)*l*.48,.25+rand()*.4,Math.sin(a)*l*.48)),tip=p.clone().add(V(Math.cos(a)*l,.55+rand()*.6,Math.sin(a)*l));
  const branch=tube([p,mid,tip],.035+rand()*.045,.007,.15,7);
  const o=branch.getPointAt(.57);tube([o,o.clone().add(V(.24*Math.cos(a+.9),.22,.24*Math.sin(a+.9))),o.clone().add(V(.55*Math.cos(a+.9),.4,.55*Math.sin(a+.9)))],.020,.005,.14,6);
 }
 // Additional low branching logs at the outer margins, leaving central school routes open.
 let additionalCover=0;
 for(const [x,z,dx,dz] of [[-6.1,-7.9,1.4,-1.6],[6.8,-10.5,-1.2,-1.8],[-8.2,-15,1.4,-1.4]]){
  const trunk=tube([at(x,z,.20),at(x+dx*.50,z+dz*.50,.40),at(x+dx,z+dz,.21)],.24,.13,.19,12);additionalCover++;
  for(let j=0;j<4;j++){const p=trunk.getPointAt(.17+j*.19),a=(j%2?1:-1),tip=p.clone().add(V(a*(.37+rand()*.40),.42+rand()*.26,-.25-rand()*.35));tube([p,p.clone().lerp(tip,.55),tip],.065,.008,.18,8)}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
 const wood=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,color:0xb7aa88});wood.userData.habitat='wood';
 const timber=new T.Mesh(g,wood);timber.name='Restored submerged timber';scene.add(timber);
 // Water-worn cobbles with irregular forms, textured by existing rock photo loader.
 const rg=new T.IcosahedronGeometry(1,3),p=rg.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.15*Math.sin(x*4+y*3)*Math.cos(z*5-y*2)+.06*Math.sin(x*11-z*9+y*7);p.setXYZ(i,x*f,y*f*.69,z*f);}
 rg.computeVertexNormals();rg.computeBoundingSphere();
 const rm=new T.MeshStandardMaterial({color:0x9b956c,roughness:.97});rm.userData.habitat='rock';
 const rocks=[[-1.65,1.9,.28],[1.9,2.2,.44],[2.65,3.6,.38],[-2.8,-1.8,.52],[1.8,-4.8,.35],[4.3,-.2,.32],[-4.7,-5.1,.5],[3.1,-6.5,.46]].filter(([x,z,r])=>rockClear(collision.blocked,x,ground(x,z)+r*.22,z,r));
 const batch=new T.InstancedMesh(rg,rm,rocks.length),dummy=new T.Object3D();
 rocks.forEach(([x,z,r],i)=>{dummy.position.copy(at(x,z,r*.22));dummy.rotation.set(rand()*.18,rand()*6.283,rand()*.25);dummy.scale.set(r,r,r*(.75+rand()*.48));dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix);c.setHSL(.10+rand()*.045,.16,.50+rand()*.18);batch.setColorAt(i,c);const q=dummy.position.clone();collision.capsule(q,q,r*.75);shadowSegments?.push({a:q,b:q,r:r*.70});});
 batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true;batch.computeBoundingSphere();scene.add(batch);
 return {paths,casters,additionalCover,cobbles:rocks.length,triangles:idx.length/3,vertices:pos.length/3};
}
