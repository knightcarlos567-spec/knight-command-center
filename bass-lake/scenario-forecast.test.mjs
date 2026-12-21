import assert from 'node:assert/strict';
import {compareScenarios,validateLakeDataset,candidateLakes} from './scenario-forecast.mjs';
const sites=[{id:'a',x:0,y:1,z:0},{id:'b',x:1,y:1,z:0}];
const result=compareScenarios({species:'largemouth-bass',length:.6,sites,scenarios:[{name:'oxygen gradient',hour:12,sample:x=>({tempC:24,oxygenMgL:x?7:1,relativeLight:.5})}]});
assert.equal(result[0].sites[0].id,'b');
assert.throws(()=>validateLakeDataset({points:[]}));
assert.ok(candidateLakes.every(l=>!l.predictionReady));
assert.equal(validateLakeDataset({source:'synthetic test',verticalDatum:'test',surfaceElevationM:100,points:[{lat:32,lon:-116,bedElevationM:90},{lat:32.1,lon:-116,bedElevationM:95},{lat:32,lon:-116.1,bedElevationM:101}]}).points[0].depthM,10);
