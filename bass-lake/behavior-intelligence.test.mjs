import assert from 'node:assert/strict';
import {createIndividualBiology,chooseHabitat} from './individual-biology.mjs';
const home={x:0,y:1,z:0},s=createIndividualBiology({key:'test',species:'largemouth-bass',length:.6,home});
const q={x:5,y:1,z:0},options={sample:()=>({tempC:24,oxygenMgL:7,relativeLight:.5}),wet:()=>true,territory:3,roaming:true};
assert.equal(chooseHabitat({...s,hunger:0},[q],options),null);
const result=chooseHabitat({...s,hunger:1},[q],options);
assert.deepEqual(result.target,q);
assert.equal(result.score,Object.values(result.reasons).reduce((a,b)=>a+b,0));
