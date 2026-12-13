import assert from 'node:assert/strict';
import {bounds,expandedHeight,plantSites,regionalBass,safeDestination,destinations,lakeDepth,wetColumn} from './expanded-terrain.mjs';
import {advanceSwimmer} from './swim-physics.mjs';
import {planPopulation} from './trophy-population.mjs';
import {planForageRoutes} from './forage-routes.mjs';
import {createLakeEnvironment} from './lake-environment.mjs';
const original=(x,z)=>.30*Math.sin(x*.20+z*.13)+.21*Math.cos(z*.29-x*.14)+.055*Math.sin(x*.84+z*.61)+.04*Math.cos(x*1.23-z*.45)+.65/(1+Math.exp(-(x-8)*.32))-.82/(1+Math.exp((z+14)*.25));
const ground=(x,z)=>expandedHeight(x,z,original(x,z));
assert.equal(bounds.maxX-bounds.minX,122);assert.equal(bounds.maxZ-bounds.minZ,183);
for(let x=-20;x<=20;x+=2)for(let z=-38;z<=14;z+=2)assert.ok(Math.abs(ground(x,z)-original(x,z))<1e-10);
let maxDepth=0,shallow=0,dry=0,wet=0;
for(let x=bounds.minX;x<=bounds.maxX;x++)for(let z=bounds.minZ;z<=bounds.maxZ;z++){const d=lakeDepth(x,z,ground);maxDepth=Math.max(maxDepth,d);if(d===0)dry++;else{wet++;if(d>=.3&&d<=1.5)shallow++;}}
assert.ok(maxDepth>17.5&&maxDepth<=18.30);assert.ok(shallow>100&&dry>100);
const habitat=plantSites(ground);assert.ok(habitat.pads.length>=25);assert.ok(habitat.reeds.length>=10);assert.ok(habitat.timber.length>=20);assert.ok(habitat.rocks.length>=40);
for(const p of habitat.pads)assert.ok(lakeDepth(p.x,p.z,ground)>.35&&lakeDepth(p.x,p.z,ground)<2.4);
const sites=destinations.map(s=>({...s,p:safeDestination(s,ground)}));assert.ok(sites.every(s=>s.p));
assert.ok(sites.find(s=>s.id==='lilies').p.depth<=1.5);assert.ok(sites.find(s=>s.id==='basin').p.depth>=13);
const b={...bounds,clearance:.30};let p=sites.find(s=>s.id==='lilies').p;
for(let i=0;i<1500;i++){p=advanceSwimmer(p,Math.sin(i*.02)*2,.4,1.8,.2,ground,7.7,()=>false,b);assert.ok(p.y>=ground(p.x,p.z)+.30-1e-8&&p.y<=7.7);assert.ok(wetColumn(p.x,p.z,ground));}
const base=planPopulation(original,()=>false),extended=planPopulation(ground,()=>false,true);assert.ok(extended.some(r=>r.key==='trophy-0'));assert.ok(extended.filter(r=>r.region).length>=7);
const fishWet=(x,y,z)=>wetColumn(x,z,ground)&&y>ground(x,z)+.25&&y<7.2;
const routes=planForageRoutes(ground,fishWet,true,false,false,true);assert.ok(routes.some(r=>r.some(p=>p.z<-60)));assert.ok(routes.some(r=>r.some(p=>p.x>20)));
const env=createLakeEnvironment(),s=env.sample(0,7,0),d=env.sample(0,-8,0);assert.ok(s.tempC>d.tempC&&s.relativeLight>d.relativeLight&&s.oxygenMgL>d.oxygenMgL);
console.log(JSON.stringify({maxDepth,shallowCells:shallow,dryCells:dry,wetCells:wet,pads:habitat.pads.length,reeds:habitat.reeds.length,rocks:habitat.rocks.length,timber:habitat.timber.length,sites:sites.map(s=>({id:s.id,depth:s.p.depth})),regionalBass:extended.filter(r=>r.region).length,forageRoutes:routes.length,swimSteps:1500}));
