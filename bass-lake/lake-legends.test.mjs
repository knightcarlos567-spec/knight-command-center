import assert from 'node:assert/strict';
import {legends,legendFor,legendLength} from './lake-legends.mjs';
import {planPopulation,habitatPosition,clearFish} from './trophy-population.mjs';
import {trackingView} from './fish-follow.mjs';
assert.equal(legends.length,7);
assert.equal(new Set(legends.map(l=>l.key)).size,7);
assert.equal(new Set(legends.map(l=>l.species)).size,6);
const ground=()=>0,blocked=()=>false;
const population=planPopulation(ground,blocked);
for(const l of legends.filter(l=>['largemouth-bass','channel-catfish','black-crappie-preview'].includes(l.species))){
 const r=population.find(r=>r.key===l.key);assert.ok(r,l.name+' exists');assert.equal(r.length,legendLength(l.key));
 for(let i=0;i<96;i++)assert.ok(clearFish(r,habitatPosition(r,i/96,ground),ground,blocked));
 assert.ok(population.filter(q=>q.species===l.species&&q.key!==l.key).every(q=>q.length<=r.length)||l.key==='large-0');
}
for(const l of legends){const target={x:0,y:2,z:0,yaw:0,length:legendLength(l.key)},v=trackingView(target,null,{wet:()=>true,ground,ceiling:7.7,initial:true});assert.ok(v?.visible,l.name+' has a view');assert.ok(Math.hypot(v.position.x,v.position.z)>=target.length*1.25);}
assert.equal(legendFor('trophy-0').weightLb,20);
console.log('Lake Legends: unique species, sizes, safe synthetic routes and scaled framing passed');