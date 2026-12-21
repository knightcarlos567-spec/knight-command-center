import assert from 'node:assert/strict';
import {observationReasons,seasonalComparison} from './observation-intelligence.mjs';
import {legends} from './lake-legends.mjs';
const winter=seasonalComparison({species:'largemouth-bass',length:.7874,season:'winter',hour:12});
const summer=seasonalComparison({species:'largemouth-bass',length:.7874,season:'summer',hour:12});
assert.equal(winter.depths.length,3);
assert.ok(summer.depths.find(d=>d.depthM===1).temperatureC>winter.depths.find(d=>d.depthM===1).temperatureC);
assert.match(summer.note,/not surveyed/);
for(const legend of legends){
 const options={species:legend.species,length:legend.inches*.0254,season:'winter',hour:12};
 assert.ok(seasonalComparison(options).depths.every(d=>Number.isFinite(d.score)));
 const lines=observationReasons({legend,position:{length:options.length,mode:'hold'},environment:{tempC:12,oxygenMgL:7,relativeLight:.4}});
 assert.ok(lines.some(x=>x.includes('Food sought')));
 assert.ok(lines.some(x=>x.includes('authored')));
 assert.ok(lines.some(x=>x.includes('Simulation only')));
}
const r=observationReasons({legend:legends[0],position:{length:.78,mode:'hold'},biology:{mode:'seek-oxygen',decision:{oxygen:2,prey:.1}},environment:{tempC:16,oxygenMgL:1,relativeLight:.1}});
assert.ok(r.some(x=>x.includes('seeking better-oxygenated')));
assert.ok(r.some(x=>x.includes('oxygen contributed most')));
assert.ok(!r.some(x=>x.includes('Current target')));
assert.match(seasonalComparison({species:'bluegill',length:.2,season:'tomorrow',weather:{dayOfYear:365},hour:8}).source,/Seasonal estimate/);
assert.match(seasonalComparison({species:'bluegill',length:.2,season:'tomorrow',weather:{dayOfYear:365,tomorrow:{airMeanC:25}},hour:8}).source,/forecast-informed/);
assert.throws(()=>seasonalComparison({species:'nope',length:.2,season:'winter'}));
console.log('Observation explanations and representative seasonal scenarios passed.');

const {biologyProfile}=await import('./individual-biology.mjs');
const catEnv={tempC:24,oxygenMgL:7,relativeLight:0,sunrise:7,sunset:16.7};
assert.ok(biologyProfile('channel-catfish',.9,catEnv,17).activity>biologyProfile('channel-catfish',.9,{...catEnv,sunset:20},17).activity);
