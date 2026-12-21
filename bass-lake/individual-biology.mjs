import {edible,speciesProfiles} from './weather-biology.mjs';
// Phase 9: bounded, qualitative habitat selection and individual biological state.
// Sources: https://www.fws.gov/species/largemouth-bass-micropterus-salmoides
// https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/largemouth-bass/
// https://fisheries.tamu.edu/pond-management/species/largemouth-bass/
// https://experts.illinois.edu/en/publications/summer-habitat-selection-of-largemouth-bass-with-a-focus-on-disso/
// All numerical coefficients below are authored scenario parameters, not measured rates.
const clamp=x=>Math.max(0,Math.min(1,x));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const vec=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
export function biologyProfile(species,length,env,hour){
 if(!Number.isFinite(length)||length<=0||!Number.isFinite(hour)||!env||!['tempC','oxygenMgL','relativeLight'].every(k=>Number.isFinite(env[k])))throw RangeError('Invalid biological sample');
 const cat=species==='channel-catfish',bass=species==='largemouth-bass',juvenile=bass&&length<.18;
 const preferred=speciesProfiles[species]?.preferredC??[20,30],comfort=(preferred[0]+preferred[1])/2,thermal=clamp(Math.min(1,Math.pow(2,(env.tempC-comfort)/10))*clamp(1-Math.max(0,env.tempC-comfort)/13));
 hour=((hour%24)+24)%24;
 const validSolar=Number.isFinite(env.sunrise)&&Number.isFinite(env.sunset)&&env.sunrise>=0&&env.sunrise<env.sunset&&env.sunset<=24;
 const rise=validSolar?env.sunrise:6,set=validSolar?env.sunset:18,noon=(rise+set)/2;
 const oxygen=clamp((env.oxygenMgL-1.5)/4.5),night=hour<rise||hour>=set,twilight=(hour>=rise-1&&hour<rise+3)||(hour>=set-2&&hour<set+2);
 return {thermal,oxygen,stress:Math.max(1-thermal,1-oxygen),activity:thermal*oxygen*(cat?(night?1:.55):bass?(env.tempC<17?(hour>=noon-2&&hour<noon+4?1:.55):twilight?1:night?.42:.68):species==='rainbow-trout'?(night?.48:.9):species==='black-crappie-preview'?(twilight?1:night?.8:.58):species==='common-carp'?(night?.72:.85):night?.48:.78),coverWeight:juvenile?1.25:bass?.85:.65,juvenile};
}
export function chooseHabitat(state,candidates,{sample,wet,cover=()=>0,prey=[],threats=[],hour=12,territory=4,roaming=false}){
 const p=state.position,home=state.home;let best=null,score=-Infinity,reasons=null;
 for(const q of candidates){
  if(!vec(q)||dist(home,q)>territory*(roaming?1+2*clamp(state.hunger):1)||!wet(q.x,q.y,q.z))continue;
  const n=Math.max(1,Math.ceil(dist(p,q)/.10));
  if(!Array.from({length:n},(_,i)=>(i+1)/n).every(t=>wet(p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t,p.z+(q.z-p.z)*t)))continue;
  const env=sample(q.x,q.y,q.z),b=biologyProfile(state.species,state.length,env,hour);
  const threat=threats.reduce((m,t)=>t.length>state.length*2.5?Math.max(m,clamp(1-dist(q,t)/2.5)):m,0);
  const food=prey.reduce((m,t)=>edible(state.length,t)?Math.max(m,clamp(1-dist(q,t)/2.4)):m,0);
  const factors={oxygen:2.8*b.oxygen,temperature:b.thermal,cover:b.coverWeight*clamp(cover(q.x,q.y,q.z)),prey:(.65+1.8*clamp(state.hunger))*food,threat:-2.1*threat,travel:-.14*dist(p,q)};
  const v=Object.values(factors).reduce((a,b)=>a+b,0);
  if(v>score){best={...q};score=v;reasons=factors;}
 }
 return best?{target:best,score,reasons}:null;
}
export function createIndividualBiology({key,species,length,sex='unknown',home,position=home}){
 if(!key||!vec(home)||!vec(position)||!Number.isFinite(length)||length<=0)throw RangeError('Invalid individual');
 return {key,species,length,sex,home:{...home},position:{...position},hunger:.35,energy:.8,stress:0,mode:'routine',nestStage:'idle',nest:null,lastDecision:0};
}
export function advanceIndividualBiology(state,dt,{position=state.position,env,hour=12,foodGain=0,nestStage='idle',nestSite=null,threats=[]}){
 if(!Number.isFinite(dt)||dt<0||dt>.25||!vec(position)||!Number.isFinite(foodGain)||foodGain<0)throw RangeError('Invalid individual step');
 const p=biologyProfile(state.species,state.length,env,hour);
 const threat=threats.some(t=>t.key!==state.key&&t.length>state.length*2.5&&dist(t,position)<1.4);
 const hunger=clamp(state.hunger+dt*.0018*(.4+p.activity)-foodGain),energy=clamp(state.energy-dt*.0008*p.activity+foodGain*.6),stress=clamp(state.stress+(Math.max(p.stress,threat?.85:0)-state.stress)*Math.min(1,dt*.8));
 const bass=state.species==='largemouth-bass',eligible=bass&&state.sex==='male'&&state.length>=.25&&vec(nestSite);
 const reproductive=eligible&&['building','spawning','guarding'].includes(nestStage)&&env.oxygenMgL>=3&&env.tempC>=15.6;
 const mode=env.oxygenMgL<2.5?'seek-oxygen':threat?'shelter':reproductive?'nest-'+nestStage:stress>.72?'conserve':hunger>.55?'forage':'routine';
 return {...state,position:{...position},hunger,energy,stress,mode,nestStage:reproductive?nestStage:'idle',nest:reproductive?{...nestSite}:null};
}
export function nearestThreat(position,length,predators,range=2.5){
 let best=null,d=range;
 for(const p of predators){if(p.length<=length*2.5)continue;const x=dist(position,p);if(x<d){best=p;d=x;}}
 return best;
}

