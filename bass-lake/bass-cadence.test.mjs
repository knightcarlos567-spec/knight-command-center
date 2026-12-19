import assert from 'node:assert/strict';
import {createBassMotion,stepBassMotion} from './bass-swim-motion.mjs';
let a=createBassMotion({phase:0}),b=createBassMotion({phase:1});
for(let i=0;i<300;i++){const input={velocity:{x:0,y:0,z:.4},mode:'approach'};a=stepBassMotion(a,.05,input);b=stepBassMotion(b,.05,input);for(const s of [a,b]){assert(Number.isFinite(s.finSweep));assert(s.tailHz>=.28&&s.tailHz<=4.7);assert(Math.abs(s.finSweep)<.5);}}
assert(Math.abs(a.tailHz-b.tailHz)>.01);assert(Math.abs(a.finHz-b.finHz)>.01);
console.log('Individual cadence and bounded fin motion passed');
