import assert from 'node:assert/strict';
import * as T from './vendor/three.module.js';
import {buildBertha} from './bertha-hero-asset.mjs';
import {buildNaturalBass} from './natural-bass-asset.mjs';
import {buildLegendFish,heroSpecies} from './legend-fish-assets.mjs';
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
const bertha=buildBertha(T,{stage2:true,stage3:true,stage4:true,stage5:true});
const bigSize=audit('Bertha',bertha),bassSize=audit('Adult bass',buildNaturalBass(T));
assert.ok(bigSize.x>bassSize.x*1.12,'Trophy model has genuinely greater normalized girth');
const body=bertha.scene.getObjectByName('BassBody');
const skin=body.children.find(o=>o.material?.name==='Skin_Bass');
const jaw=skin.geometry.attributes.berthaJaw;
assert.ok(jaw.array.includes(0)&&jaw.array.includes(1)&&jaw.array.every(x=>x===0||x===1),'Independent upper/lower jaw skin preserved');
assert.equal(skin.material.map.image.width,1024);
assert.equal(skin.material.map.image.height,512);
assert.ok(skin.material.bumpMap&&skin.material.roughnessMap,'Independent texture channels');
const fin=body.children.find(o=>o.material?.name==='Fin_Bass_pectoral');
assert.ok(fin&&fin.geometry.attributes.color,'Paired curved fin membrane');
fin.geometry.computeBoundingBox();
assert.ok(fin.geometry.boundingBox.max.x>bigSize.x*.43||fin.geometry.boundingBox.min.x<-bigSize.x*.43,'Fin extends out from torso');
assert.ok(body.children.some(o=>o.material?.name==='BerthaMouthInterior'),'Mouth lining preserved');
for(const stage of [{stage2:false},{stage2:true,stage3:true,stage4:false},{stage2:true,stage3:true,stage4:true,stage5:false}])audit('Bertha compatibility '+JSON.stringify(stage),buildBertha(T,stage));
for(const species of heroSpecies){
 const asset=buildLegendFish(T,species);audit(species,asset);
 const scene=asset.scene,body=scene.getObjectByName('LegendBody');
 if(species==='bluegill'||species==='black-crappie-preview'){
  const a=body.getObjectByName('SpinyDorsal').geometry.attributes.position,b=body.getObjectByName('SoftDorsal').geometry.attributes.position;
  assert.ok(new T.Vector3().fromBufferAttribute(a,a.count-1).distanceTo(new T.Vector3().fromBufferAttribute(b,6))<1e-6,'Connected panfish dorsal sections');
 }
 if(species==='bluegill')assert.ok(body.getObjectByName('OpercularFlap1')&&body.getObjectByName('OpercularFlap-1'),'Structural opercular flaps');
 if(species==='channel-catfish')assert.equal(body.children.filter(o=>o.name==='Barbel').length,8,'Eight catfish barbels');
 if(species==='common-carp')assert.equal(body.children.filter(o=>o.name==='Barbel').length,4,'Four carp barbels');
 if(species==='rainbow-trout'||species==='channel-catfish')assert.ok(body.getObjectByName('Adipose'),'Adipose fin preserved');
}
const compact=['largemouth-bass','bluegill','black-crappie-preview','channel-catfish','rainbow-trout','common-carp','shad','shiner'];
for(const species of compact){
 const asset=compactFishAsset(T,species);
 audit('Compact '+species,asset);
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
console.log('Species anatomy: mesh integrity, trophy girth, mouth, fin, texture, compact eye anchoring and forage profiles passed');
