import assert from 'node:assert/strict';
import {trackingView,createFishFollow,clearTrackLine} from './fish-follow.mjs';
const ground=()=>-4,ceiling=7.4,wet=(x,y,z)=>Math.abs(x)<20&&Math.abs(z)<20&&y>ground()+.22&&y<ceiling;
const ctx={ground,ceiling,wet},f=createFishFollow();
let target={x:0,y:0,z:0,length:.7112,yaw:0},camera=trackingView(target,null,{...ctx,initial:true}).position;
const start={...camera};f.start('trophy-0');
let maxDistance=0,maxExcursion=0,minY=camera.y,maxY=camera.y;
for(let i=0;i<600;i++){
 const t=i*.05;target={...target,x:3*Math.sin(t*.3),z:2*Math.sin(t*.4),y:2.8*Math.sin(t*.21),yaw:t*.8};
 const r=f.update(.05,k=>{assert.equal(k,'trophy-0');return target},camera,ctx);assert.ok(r.visible);
 assert.ok(clearTrackLine(camera,r.position,wet));camera=r.position;maxExcursion=Math.max(maxExcursion,Math.hypot(camera.x-start.x,camera.y-start.y,camera.z-start.z));minY=Math.min(minY,camera.y);maxY=Math.max(maxY,camera.y);
 maxDistance=Math.max(maxDistance,Math.hypot(camera.x-target.x,camera.y-target.y,camera.z-target.z));
 assert.equal(f.key(),'trophy-0');
}
assert.ok(maxDistance<3.2);assert.ok(maxExcursion>2);assert.ok(maxY-minY>4);
const coverWet=(x,y,z)=>wet(x,y,z)&&!(x>0.7&&x<1.1&&Math.abs(z)<.6&&y<1);
const p={x:0,y:0,z:0,length:.71,yaw:0};
const alternate=trackingView(p,null,{...ctx,wet:coverWet,initial:true});assert.ok(alternate?.visible);assert.ok(clearTrackLine(alternate.position,p,coverWet));
f.stop('swim');assert.equal(f.update(.05,()=>{throw Error('manual camera overridden')},camera,ctx),null);assert.equal(f.metrics().reason,'swim');
f.start('trophy-0');assert.equal(f.update(.05,()=>null,camera,ctx),null);assert.equal(f.metrics().active,false);
console.log(JSON.stringify({trackingFrames:600,maxDistance,maxExcursion,verticalTravel:maxY-minY,obstacleAvoidance:true,manualRelease:true}));
