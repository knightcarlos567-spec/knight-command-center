// Deterministic local command router. No LLM, API keys, network requests or arbitrary URLs.
const routes=Object.freeze({
 home:{path:'index.html',label:'Knight Command Center',aliases:['home','gateway','command center','knight','knight gateway','knight command center']},
 mission:{path:'mission-control.html',label:'Mission Control',aliases:['mission control','missions','mission board','mission dashboard']},
 tank:{path:'operation-tank-top-v150.html',label:'The Iron Forge',aliases:['iron forge','the iron forge','forge','tank top','operation tank top','training','training laboratory','workout','workouts']},
 bass:{path:'bass-lake/mobile.html',label:'Bass Laboratory',aliases:['bass','bass lab','bass laboratory','deepwater','underwater laboratory','lake']},
 vault:{path:'operation-vault.html',label:'Operation Vault',aliases:['operation vault','vault','backups','backup','recovery','recovery archive']},
 cuyamaca:{path:'cuyamaca.html',label:'Lake Cuyamaca',aliases:['cuyamaca','lake cuyamaca','cuyamaca reconnaissance']},
 lakehistory:{path:'bass-lake/history.html',label:'Reservoir history',aliases:['reservoir history','lake history','lake records','historical lakes']},
 livinglake:{path:'bass-lake/?mobile=1&realism=1&cinematic=1&shadAnatomy=1&livingForage=1&naturalSchools=1&schoolDensity=expanded&speciesDiversity=1&trophyPopulation=1&finalPhases=1&forageAbundance=1&ecosystem=1&advancedBiology=1&wolfPack=1&expandedLake=1&livingReservoir=1&weatherEcosystem=1&v=lake-legends-1',label:'Living underwater lake',aliases:['living lake','living underwater lake','underwater lake']},
 console:{path:'command-center.html',label:'JARVIS console',aliases:['console','jarvis console','command console']},
 brief:{path:'command-center.html?module=brief',label:'Daily briefing',aliases:['daily briefing','briefing','daily brief','intelligence']},
 weather:{path:'command-center.html?module=weather',label:'Weather station',aliases:['weather','forecast','weather station']},
 family:{path:'command-center.html?module=family',label:'Family preparedness',aliases:['family','family preparedness','readiness','emergency preparedness']},
 stocks:{path:'command-center.html?module=stocks',label:'Paper portfolio',aliases:['paper portfolio','stocks','simulated investments','portfolio']},
 field:{path:'command-center.html?module=fish',label:'Field fishing information',aliases:['field fishing','field fishing information','fishing information','field resources']}
});
const messages=Object.freeze({
 help:'Try “open The Iron Forge”, “open Bass Laboratory”, “living lake”, “reservoir history”, “Operation Vault”, “Lake Cuyamaca”, “mission control”, “weather”, “daily briefing”, “system status”, or “help”. These are local commands, not an AI conversation.',
 status:'Development preview: Iron Forge, Bass Laboratory, Operation Vault, Cuyamaca, and Intelligence. Open Mission Control to record device acceptance. This is not live telemetry.',
 privacy:'This command panel uses no AI service. Its last destination is stored only for this browser tab. Optional browser speech recognition may use the browser provider’s speech service. Training and mission records remain local. Hosting privacy must be configured separately.',
 unknown:'I do not recognize that local command. Try Help or choose a station below. For an open-ended question, use the separate ChatGPT link.',
 empty:'Enter a local command or choose one of the shortcuts.'
});
export const destinations=Object.freeze(Object.fromEntries(Object.entries(routes).map(([k,r])=>[k,Object.freeze({path:r.path,label:r.label})])));
export function normalizeCommand(input){
 if(typeof input!=='string'||input.length>240)return '';
 return input.toLowerCase().trim().replace(/^(?:hey\s+)?jarvis(?:[,:!]?\s+|[,:!]$)/,'').replace(/[.?!]+$/,'').trim().replace(/\s+/g,' ');
}
export function resolveCommand(input){
 let s=normalizeCommand(input);
 if(!s)return {kind:'reply',key:'empty',message:messages.empty};
 if(['help','commands','what can you do'].includes(s))return {kind:'reply',key:'help',message:messages.help};
 if(['status','system status','launch status','where do we stand'].includes(s))return {kind:'reply',key:'status',message:messages.status};
 if(['privacy','privacy status','data privacy'].includes(s))return {kind:'reply',key:'privacy',message:messages.privacy};
 s=s.replace(/^(?:open|pull up|go to|show|launch|enter|take me to)\s+(?:the\s+)?/,'');
 for(const [key,r] of Object.entries(routes))if(r.aliases.includes(s))return {kind:'navigate',key,path:r.path,message:'Opening '+r.label+'.'};
 return {kind:'reply',key:'unknown',message:messages.unknown};
}
export function safeDestination(key,base){
 if(!Object.hasOwn(destinations,key))return null;
 const u=new URL(destinations[key].path,base);
 if(!['http:','https:'].includes(u.protocol))return null;
 return u.href;
}
