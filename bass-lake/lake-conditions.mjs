import {feedingWindow} from './weather-biology.mjs';
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const f=c=>finite(c)?Math.round(c*9/5+32)+'°F':'Unavailable';
const compass=['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
const full={N:'North',NNE:'North-northeast',NE:'Northeast',ENE:'East-northeast',E:'East',ESE:'East-southeast',SE:'Southeast',SSE:'South-southeast',S:'South',SSW:'South-southwest',SW:'Southwest',WSW:'West-southwest',W:'West',WNW:'West-northwest',NW:'Northwest',NNW:'North-northwest'};
export function windLabel(w={}){
 if(!w.windObserved||!finite(w.windMph))return 'Unavailable';
 if(w.windMph<.5)return 'Calm';
 const direction=finite(w.windDirectionDeg)?full[compass[Math.round(w.windDirectionDeg/22.5)%16]]:null;
 return (direction?'From '+direction+' · ':'Direction unavailable · ')+Math.round(w.windMph)+' mph'+(finite(w.windGustMph)?' · gusts '+Math.round(w.windGustMph)+' mph':'');
}
export function pressureLabel(w={}){
 if(!finite(w.pressureHpa))return 'Unavailable';
 const trend=!finite(w.pressureTrendHpa)?'Trend unavailable':w.pressureTrendHpa>=1?'Rising':w.pressureTrendHpa<=-1?'Falling':'Steady';
 return (w.pressureHpa*.029529983).toFixed(2)+' inHg · '+trend+(finite(w.pressureTrendHpa)?' (3h)':'');
}
export function bassLocationHint({weather={},surface,bottom,local,hour}){
 const temp=surface?.tempC;if(!finite(temp))return 'No local water estimate; look for depth changes and cover.';
 const lowLight=finite(hour)&&((finite(weather.sunrise)&&hour<weather.sunrise+1.5)||(finite(weather.sunset)&&hour>weather.sunset-1.5)||hour<8||hour>17);
 let area=temp<12?'Deeper channel edges, steep points and nearby cover':temp<18?'Points, drop-offs and warmer sheltered pockets':temp>28?'Cooler oxygenated depth and shade':lowLight?'Shallow weed edges, points and ambush cover':'Shade, submerged timber and weed edges near deeper water';
 if(finite(bottom?.oxygenMgL)&&bottom.oxygenMgL<3.5)area+='; avoid low-oxygen bottom';
 if(weather.windObserved&&weather.windMph>=5&&finite(weather.windDirectionDeg)){
  const shore=full[compass[Math.round(((weather.windDirectionDeg+180)%360)/22.5)%16]];
  area+='; check '+shore.toLowerCase()+' shore (windward), if safe';
 }
 return area+'.';
}
export function conditionsReport({weather={},surface,bottom,local,hour,activity='normal',liveClock=true}){
 const score=finite(local?.tempC)&&finite(local?.oxygenMgL)&&finite(hour)?feedingWindow(local.tempC,local.oxygenMgL,hour).feeding:null;
 const level=score===null?'Unavailable':score<.38?'Low':score<.58?'Moderate':'High';
 const behavior=score===null?'Insufficient model data':level==='Low'?'Slow movement; favor cover and slower presentations.':level==='Moderate'?'Intermittent feeding; watch cover and transitions.':'More favorable feeding window; watch ambush edges.';
 const time=finite(hour)?String(Math.floor(hour)%24).padStart(2,'0')+':'+String(Math.floor((hour%1)*60+.00001)).padStart(2,'0'):'Unavailable';
 return {air:f(weather.airC),surface:f(surface?.tempC),local:f(local?.tempC),bottom:f(bottom?.tempC),wind:windLabel(weather),pressure:pressureLabel(weather),location:bassLocationHint({weather,surface,bottom,local,hour}),level,behavior,mode:activity==='normal'?'Natural behavior':'Demo override: '+activity,clock:(liveClock?'Local':'Simulation')+' '+time,source:weather.source??'Weather unavailable',asOf:weather.asOf??null,depth:finite(local?.depthM)?Math.round(local.depthM*3.28084)+' ft':'Unavailable'};
}
export function installConditionsMenu({menu,read}){
 const d=menu.ownerDocument,details=d.createElement('details'),summary=d.createElement('summary'),body=d.createElement('div');details.id='lakeConditions';summary.id='conditionsToggle';summary.textContent='Lake conditions';summary.style.cssText='font-weight:600;min-height:36px;box-sizing:border-box';body.id='conditionsReadout';body.style.cssText='display:grid;gap:5px;padding:3px 0 8px;font-size:12px';details.append(summary,body);menu.insertBefore(details,menu.firstChild);
 let signature='';function refresh(){if(!details.open||menu.hidden)return;const r=read();const sig=JSON.stringify(r);if(sig===signature)return;signature=sig;body.replaceChildren();for(const [k,v] of [['Air',r.air],['Water surface (est.)',r.surface],['Water here (est.)',r.local+' · '+r.depth],['Lakebed (est.)',r.bottom],['Wind',r.wind],['Pressure',r.pressure],['Bass activity (est.)',r.level],['Likely holding areas',r.location],['Mode',r.mode],['Time',r.clock]]){const row=d.createElement('div'),label=d.createElement('span'),value=d.createElement('strong');row.style.cssText='display:flex;justify-content:space-between;gap:10px;align-items:baseline';label.textContent=k;value.textContent=v;value.style.cssText='text-align:right;max-width:66%;font-weight:600';row.append(label,value);body.append(row);}const note=d.createElement('small');note.textContent=r.behavior+' '+r.source+(r.asOf?' · '+r.asOf.replace('T',' '):'')+'. Pressure is sea-level adjusted; location and activity are heuristic estimates, not measured fish positions.';note.style.cssText='color:#c3d8cb;line-height:1.4';body.append(note);}
 details.addEventListener('toggle',()=>{if(details.open)refresh()});const timer=setInterval(refresh,1500);window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});return {refresh};
}
