// Illustrative nutrient-equivalent fish biomass, not individual fish counts or calibrated rates.
// Pure transfer step: prey -> shad biomass + detritus; starvation and mortality -> detritus.
// Juvenile and adult pools compete simultaneously for the same finite prey.
export function stepShadFeeding(state,dt,environment){
 const keys=['phytoplankton','zooplankton','detritus','shadJuvenile','shadAdult'];
 if(!state||keys.some(k=>!Number.isFinite(state[k])||state[k]<0)||!Number.isFinite(dt)||dt<0||dt>.125||!environment||!Number.isFinite(environment.tempC)||!Number.isFinite(environment.oxygenMgL)||environment.oxygenMgL<0)throw new RangeError('Invalid shad feeding step');
 const next={...state},clamp=x=>Math.max(0,Math.min(1,x));
 const thermal=clamp((environment.tempC-7)/14)*clamp((36-environment.tempC)/8),oxygen=clamp(environment.oxygenMgL/6);
 const activity=thermal*oxygen;
 const cohorts=[{key:'shadJuvenile',rate:.22,zoo:.85,eff:.42},{key:'shadAdult',rate:.13,zoo:.65,eff:.36}];
 const demands=cohorts.map(c=>{const demand=state[c.key]*c.rate*activity*dt;return {phyto:demand*(1-c.zoo),zoo:demand*c.zoo};});
 const totalPhyto=demands.reduce((s,d)=>s+d.phyto,0),totalZoo=demands.reduce((s,d)=>s+d.zoo,0);
 const scalePhyto=totalPhyto?Math.min(1,state.phytoplankton/totalPhyto):0,scaleZoo=totalZoo?Math.min(1,state.zooplankton/totalZoo):0;
 const consumedPhyto=Math.min(state.phytoplankton,totalPhyto),consumedZoo=Math.min(state.zooplankton,totalZoo);
 next.phytoplankton-=consumedPhyto;next.zooplankton-=consumedZoo;
 let assimilated=0;
 for(let i=0;i<cohorts.length;i++){
  const c=cohorts[i],d=demands[i],intake=d.phyto*scalePhyto+d.zoo*scaleZoo,gain=intake*c.eff;
  assimilated+=gain;next[c.key]+=gain;
  // Stress and unmet maintenance are routed to detritus, never negative biomass.
  const maintenance=state[c.key]*(.012+.025*(1-oxygen)+.015*(1-thermal))*dt;
  const loss=Math.min(next[c.key],Math.max(0,maintenance-gain)+state[c.key]*(.003+.02*(1-oxygen))*dt);
  next[c.key]-=loss;next.detritus+=loss;
 }
 next.detritus+=Math.max(0,consumedPhyto+consumedZoo-assimilated);
 return next;
}
