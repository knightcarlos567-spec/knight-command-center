// Bounded visual forage replacement, not biological growth or reproduction.
// One delayed recruit per successful capture, only when safe and out of view.
export function createForageRecruitment(delay=8){
 if(!Number.isFinite(delay)||delay<0)throw RangeError('Invalid recruit delay');
 let clock=0,captures=0,recruits=0;const pending=[];
 return {
  record(group){pending.push({group,due:clock+delay});captures++},
  update(dt,spawn){
   if(!Number.isFinite(dt)||dt<0||dt>.25)throw RangeError('Invalid recruitment step');
   clock+=dt;
   // At most one recruit per update. Failed locations are retried, not forced.
   for(let i=0;i<pending.length;i++){const p=pending[i];if(p.due>clock)continue;
    if(spawn(p.group)){pending.splice(i,1);recruits++;break}
    p.due=clock+1;
   }
  },
  snapshot:()=>({captures,recruits,pending:pending.length,clock})
 };
}
export function selectRecruitPoint(candidates,{wet,visible,predators=[],fish=[]}){
 return candidates.find(p=>[p.x,p.y,p.z].every(Number.isFinite)&&wet(p.x,p.y,p.z)&&!visible(p)&&
  predators.every(q=>Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)>2.5)&&
  fish.every(q=>Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)>.18))??null;
}
