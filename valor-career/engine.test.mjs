
import assert from 'node:assert/strict';
import * as e from './engine.mjs';
let seed=12345;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let wins=0;for(let i=0;i<100000;i++)wins+=e.joust(e.rival('A'),e.rival('B'),rng).winner===0;
assert.ok(wins>49000&&wins<51000);
assert.ok(e.joust(e.rival('A',80),e.rival('B',30),rng).probability>.5);
let bouts=0;for(let i=0;i<1000;i++){const k=e.newCareer();for(let d=0;d<60;d++){e.advanceDay(k);e.purchase(k,'feed');if(k.injury>20)e.purchase(k,'physician');if(k.lances===0)e.purchase(k,'lance');if(k.fatigue<60){const b=e.careerBout(k,e.rival('R',50),rng);if(b)bouts++;}assert.ok(k.gold>=0&&k.lances>=0);for(const v of [k.injury,k.fatigue,k.armor.condition,k.horse.health,k.horse.feed,...Object.values(k.plates)])assert.ok(Number.isFinite(v)&&v>=0&&v<=100);}}
console.log({wins,bouts,simulatedDays:60000});

for(let i=0;i<100;i++){const k=e.newCareer();k.gold=0;for(let d=0;d<100;d++){e.recoveryWork(k);if(k.horse.feed<75)e.purchase(k,'feed');}assert.ok(k.gold>0);assert.equal(k.horse.health,100);}
const k=e.newCareer();k.plates.helmet=20;k.armor.condition=80;assert.ok(e.repair(k,15));assert.ok(Object.values(k.plates).every(x=>x===100));
for(let a=0;a<=100;a+=5)for(let b=0;b<=100;b+=5){const x=e.rival('A',a),y=e.rival('B',b);assert.ok(Math.abs(e.matchOdds(x,y)+e.matchOdds(y,x)-1)<1e-12);}
console.log('Recovery economy, repair consistency and 441 symmetric odds checks passed');
