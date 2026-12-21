import assert from 'node:assert/strict';
import * as T from './vendor/three.module.js';
import {buildBertha} from './bertha-hero-asset.mjs';
import {buildNaturalBass} from './natural-bass-asset.mjs';
import {buildLegendFish,heroSpecies} from './legend-fish-assets.mjs';
import {scaleField} from './fish-scale-field.mjs';
import {skinNormalTexture} from './fish-skin-relief.mjs';
import {createAdditionalFish} from './additional-fish.mjs';
import {compactFishAsset,compactFishGeometry,compactCrayfishAsset} from './compact-fish-model.mjs';

const audit=(name,asset)=>{
 let count=0,triangles=0;
 asset.scene.updateMatrixWorld(true);
 asset.scene.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,p=g.attributes.position;
  assert.ok(p.count>0,name+' has vertices');
  for(const [key,a] of Object.entries(g.attributes)){
   assert.equal(a.count,p.count,name+' '+key+' attribute length');
   assert.ok(a.array.every(Number.isFinite),name+' '+key+' finite');
  }
  if(g.index){assert.equal(g.index.count%3,0);assert.ok(g.index.array.every(i=>i>=0&&i<p.count),name+' valid indices');}
  count+=p.count;triangles+=(g.index?.count??p.count)/3;
 });
 assert.ok(count>0&&triangles>0);
 assert.ok(triangles<37000,name+' triangle budget');
 const size=new T.Box3().setFromObject(asset.scene).getSize(new T.Vector3());
 assert.ok(size.z>.8&&size.z<1.2,name+' normalized length');
 for(const clip of asset.animations??[])assert.ok(clip.validate(),name+' valid clip '+clip.name);
 console.log(name,count+' vertices',triangles+' triangles');
 return size;
};
// Overlapping scale arcs have no anterior ring, and smooth cycloid
// scales omit ctenoid micro-teeth; catfish have no scale relief.
const fixedHash=()=>.5;
assert.equal(scaleField(.03,.5,fixedHash).edge,0);
assert.ok(scaleField(.79,.5,fixedHash).edge>.9);
assert.equal(scaleField(.79,.5,fixedHash,{ctenoid:false}).teeth,0);
assert.equal(scaleField(.45,0,fixedHash).edge,0,'No straight row-boundary seam');
const bertha=buildBertha(T,{stage2:true,stage3:true,stage4:true,stage5:true});
const adult=buildNaturalBass(T);const bigSize=audit('Bertha',bertha),bassSize=audit('Adult bass',adult);
assert.equal(adult.scene.userData.anatomyVariant,'adult');
assert.ok(adult.scene.getObjectByName('BassBody').children.find(o=>o.material?.name==='Skin_Bass').geometry.attributes.berthaJaw,'Ordinary bass has same independent jaw rig');
assert.ok(bigSize.x>bassSize.x*1.12,'Trophy model has genuinely greater normalized girth');
const body=bertha.scene.getObjectByName('BassBody');
const skin=body.children.find(o=>o.material?.name==='Skin_Bass');
const jaw=skin.geometry.attributes.berthaJaw;
for(const [asset,rows,half] of [[bertha,160,40],[adult,112,32]]){
 const g=asset.scene.getObjectByName('BassBody').children.find(o=>o.material?.name==='Skin_Bass').geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv;
 const offset=Array.from(g.attributes.berthaJaw.array).findIndex(x=>x===1),h=half+1;
 for(let i=0;i<=rows;i++)for(const [a,b] of [[i*h,offset+i*h+h-1],[i*h+h-1,offset+i*h]]){
  assert.ok(new T.Vector3().fromBufferAttribute(p,a).distanceTo(new T.Vector3().fromBufferAttribute(p,b))<1e-6,'Closed jaw split coincident');
  assert.ok(new T.Vector3().fromBufferAttribute(n,a).distanceTo(new T.Vector3().fromBufferAttribute(n,b))<1e-6,'Closed jaw normals aligned');
  assert.ok(Math.abs(u.getX(a)-u.getX(b))<1e-6&&Math.abs(u.getY(a)-u.getY(b)-Math.round(u.getY(a)-u.getY(b)))<1e-6,'Closed jaw UV seam continuous');
 }
}
assert.ok(jaw.array.includes(0)&&jaw.array.includes(1)&&jaw.array.every(x=>x===0||x===1),'Independent upper/lower jaw skin preserved');
assert.equal(skin.material.map.image.width,1024);
assert.equal(skin.material.map.image.height,512);
function auditRelief(m,scaled=true){
 assert.ok(m.normalMap&&m.roughnessMap&&m.map,'Independent tangent normal, albedo and roughness channels');const {data,width,height}=m.normalMap.image;assert.equal(data.length,width*height*4);let varied=0;for(let i=0;i<data.length;i+=4){if(Math.abs(data[i]-128)>3||Math.abs(data[i+1]-128)>3)varied++;assert.ok(data[i+2]>=220,'Bounded skin normal relief');}if(scaled)assert.ok(varied>width*height*.015,'Scale relief varies spatially');else assert.ok(varied<width*height*.10,'Scaleless skin remains smooth');
 assert.equal(m.normalMap.colorSpace,T.NoColorSpace);assert.equal(m.normalMap.wrapT,T.RepeatWrapping);
}
for(const material of [skin.material,adult.scene.getObjectByName('BassBody').children.find(o=>o.material?.name==='Skin_Bass').material]){assert.ok(material.bumpMap&&material.roughnessMap&&!material.normalMap,'Split-jaw skin retains continuous derivative relief; no tangent seam');assert.equal(material.bumpMap.image.width,1024);}
const flat=skinNormalTexture(T,new Uint8Array(4*4*4).fill(128),4,4);assert.deepEqual([...flat.image.data.slice(0,4)],[128,128,255,255],'Flat heightfield has an upward tangent-space normal');
const fin=body.children.find(o=>o.material?.name==='Fin_Bass_pectoral');
assert.ok(fin&&fin.geometry.attributes.color,'Paired curved fin membrane');
function membrane(o){assert.ok(o.material.userData.anatomicalMembrane&&o.geometry.attributes.uv&&o.material.transparent&&!o.material.depthWrite,'Mapped translucent fin with depth-tested membrane');const data=o.material.map.image.data;let lo=255,hi=0;for(let i=3;i<data.length;i+=4){lo=Math.min(lo,data[i]);hi=Math.max(hi,data[i])}assert.ok(lo<170&&hi>210,'Separate ray and webbing opacity');}
membrane(fin);
fin.geometry.computeBoundingBox();
assert.ok(fin.geometry.boundingBox.max.x>bigSize.x*.43||fin.geometry.boundingBox.min.x<-bigSize.x*.43,'Fin extends out from torso');
assert.ok(body.children.some(o=>o.material?.name==='BerthaMouthInterior'),'Mouth lining preserved');
for(const stage of [{stage2:false},{stage2:true,stage3:true,stage4:false},{stage2:true,stage3:true,stage4:true,stage5:false}]){const a=buildBertha(T,stage);audit('Bertha compatibility '+JSON.stringify(stage),a);if(stage.stage4){const m=a.scene.getObjectByName('BassBody').children.find(o=>o.material?.name==='Skin_Bass').material;assert.ok(m.bumpMap&&!m.normalMap,'Retain the previously inspected bass atlas across all stage variants');}}
for(const species of heroSpecies){
 const asset=buildLegendFish(T,species);audit(species,asset);
 const scene=asset.scene,body=scene.getObjectByName('LegendBody');auditRelief(body.getObjectByName('LegendSkinMesh').material,species!=='channel-catfish');
 membrane(body.getObjectByName('LegendTail').getObjectByName('Caudal'));
 const clone=scene.clone(true),mixer=new T.AnimationMixer(clone),swim=asset.animations[0];mixer.clipAction(swim).play();mixer.update(swim.duration*.25);
 const sk=clone.getObjectByName('LegendSkinMesh'),tail=clone.getObjectByName('LegendTail');
 assert.ok(sk.morphTargetInfluences[1]>.90,'Detailed '+species+' trunk flex is applied to cloned actor');
 assert.ok(sk.morphTargetInfluences[2]>.45&&sk.morphTargetInfluences[2]<.55,'Independent gill respiration');for(const side of [-1,1])assert.equal(clone.getObjectByName('GillCover'+side).morphTargetInfluences[0],sk.morphTargetInfluences[2],'Gill seams move with respiration');
 assert.ok(sk.geometry.morphAttributes.position[2].array.every(x=>Math.abs(x)<.004),'Subtle bounded opercular expansion');
 const normals=sk.geometry.attributes.normal;
 for(let i=0;i<=93;i++){
 const a=i*49,b=a+48;
 assert.ok(new T.Vector3().fromBufferAttribute(normals,a).distanceTo(new T.Vector3().fromBufferAttribute(normals,b))<1e-6,'Dorsal UV seam normals coincide');
 const breath=sk.geometry.morphAttributes.normal[2];
 assert.ok(new T.Vector3().fromBufferAttribute(breath,a).distanceTo(new T.Vector3().fromBufferAttribute(breath,b))<1e-6,'Respiration preserves seam shading');
 }
 assert.ok(sk.geometry.morphAttributes.normal[2].array.some(x=>Math.abs(x)>.0001),'Breathing changes the surface normal as well as geometry');
 const p=sk.geometry.attributes.position;assert.ok(Array.from({length:p.count},(_,i)=>i).some(i=>p.getZ(i)>.49&&Math.abs(p.getX(i))<1e-6&&Math.abs(p.getY(i))<1e-6),'Rounded snout apex, not a flat cap');assert.ok(body.getObjectByName('FrontJawSeam'),'Jaw line continues across muzzle');let rear=-1;for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)+.38)<1e-5){rear=i;break}
 assert.ok(rear>=0);const v=sk.getVertexPosition(rear,new T.Vector3());assert.ok(Math.abs((v.x-p.getX(rear))-tail.position.x)<1e-5,'Caudal root follows trunk wave');
 assert.ok(asset.animations[1].duration>swim.duration,'Detailed idle cadence distinct');
 const rest=scene.clone(true),restMixer=new T.AnimationMixer(rest);restMixer.clipAction(asset.animations[1]).play();restMixer.update(asset.animations[1].duration*.25);assert.ok(rest.getObjectByName('LegendSkinMesh').morphTargetInfluences[2]>.95,'Resting fish still exchange water across gills');
 if(species==='bluegill'||species==='black-crappie-preview'){
  const a=body.getObjectByName('SpinyDorsal').geometry.attributes.position,b=body.getObjectByName('SoftDorsal').geometry.attributes.position;
  assert.ok(new T.Vector3().fromBufferAttribute(a,a.count-1).distanceTo(new T.Vector3().fromBufferAttribute(b,6))<1e-6,'Connected panfish dorsal sections');
 }
 if(species==='bluegill')assert.ok(body.getObjectByName('OpercularFlap1')&&body.getObjectByName('OpercularFlap-1'),'Structural opercular flaps');
 if(species==='channel-catfish')assert.equal(body.children.filter(o=>o.name==='Barbel').length,8,'Eight catfish barbels');
 if(species==='common-carp')assert.equal(body.children.filter(o=>o.name==='Barbel').length,4,'Four carp barbels');
 if(species==='rainbow-trout'||species==='channel-catfish')assert.ok(body.getObjectByName('Adipose'),'Adipose fin preserved');
}
const tailFork=species=>{
 const p=compactFishGeometry(T,species).attributes.position;
 let tip=Infinity,center=Infinity;
 for(let i=0;i<p.count;i++){const z=p.getZ(i),y=p.getY(i);if(z<-.44){tip=Math.min(tip,z);if(Math.abs(y)<1e-6)center=Math.min(center,z);}}
 return center-tip;
};
assert.ok(tailFork('channel-catfish')>tailFork('largemouth-bass')+.05,'Catfish deeper fork than bass');
assert.ok(tailFork('common-carp')>tailFork('bluegill')+.03,'Carp deeper fork than bluegill');
const compact=['largemouth-bass','bluegill','black-crappie-preview','channel-catfish','rainbow-trout','common-carp','shad','shiner'];
for(const species of compact){
 const asset=compactFishAsset(T,species);
 audit('Compact '+species,asset);
 assert.equal(asset.scene.getObjectByName('CompactBody').material.userData.habitat,'fish-morph','Prevent double observer tail displacement');
 const g=asset.scene.getObjectByName('CompactBody').geometry;
 // The first body ring begins at +.47; the new cap center closes it.
 const p=g.attributes.position;
 assert.equal(g.morphAttributes.position.length,2,species+' two continuous tail-wave modes');
 const mode=g.morphAttributes.position[0],mode2=g.morphAttributes.position[1];
 let headMovement=0,tailMovement=0;
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i),amplitude=Math.hypot(mode.getX(i),mode2.getX(i));
  if(z>.20)headMovement=Math.max(headMovement,amplitude);
  if(z<-.45)tailMovement=Math.max(tailMovement,amplitude);
 }
 assert.equal(headMovement,0,species+' fixed eyes/jaw during tail wave');
 assert.ok(tailMovement>.025&&tailMovement<.10,species+' bounded visible tail propulsion');
 const instance=asset.scene.clone(true),mixer=new T.AnimationMixer(instance),swim=asset.animations[0],body=instance.getObjectByName('CompactBody');
 mixer.clipAction(swim).play();mixer.update(swim.duration*.25);assert.ok(body.morphTargetInfluences[1]>.95,species+' live mixer binds clone tail wave');
 assert.equal(asset.scene.getObjectByName('CompactBody').morphTargetInfluences[1],0,species+' independently animated instance');
 assert.ok(asset.animations[1].duration>swim.duration,species+' idle tail cadence slower than swim');
 assert.ok(Array.from({length:p.count},(_,i)=>i).some(i=>Math.abs(p.getZ(i)-.47)<1e-5&&Math.abs(p.getX(i))<1e-6&&Math.abs(p.getY(i))<1e-6),species+' snout capped');
 for(const eye of asset.scene.children.filter(o=>o.name.startsWith('Eye'))){
  const radius=eye.geometry.parameters.radius;
  let closest=Infinity;
  for(let i=0;i<p.count;i++)closest=Math.min(closest,eye.position.distanceTo(new T.Vector3().fromBufferAttribute(p,i)));
  assert.ok(closest<radius*2.5,species+' eye remains anchored to body');
 }
}
const shad=compactFishGeometry(T,'shad'),shiner=compactFishGeometry(T,'shiner');
// R160's instanced renderer cannot use individual Mesh morph weights.
// The forage-school path must use static compactFishGeometry, not compactFishAsset.
for(const g of [shad,shiner]){
 const batch=new T.InstancedMesh(g,new T.MeshStandardMaterial(),4);
 assert.equal(Object.keys(batch.geometry.morphAttributes).length,0,'Batched forage must not require individual morph influences');
 assert.ok(batch.isInstancedMesh);
 batch.dispose();
}

assert.ok(shad.boundingBox.max.y>shiner.boundingBox.max.y,'Forage species have distinct body/dorsal shapes');
const cray=compactCrayfishAsset(T);audit('Compact crayfish',cray);
assert.equal(cray.scene.children.length,1,'Crayfish remains batchable as one mesh');
const cg=cray.scene.children[0].geometry;
assert.ok(cg.index.count/3<1000,'Crayfish phone-safe triangle budget');
assert.ok(cg.boundingBox.max.x>.28&&cg.boundingBox.min.x<-.28,'Claws and legs exceed carapace width');
// Actual additional-species integration, using deterministic synthetic lake bounds.
globalThis.location={search:''};
const extraScene=new T.Scene(),extra=createAdditionalFish(T,{scene:extraScene,ground:()=>0,blocked:()=>false,world:{bounds:{minX:-50,maxX:50,minZ:-50,maxZ:50},destinations:['shallows','ledge','timber','home','channel','basin'].map((id,i)=>({id,x:i*2,z:i-3}))},sample:()=>({tempC:18,oxygenMgL:8}),phoneSafe:true});
assert.ok(extra.prey().length>=30,'Additional fish retain population');
for(let i=0;i<20;i++)extra.update(.05);
for(const key of ['common-carp-0','rainbow-trout-13']){
 const actor=extra.inspectionActor(key),o=actor?.getObjectByName('LegendSkinMesh');assert.ok(o?.morphTargetInfluences.some(v=>Math.abs(v)>.001),key+' live detailed actor animation');
}
assert.ok(extra.prey().every(f=>Number.isFinite(f.x)&&Number.isFinite(f.y)&&Number.isFinite(f.z)),'Additional species positions remain finite');
console.log('Species anatomy: mesh integrity, trophy girth, mouth, fin, texture, compact eye anchoring and forage profiles passed');
