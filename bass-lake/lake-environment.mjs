// Generic, configurable environment. No lake survey or validated biology implied.
export function createLakeEnvironment(options={}){
 const defaults={surfaceY:8,surfaceTempC:24,bottomTempC:16,mixedDepthM:2,transitionM:5,surfaceOxygenMgL:8,bottomOxygenMgL:4,lightExtinctionPerM:.65,surfaceLightRelative:1,currentSpeedMps:.06,currentHeadingRad:0,hour:12,sunrise:6,sunset:18};
 const p={...defaults,...options};
 for(const key of Object.keys(defaults))if(!Number.isFinite(p[key]))throw new RangeError('Invalid environment parameter: '+key);
 if(p.transitionM<=0||p.mixedDepthM<0||p.surfaceOxygenMgL<0||p.bottomOxygenMgL<0||p.lightExtinctionPerM<0||p.surfaceLightRelative<0||p.surfaceLightRelative>1||p.currentSpeedMps<0)throw new RangeError('Invalid environment bounds');
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const hour=((p.hour%24)+24)%24;
 const daylight=hour<=p.sunrise||hour>=p.sunset?0:Math.sin(Math.PI*(hour-p.sunrise)/Math.max(.1,p.sunset-p.sunrise));
 const headingX=Math.sin(p.currentHeadingRad),headingZ=-Math.cos(p.currentHeadingRad);
 return Object.freeze({scenario:'illustrative freshwater profile',sample(x,y,z){
  if(![x,y,z].every(Number.isFinite))throw new RangeError('Invalid sample location');
  const depthM=Math.max(0,p.surfaceY-y);
  const t=clamp((depthM-p.mixedDepthM)/p.transitionM,0,1),blend=t*t*(3-2*t);
  const tempC=p.surfaceTempC+(p.bottomTempC-p.surfaceTempC)*blend;
  const oxygenMgL=p.surfaceOxygenMgL+(p.bottomOxygenMgL-p.surfaceOxygenMgL)*blend;
  const relativeLight=p.surfaceLightRelative*daylight*Math.exp(-p.lightExtinctionPerM*depthM);
  const speed=p.currentSpeedMps*Math.exp(-depthM*.12);
  return {depthM,tempC,oxygenMgL,relativeLight,sunrise:p.sunrise,sunset:p.sunset,currentMps:{x:headingX*speed,y:0,z:headingZ*speed}};
 }});
}

