// Knights of Valor — simulation model. All quantities are fictional game values.
export const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
export const zones=['helmet','breastplate','shield','arms'];
export const regions=[{name:'Ravenhold',mile:0,fee:20,prize:120,level:42},{name:'Silverwood',mile:80,fee:35,prize:220,level:54},{name:'Ironmarch',mile:160,fee:50,prize:360,level:66},{name:'Royal Lists',mile:280,fee:80,prize:600,level:80}];
export const shop={lance:[10,'Replacement lance'],feed:[5,'Horse feed'],physician:[25,'Physician'],horseTraining:[15,'Horse training'],armorUpgrade:[80,'Armor upgrade'],lanceUpgrade:[60,'Lance upgrade'],horse:[150,'Veteran horse'],barding:[65,'Horse armor'],vet:[20,'Horse care'],rehab:[10,'Rehabilitation'],squireTraining:[15,'Squire training'],heraldry:[10,'Heraldry']};
export function rival(name,level=50){return {name,skill:level,strength:level,horsemanship:level,fitness:level,fatigue:0,injury:0,experience:0,horse:{training:level,health:100,speed:level,fatigue:0,feed:100,courage:level,barding:0},armor:{condition:100,quality:level},lance:{quality:level}};}
export function newCareer(){return {...rival('Shadow Knight',45),gold:250,day:1,reputation:0,lances:8,plates:Object.fromEntries(zones.map(z=>[z,100])),history:[],location:0,squire:null,colors:'Crimson',event:null,retired:false,lasting:0};}
export function readiness(k){return clamp(k.fitness-k.fatigue*.55-k.injury*.8-(k.lasting||0));}
export function power(k){const h=k.horse,a=k.armor;return .20*k.skill+.10*k.strength+.12*k.horsemanship+.17*readiness(k)+.08*h.training+.07*h.health+.06*(h.speed||50)+.04*(h.courage||50)+.05*(100-(h.fatigue||0))+.05*a.condition+.03*(a.quality||45)+.03*k.lance.quality+.02*(k.squire?.skill||0)-.03*(h.barding||0)-.05*(100-(h.feed??100));}
export function matchOdds(a,b){return 1/(1+Math.exp((power(b)-power(a))/12));}
export function joust(a,b,rng=Math.random){const probability=matchOdds(a,b);return {winner:rng()<probability?0:1,probability};}
export function available(k){return !k.retired&&k.injury<=40&&k.fatigue<=85&&k.horse.health>=40&&k.horse.feed>=15&&k.lances>0;}
export function advanceDay(k,mode='rest'){k.day++;k.fatigue=clamp(k.fatigue-(mode==='travel'?0:15));k.injury=clamp(k.injury-(mode==='travel'?1:2));k.horse.fatigue=clamp(k.horse.fatigue-(mode==='travel'?0:17));k.horse.feed=clamp(k.horse.feed-5);if(k.horse.feed===0)k.horse.health=clamp(k.horse.health-5);else if(mode==='rest')k.horse.health=clamp(k.horse.health+1);if(k.squire&&k.day%7===0){if(k.gold>=k.squire.wage)k.gold-=k.squire.wage;else k.squire=null;}}
export function train(k,type='skill'){if(k.event||k.retired||k.injury>20||k.fatigue>60||!['skill','strength','horsemanship','fitness'].includes(type)||k[type]>=100)return false;advanceDay(k);k[type]=clamp(k[type]+2);k.fatigue=clamp(k.fatigue+22);return true;}
export function rest(k,days=1){if(k.event||!Number.isInteger(days)||days<1||days>30)return false;for(let i=0;i<days;i++)advanceDay(k);return k;}
export function repair(k,cost){if(k.event||!Number.isFinite(cost)||cost<0||k.gold<cost)return false;k.gold-=cost;k.armor.condition=100;for(const z of zones)k.plates[z]=100;return true;}
export function repairZone(k,z){if(k.event||!zones.includes(z)||k.plates[z]===100)return false;const cost=Math.max(2,Math.ceil((100-k.plates[z])*.20*(1-(k.squire?.skill||0)/400)));if(k.gold<cost)return false;k.gold-=cost;k.plates[z]=100;k.armor.condition=zones.reduce((n,x)=>n+k.plates[x],0)/zones.length;return true;}
export function hireSquire(k,wage=30){if(k.event||k.squire||!Number.isFinite(wage)||wage<=0||k.gold<wage)return false;k.gold-=wage;k.squire={skill:20,wage};return true;}
export function trainSquire(k){return purchase(k,'squireTraining');}
export function purchase(k,item,value){if(k.event||!Object.hasOwn(shop,item))return false;const cost=shop[item][0],h=k.horse;if(k.gold<cost)return false;const allowed={lance:true,feed:h.feed<100,physician:k.injury>0,horseTraining:h.training<100&&h.fatigue<=65&&h.health>=50,armorUpgrade:k.armor.quality<100,lanceUpgrade:k.lance.quality<100,horse:h.speed<80,barding:h.barding<20,vet:h.health<100,rehab:k.injury>0&&k.injury<=40,squireTraining:!!k.squire&&k.squire.skill<100,heraldry:['Crimson','Azure','Gold','Silver','Green'].includes(value)&&value!==k.colors};if(!allowed[item])return false;k.gold-=cost;switch(item){case'lance':k.lances++;break;case'feed':h.feed=clamp(h.feed+25);break;case'physician':k.injury=clamp(k.injury-8);advanceDay(k);break;case'horseTraining':advanceDay(k);h.training=clamp(h.training+4);h.courage=clamp(h.courage+2);h.fatigue=clamp(h.fatigue+20);break;case'armorUpgrade':k.armor.quality=clamp(k.armor.quality+10);k.armor.condition=100;for(const z of zones)k.plates[z]=100;break;case'lanceUpgrade':k.lance.quality=clamp(k.lance.quality+10);break;case'horse':k.horse={training:65,health:100,speed:80,fatigue:0,feed:100,courage:75,barding:0};break;case'barding':h.barding=20;break;case'vet':advanceDay(k);h.health=clamp(h.health+15);break;case'rehab':advanceDay(k);k.injury=clamp(k.injury-3);k.fitness=clamp(k.fitness+1);break;case'squireTraining':advanceDay(k);if(k.squire)k.squire.skill=clamp(k.squire.skill+5);break;case'heraldry':k.colors=value;}return true;}
export function feed(k){return purchase(k,'feed');}
export function travelTo(k,i){if(k.event||!regions[i]||i===k.location)return false;const days=Math.ceil(Math.abs(regions[i].mile-regions[k.location].mile)/40),cost=days*5;if(k.gold<cost)return false;k.gold-=cost;for(let j=0;j<days;j++){advanceDay(k,'travel');k.fatigue=clamp(k.fatigue+8);k.horse.fatigue=clamp(k.horse.fatigue+10);}k.location=i;return true;}
export function recoveryWork(k){if(k.event||k.retired)return false;advanceDay(k);k.gold+=8;return 8;}
const names=['Sir Aldric','Lady Isolde','Sir Rowan','Sir Gareth','Lady Eleanor','Sir Lucan','Sir Tristan','Lady Matilda'];
export function opponent(k,round=0){const i=(k.day+round*3+k.location)%names.length,level=regions[k.location].level+round*5;const o=rival(names[i],clamp(level));o.colors=['Azure','Silver','Gold','Green'][i%4];o.horse.name=['Bay charger','Grey destrier','Chestnut courser'][i%3];o.skill=clamp(level+(i%3-1)*6);o.strength=clamp(level+(i%4-2)*4);return o;}
export function enter(k){if(k.event||!available(k)||k.gold<regions[k.location].fee)return false;k.gold-=regions[k.location].fee;k.event={round:0,pass:0,score:[0,0],opponent:opponent(k),region:k.location};return true;}
function impact(attacker,defender,rng,timing){const p=matchOdds(attacker,defender),r=rng();const points=timing?.points ?? (r<p*.54?2:r<.28+p*.65?1:0);
 const force=clamp((timing?.bonus??0)+attacker.strength*.42+attacker.horse.speed*.22+attacker.lance.quality*.24+rng()*20);const protection=defender.armor.quality*.35+defender.armor.condition*.25+defender.horsemanship*.3;const unhorsed=points>0&&rng()<clamp((force-protection+25)/115,.025,.65);return {points,unhorsed,force,zone:zones[Math.floor(rng()*zones.length)],broken:points>0&&rng()<.7};}
function applyImpact(k,incoming,rng){
 const zone=incoming.zone,damage=incoming.points?Math.max(1,Math.round(incoming.force*.22*(1-k.armor.quality/180))):0;
 if(!k.plates)k.plates=Object.fromEntries(zones.map(z=>[z,k.armor.condition]));
 k.plates[zone]=clamp(k.plates[zone]-damage);
 k.armor.condition=zones.reduce((n,z)=>n+k.plates[z],0)/zones.length;
 if(Number.isInteger(k.lances))k.lances=Math.max(0,k.lances-1);
 k.fatigue=clamp(k.fatigue+9);k.horse.fatigue=clamp(k.horse.fatigue+8);k.horse.feed=clamp(k.horse.feed-2);
 if(incoming.unhorsed){const hurt=Math.round(5+rng()*32);k.injury=clamp(k.injury+hurt);if(hurt>33&&rng()<.03)k.lasting=clamp((k.lasting||0)+3);if(rng()<.08)k.horse.health=clamp(k.horse.health-8);}
 k.experience++;k.skill=clamp(k.skill+.3);k.horse.courage=clamp(k.horse.courage+.2);
 return {zone,damage};
}
export function careerBout(k,o,rng=Math.random,timing){
 if(!available(k))return null;
 const a=structuredClone(k),b=structuredClone(o),p=impact(a,b,rng,timing),q=impact(b,a,rng);
 const {zone,damage}=applyImpact(k,q,rng),enemyWear=applyImpact(o,p,rng);
 const winner=p.unhorsed!==q.unhorsed?p.unhorsed?0:1:p.points===q.points?-1:p.points>q.points?0:1;
 const record={winner,probability:matchOdds(a,b),zone,damage,enemyWear,fallen:q.unhorsed,opponentFallen:p.unhorsed,player:p,enemy:q,opponent:o.name};
 k.history.push(record);return record;
}
export function withdraw(k){if(!k.event)return false;k.event=null;k.reputation=Math.max(0,k.reputation-1);return true;}
export function compete(k,rng=Math.random){
 if(!k.event)return null;
 const t=k.event,r=careerBout(k,t.opponent,rng);if(!r)return null;
 t.pass++;t.score[0]+=r.player.points;t.score[1]+=r.enemy.points;
 let outcome='pass',purse=0;
 const rivalReady=t.opponent.injury<=40&&t.opponent.fatigue<=85&&t.opponent.horse.health>=40&&t.opponent.horse.feed>=15;
 const decisive=r.fallen||r.opponentFallen||!rivalReady;
 const tied=t.score[0]===t.score[1];
 if(decisive||t.pass>=3&&!tied||t.pass>=5||!available(k)){
  // Decisive falls override points; an expended last lance never reverses an already won pass.
  let win=false;
  if(r.fallen!==r.opponentFallen)win=r.opponentFallen;
  else if(!r.fallen&&!r.opponentFallen){
   if(!rivalReady)win=true;
   else if(t.pass>=3&&!tied)win=t.score[0]>t.score[1];
   else if(t.pass>=5&&tied)win=rng()<matchOdds(k,t.opponent);
  }
  if(win){k.reputation+=5;t.round++;if(t.round===3){purse=regions[t.region].prize;k.gold+=purse;k.reputation+=15;k.event=null;outcome='champion';}else if(available(k)){t.pass=0;t.score=[0,0];t.opponent=opponent(k,t.round);outcome='round won';}else{k.event=null;purse=8;k.gold+=purse;outcome='round won; unable to continue';}}
  else{purse=8;k.gold+=purse;k.reputation++;k.event=null;outcome='eliminated';}
 }
 return {...r,outcome,purse};
}
export function retire(k){if(k.event)return false;k.retired=true;return true;}
export function restore(raw){const d=newCareer();if(!raw||typeof raw!=='object'||!Number.isFinite(raw.gold)||raw.gold<0||!Number.isInteger(raw.day)||raw.day<1||!raw.horse||!raw.armor||!raw.lance)return d;const k={...d,...raw,horse:{...d.horse,...raw.horse},armor:{...d.armor,...raw.armor},lance:{...d.lance,...raw.lance},plates:{...d.plates,...raw.plates}};if(!regions[k.location]||!Number.isInteger(k.lances)||k.lances<0||!Array.isArray(k.history))return d;return k;}
