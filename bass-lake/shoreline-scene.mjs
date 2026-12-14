// Low-cost dry-bank vegetation. No changes to the submerged terrain or fish habitats.
export function buildDryBank(T,{scene,world,ground,detail}){
 if(!world?.contourPoint)return {count:0,update(){}};
 const shrubs=[],trees=[],groups=new Map(),o=new T.Object3D(),tint=new T.Color();
 let seed=91577;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<96;i++){
  const a=i*Math.PI*2/96,clump=.53*Math.sin(a*5+.8)+.32*Math.cos(a*8-.5)+.15*Math.sin(a*17);
  const p=world.contourPoint(a,0),center={x:0,z:-122.5},n=Math.hypot(p.x-center.x,p.z-center.z),dx=(p.x-center.x)/n,dz=(p.z-center.z)/n;
  for(let j=0;j<(clump>-.08?22:2);j++){
   const inland=5+Math.pow(rand(),1.3)*37,along=(rand()-.5)*18,x=p.x+dx*inland-dz*along,z=p.z+dz*inland+dx*along,y=ground(x,z);
   if(y<8.35)continue;shrubs.push({x,y,z,h:.4+rand()*.8,s:.40+rand()*.80});
   if(clump>.15&&j<4&&inland>12)trees.push({x,y,z,h:3+rand()*3.8,s:1+rand()*.8});
  }
 }
 const leaves=new T.MeshStandardMaterial({color:0x56643e,roughness:.93}),bark=new T.MeshStandardMaterial({color:0x635141,roughness:.94});
 leaves.userData.habitat='bank-foliage';bark.userData.habitat='wood';
 const leafGeo=new T.IcosahedronGeometry(1,1),trunkGeo=new T.CylinderGeometry(.48,1,1,6);const pv=leafGeo.attributes.position;for(let i=0;i<pv.count;i++){const x=pv.getX(i),y=pv.getY(i),z=pv.getZ(i),r=1+.17*Math.sin(x*12+y*7)*Math.cos(z*9-y*5);pv.setXYZ(i,x*r,y*r,z*r)}leafGeo.computeVertexNormals();
 function batch(name,geo,mat,items,pose){if(!items.length)return;const mesh=new T.InstancedMesh(geo,mat,items.length);mesh.name=name;items.forEach((p,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);pose(p,i);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);const k=.60+.43*(.5+.5*Math.sin(p.x*3.31+p.z*2.17+i));const ochre=.5+.5*Math.cos(p.x*.21+p.z*.31);tint.setRGB(k*(.87+.24*ochre),k,k*(.69+.15*ochre));mesh.setColorAt(i,tint)});mesh.computeBoundingSphere();g.add(mesh)}
 // Soft baked contact-shadow disks for vegetation, with no shadow render pass.
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=64;const ctx=shadowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(32,32,3,32,32,31);gradient.addColorStop(0,'rgba(30,32,19,.54)');gradient.addColorStop(.48,'rgba(30,32,19,.32)');gradient.addColorStop(1,'rgba(30,32,19,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,64,64);const shadowTex=new T.CanvasTexture(shadowCanvas);shadowTex.colorSpace=T.SRGBColorSpace;const shadowMat=new T.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide});const shadowGeo=new T.PlaneGeometry(2,2);shadowGeo.rotateX(-Math.PI/2);
 let g;
 for(const p of [...shrubs,...trees]){const key=Math.floor(p.x/48)+':'+Math.floor(p.z/48);if(!groups.has(key))groups.set(key,{shrubs:[],trees:[]});groups.get(key)[trees.includes(p)?'trees':'shrubs'].push(p)}
 for(const items of groups.values()){
  g=new T.Group();scene.add(g);items.group=g;
  batch('Vegetation contact shadows',shadowGeo,shadowMat,[...items.shrubs,...items.trees],p=>{o.position.set(p.x+.2*p.s,p.y+.035,p.z-.15*p.s);o.scale.set(p.s*1.1,1,p.s*.85)});
  batch('Dry-bank shrubs',leafGeo,leaves,items.shrubs.flatMap(p=>[p,{...p,x:p.x+.5*p.s,s:p.s*.65,h:p.h*.75},{...p,z:p.z-.4*p.s,s:p.s*.7,h:p.h*.6}]),p=>{o.position.set(p.x,p.y+p.h*.45,p.z);o.scale.set(p.s,p.h*.48,p.s*.8)});
  batch('Dry-bank tree trunks',trunkGeo,bark,items.trees,p=>{o.position.set(p.x,p.y+p.h*.39,p.z);o.scale.set(.12*p.s,p.h*.78,.12*p.s)});
  batch('Dry-bank tree crowns',leafGeo,leaves,items.trees.flatMap(p=>[{...p,dy:.76,scale:1.2},{...p,x:p.x+.5*p.s,dy:.91,scale:.75},{...p,z:p.z-.55*p.s,dy:.68,scale:.85}]),p=>{o.position.set(p.x,p.y+p.h*p.dy,p.z);o.scale.set(p.s*p.scale,p.s*p.scale*.92,p.s*p.scale*.84)});
 }
 function update(camera){for(const {group} of groups.values()){group.visible=camera.position.y>8.3&&group.children.some(m=>{const b=m.boundingSphere;return Math.hypot(camera.position.x-b.center.x,camera.position.z-b.center.z)<b.radius+Math.min(160,30+camera.position.y*1.2)})}}
 return {count:shrubs.length+trees.length,update};
}
