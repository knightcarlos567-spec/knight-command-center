import assert from 'node:assert/strict';
import * as T from './vendor/three.module.js';
import {profiles,buildLegendHero,createLegendHeroManager} from './legend-hero.mjs';
for(const species of Object.keys(profiles)){
 const h=buildLegendHero(T,species),box=new T.Box3().setFromObject(h.root),size=box.getSize(new T.Vector3());assert.ok(size.z>size.y&&size.z>size.x);assert.ok(Math.abs(size.z-1)<.015);
 const names=h.root.children.map(o=>o.name);assert.ok(names.includes('Caudal rays')&&names.includes('Sculpted skin'));if(species==='channel-catfish')assert.equal(names.filter(n=>n==='Sensory barbel').length,8);if(species==='common-carp')assert.equal(names.filter(n=>n==='Sensory barbel').length,4);if(['channel-catfish','rainbow-trout'].includes(species))assert.ok(names.includes('Adipose'));
 h.root.traverse(o=>{if(!o.isMesh)return;const g=o.geometry,p=g.attributes.position;assert.ok(p.count>0&&p.array.every(Number.isFinite));if(g.index)assert.ok(g.index.array.every(v=>v<p.count));if(g.morphAttributes.position)assert.ok(g.morphAttributes.position.every(a=>a.count===p.count&&a.array.every(Number.isFinite)));});
 h.update(.05,.2);const first={...h.root.userData.motion};for(let i=0;i<15;i++)h.update(.05,.2);assert.notEqual(first.jaw,h.root.userData.motion.jaw);assert.notEqual(first.gill,h.root.userData.motion.gill);
 console.log('Hero mesh and motion passed',species,JSON.stringify(size));
}
const actor=new T.Group(),old=new T.Group();actor.add(old);actor.scale.setScalar(.75);const camera=new T.PerspectiveCamera(),target={x:0,y:0,z:0,length:.9,mode:'browse'},manager=createLegendHeroManager(T,{legends:[{key:'one',species:'common-carp'}],lookup:()=>actor,inspect:()=>target,camera});camera.position.z=2;manager.update(.05);assert.equal(old.visible,false);assert.equal(manager.metrics()[0].active,true);camera.position.z=9;manager.update(.05);assert.equal(old.visible,true);assert.equal(manager.metrics()[0].active,false);console.log('Trophy detail range and fallback passed');
