// Size-scaled qualitative swimming controller, using observed simulation
// velocity rather than a constant playback speed. Not calibrated biomechanics.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,k)=>a+(b-a)*k;
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const smoothing=(dt,tau)=>1-Math.exp(-dt/tau);
export function createBassMotion({yaw=0,phase=0,length=.4}={}){
 if(![yaw,phase,length].every(Number.isFinite)||length<=0)throw RangeError('Invalid bass motion');
 return {yaw,pitch:0,roll:0,phase,length,clock:0,speed:0,previousSpeed:0,acceleration:0,turnRate:0,drive:.12,tailHz:.55,finHz:1.35,tailPhase:phase,finPhase:phase*1.7,finSpread:.5,finSweep:0,swimWeight:.12,clipRate:.4,stage:'hover'};
}
export function stepBassMotion(s,dt,{velocity,mode='patrol',feeding='idle',lookYaw=null}){
 if(!Number.isFinite(dt)||dt<0||dt>.1||!velocity||![velocity.x,velocity.y,velocity.z].every(Number.isFinite))throw RangeError('Invalid bass motion step');
 if(!dt)return {...s};
 const clock=s.clock+dt,rawSpeed=Math.hypot(velocity.x,velocity.y,velocity.z),horizontal=Math.hypot(velocity.x,velocity.z);
 const speed=lerp(s.speed,rawSpeed,smoothing(dt,.10)),bl=speed/s.length;
 const acceleration=lerp(s.acceleration,(speed-s.speed)/dt,smoothing(dt,.15));
 const holding=(mode==='hold'||mode==='rest'||mode==='nest-guarding')&&bl<.12;
 const pursuit=mode==='approach'&&feeding==='idle';
 const braking=acceleration<-.18&&bl>.10;
 const coasting=!pursuit&&!holding&&!braking&&bl>.3&&Math.sin(clock*(1.18+.12*Math.sin(s.phase))+s.phase)<-.43;
 const stage=feeding!=='idle'?'feeding':holding?'hover':braking?'brake':pursuit&&bl>.6?'burst':coasting?'glide':bl<.12?'hover':'cruise';
 const wantedYaw=Number.isFinite(lookYaw)?lookYaw:horizontal>.018?Math.atan2(velocity.x,velocity.z):s.yaw;
 const error=angle(s.yaw,wantedYaw),maxYaw=clamp((1.2+.75*Math.min(bl,3))*(.40/s.length)**.24,.65,3.6);
 const yawDelta=clamp(error*smoothing(dt,pursuit?.12:.24),-maxYaw*dt,maxYaw*dt),yaw=s.yaw+yawDelta;
 const turnRate=lerp(s.turnRate,yawDelta/dt,smoothing(dt,.14));
 const desiredPitch=rawSpeed>.025?clamp(-Math.atan2(velocity.y,Math.max(.02,horizontal))*.78,-.52,.52):0;
 const pitch=lerp(s.pitch,desiredPitch,smoothing(dt,.20));
 // Bass tilt slightly into turns; fins counterbalance to keep the body upright.
 const roll=lerp(s.roll,clamp(-turnRate*.10,-.26,.26)*(holding?.30:1),smoothing(dt,.18));
 let drive=stage==='burst'?clamp(.60+bl*.13,.65,1):stage==='cruise'?clamp(.28+bl*.31,.25,.80):stage==='glide'?.17:stage==='brake'?.28:stage==='feeding'?.26:.045;
 drive=lerp(s.drive,drive,smoothing(dt,.18));
 const sizeFactor=clamp((.40/s.length)**.30,.72,1.6);
 const individualCadence=1+.07*Math.sin(s.phase*1.73);
 const tailHz=lerp(s.tailHz,clamp((.40+2.0*drive+Math.min(bl,4)*.20)*sizeFactor*individualCadence,.28,4.7),smoothing(dt,.18));
 const finHz=lerp(s.finHz,(stage==='hover'?1.65:stage==='brake'?2.1:stage==='glide'?.7:1.1)*sizeFactor*individualCadence,smoothing(dt,.22));
 const tailPhase=(s.tailPhase+dt*tailHz*Math.PI*2)%(Math.PI*2),finPhase=(s.finPhase+dt*finHz*Math.PI*2)%(Math.PI*2);
 const finSpread=lerp(s.finSpread,stage==='brake'?.96:stage==='hover'?.72:stage==='glide'?.46:stage==='burst'?.19:stage==='feeding'?.80:.40,smoothing(dt,.16));
 // Small individual cadence differences avoid identical fin cycles at equal speeds.
 const finSweep=(Math.sin(finPhase)+.12*Math.sin(finPhase*2+s.phase))*(.10+.28*finSpread);
 const swimWeight=clamp(.05+drive*.92,.06,.96);
 return {...s,clock,yaw,pitch,roll,speed,previousSpeed:s.speed,acceleration,turnRate,drive,tailHz,finHz,tailPhase,finPhase,finSpread,finSweep,swimWeight,clipRate:clamp(tailHz/1.4,.22,3.3),stage};
}
