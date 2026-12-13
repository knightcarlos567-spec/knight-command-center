// Pure career simulation; all values are provisional game balancing.
export const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
export function readiness(k){return clamp(k.fitness-k.fatigue-k.injury);}
export function power(k){return .25*k.skill+.15*k.strength+.15*k.horsemanship+.15*readiness(k)+.1*k.horse.training+.1*k.horse.health+.05*k.armor.condition+.05*k.lance.quality;}
export function joust(a,b,rng=Math.random){const p=1/(1+Math.exp((power(b)-power(a))/12));const winner=rng()<p?0:1;return {winner,probability:p};}
export function train(k){if(k.injury>20||k.fatigue>80)return false;k.skill=clamp(k.skill+1);k.fitness=clamp(k.fitness+1);k.fatigue=clamp(k.fatigue+12);return true;}
export function rest(k,days=1){k.fatigue=clamp(k.fatigue-15*days);k.injury=clamp(k.injury-2*days);return k;}
export function repair(k,cost){if(k.gold<cost||cost<0)return false;k.gold-=cost;k.armor.condition=100;if(k.plates)for(const z of Object.keys(k.plates))k.plates[z]=100;return true;}
export function feed(k,cost=5){if(k.gold<cost)return false;k.gold-=cost;k.horse.health=clamp(k.horse.health+5);return true;}

export function hireSquire(k,wage=30){if(k.squire||k.gold<wage)return false;k.gold-=wage;k.squire={skill:20,wage};return true;}
export function trainSquire(k){if(!k.squire)return false;k.squire.skill=clamp(k.squire.skill+3);return true;}
export function travel(k,distance){if(!Number.isFinite(distance)||distance<0)return false;const days=Math.ceil(distance/40),cost=days*5;if(k.gold<cost)return false;k.gold-=cost;k.day=(k.day||0)+days;k.fatigue=clamp(k.fatigue+days*8);return true;}
export function rival(name,level=50){return {name,skill:level,strength:level,horsemanship:level,fitness:level,fatigue:0,injury:0,horse:{training:level,health:100},armor:{condition:100},lance:{quality:level}};}
export function tournament(k,opponents,fee,prize,rng=Math.random){if(k.gold<fee||k.injury>40||!opponents.length)return null;k.gold-=fee;let wins=0;for(const opponent of opponents){const result=joust(k,opponent,rng);k.fatigue=clamp(k.fatigue+8);k.armor.condition=clamp(k.armor.condition-5);if(result.winner!==0)break;wins++;}const champion=wins===opponents.length;if(champion)k.gold+=prize;k.reputation=(k.reputation||0)+wins*5;return {wins,champion};}

export const zones=['helmet','breastplate','shield','arms'];
export function newCareer(){return {...rival('Shadow Knight',45),gold:250,day:1,reputation:0,lances:8,plates:Object.fromEntries(zones.map(z=>[z,100])),horse:{training:45,health:100,speed:50,fatigue:0,feed:100},history:[],location:0};}
export function advanceDay(k){k.day++;k.fatigue=clamp(k.fatigue-12);k.injury=clamp(k.injury-2);k.horse.fatigue=clamp(k.horse.fatigue-15);k.horse.feed=clamp(k.horse.feed-5);if(k.horse.feed===0)k.horse.health=clamp(k.horse.health-5);if(k.squire&&k.day%7===0){if(k.gold>=k.squire.wage)k.gold-=k.squire.wage;else k.squire=null;}}
export function purchase(k,item){const prices={lance:10,feed:5,physician:25,horseTraining:15,armorUpgrade:80};if(!Object.hasOwn(prices,item)||k.gold<prices[item])return false;k.gold-=prices[item];if(item==='lance')k.lances++;if(item==='feed')k.horse.feed=clamp(k.horse.feed+25);if(item==='physician')k.injury=clamp(k.injury-12);if(item==='horseTraining'){k.horse.training=clamp(k.horse.training+3);k.horse.fatigue=clamp(k.horse.fatigue+10);}if(item==='armorUpgrade'){k.armor.condition=100;for(const z of zones)k.plates[z]=100;k.lance.quality=clamp(k.lance.quality+2);}return true;}
export function careerBout(k,o,rng=Math.random){if(k.lances<1||k.injury>40||k.fatigue>85||k.horse.health<40)return null;const a=structuredClone(k),b=structuredClone(o);a.horse.health=clamp(a.horse.health-a.horse.fatigue*.4);a.horse.training=clamp(a.horse.training+(k.squire?.skill||0)*.1);const result=joust(a,b,rng);const zone=zones[Math.floor(rng()*zones.length)];const damage=Math.round(5+rng()*18);k.plates[zone]=clamp(k.plates[zone]-damage);k.armor.condition=zones.reduce((n,z)=>n+k.plates[z],0)/zones.length;k.lances--;k.gold+=result.winner===0?35:12;k.reputation+=result.winner===0?5:1;k.fatigue=clamp(k.fatigue+12);k.horse.fatigue=clamp(k.horse.fatigue+10);const fallen=rng()<(result.winner===0?.15:.65);if(fallen)k.injury=clamp(k.injury+Math.round(5+rng()*30));k.skill=clamp(k.skill+1);const record={...result,zone,damage,fallen,opponent:o.name};k.history.push(record);return record;}

export function recoveryWork(k){advanceDay(k);k.gold+=8;return 8;}
export function matchOdds(a,b){return 1/(1+Math.exp((power(b)-power(a))/12));}
