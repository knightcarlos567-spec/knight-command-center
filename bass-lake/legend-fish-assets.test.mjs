import assert from 'node:assert/strict';
import * as T from './vendor/three.module.js';
import {heroSpecies,buildLegendFish,heroSection} from './legend-fish-assets.mjs';
assert.equal(heroSpecies.length,5);
for(const species of heroSpecies){
 const a=buildLegendFish(T,species),box=new T.Box3().setFromObject(a.scene),size=box.getSize(new T.Vector3());
 assert.ok(size.z>.98&&size.z<1.1&&size.z>size.y&&size.z>size.x,species+' bounding box');
 let tris=0,barbels=0,skin=null;const names=[];
 a.scene.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;assert.ok(Array.from(p.array).every(Number.isFinite));if(o.geometry.index)assert.ok(Array.from(o.geometry.index.array).every(i=>i>=0&&i<p.count));tris+=(o.geometry.index?.count??p.count)/3;names.push(o.name);if(o.name==='Barbel')barbels++;if(o.material.name.startsWith('LegendSkin'))skin=o.material;});
 assert.ok(tris>9000&&tris<26000,species+' triangles '+tris);
 assert.equal(barbels,species==='channel-catfish'?8:species==='common-carp'?4:0);
 for(const texture of [skin.map,skin.normalMap,skin.roughnessMap]){assert.equal(texture.image.width,1024);assert.equal(texture.image.height,512);assert.equal(texture.image.data.length,1024*512*4);}
 assert.ok(names.includes('Caudal')&&names.includes('GillCover-1')&&names.includes('GillCover1')&&names.includes('FrontJawSeam')&&names.includes('JawSeam'));
 assert.equal(names.includes('Adipose'),['channel-catfish','rainbow-trout'].includes(species));
 assert.equal(a.animations[0].name,'Swim');assert.ok(a.tail.name==='LegendTail');
 const mixer=new T.AnimationMixer(a.scene);mixer.clipAction(a.animations[0]).play();mixer.update(.25);assert.ok(Math.abs(a.tail.rotation.y)>.05);
 for(let i=0;i<=100;i++){const q=heroSection(species,i/100);assert.ok(q.w>0&&q.h>0);}
 console.log(species,JSON.stringify({triangles:tris,barbels,width:size.x,height:size.y,length:size.z}));
}
assert.ok(heroSection('channel-catfish',.11).w>heroSection('rainbow-trout',.11).w*1.9);
assert.ok(heroSection('bluegill',.43).h>heroSection('rainbow-trout',.43).h*1.6);
console.log('Five trophy-specific meshes, textures and tail animation validated');
