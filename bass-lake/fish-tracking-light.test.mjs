import assert from 'node:assert/strict';
import {lightProfile,createTrackingLight} from './fish-tracking-light.mjs';
const p=lightProfile,a={enabled:true,tracking:true,distance:1,daylight:0};
assert.equal(p(a).ambient,0);assert.ok(p(a).fish>0&&p(a).fish<.55);
assert.equal(p({...a,distance:4}).fish,0);assert.equal(p({...a,aerial:true}).fish,0);
assert.equal(p({...a,tracking:false}).ambient,.34);
assert.equal(p({...a,enabled:false}).fish,0);
class V{set(x,y,z){Object.assign(this,{x,y,z})}}
const material={isMeshStandardMaterial:true,clone(){return {...this,dispose(){}}},onBeforeCompile(){},customProgramCacheKey(){return 'test'}},mesh={isMesh:true,material},actor={traverse(fn){fn(mesh)}},lamp=createTrackingLight({Vector3:V});
const args={...a,target:{x:0,y:0,z:1,length:.8},targetActor:actor,targetKey:'trophy-0',camera:{position:{x:0,y:0,z:0}},dt:.1};
let s=lamp.update(args);assert.ok(s.gain>0&&s.gain<p(a).fish&&s.ambient===0);assert.notEqual(mesh.material,material);
for(let i=0;i<12;i++)s=lamp.update({...args,enabled:false});assert.equal(mesh.material,material);assert.equal(s.gain,0);
console.log('Tracking light: target isolation, range and fades passed');
