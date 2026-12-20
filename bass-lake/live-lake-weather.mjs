import {localCalendar,weatherProfile} from './weather-biology.mjs';
// Fixed simulated lake reference near Ramona, not device geolocation.
export const forecastURL='https://api.open-meteo.com/v1/forecast?latitude=33.04&longitude=-116.87&daily=temperature_2m_mean,sunrise,sunset&current=temperature_2m,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover,weather_code,pressure_msl&hourly=pressure_msl&past_days=7&forecast_days=2&wind_speed_unit=mph&timezone=America%2FLos_Angeles';
const finite=v=>typeof v==='number'&&Number.isFinite(v);
const parseHour=s=>{const m=typeof s==='string'&&s.match(/T(\d\d):(\d\d)/);return m?Number(m[1])+Number(m[2])/60:null};
export function localDateKey(now=new Date()){const p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day}
export function readForecast(data,now=new Date()){
 const date=localCalendar(now),dayKey=localDateKey(now),daily=data?.daily??{},current=data?.current??{};
 const times=daily.time??[],today=times.indexOf(dayKey),index=today>=0?today:-1;
 const history=(daily.temperature_2m_mean??[]).slice(0,index>=0?index:Math.max(0,(daily.temperature_2m_mean??[]).length-1)).filter(finite).slice(-7);
 const rise=parseHour(daily.sunrise?.[index]),set=parseHour(daily.sunset?.[index]);
 const hourly=data?.hourly??{},stamp=typeof current.time==='string'?current.time.slice(0,13)+':00':null,idx=stamp?(hourly.time??[]).lastIndexOf(stamp):-1;const pressureHpa=finite(current.pressure_msl)?current.pressure_msl:null,previous=idx>=3?hourly.pressure_msl?.[idx-3]:null;const pressureTrendHpa=finite(pressureHpa)&&finite(previous)?pressureHpa-previous:null;
 const seasonal=weatherProfile(date.dayOfYear);
 const solarValid=finite(rise)&&finite(set)&&rise>=0&&set<=24&&rise<set;
 return {...date,dateKey:dayKey,airC:finite(current.temperature_2m)?current.temperature_2m:null,airMeanC:history.length?history.reduce((s,v)=>s+v,0)/history.length:null,windMph:finite(current.wind_speed_10m)?current.wind_speed_10m:10,windObserved:finite(current.wind_speed_10m),windDirectionDeg:finite(current.wind_direction_10m)?((current.wind_direction_10m%360)+360)%360:null,windGustMph:finite(current.wind_gusts_10m)?current.wind_gusts_10m:null,pressureHpa,pressureTrendHpa,cloudCover:finite(current.cloud_cover)?Math.max(0,Math.min(100,current.cloud_cover)):null,weatherCode:finite(current.weather_code)?current.weather_code:null,sunrise:solarValid?rise:seasonal.sunrise,sunset:solarValid?set:seasonal.sunset,solarSource:solarValid?'Open-Meteo astronomical times':'Seasonal estimate',source:finite(current.temperature_2m)?'Open-Meteo weather model':'Seasonal fallback; live weather unavailable',asOf:current.time??null,waterEstimated:true};
}
export async function fetchLakeWeather(now=new Date(),fetcher=fetch){try{const r=await fetcher(forecastURL,{signal:AbortSignal.timeout(3500)});if(!r.ok)throw Error('weather unavailable');return readForecast(await r.json(),now)}catch{return readForecast(null,now)}}
export function visualDaylight(hour,sunrise,sunset,cloud=0){
 hour=((hour%24)+24)%24;
 cloud=finite(cloud)?Math.max(0,Math.min(100,cloud)):0;
 const sun=hour>sunrise&&hour<sunset?Math.sin(Math.PI*(hour-sunrise)/(sunset-sunrise)):0;
 const twilight=Math.max(0,1-Math.min(Math.abs(hour-sunrise),Math.abs(hour-sunset))/.7);
 return {daylight:Math.max(0,Math.min(1,sun*1.4+.22*twilight))*(1-.35*(cloud??0)/100),night:hour<sunrise||hour>=sunset,twilight};
}
