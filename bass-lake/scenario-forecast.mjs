import {biologyProfile} from './individual-biology.mjs';
export function compareScenarios({species,length,sites,scenarios}){
 if(!Array.isArray(sites)||!sites.length||!Array.isArray(scenarios)||!scenarios.length)throw RangeError('Sites and scenarios required');
 return scenarios.map(s=>({name:s.name,classification:'uncalibrated scenario, not a probability forecast',sites:sites.map(site=>{
 const env=s.sample(site.x,site.y,site.z),b=biologyProfile(species,length,env,s.hour);
 return {id:site.id,temperatureC:env.tempC,oxygenMgL:env.oxygenMgL,activity:b.activity,stress:b.stress,score:2.8*b.oxygen+b.thermal};
 }).sort((a,b)=>b.score-a.score)}));
}
export function validateLakeDataset(data){
 if(!data||!Array.isArray(data.points)||data.points.length<3||!data.source||!data.verticalDatum||!Number.isFinite(data.surfaceElevationM))throw RangeError('Survey source, datum, elevation and points required');
 for(const p of data.points)if(![p.lat,p.lon,p.bedElevationM].every(Number.isFinite)||Math.abs(p.lat)>90||Math.abs(p.lon)>180)throw RangeError('Invalid survey point');
 return {...data,points:data.points.map(p=>({...p,depthM:Math.max(0,data.surfaceElevationM-p.bedElevationM)}))};
}
export const candidateLakes=['Sutherland','Cuyamaca','San Vicente','El Capitan','Jennings'].map(name=>({name,status:'survey data required',predictionReady:false}));
