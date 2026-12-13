// Pure career simulation; all values are provisional game balancing.
export const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
export function readiness(k){return clamp(k.fitness-k.fatigue-k.injury);}
export function power(k){return .25*k.skill+.15*k.strength+.15*k.horsemanship+.15*readiness(k)+.1*k.horse.training+.1*k.horse.health+.05*k.armor.condition+.05*k.lance.quality;}
export function joust(a,b,rng=Math.random){const p=1/(1+Math.exp((power(b)-power(a))/12));const winner=rng()<p?0:1;return {winner,probability:p};}
export function train(k){if(k.injury>20||k.fatigue>80)return false;k.skill=clamp(k.skill+1);k.fitness=clamp(k.fitness+1);k.fatigue=clamp(k.fatigue+12);return true;}
export function rest(k,days=1){k.fatigue=clamp(k.fatigue-15*days);k.injury=clamp(k.injury-2*days);return k;}
export function repair(k,cost){if(k.gold<cost||cost<0)return false;k.gold-=cost;k.armor.condition=100;return true;}
export function feed(k,cost=5){if(k.gold<cost)return false;k.gold-=cost;k.horse.health=clamp(k.horse.health+5);return true;}
