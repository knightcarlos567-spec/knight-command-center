import {feedingWindow} from './weather-biology.mjs';
// Qualitative scenario parameters, not measured fish physiology.
export const activityProfiles=Object.freeze({
 inactive:{label:'Inactive',drive:.12,hungerBonus:-.55,range:.65,rest:1.5},
 normal:{label:'Normal',drive:1,hungerBonus:0,range:1,rest:1},
 active:{label:'Active',drive:1.25,hungerBonus:.16,range:1.15,rest:.75},
 aggressive:{label:'Aggressive',drive:1.6,hungerBonus:.38,range:1.35,rest:.45},
 frenzy:{label:'Feeding frenzy',drive:1.9,hungerBonus:.65,range:1.55,rest:.25}
});
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export function bassCondition(r){
 const v=.045*Math.sin(r.phase*1.37+r.length*8);
 if(r.id==='trophy')return {name:'Big Bertha',belly:.88,width:.30,temperament:.78,style:'ambush'};
 if(r.id==='large')return {name:r.displayName??'Heavyweight',belly:.48+v,width:.15,temperament:.83,style:'ambush'};
 if(r.id==='wolf')return {name:'Roamer',belly:.015+v,width:-.10+v,temperament:1.1+v,style:'roaming'};
 return {name:r.id==='adult'?'Adult bass':'Young bass',belly:.14+v,width:.035+v,temperament:.92+v,style:r.id==='adult'?'ambush':'individual'};
}
export function shapeCondition(trait,metabolism){
 return {belly:clamp(trait.belly+.24*(metabolism?.stomach??0)+1.1*((metabolism?.condition??1)-1),-.08,1.15),width:clamp(trait.width+.035*(metabolism?.stomach??0),-.15,.4)};
}
export function huntingDrive(metabolism,activity='normal',trait={temperament:1},env={}){
 const p=activityProfiles[activity]??activityProfiles.normal;
 const hunger=clamp(metabolism.hunger+p.hungerBonus),energy=metabolism.energy,stomach=metabolism.stomach;
 const window=Number.isFinite(env.tempC)?feedingWindow(env.tempC,env.oxygenMgL??6,env.hour??12):{feeding:1,thermal:1};
 const allowed=activity!=='inactive'&&hunger>=.16&&stomach<.72&&energy>.10&&window.feeding>.055&&(env.oxygenMgL??6)>=3;
 return {allowed,hunger,drive:p.drive*trait.temperament*Math.max(.18,window.feeding),range:p.range*Math.max(.55,window.thermal),rest:p.rest/Math.max(.25,window.thermal)};
}
export function schoolCenter(fish){return fish.reduce((s,p)=>({x:s.x+p.x/fish.length,y:s.y+p.y/fish.length,z:s.z+p.z/fish.length}),{x:0,y:0,z:0})}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const safe=(a,b,wet)=>{const n=Math.max(1,Math.ceil(dist(a,b)/.22));for(let i=1;i<=n;i++){const t=i/n,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t,z=a.z+(b.z-a.z)*t;if(!wet(x,y,z)||!wet(x+.19,y,z)||!wet(x-.19,y,z)||!wet(x,y,z+.19)||!wet(x,y,z-.19))return false}return true};
export function nextSchoolTarget(nav,fish,route,wet,time,shiner=false){
 if(!fish.length)return nav;
 const c=schoolCenter(fish),home=nav.home??route[0],serial=nav.serial??0;
 if(nav.target&&time<nav.until&&dist(c,nav.target)>.45)return nav;
 // Seek long, non-looping runs with a correlated heading and irregular depth.
 const heading=Math.atan2(nav.target?nav.target.x-c.x:fish[0].velocity.x,nav.target?nav.target.z-c.z:fish[0].velocity.z);
 const radius=shiner?3.7:7.0;
 for(let i=0;i<16;i++){
  const a=heading+Math.sin((serial+1)*2.399+i*1.7)*(i<5?1.2:Math.PI)+i*.63;
  const d=(shiner?1.2:2.0)+((serial*17+i*7)%9)*.24;
  const q={x:c.x+Math.sin(a)*d,y:c.y+Math.sin(serial*1.9+i)*.55,z:c.z+Math.cos(a)*d};
  if(dist(q,home)<radius&&safe(c,q,wet))return {home,target:q,serial:serial+1,until:time+7+(serial%5)};
 }
 const q=route.filter(p=>dist(c,p)>.3&&safe(c,p,wet)).sort((a,b)=>dist(c,b)-dist(c,a))[0]??home;
 return {home,target:q,serial:serial+1,until:time+5};
}
