import assert from 'node:assert/strict';
import {jawLandmarks,jawLine,faceField} from './bertha-face.mjs';
import {trackingView} from './fish-follow.mjs';
for(const [z,y] of jawLandmarks)assert.ok(Math.abs(jawLine(z)-y)<1e-8);
for(const z of [.28,.32,.38,.44,.48]){
 const y=jawLine(z),a=Math.PI/2;
 assert.ok(faceField(z,y,a).seam>.85);
 assert.ok(faceField(z,y+.025,a).seam<.01);
 assert.ok(faceField(z,y,a).seam===faceField(z,y,-a).seam);
}
assert.ok(faceField(.378,.048,Math.PI/2).socket>.9);
assert.ok(faceField(.257-.044+.023*.5,0,.38+2.48*.5).gill>.9);
assert.ok(faceField(.5,jawLine(.5),0).seam>.9);
assert.ok(faceField(.5,jawLine(.5)+.02,0).seam<.01);
const t={x:0,y:2,z:0,yaw:0,length:.7874},ctx={wet:()=>true,ground:()=>0,ceiling:7.7,initial:true};
const side=trackingView(t,null,ctx),face=trackingView(t,null,{...ctx,face:true,distanceScale:.65});
assert.ok(side.visible&&face.visible);assert.ok(Math.abs(side.position.z)<.001);
assert.ok(face.position.z>.5&&face.position.x>.5);
assert.ok(Math.hypot(face.position.x,face.position.z)<Math.hypot(side.position.x,side.position.z));
console.log('Bertha face: matching jaw landmarks, mirrored anatomy, eye and gill field, front-quarter framing passed');