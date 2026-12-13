import {plantSites,regionAt} from './expanded-terrain.mjs';
// Regional batched meshes; no third-party art or per-plant draw calls.
export function buildExpandedHabitat(T,{scene,ground,collision,waterTime,waterSurface,waterColor,waterSun,lakeOptics,world=null}){
 const layout=(world?.plantSites??plantSites)(ground),groups=new Map(),o=new T.Object3D(),up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3();
 const materials=[];
 function material(color,roughness=.85){const m=new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{waterTime,waterSurface,waterColor,waterSun,lakeLamp:waterTime.lamp??{value:0}});s.vertexShader='varying vec3 extWorld;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
  vec4 extP=vec4(transformed,1.0);
  #ifdef USE_INSTANCING
  extP=instanceMatrix*extP;
  #endif
  extWorld=(modelMatrix*extP).xyz;`);s.fragmentShader='varying vec3 extWorld;\n'+lakeOptics+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float extDepth=max(0.0,waterSurface-extWorld.y);
  outgoingLight*=exp(-extDepth*vec3(.08,.035,.047))*(.95+.45*lakeFocus(extWorld)*exp(-extDepth*.25));
  outgoingLight=lakeTransport(outgoingLight,extWorld);
  #include <opaque_fragment>`);};m.customProgramCacheKey=()=> 'expanded-habitat-optics-v1';materials.push(m);return m;
 }
 function batch(region,name,geo,mat,items,pose){if(!items.length)return;let g=groups.get(region);if(!g){g=new T.Group();g.name='Expanded habitat '+region;groups.set(region,g);scene.add(g)}
  const mesh=new T.InstancedMesh(geo,mat,items.length);mesh.name=name;mesh.instanceMatrix.setUsage(T.StaticDrawUsage);
  items.forEach((p,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);pose(o,p,i);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)});
  mesh.computeBoundingSphere();g.add(mesh);
 }
 function cylinder(o,p,q,r){a.set(p.x,p.y,p.z);b.set(q.x,q.y,q.z);o.position.copy(a).add(b).multiplyScalar(.5);b.sub(a);o.quaternion.setFromUnitVectors(up,b.clone().normalize());o.scale.set(r,b.length(),r)}
 const leaf=new T.Shape();leaf.moveTo(0,0);for(let i=0;i<=30;i++){const t=.20+(Math.PI*2-.40)*i/30;leaf.lineTo(Math.cos(t)*(1+.045*Math.cos(t*5)),Math.sin(t)*(1+.025*Math.sin(t*7)))}leaf.lineTo(0,0);
 const leafGeo=new T.ShapeGeometry(leaf,24);leafGeo.rotateX(-Math.PI/2);
 const stemGeo=new T.CylinderGeometry(1,1,1,5),rockGeo=new T.IcosahedronGeometry(1,1),woodGeo=new T.CylinderGeometry(.56,1,1,8);
 const grassGeo=new T.PlaneGeometry(1,1,1,3);grassGeo.translate(0,.5,0);const grassMat=material(0x476b32),benthicMat=material(0x8d765a);
 const padMat=material(0x496a28),stemMat=material(0x526d35),reedMat=material(0x7e7739),rockMat=material(0x777064),woodMat=material(0x49392b),veinMat=material(0x778c42);
 const regions=[...new Set(Object.values(layout).flat().map(p=>p.region))];
 for(const region of regions){
  const pads=layout.pads.filter(p=>p.region===region),reeds=layout.reeds.filter(p=>p.region===region),rocks=layout.rocks.filter(p=>p.region===region),trees=layout.timber.filter(p=>p.region===region);
  batch(region,'Lily pads · underwater surfaces',leafGeo,padMat,pads,(o,p)=>{o.position.set(p.x,7.84,p.z);o.rotation.y=p.angle;o.scale.set(p.radius,1,p.radius*.89)});
  batch(region,'Rooted lily stems',stemGeo,stemMat,pads,(o,p)=>cylinder(o,{x:p.x-.06,y:p.y,z:p.z+.05},{x:p.x,y:7.84,z:p.z},.012));
  const veins=pads.flatMap(p=>Array.from({length:5},(_,i)=>({p,t:p.angle+(i+1)*Math.PI/3})));
  batch(region,'Lily leaf veins',stemGeo,veinMat,veins,(o,{p,t})=>cylinder(o,{x:p.x,y:7.833,z:p.z},{x:p.x+Math.cos(t)*p.radius*.81,y:7.833,z:p.z+Math.sin(t)*p.radius*.72},.003));
  batch(region,'Shoreline reeds',stemGeo,reedMat,reeds.flatMap(p=>[p,{...p,x:p.x+.05,height:p.height*.8},{...p,z:p.z-.07,height:p.height*.7}]),(o,p)=>cylinder(o,p,{x:p.x+.07*Math.sin(p.angle),y:p.y+p.height,z:p.z+.08*Math.cos(p.angle)},.014));
  batch(region,'Rocky ledges and rubble',rockGeo,rockMat,rocks,(o,p)=>{o.position.set(p.x,p.y+p.radius*.24,p.z);o.scale.set(p.radius,p.radius*.65,p.radius*.8);o.rotation.y=p.angle;collision.ellipsoid(o.position.clone(),{x:p.radius,y:p.radius*.65,z:p.radius*.8},(x,y,z)=>({x,y,z}))});
  const grass=(layout.grass??[]).filter(p=>p.region===region),benthos=(layout.benthos??[]).filter(p=>p.region===region);
  batch(region,'Submerged pondweed and ribbon grass',grassGeo,grassMat,grass.flatMap(p=>Array.from({length:5},(_,i)=>({...p,angle:p.angle+i*1.25,h:p.height*(.65+i*.08)}))),(o,p)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(.17,p.angle,.13);o.scale.set(.065,p.h,1)});
  batch(region,'Benthic invertebrate habitat markers',rockGeo,benthicMat,benthos,(o,p)=>{o.position.set(p.x,p.y+.025,p.z);o.scale.set(p.radius,.025,p.radius*.38);o.rotation.y=p.angle});
  const branches=trees.flatMap(p=>{const end=p.fallen?{x:p.x+Math.cos(p.angle)*p.height,y:ground(p.x+Math.cos(p.angle)*p.height,p.z+Math.sin(p.angle)*p.height)+.25,z:p.z+Math.sin(p.angle)*p.height}:{x:p.x+.25,y:p.y+p.height,z:p.z-.12};const start={x:p.x,y:p.y+.08,z:p.z};return [{a:start,b:end,r:p.radius},...Array.from({length:3},(_,i)=>{const t=.35+i*.17,q={x:start.x+(end.x-start.x)*t,y:start.y+(end.y-start.y)*t,z:start.z+(end.z-start.z)*t},ang=p.angle+i*2.1;return {a:q,b:{x:q.x+Math.cos(ang)*1.1,y:Math.min(7.7,q.y+.9),z:q.z+Math.sin(ang)*1.1},r:p.radius*.38}})]});
  batch(region,'Flooded trunks and branches',woodGeo,woodMat,branches,(o,p)=>{cylinder(o,p.a,p.b,p.r);collision.capsule(p.a,p.b,p.r)});
 }
 let visibleRegions=0;
 function update(camera){visibleRegions=0;for(const [name,g] of groups){g.visible=g.children.some(m=>{const b=m.boundingSphere;return Math.hypot(camera.position.x-b.center.x,camera.position.z-b.center.z)<b.radius+38});if(g.visible)visibleRegions++}}
 return {update,cover:()=>[...(layout.grass??[]).filter((_,i)=>i%9===0),...layout.pads.filter((_,i)=>i%7===0).map(p=>({...p,height:7.84-p.y}))],metrics:()=>({pads:layout.pads.length,reeds:layout.reeds.length,rocks:layout.rocks.length,timber:layout.timber.length,regions:groups.size,grass:layout.grass?.length??0,benthos:layout.benthos?.length??0,visibleRegions,batches:[...groups.values()].reduce((n,g)=>n+g.children.length,0)})};
}
