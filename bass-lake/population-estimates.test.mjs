import assert from 'node:assert/strict';
import {summarizeWeights,estimatePopulation,sutherlandPopulation} from './population-estimates.mjs';
assert.deepEqual(summarizeWeights([.5,1,3,5,10]).bins,[1,1,1,1,1]);
assert.equal(estimatePopulation({marked:99,captured:99,recaptured:9}).estimate,999);
assert.throws(()=>estimatePopulation({marked:99,captured:99,recaptured:0}));
assert.equal(sutherlandPopulation.total,null);
