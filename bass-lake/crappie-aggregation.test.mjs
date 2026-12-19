import assert from 'node:assert/strict';
import {stepCrappieGroup} from './crappie-aggregation.mjs';
let fish=[0,1,2].map(i=>({key:String(i),length:.2,phase:i*2.4,home:{x:i*.28,y:2,z:0},position:{x:i*.28,y:2,z:0},velocity:{x:0,y:0,z:0}}));
for(let i=0;i<400;i++){fish=stepCrappieGroup(fish,.05,{time:i*.05,wet:(_k,x,y,z)=>y>1&&y<3});for(const f of fish){assert(Math.hypot(f.velocity.x,f.velocity.y,f.velocity.z)<=.180001);assert(Math.hypot(f.position.x-f.home.x,f.position.y-f.home.y,f.position.z-f.home.z)<.85);}}
const stopped=stepCrappieGroup(fish,.05,{wet:()=>false});assert.deepEqual(stopped.map(f=>f.position),fish.map(f=>f.position));
console.log('Crappie bounded aggregation and wet-path checks passed');
