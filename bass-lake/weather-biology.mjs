// Research-informed scenario parameters, NOT a calibrated lake forecast or fish census.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function localCalendar(now=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23',minute:'numeric'}).formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,Number(p.value)]));
 return {dayOfYear:Math.min(365,Math.floor((Date.UTC(parts.year,parts.month-1,parts.day)-Date.UTC(parts.year,0,1))/86400000)+1),hour:parts.hour+parts.minute/60};
}
export function weatherProfile(day,airMeanC=null,windMph=10){
 const summer=.5+.5*Math.cos((day-210)*Math.PI*2/365),seasonal=12.4+14.6*summer;
 const air=Number.isFinite(airMeanC)?airMeanC:seasonal;
 const surface=clamp(seasonal+(air-seasonal)*.28,5,30);
 const mix=clamp(1-summer+.025*windMph,0,1);
 const daylight=12+2.25*Math.cos((day-172)*Math.PI*2/365);
 return {sunrise:12-daylight/2,sunset:12+daylight/2,surfaceTempC:surface,bottomTempC:surface-(1-mix)*9-mix*.45,mixedDepthM:2+mix*12,transitionM:5+mix*5,surfaceOxygenMgL:8.5,bottomOxygenMgL:4+mix*3,currentSpeedMps:clamp(windMph*.005,0,.15)};
}
export function feedingWindow(tempC,oxygen,hour){
 const thermal=clamp(Math.pow(2,(tempC-24)/10),.12,1.2),o=clamp((oxygen-2)/4,0,1);
 const winter=clamp((19-tempC)/8,0,1),dusk=Math.max(0,Math.cos((hour-16)*Math.PI/8)),dawn=Math.max(0,Math.cos((hour-7)*Math.PI/5)),mid=Math.max(0,Math.cos((hour-13)*Math.PI/7));
 return {thermal,oxygen:o,feeding:(.40+.60*((1-winter)*Math.max(dusk,dawn)+winter*mid))*thermal*o};
}
const proportions={'largemouth-bass':.24,'bluegill':.43,'black-crappie-preview':.34,'channel-catfish':.22,'common-carp':.31,'rainbow-trout':.19,'crayfish':.26,'golden-shiner':.22,'threadfin-shad':.24,'shad':.24,'shiner':.22};
export function edible(predatorLength,prey){
 if(!Number.isFinite(predatorLength)||!Number.isFinite(prey?.length)||prey.length<.012)return false;
 const depth=prey.bodyDepth??prey.length*(proportions[prey.species]??.30);
 // Conservative illustrative gape model, with body depth and relative length limits.
 return prey.length<=predatorLength*.55&&depth<=predatorLength*.125;
}
export const speciesProfiles=Object.freeze({
 'largemouth-bass':{preferredC:[23,28],diet:['fish','crayfish','insects','frogs'],guild:'ambush/roaming',note:'Winter activity reduced; oxygen, cover and prey influence position.'},
 'threadfin-shad':{preferredC:[18,28],diet:['plankton'],guild:'school',note:'Cold stress near 7°C; avoid forcing winter surface schools.'},
 'golden-shiner':{preferredC:[16,26],diet:['plankton','small invertebrates'],guild:'school',note:'Often near vegetation; temperature values scenario settings.'},
 bluegill:{preferredC:[20,28],diet:['insects','zooplankton'],guild:'cover',note:'Cover and body size affect vulnerability.'},
 'black-crappie-preview':{preferredC:[16,25],diet:['small fish','invertebrates'],guild:'suspended school',note:'Structure-associated groups.'},
 'channel-catfish':{preferredC:[22,29],diet:['benthos','fish','crayfish'],guild:'bottom search',note:'Often more active in low light; opportunistic feeding.'},
 'common-carp':{preferredC:[18,27],diet:['benthos','plants','detritus'],guild:'bottom browsing',note:'Winter aggregation documented below 10°C in some lakes.'},
 'rainbow-trout':{preferredC:[10,18],diet:['aquatic insects','fish','crustaceans'],guild:'cool oxygenated cruising',note:'Avoid warm or hypoxic water; not every deep zone is suitable.'},
 crayfish:{preferredC:[14,25],diet:['detritus','plants','invertebrates'],guild:'shelter/bottom',note:'Often nocturnal; species differ.'}
});
