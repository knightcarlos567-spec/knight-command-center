import assert from 'node:assert/strict';import * as e from './engine.mjs';
let seed=12345;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let wins=0;for(let i=0;i<100000;i++)wins+=e.joust(e.rival('A'),e.rival('B'),rng).winner===0;assert.ok(wins>49000&&wins<51000);
for(let a=0;a<=100;a+=5)for(let b=0;b<=100;b+=5){const x=e.rival('A',a),y=e.rival('B',b);assert.ok(Math.abs(e.matchOdds(x,y)+e.matchOdds(y,x)-1)<1e-12);}
assert.ok(e.matchOdds(e.rival('A',80),e.rival('B',30))>.8);
const k=e.newCareer();assert.equal(e.purchase(k,'invalid'),false);assert.equal(e.repair(k,-1),false);k.plates.helmet=20;k.armor.condition=80;assert.ok(e.repair(k,15));assert.ok(Object.values(k.plates).every(x=>x===100));assert.ok(e.travelTo(k,1));assert.equal(k.day,3);assert.equal(k.location,1);assert.ok(e.hireSquire(k));assert.ok(e.trainSquire(k));assert.ok(e.purchase(k,'horse'));assert.equal(k.horse.speed,80);
let bouts=0,champions=0,eliminated=0;
for(let i=0;i<1000;i++){const a=e.newCareer();for(let d=0;d<80;d++){if(a.event){assert.equal(e.train(a),false);assert.equal(e.rest(a),false);assert.equal(e.purchase(a,'lance'),false);assert.equal(e.travelTo(a,2),false);const r=e.compete(a,rng);if(r){bouts++;champions+=r.outcome==='champion';eliminated+=r.outcome==='eliminated';}else e.withdraw(a);}else{e.recoveryWork(a);if(a.horse.feed<75)e.purchase(a,'feed');if(a.horse.health<80)e.purchase(a,'vet');if(a.injury>20)e.purchase(a,'physician');if(a.lances<5)e.purchase(a,'lance');if(a.armor.condition<75)e.repair(a,15);if(a.fatigue<30&&a.injury<12&&a.lances>=5&&a.gold>=100)e.enter(a);}assert.ok(a.gold>=0&&a.lances>=0);for(const v of [a.injury,a.fatigue,a.armor.condition,a.horse.health,a.horse.feed,...Object.values(a.plates)])assert.ok(Number.isFinite(v)&&v>=0&&v<=100);assert.equal(a.armor.condition,e.zones.reduce((n,z)=>n+a.plates[z],0)/4);}assert.deepEqual(e.restore(JSON.parse(JSON.stringify(a))),a);}
assert.ok(bouts>1000&&champions>0&&eliminated>0);
const broke=e.newCareer();broke.gold=0;for(let d=0;d<100;d++){e.recoveryWork(broke);if(broke.horse.feed<75)e.purchase(broke,'feed');}assert.ok(broke.gold>0);assert.equal(broke.horse.health,100);
console.log({wins,bouts,champions,eliminated,careerSteps:80000,oddsChecks:441});

const a=e.newCareer(),b=e.rival('Equal rival',45);const symmetric=e.careerBout(a,b,()=>.25);assert.deepEqual(symmetric.player,symmetric.enemy);assert.equal(a.fatigue,b.fatigue);assert.equal(a.horse.fatigue,b.horse.fatigue);assert.equal(a.horse.feed,b.horse.feed);assert.equal(a.injury,b.injury);assert.deepEqual(a.plates,b.plates);
const final=e.newCareer();assert.ok(e.enter(final));final.event.round=2;final.lances=1;const numbers=[0,.5,0,.5,.5,.99,.5,.5];const last=e.compete(final,()=>numbers.length?numbers.shift():.5);assert.equal(last.outcome,'champion');assert.equal(final.lances,0);assert.equal(final.event,null);assert.ok(last.purse>0);
console.log('Symmetric rival wear and last-lance championship regression passed');
