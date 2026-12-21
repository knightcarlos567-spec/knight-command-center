import assert from 'node:assert/strict';
import {readForecast,visualDaylight} from './live-lake-weather.mjs';
import {createLivingEcosystem} from './living-ecosystem.mjs';
const now=new Date('2026-12-14T04:30:00Z');
const data={daily:{time:['2026-12-12','2026-12-13','2026-12-14'],temperature_2m_mean:[12,14,15],sunrise:['2026-12-12T06:44','2026-12-13T06:45','2026-12-14T06:46'],sunset:['2026-12-12T16:43','2026-12-13T16:43','2026-12-14T16:44']},current:{temperature_2m:9,wind_speed_10m:4,cloud_cover:20,time:'2026-12-13T20:30'}};
const w=readForecast(data,now);assert.equal(w.hour,20.5);assert.equal(w.sunrise,6.75);assert.equal(w.airMeanC,12);assert.equal(w.airC,9);assert.equal(visualDaylight(w.hour,w.sunrise,w.sunset,20).daylight,0);assert(visualDaylight(12,w.sunrise,w.sunset,20).daylight>.7);
const e=createLivingEcosystem({}, {...w,weatherDriven:true,weatherDay:w.dayOfYear});
assert.equal(e.snapshot().environment.relativeLight,0);const total=e.snapshot().total;e.setLiveCalendar({...w,hour:12});assert(e.snapshot().environment.relativeLight>0);e.setWeather({...w,airMeanC:5,weatherDay:w.dayOfYear});assert.equal(e.snapshot().total,total);e.setLiveCalendar(w);assert.equal(e.snapshot().environment.relativeLight,0);
const fallback=readForecast(null,now);assert.equal(fallback.airC,null);assert(fallback.sunrise<fallback.sunset);console.log('Live local date, astronomical times, night/day, model temperature refresh and mass conservation passed');

assert.equal(visualDaylight(36,6,18,20).daylight,visualDaylight(12,6,18,20).daylight);
assert.equal(visualDaylight(12,6,18,-20).daylight,visualDaylight(12,6,18,0).daylight);
assert.equal(visualDaylight(12,6,18,150).daylight,visualDaylight(12,6,18,100).daylight);
assert.equal(visualDaylight(12,6,18,NaN).daylight,visualDaylight(12,6,18,0).daylight);
assert(visualDaylight(12,6,18,100).daylight<visualDaylight(12,6,18,0).daylight);


assert.deepEqual(w.tomorrow,{dateKey:'2026-12-14',airMeanC:15,sunrise:6+46/60,sunset:16+44/60});
assert.equal(fallback.tomorrow,null);
assert.equal(readForecast(data,new Date('2026-12-15T20:00:00Z')).tomorrow,null);

const stale=readForecast(data,new Date('2026-12-25T20:00:00Z'));assert.equal(stale.airC,null);assert.equal(stale.airMeanC,null);assert.match(stale.source,/fallback/);
