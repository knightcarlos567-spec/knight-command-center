// Pure career simulation; all values are provisional game balancing.
export const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
export function readiness(k){return clamp(k.fitness-k.fatigue-k.injury);}
export function power(k){return .25*k.skill+.15*k.strength+.15*k.horsemanship+.15*readiness(k)+.1*k.horse.training+.1*k.horse.health+.05*k.armor.condition+.05*k.lance.quality;}
export function joust(a,b,rng=Math.random){const p=1/(1+Math.exp((power(b)-power(a))/12));const winner=rng()<p?0:1;return {winner,probability:p};}
export function train(k){if(k.injury>20||k.fatigue>80)return false;k.skill=clamp(k.skill+1);k.fitness=clamp(k.fitness+1);k.fatigue=clamp(k.fatigue+12);return true;}
export function rest(k,days=1){k.fatigue=clamp(k.fatigue-15*days);k.injury=clamp(k.injury-2*days);return k;}
export function repair(k,cost){if(k.gold<cost||cost<0)return false;k.gold-=cost;k.armor.condition=100;return true;}
export function feed(k,cost=5){if(k.gold<cost)return false;k.gold-=cost;k.horse.health=clamp(k.horse.health+5);return true;}

export function hireSquire(k,wage=30){if(k.squire||k.gold<wage)return false;k.gold-=wage;k.squire={skill:20,wage};return true;}
export function trainSquire(k){if(!k.squire)return false;k.squire.skill=clamp(k.squire.skill+3);return true;}
export function travel(k,distance){if(!Number.isFinite(distance)||distance<0)return false;const days=Math.ceil(distance/40),cost=days*5;if(k.gold<cost)return false;k.gold-=cost;k.day=(k.day||0)+days;k.fatigue=clamp(k.fatigue+days*8);return true;}
export function rival(name,level=50){return {name,skill:level,strength:level,horsemanship:level,fitness:level,fatigue:0,injury:0,horse:{training:level,health:100},armor:{condition:100},lance:{quality:level}};}
export function tournament(k,opponents,fee,prize,rng=Math.random){if(k.gold<fee||k.injury>40||!opponents.length)return null;k.gold-=fee;let wins=0;for(const opponent of opponents){const result=joust(k,opponent,rng);k.fatigue=clamp(k.fatigue+8);k.armor.condition=clamp(k.armor.condition-5);if(result.winner!==0)break;wins++;}const champion=wins===opponents.length;if(champion)k.gold+=prize;k.reputation=(k.reputation||0)+wins*5;return {wins,champion};}
