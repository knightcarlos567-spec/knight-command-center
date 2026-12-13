// Threadfin shad qualitative habitat selection prototype.
// Biological grounding: https://www.outdooralabama.com/other-species/threadfin-shad
// https://tpwd.texas.gov/huntwild/wild/species/threadfinshad/
// https://fisheries.tamu.edu/pond-management/species/threadfin-shad/
export function chooseShadHabitat(candidates,position,threat=null){
 // Qualitative prototype: pelagic plankton feeding, temperature and oxygen sensitivity.
 // All preference weights and distances are illustrative, not fitted to field observations.
 const clamp=x=>Math.max(0,Math.min(1,x));
 const valid=p=>p&&['x','y','z'].every(k=>Number.isFinite(p[k]));
 if(!valid(position)||threat!==null&&!valid(threat)||!Array.isArray(candidates))throw new RangeError('Invalid school position or habitat list');
 let best=null;
 for(const p of candidates){
  if(!valid(p)||!['tempC','oxygenMgL','planktonIndex','openWaterIndex'].every(k=>Number.isFinite(p[k]))||p.oxygenMgL<0||p.planktonIndex<0||p.planktonIndex>1||p.openWaterIndex<0||p.openWaterIndex>1)throw new RangeError('Invalid habitat candidate');
  const thermal=clamp((p.tempC-7)/13),oxygen=clamp(p.oxygenMgL/6);
  const travel=Math.hypot(p.x-position.x,p.y-position.y,p.z-position.z);
  const safety=threat?clamp(Math.hypot(p.x-threat.x,p.y-threat.y,p.z-threat.z)/6):1;
  const score=(.5*p.planktonIndex+.25*p.openWaterIndex+.25*thermal)*thermal*oxygen+.8*safety-.015*travel;
  if(best===null||score>best.score)best={x:p.x,y:p.y,z:p.z,score};
 }
 return best;
}
