// Bounded fixed simulation clock. Render/input may run independently.
// Discard excess backlog after stalls rather than teleporting animals.
export function createSimulationClock(step=.05,maxSteps=2){
 if(!Number.isFinite(step)||step<=0||step>.1||!Number.isInteger(maxSteps)||maxSteps<1)throw RangeError('Invalid clock');
 let carry=0,ticks=0,droppedSeconds=0;
 return {advance(dt,update){
  if(!Number.isFinite(dt)||dt<0)throw RangeError('Invalid frame duration');
  const max=step*maxSteps,accepted=Math.min(dt,max);
  droppedSeconds+=dt-accepted;carry+=accepted;let count=0;
  while(carry+1e-9>=step&&count<maxSteps){carry=Math.max(0,carry-step);update(step);count++;ticks++}
  return count;
 },reset(){carry=0},snapshot:()=>({ticks,step,maxSteps,droppedSeconds,carry})};
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function daylightProfile(hour,depth=0,sunrise=6,sunset=18){
 if(!Number.isFinite(hour)||!Number.isFinite(depth))throw RangeError('Invalid lighting sample');
 const h=((hour%24)+24)%24,sun=h>sunrise&&h<sunset?Math.sin(Math.PI*(h-sunrise)/Math.max(.1,sunset-sunrise)):0;
 const twilight=Math.max(0,1-Math.min(Math.abs(h-sunrise),Math.abs(h-sunset))/2);
 return {sun:.12+.88*sun,ambient:.20+.80*sun,water:.32+.68*sun,exposure:.76+.24*sun,twilight,localLight:sun*Math.exp(-clamp(depth,0,30)*.65)};
}
