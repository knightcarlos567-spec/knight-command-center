import assert from 'node:assert/strict';
import {expandedHeight,wetColumn,bounds} from './expanded-terrain.mjs';
import {startOptions,chooseStart,deepestStart} from './lake-start.mjs';
const original=(x,z)=>.30*Math.sin(x*.20+z*.13)+.21*Math.cos(z*.29-x*.14)+.055*Math.sin(x*.84+z*.61)+.04*Math.cos(x*1.23-z*.45)+.65/(1+Math.exp(-(x-8)*.32))-.82/(1+Math.exp((z+14)*.25));
const ground=(x,z)=>expandedHeight(x,z,original(x,z));
const sites=startOptions.map(o=>chooseStart(o.id,ground));
assert.equal(sites.length,8);
for(const s of sites){assert.ok(s&&!s.fallback);const [x,y,z]=s.position;assert.ok(wetColumn(x,z,ground)&&y>=ground(x,z)+.42-1e-8&&y<=7.7);assert.ok(Number.isFinite(s.yaw)&&Number.isFinite(s.pitch))}
const deepest=sites.find(s=>s.id==='deepest'),shallow=sites.find(s=>s.id==='shallows');
assert.ok(deepest.depth>16.5);assert.ok(shallow.depth<1.5);
let sampled=Infinity;for(let x=bounds.minX;x<=bounds.maxX;x++)for(let z=bounds.minZ;z<=bounds.maxZ;z++)sampled=Math.min(sampled,ground(x,z));
assert.ok(deepest.bottomDepth>=8-sampled-.02);
const [x,,z]=deepest.position,blocked=(a,b,c)=>Math.hypot(a-x,c-z)<1.5;
const alternate=deepestStart(ground,blocked);assert.ok(alternate&&!blocked(alternate.x,alternate.y,alternate.z));
const fallback=chooseStart('shallows',ground,(x,y,z)=>z>25);assert.equal(fallback.id,'home');assert.equal(fallback.fallback,true);
assert.equal(chooseStart('invalid',ground).id,'home');
console.log(JSON.stringify({startLocations:sites.map(s=>({id:s.id,depth:s.depth})),safeFallback:true,deepestSearch:true}));
