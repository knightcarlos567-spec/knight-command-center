// Qualitative threadfin shad life-cycle model. All transfer rates are illustrative.
 // Biological basis: https://nas.er.usgs.gov/queries/FactSheet.aspx?SpeciesID=493
 // https://mdc.mo.gov/discover-nature/field-guide/threadfin-shad
 // https://www.mdwfp.com/fishing-boating/fish-id-guide/threadfin-shad
 // https://www.usgs.gov/publications/effect-temperature-and-zooplankton-abundance-growth-and-survival-larval-threadfin-shad
export function stepShadLifeCycle(state,dt,env,habitat={}){
 const keys=['shadEgg','shadFry','shadJuvenile','shadAdult','zooplankton','detritus'];
 if(!state||keys.some(k=>!Number.isFinite(state[k])||state[k]<0)||!Number.isFinite(dt)||dt<0||dt>.125||!env||!Number.isFinite(env.tempC)||!Number.isFinite(env.oxygenMgL)||env.oxygenMgL<0)throw new RangeError('Invalid shad life-cycle input');
 const {spawnSubstrate=0,hour=12,dayOfYear=180}=habitat;
 if(!Number.isFinite(spawnSubstrate)||spawnSubstrate<0||spawnSubstrate>1||!Number.isFinite(hour)||hour<0||hour>=24||!Number.isFinite(dayOfYear)||dayOfYear<1||dayOfYear>366)throw new RangeError('Invalid spawning habitat');
 const n={...state},clamp=x=>Math.max(0,Math.min(1,x)),oxygen=clamp(env.oxygenMgL/6),thermal=clamp((env.tempC-7)/14)*clamp((36-env.tempC)/8);
 const transfer=(from,to,amount)=>{const moved=Math.min(n[from],Math.max(0,amount));n[from]-=moved;n[to]+=moved;};
 const rate=(from,to,r)=>transfer(from,to,n[from]*(-Math.expm1(-r*dt)));
 // Existing cohorts advance before spawning, preventing newly laid eggs from hatching immediately.
 // Distributed residence-time approximation; not a fixed-age egg cohort or literal egg count.
 const food=state.zooplankton/(.35+state.zooplankton);
 rate('shadJuvenile','shadAdult',thermal*oxygen*food/100);
 rate('shadFry','shadJuvenile',thermal*oxygen*food/25);
 const fryDemand=n.shadFry*.4*thermal*oxygen*dt;
 const eaten=Math.min(n.zooplankton,fryDemand);
 n.zooplankton-=eaten;n.shadFry+=.35*eaten;n.detritus+=.65*eaten;
 rate('shadFry','detritus',.025+.14*(1-food)+.12*(1-oxygen)+.10*(1-thermal));
 // Cold/low oxygen inhibit hatch; at warm temperatures mean incubation ~3-6 days.
 const hatch=clamp((env.tempC-12)/15)*oxygen/3;
 rate('shadEgg','detritus',.06+.15*(1-oxygen)+.12*(1-thermal));
 rate('shadEgg','shadFry',hatch);
 const warm=clamp((env.tempC-20)/2)*clamp((34-env.tempC)/5);
 const season=dayOfYear>=91&&dayOfYear<=243?1:0;
 const dawn=hour>=5&&hour<8?1:0;
 // Finite reproductive allocation from existing adult nutrient biomass.
 rate('shadAdult','shadEgg',.06*warm*oxygen*season*dawn*spawnSubstrate);
 return n;
}
