import {createPredator,stepPredator} from './predator-behavior.mjs';
import {stepCatfish} from './catfish-behavior.mjs';
import {populationSites} from './trophy-population.mjs';
import assert from 'node:assert/strict';
import {weatherProfile,feedingWindow,edible,localCalendar} from './weather-biology.mjs';
import {createLivingEcosystem} from './living-ecosystem.mjs';
import {createLakeEnvironment} from './lake-environment.mjs';
const date=localCalendar(new Date('2026-12-13T23:30:00Z'));assert.equal(date.dayOfYear,347);assert.equal(date.hour,15.5);
const winter=weatherProfile(347,11,10),summer=weatherProfile(210,24,5);
assert.ok(winter.surfaceTempC>10&&winter.surfaceTempC<16);
assert.ok(Math.abs(winter.surfaceTempC-winter.bottomTempC)<1.2);
assert.ok(summer.surfaceTempC-summer.bottomTempC>5);
assert.ok(winter.sunset<summer.sunset);
assert.ok(feedingWindow(12,7,13).feeding<feedingWindow(25,7,17).feeding);
assert.ok(feedingWindow(12,7,13).feeding>feedingWindow(12,7,2).feeding);
assert.equal(feedingWindow(12,1,13).feeding,0);
assert.ok(edible(.7112,{species:'largemouth-bass',length:.36}));
assert.ok(!edible(.7112,{species:'bluegill',length:.30}));
assert.ok(edible(.7112,{species:'rainbow-trout',length:.30}));
assert.ok(!edible(.7112,{species:'common-carp',length:.72}));
const eco=createLivingEcosystem({}, {...date,weatherDriven:true,weatherDay:347,airMeanC:11,windMph:10});
const before=eco.snapshot(),after=eco.advance(3);
assert.ok(before.environment.tempC<16&&before.deepEnvironment.oxygenMgL>6);
assert.ok(Math.abs(after.total-before.total)<1e-7);
assert.equal(createLakeEnvironment({...winter,hour:18}).sample(0,7,0).relativeLight,0);
console.log('Weather profile, winter/seasonal daylight, feeding, gape, oxygen and food-web conservation passed.');

// Every authored predator must satisfy the engine's construction contract.
for(const spec of populationSites().filter(f=>['largemouth-bass','channel-catfish'].includes(f.species))){
 const s=createPredator(spec.species,{x:0,y:spec.height,z:0},spec.length);
 assert.equal(s.length,spec.length);
}
const giant=createPredator('channel-catfish',{x:0,y:.42,z:0},36*.0254);
const opts={ground:()=>0,wet:(x,y,z)=>y>=.4,patrol:[{x:1,y:.42,z:0}]};
const generic=stepPredator(giant,.05,opts),special=stepCatfish(giant,.05,{...opts,tempC:13,light:.1});
assert.ok(generic.position.y>=.4&&special.position.y>=.4);
assert.throws(()=>createPredator('largemouth-bass',{x:0,y:.42,z:0},.91));
assert.throws(()=>createPredator('channel-catfish',{x:0,y:.42,z:0},1.31));
console.log('Population constructor contract, giant catfish bottom clearance and species size caps passed.');
