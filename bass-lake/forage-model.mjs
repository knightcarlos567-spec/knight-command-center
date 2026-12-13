// Forage-first foundation: illustrative closed nutrient-equivalent pools.
import {stepShadFeeding} from './shad-feeding.mjs';
import {stepShadLifeCycle} from './shad-lifecycle.mjs';
export function createForageModel(initial={},options={}){
 // Closed illustrative nutrient-equivalent pool, not a calibrated carbon or population model.
 const defaults={dissolved:40,phytoplankton:15,zooplankton:5,detritus:30,benthos:10,...(options.includeShad===true?{shadJuvenile:.5,shadAdult:1.5}:{}),...(options.includeShad===true&&options.includeLifeCycle===true?{shadEgg:0,shadFry:0}:{})};
 const keys=Object.keys(defaults);
 const state={...defaults,...initial};
 if(Object.keys(state).some(k=>!keys.includes(k))||keys.some(k=>!Number.isFinite(state[k])||state[k]<0)||!Number.isFinite(keys.reduce((s,k)=>s+state[k],0)))throw new RangeError('Invalid forage pools');
 const total=()=>keys.reduce((s,k)=>s+state[k],0);
 let elapsedDays=0;
 const clamp=(x)=>Math.max(0,Math.min(1,x));
 const take=(from,to,rate,dt)=>{const amount=state[from]*(-Math.expm1(-Math.max(0,rate)*dt));state[from]-=amount;state[to]+=amount;};
 function consume(from,to,rate,efficiency,dt){
  const amount=state[from]*(-Math.expm1(-Math.max(0,rate)*dt));
  state[from]-=amount;state[to]+=amount*efficiency;state.detritus+=amount*(1-efficiency);
 }
 const snapshot=()=>({...state,total:total(),elapsedDays,units:'illustrative nutrient-equivalent units'});
 function advance(days,environment,habitat={}){
  if(!Number.isFinite(days)||days<0||days>30)throw new RangeError('Advance must be 0–30 days');
  if(!environment||!['tempC','oxygenMgL','relativeLight'].every(k=>Number.isFinite(environment[k]))||environment.oxygenMgL<0||environment.relativeLight<0||environment.relativeLight>1)throw new RangeError('Invalid forage environment');
  if(options.includeShad===true&&options.includeLifeCycle===true){
   const {spawnSubstrate=0,hour=0,dayOfYear=1}=habitat;
   if(!Number.isFinite(spawnSubstrate)||spawnSubstrate<0||spawnSubstrate>1||!Number.isFinite(hour)||hour<0||hour>=24||!Number.isInteger(dayOfYear)||dayOfYear<1||dayOfYear>365)throw new RangeError('Invalid fixed-epoch habitat');
  }
  // Tunable illustrative response functions, not species-specific thresholds.
  const thermal=clamp((environment.tempC-4)/16),oxygen=clamp(environment.oxygenMgL/6),light=environment.relativeLight;
  const steps=Math.ceil(days/.125),dt=steps?days/steps:0;
  for(let i=0;i<steps;i++){
   take('dissolved','phytoplankton',.35*light*thermal*state.phytoplankton/(5+state.phytoplankton),dt);
   consume('phytoplankton','zooplankton',.24*thermal*oxygen*state.zooplankton/(5+state.zooplankton),.65,dt);
   consume('detritus','benthos',.18*thermal*oxygen*state.benthos/(5+state.benthos),.55,dt);
   take('phytoplankton','detritus',.04+.06*(1-light),dt);
   take('zooplankton','detritus',.025+.10*(1-oxygen),dt);
   take('benthos','detritus',.015+.08*(1-oxygen),dt);
   take('detritus','dissolved',.08*thermal*(.3+.7*oxygen),dt);
   if(options.includeShad===true)Object.assign(state,stepShadFeeding(state,dt,environment));
   if(options.includeShad===true&&options.includeLifeCycle===true){
    const startHour=habitat.hour??0,startDay=habitat.dayOfYear??1,elapsed=elapsedDays+i*dt;
    Object.assign(state,stepShadLifeCycle(state,dt,environment,{spawnSubstrate:habitat.spawnSubstrate??0,hour:((startHour+elapsed*24)%24+24)%24,dayOfYear:((startDay-1+Math.floor(elapsed+startHour/24))%365+365)%365+1}));
   }
  }
  elapsedDays+=days;return snapshot();
 }
 return Object.freeze({snapshot,advance});
}
