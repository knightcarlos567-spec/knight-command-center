import assert from 'node:assert/strict';
import {trackingView,createFishFollow,clearTrackLine,middlePackCandidates,packLookTarget} from './fish-follow.mjs';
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

const pack=Array.from({length:20},(_,i)=>({key:'wolf-'+i,x:(i%4-1.5)*.35,y:0,z:Math.floor(i/4)*.8,length:.42,yaw:0}));
const anchor=middlePackCandidates(pack)[0];assert.ok(anchor.z>=.8&&anchor.z<=2.4);
const eye=trackingView(anchor,null,{...ctx,initial:true,pack:true}).position;
assert.ok(eye.z<anchor.z-1.5&&eye.y>anchor.y);
const look=packLookTarget(anchor,pack,eye);assert.ok(look.z>anchor.z&&look.z-anchor.z<=.85);
const packFollow=createFishFollow();packFollow.start(anchor.key);let pos=eye;
for(let i=0;i<600;i++){
 const t=i*.05,yaw=t*.09;
 const q={...anchor,x:anchor.x+3*Math.sin(t*.1),y:1.2*Math.sin(t*.25),z:anchor.z+t*.20,yaw};
 const view=packFollow.update(.05,k=>{assert.equal(k,anchor.key);return q},pos,{...ctx,pack:true});assert.ok(view.visible);assert.ok(clearTrackLine(pos,view.position,wet));pos=view.position;
 const heading=Math.sin(yaw)*(pos.x-q.x)+Math.cos(yaw)*(pos.z-q.z);assert.ok(heading<-.5);
}
packFollow.stop('look');assert.equal(packFollow.metrics().active,false);
console.log(JSON.stringify({packSize:pack.length,anchor:anchor.key,packTrackingFrames:600,rearView:true,forwardLook:true,manualRelease:true}));

const dolly=createFishFollow(),subject={x:0,y:0,z:0,yaw:0,length:.7112};
dolly.start('trophy-0');let view=trackingView(subject,null,{...ctx,initial:true}).position;
function settle(f,subject,view,pack=false){for(let i=0;i<100;i++){const r=f.update(.05,()=>subject,view,{...ctx,pack});assert.ok(r.visible);view=r.position}return view}
const gap=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z);
view=settle(dolly,subject,view);const normal=gap(view,subject);
dolly.adjustDistance(-1);dolly.adjustDistance(-1);view=settle(dolly,subject,view);const near=gap(view,subject);
assert.ok(near<normal*.7);assert.equal(dolly.key(),'trophy-0');assert.equal(dolly.adjustDistance(-1),false);
for(let i=0;i<7;i++)dolly.adjustDistance(1);view=settle(dolly,subject,view);const far=gap(view,subject);
assert.ok(far>normal*1.6);assert.equal(dolly.distanceIndex(),4);assert.equal(dolly.key(),'trophy-0');
dolly.start('wolf-11');assert.equal(dolly.distanceIndex(),2);const packSubject={...subject,length:.42};view=trackingView(packSubject,null,{...ctx,initial:true,pack:true}).position;
const packNormal=gap(view,packSubject);dolly.adjustDistance(-1);view=settle(dolly,packSubject,view,true);assert.ok(gap(view,packSubject)<packNormal*.85);assert.equal(dolly.key(),'wolf-11');
dolly.start('trophy-0');assert.equal(dolly.distanceIndex(),4);dolly.stop();assert.equal(dolly.adjustDistance(1),false);
console.log(JSON.stringify({distanceControls:true,near,normal,far,separateModes:true,lockRetained:true}));
