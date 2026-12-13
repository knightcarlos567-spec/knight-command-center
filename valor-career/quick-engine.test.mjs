import assert from 'node:assert/strict';
import {fresh,restore,opponent,rivals,gear,upgrade,playMatch,odds} from './quick-engine.mjs';
let seed=34981;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const initial=fresh();assert.equal(upgrade(initial,'lance'),false);assert.equal(initial.gold,0);
for(const k of Object.keys(gear)){const s=fresh();s.gold=1000;const before=odds(s);assert.ok(upgrade(s,k));assert.ok(odds(s)>before);assert.equal(s.gold,960);assert.ok(upgrade(s,k));assert.ok(upgrade(s,k));assert.equal(upgrade(s,k),false)}
let wins=0,losses=0,passes=0,upsets=0,crowns=0,maxPasses=0;
for(let i=0;i<10000;i++){const s=fresh();const r=playMatch(s,rng);wins+=s.wins;losses+=s.losses;assert.equal(s.wins+s.losses,1);assert.equal(s.gold,r.reward);assert.ok(r.passes.length>=1&&r.passes.length<=3);assert.equal(s.rank,s.wins);assert.deepEqual(restore(JSON.parse(JSON.stringify(s))),s)}
assert.ok(wins>3000&&wins<8000);
for(let i=0;i<100;i++){const s=fresh();for(let j=0;j<250;j++){for(const k of Object.keys(gear))upgrade(s,k);const previous=s.rank,gold=s.gold,r=playMatch(s,rng);passes+=r.passes.length;maxPasses=Math.max(maxPasses,r.passes.length);assert.ok(s.gold>gold);assert.ok(s.rank>=0&&s.rank<rivals.length);assert.equal(s.wins+s.losses,j+1);if(r.result==='loss'){assert.equal(s.rank,previous);assert.equal(s.streak,0)}else if(previous===rivals.length-1){assert.ok(r.crown);assert.equal(s.rank,0);crowns++}else assert.equal(s.rank,previous+1);if(previous===rivals.length-1&&r.result==='win')upsets++}assert.ok(s.crowns>0);assert.ok(Object.values(s.gear).every(n=>n===3))}
assert.ok(crowns>0);assert.equal(maxPasses,3);console.log(JSON.stringify({firstMatchWins:wins,firstMatchLosses:losses,simulatedCareerMatches:25000,crowns,passes,maxPasses}));
