// Display the actual simulation state, not a claim of live fish telemetry.
import {speciesProfiles} from './weather-biology.mjs';
import {biologyProfile} from './individual-biology.mjs';
import {compareScenarios} from './scenario-forecast.mjs';
import {createLakeEnvironment} from './lake-environment.mjs';
import {weatherProfile} from './weather-biology.mjs';

const finite=Number.isFinite;
const modes={
 'seek-oxygen':'Low modeled oxygen; seeking better-oxygenated habitat.',
 shelter:'Avoiding a modeled nearby threat; shelter is favored.',
 conserve:'Modeled stress is elevated; conserving energy is favored.',
 forage:'Modeled hunger is elevated; searching for suitable food.',
 'nest-building':'A modeled breeding male is selecting nest habitat.',
 'nest-spawning':'Model is in its spawning phase.',
 'nest-guarding':'Model is guarding a nest.',
 hold:'Holding near cover rather than pursuing continuously.',
 approach:'Moving toward a potential food target.',
 patrol:'Moving along a habitat route.',
 recover:'Recovering or returning toward habitat.',
 routine:'Routine movement; no overriding modeled need.',
};
export function observationReasons({legend,position,biology,environment,hour=12}){
 const species=legend?.species??biology?.species;
 const profile=speciesProfiles[species], mode=biology?.mode??position?.mode;
 const result=[];
 if(legend)result.push('Specimen: '+legend.inches+' in · '+legend.weightLb+' lb (authored)');
 if(profile)result.push('Food sought: '+profile.diet.join(', '));
 if(mode&&modes[mode])result.push('Why now: '+modes[mode]);
 else if(mode)result.push('Why now: '+mode.replaceAll('-',' ')+' (movement state).');
 if(legend)result.push('Typical modeled refuge: '+legend.home);
 if(environment&&profile&&finite(position?.length)&&position.length>0){
  const b=biologyProfile(species,position.length,environment,hour);
  const [lo,hi]=profile.preferredC;
  const thermal=environment.tempC<lo?'cooler than the model preference':environment.tempC>hi?'warmer than the model preference':'within the model preference';
  result.push('Conditions: '+thermal+'; '+(b.oxygen<.45?'oxygen limits activity':'oxygen supports activity')+'.');
  result.push('Activity index: '+(b.activity<.3?'low':b.activity<.65?'moderate':'high')+' (modeled, not a feeding probability)');
 }
 const ranked=Object.entries(biology?.decision??{}).filter(([,v])=>finite(v)&&v>0).sort((a,b)=>b[1]-a[1]);
 if(ranked.length)result.push('Last scored habitat choice: '+ranked[0][0]+' contributed most among positive factors.');
 if(biology?.preyTarget)result.push('Current target: '+biology.preyTarget+' (simulated)');
 result.push('Simulation only · water conditions and fish states are estimates.');
 return result;
}
// Compare the same three hypothetical depths under the same existing water and
// biology model. These are depth bands, not mapped real-world locations.
const depthSites=[1,4,7].map(d=>({id:String(d),x:0,y:8-d,z:0}));
export function seasonalComparison({species,length,season='winter',weather=null,hour=12}){
 if(!speciesProfiles[species]||!finite(length)||length<=0||!finite(hour)||hour<0||hour>=24)throw RangeError('Invalid scenario');
 const day=season==='summer'?210:season==='winter'?20:season==='current'&&finite(weather?.dayOfYear)?weather.dayOfYear:season==='tomorrow'&&finite(weather?.dayOfYear)?weather.dayOfYear%365+1:null;
 if(!day)throw RangeError('Current calendar unavailable');
 const current=season==='current',tomorrow=season==='tomorrow';
 const dayWeather=tomorrow?weather?.tomorrow:current?weather:null;
 const air=tomorrow?dayWeather?.airMeanC:current?dayWeather?.airMeanC:null;
 const w=weatherProfile(day,finite(air)?air:null,current&&finite(weather.windMph)?weather.windMph:10);
 if(dayWeather&&finite(dayWeather.sunrise)&&finite(dayWeather.sunset)&&dayWeather.sunrise>=0&&dayWeather.sunset<=24&&dayWeather.sunrise<dayWeather.sunset)Object.assign(w,{sunrise:dayWeather.sunrise,sunset:dayWeather.sunset});
 if(current&&finite(weather.cloudCover))w.surfaceLightRelative=1-.45*Math.max(0,Math.min(100,weather.cloudCover))/100;
 const env=createLakeEnvironment({...w,hour});
 const [result]=compareScenarios({species,length,sites:depthSites,scenarios:[{name:season,hour,sample:env.sample}]});
 return {...result,source:finite(air)?(tomorrow?'Regional forecast-informed scenario':'Recent regional air-temperature-informed scenario'):'Seasonal estimate (no measured water observations)',depths:result.sites.map(x=>({...x,depthM:Number(x.id)})),note:'Hypothetical depth bands, not surveyed Sutherland habitat. Ranked only by temperature and oxygen; cover, food and individual movement may change habitat choice.'};
}
