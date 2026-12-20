import test from 'node:test';
import assert from 'node:assert/strict';
import {createPredator,stepPredator} from './predator-behavior.mjs';
import {stepCrappieGroup} from './crappie-aggregation.mjs';
const p={x:0,y:1,z:0},v={x:0,y:0,z:0};
test('invalid activity and prey velocity stay finite',()=>{let s=createPredator('largemouth-bass',p);for(let i=0;i<50;i++)s=stepPredator(s,.05,{drive:NaN,prey:[{x:.8,y:1,z:0,length:.08,species:'bluegill',velocity:{x:NaN,y:Infinity,z:0}}]});assert.ok(Object.values(s.position).every(Number.isFinite));assert.ok(Object.values(s.velocity).every(Number.isFinite));});
test('coincident crappie separate within wet territory',()=>{const fish=[0,1].map(key=>({key,position:{...p},home:{...p},velocity:{...v},phase:0,length:.2}));const next=stepCrappieGroup(fish,.1);assert.ok(next[0].position.x>next[1].position.x);assert.ok(next.every(f=>Math.hypot(f.velocity.x,f.velocity.y,f.velocity.z)<=.180001));});

test('crappie move away from nearby larger bass',()=>{const fish=[{key:0,position:{...p},home:{...p},velocity:{...v},phase:0,length:.15}];const next=stepCrappieGroup(fish,.1,{predators:[{x:.3,y:1,z:0,length:.6}]});assert.ok(next[0].position.x<0);assert.ok(Math.hypot(...Object.values(next[0].velocity))<=.300001);});

import {biologyProfile} from './individual-biology.mjs';
test('species thermal and daily activity differ',()=>{const env={tempC:14,oxygenMgL:8,relativeLight:.5};assert.ok(biologyProfile('rainbow-trout',.3,env,12).activity>biologyProfile('largemouth-bass',.3,env,12).activity);assert.deepEqual(biologyProfile('channel-catfish',.4,env,24),biologyProfile('channel-catfish',.4,env,0));});
