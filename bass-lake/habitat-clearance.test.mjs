import assert from 'node:assert/strict';
import * as living from './living-reservoir.mjs';
import * as expanded from './expanded-terrain.mjs';
import {clearRegionalHabitat,pointSegmentDistance,rockClear} from './habitat-clearance.mjs';
const original=(x,z)=>.30*Math.sin(x*.20+z*.13)+.21*Math.cos(z*.29-x*.14)+.055*Math.sin(x*.84+z*.61)+.04*Math.cos(x*1.23-z*.45)+.65/(1+Math.exp(-(x-8)*.32))-.82/(1+Math.exp((z+14)*.25));
export function run(){
 for(const [world,size,steps] of [[living,832,832],[living,832,416],[living,832,208],[expanded,256,368]]){
 const d=size/steps,height=(x,z)=>world.expandedHeight(x,z,original(x,z));
 const ground=(x,z)=>{const u=(x+size/2)/d,v=(z+size/2)/d,i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,X=i*d-size/2,Z=j*d-size/2,h00=height(X,Z),h10=height(X+d,Z),h01=height(X,Z+d),h11=height(X+d,Z+d);return a+b<=1?h00+a*(h10-h00)+b*(h01-h00):h11+(1-a)*(h01-h11)+(1-b)*(h10-h11)};
 const raw=world.plantSites(ground),{layout,segments,report}=clearRegionalHabitat(raw,ground),wood=[...segments.values()].flat();
 assert.ok(layout.timber.length>20&&layout.rocks.length>50);
 assert.ok(layout.pads.length>=raw.pads.length*.8);
 if(world===living){assert.ok(layout.grass.length>5000&&layout.rocks.length>900&&layout.timber.length>200);assert.ok(layout.rocks.some(p=>p.y+p.radius*.89>8&&p.y<8),'Partly submerged shoreline rock');}
 for(const r of layout.rocks)for(const s of wood)assert.ok(pointSegmentDistance(r.x,r.z,s.a,s.b)>=r.radius+s.r+.11999,'rock/wood clearance');
 for(const p of layout.timber.filter(p=>p.fallen)){const {a,b}=segments.get(p)[0],n=Math.max(4,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.25));for(let i=0;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=a.y+(b.y-a.y)*t;assert.ok(y>=ground(x,z)-p.radius*.15-1e-8&&y<=ground(x,z)+p.radius+.65+1e-8,'log follows bed')}}
 console.log(world===living?'living':'expanded',JSON.stringify({rocks:layout.rocks.length,timber:layout.timber.length,pads:layout.pads.length,grass:layout.grass?.length,report}));
 }
 assert.equal(rockClear(()=>false,0,0,0,.5),true);
 assert.equal(rockClear((x,y,z)=>Math.hypot(x-.22,y-.1,z)<.08,0,0,0,.5),false);
}
run();
