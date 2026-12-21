import {weatherProfile} from './weather-biology.mjs';
// Closed, illustrative nutrient-equivalent food web. NOT a calibrated lake,
// literal fish count, carrying capacity, or prediction of real recruitment.
// Fixed 1/24-day steps. Calendar, pools and transfers share one clock.
import {createLakeEnvironment} from './lake-environment.mjs';
import {stepShadFeeding} from './shad-feeding.mjs';
import {stepShadLifeCycle} from './shad-lifecycle.mjs';
const clamp=x=>Math.max(0,Math.min(1,x));
const kinds=['bluegill','shiner','crayfish','bass','catfish','crappie','carp','trout'];
const stages=['Egg','Fry','Juvenile','Adult'];
const initial={dissolved:40,phytoplankton:15,zooplankton:5,detritus:30,benthos:10,worms:2,insectLarvae:3,shadEgg:0,shadFry:0,shadJuvenile:2,shadAdult:5};
for(const s of kinds)for(const t of stages)initial[s+t]=t==='Adult'?(s==='bass'?.8:s==='catfish'?.7:2):t==='Juvenile'?.7:0;
const keys=Object.keys(initial),sum=p=>keys.reduce((a,k)=>a+p[k],0);
const life={
 bluegill:{warm:19,season:[100,260],hatch:4,grow:100,food:['zooplankton','benthos','insectLarvae']},
 shiner:{warm:19,season:[105,260],hatch:5,grow:105,food:['zooplankton','phytoplankton']},
 crayfish:{warm:15,season:[65,280],hatch:24,grow:150,food:['detritus','benthos','worms']},
 bass:{warm:16,season:[75,190],hatch:5,grow:240,food:['shadJuvenile','shinerJuvenile','bluegillJuvenile','crayfishJuvenile','crappieJuvenile','troutJuvenile','carpFry']},
 catfish:{warm:23,season:[135,245],hatch:8,grow:250,food:['benthos','worms','insectLarvae','crayfishJuvenile','shadJuvenile']},
 crappie:{warm:15,season:[65,185],hatch:4,grow:150,food:['shadJuvenile','shinerJuvenile','zooplankton','insectLarvae']},
 carp:{warm:18,season:[95,240],hatch:5,grow:220,food:['worms','insectLarvae','benthos','detritus']},
 trout:{warm:6,season:[40,150],hatch:40,grow:220,food:['zooplankton','insectLarvae','worms','shadFry']}
};
export function seasonalProfile(day,hour,options={}){
 if(!Number.isFinite(day)||!Number.isFinite(hour))throw RangeError('Invalid calendar');
 const d=((Math.floor(day)-1)%365+365)%365+1,h=((hour%24)+24)%24;
 const summer=.5+.5*Math.cos((d-210)*Math.PI*2/365);
 const weatherDay=options.weatherDay??d,weatherDistance=Math.min(Math.abs(d-weatherDay),365-Math.abs(d-weatherDay));
 const weather=options.weatherDriven?weatherProfile(d,weatherDistance<8?options.airMeanC:null,d===weatherDay?(options.windMph??10):10):null;if(weather&&d===options.weatherDay&&Number.isFinite(options.sunrise)&&Number.isFinite(options.sunset)&&options.sunrise<options.sunset){weather.sunrise=options.sunrise;weather.sunset=options.sunset;}if(weather&&d===weatherDay&&Number.isFinite(options.cloudCover))weather.surfaceLightRelative=1-.45*Math.max(0,Math.min(100,options.cloudCover))/100;
 const surfaceTempC=options.surfaceTempC??weather?.surfaceTempC??(13+14*summer),bottomTempC=options.bottomTempC??weather?.bottomTempC??(11+5*summer);
 return {dayOfYear:d,hour:h,season:summer,environment:createLakeEnvironment({surfaceY:8,surfaceTempC,bottomTempC,...options.waterProfile,...weather,surfaceTempC,bottomTempC,surfaceOxygenMgL:options.surfaceOxygenMgL??weather?.surfaceOxygenMgL??8,bottomOxygenMgL:options.bottomOxygenMgL??weather?.bottomOxygenMgL??options.waterProfile?.bottomOxygenMgL??(7-3*summer),hour:h,currentSpeedMps:options.currentSpeedMps??weather?.currentSpeedMps??.06})};
}
export function createLivingEcosystem(start={},options={}){
 const p={...initial,...start};
 if(Object.keys(p).some(k=>!keys.includes(k))||keys.some(k=>!Number.isFinite(p[k])||p[k]<0)||!Number.isFinite(sum(p)))throw RangeError('Invalid food web pools');
 const startDay=options.dayOfYear??125,startHour=options.hour??6,substrate=options.substrate??.75;
 if(!Number.isInteger(startDay)||startDay<1||startDay>365||!Number.isFinite(startHour)||startHour<0||startHour>=24||!Number.isFinite(substrate)||substrate<0||substrate>1)throw RangeError('Invalid ecosystem start');
 let steps=0,carry=0;
 const total0=sum(p),ledger={feeding:0,predation:0,reproduction:0,hatching:0,maturation:0,mortality:0,recycling:0};
 let nest={state:'idle',hours:0,cycles:0};
 let cachedStep=-1,cachedCalendar=null,liveClock=null;
 function calendar(){if(cachedStep!==steps){const t=liveClock?liveClock.hour+steps-liveClock.step:startHour+steps;cachedCalendar=seasonalProfile((liveClock?.dayOfYear??startDay)+Math.floor(t/24),((t%24)+24)%24,options);cachedStep=steps;}return cachedCalendar;}
 const snapshot=()=>{const c=calendar();const cohorts=Object.fromEntries(['shad',...kinds].map(s=>[s,Object.fromEntries(stages.map(t=>[t.toLowerCase(),p[s+t]]))]));return {pools:{...p},cohorts,total:sum(p),initialTotal:total0,elapsedDays:steps/24,dayOfYear:c.dayOfYear,hour:c.hour,environment:c.environment.sample(0,6,0),deepEnvironment:c.environment.sample(0,1,0),nest:{...nest},ledger:{...ledger},units:'illustrative nutrient-equivalent units',renderPopulationIndependent:true};};
 function move(from,to,amount,event){const a=Math.min(p[from],Math.max(0,amount));p[from]-=a;p[to]+=a;if(event)ledger[event]+=a;return a;}
 function rate(from,to,r,event){return move(from,to,p[from]*(-Math.expm1(-Math.max(0,r)/24)),event);}
 function feed(prey,consumer,amount,eff,event){const a=Math.min(p[prey],Math.max(0,amount));p[prey]-=a;p[consumer]+=a*eff;p.detritus+=a*(1-eff);ledger[event]+=a;}
 function eat(consumer,foods,demand,eff,event){const available=foods.reduce((s,k)=>s+p[k],0);if(available<=0)return;for(const k of foods)feed(k,consumer,demand*p[k]/available,eff,event);}
 function step(){
  const c=calendar(),env=c.environment.sample(0,6,0),deep=c.environment.sample(0,1,0),h=c.hour,d=c.dayOfYear;
  const warm=clamp((env.tempC-5)/17)*clamp((36-env.tempC)/8),oxygen=clamp(env.oxygenMgL/6),light=env.relativeLight,dt=1/24;
  rate('dissolved','phytoplankton',.65*light*warm*p.phytoplankton/(3+p.phytoplankton),'recycling');
  feed('phytoplankton','zooplankton',p.zooplankton*.10*warm*oxygen*dt,.58,'feeding');
  feed('detritus','benthos',p.benthos*.08*warm*oxygen*dt,.55,'feeding');
  rate('phytoplankton','detritus',.035+.04*(1-light),'mortality');
  rate('zooplankton','detritus',.02+.07*(1-oxygen),'mortality');
  rate('benthos','detritus',.012+.07*(1-clamp(deep.oxygenMgL/6)),'mortality');
  feed('detritus','worms',p.worms*.07*warm*oxygen*dt,.45,'feeding');
  feed('detritus','insectLarvae',p.insectLarvae*.09*warm*oxygen*dt,.46,'feeding');
  rate('worms','detritus',.008+.06*(1-oxygen),'mortality');
  rate('insectLarvae','detritus',.02+.07*(1-oxygen),'mortality');
  rate('detritus','dissolved',.12*warm*(.3+.7*oxygen),'recycling');
  // Reuse prior verified shad feeding and life-cycle rather than duplicate them.
  Object.assign(p,stepShadFeeding(p,dt,env));
  Object.assign(p,stepShadLifeCycle(p,dt,env,{spawnSubstrate:substrate,hour:h,dayOfYear:d}));
  // One representative nest cycle, separate from pooled egg/fry biomass.
  // Guarding changes egg mortality, not exact sex counts or individual nest geometry.
  const bassSeason=d>=life.bass.season[0]&&d<=life.bass.season[1]&&env.tempC>=life.bass.warm&&oxygen>.45&&substrate>.25&&p.bassAdult>.03;
  nest.hours++;
  if(nest.state==='idle'&&bassSeason&&h>=6&&h<9){nest={...nest,state:'building',hours:0};}
  else if(nest.state==='building'&&(nest.hours>=24||!bassSeason)){nest={...nest,state:bassSeason?'spawning':'idle',hours:0};}
  else if(nest.state==='spawning'&&nest.hours>=8){nest={...nest,state:'guarding',hours:0};}
  else if(nest.state==='guarding'&&nest.hours>=168){nest={state:'postspawn',hours:0,cycles:nest.cycles+1};}
  else if(nest.state==='postspawn'&&nest.hours>=720){nest={...nest,state:'idle',hours:0};}
  for(const s of kinds){
   const r=life[s],E=s+'Egg',F=s+'Fry',J=s+'Juvenile',A=s+'Adult';
   const bottom=['catfish','crayfish','carp'].includes(s),local=s==='trout'?(Math.abs(deep.tempC-15)<Math.abs(env.tempC-15)&&deep.oxygenMgL>=5?deep:env):bottom?deep:env,o=clamp(local.oxygenMgL/(s==='trout'?7:6)),t=s==='trout'?clamp((local.tempC-3)/9)*clamp((25-local.tempC)/8):clamp((local.tempC-5)/17)*clamp((36-local.tempC)/8);
   const activity=s==='catfish'||s==='crayfish'?(h<6||h>=18?1:.52):s==='bass'?(h<9||h>=16?1:.55):.8;
   eat(F,['zooplankton'],p[F]*.19*t*o*dt,.36,'feeding');
   const juvenileFoods=s==='bass'?['zooplankton','benthos','shadFry','bluegillFry','shinerFry']:r.food;
   eat(J,juvenileFoods,p[J]*.055*t*o*dt,.36,s==='bass'?'predation':'feeding');
   eat(A,r.food,p[A]*.045*t*o*activity*dt,.38,['bass','catfish','crappie'].includes(s)?'predation':'feeding');
   // Larger bass can also take other small bass and adult forage; finite pools.
   if(s==='bass')eat(A,['bassJuvenile','shadAdult','shinerAdult','bluegillJuvenile','crayfishAdult','troutJuvenile','carpJuvenile'],p[A]*.013*t*o*activity*dt,.38,'predation');
   const food=r.food.reduce((a,k)=>a+p[k],0),available=food/(1+food);
   rate(J,A,t*o*available/r.grow,'maturation');
   rate(F,J,t*o*available/35,'maturation');
   rate(E,'detritus',.035+.09*(1-o)+(s==='bass'&&nest.state==='guarding'?.012:.055),'mortality');
   rate(E,F,t*o/r.hatch,'hatching');
   rate(F,'detritus',.045+.10*(1-available)+.10*(1-o),'mortality');
   rate(J,'detritus',.004+.022*(1-o)+.02*(1-available),'mortality');
   rate(A,'detritus',.0015+.012*(1-o)+.009*(1-available),'mortality');
   const spawn=s==='bass'?nest.state==='spawning':d>=r.season[0]&&d<=r.season[1]&&h>=5&&h<9;
   if(spawn&&local.tempC>=r.warm&&(s!=='trout'||(options.troutSpawningHabitat===true&&local.tempC<=15)))rate(A,E,.035*t*o*substrate*available,'reproduction');
  }
  // Egg/fry predation occurs after hatching and before the next hour's transfers.
  eat('bluegillAdult',['bassEgg','shadEgg','crappieEgg'],p.bluegillAdult*.006*warm*oxygen*dt,.34,'predation');
  steps++;
  if(keys.some(k=>!Number.isFinite(p[k])||p[k]<-1e-9)||Math.abs(sum(p)-total0)>Math.max(1e-7,total0*1e-10))throw Error('Food web conservation failed');
 }
 function advance(days){
  if(!Number.isFinite(days)||days<0||days>30)throw RangeError('Advance must be 0–30 days');
  carry+=days*24;const n=Math.floor(carry+1e-9);carry-=n;
  for(let i=0;i<n;i++)step();
  return snapshot();
 }
 return Object.freeze({snapshot,advance,setLiveCalendar(date){if(!Number.isInteger(date.dayOfYear)||!Number.isFinite(date.hour))return;liveClock={dayOfYear:date.dayOfYear,hour:date.hour,step:steps};cachedStep=-1;},setWeather(data){Object.assign(options,data);cachedStep=-1;},clock:()=>({hour:calendar().hour,elapsedDays:steps/24,nest:{...nest}}),environment:()=>calendar().environment});
}

