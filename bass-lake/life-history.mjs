// Illustrative life-history parameters, not calibrated reservoir forecasts.
export const profiles=Object.freeze({
 bluegill:{maturity:2,maxLength:.30,k:.42,spawn:[20,29],eggs:1800},
 shiner:{maturity:1,maxLength:.20,k:.8,spawn:[18,28],eggs:1000},
 shad:{maturity:1,maxLength:.24,k:.7,spawn:[18,27],eggs:2000},
 bass:{maturity:3,maxLength:.78,k:.19,spawn:[16,24],eggs:4000},
 crappie:{maturity:2,maxLength:.38,k:.35,spawn:[15,23],eggs:3000},
 catfish:{maturity:3,maxLength:1.1,k:.15,spawn:[23,30],eggs:2000},
 crayfish:{maturity:1,maxLength:.15,k:.9,spawn:[15,26],eggs:100}
});
export function cohort(species,age=0,generation=0,count=1){
 const p=profiles[species];if(!p||!Number.isFinite(age)||age<0||!Number.isInteger(count)||count<0)throw RangeError('Invalid cohort');
 return {species,age,generation,count,length:p.maxLength*(1-Math.exp(-p.k*(age+.04))),lastSpawnYear:-1};
}
export function stage(c){return c.age<.12?'fry':c.age<profiles[c.species].maturity?'juvenile':'adult'}
export function advanceCohort(c,days,{food=1,temp=20,oxygen=6,year=0,nursery=0,capacity=100}={}){
 if(!Number.isFinite(days)||days<0||days>1)throw RangeError('Invalid biological day step');
 const p=profiles[c.species],clamp=x=>Math.max(0,Math.min(1,x)),condition=clamp(food)*clamp(oxygen/5);
 const next={...c,age:c.age+days/365};
 const potential=p.maxLength*(1-Math.exp(-p.k*(next.age+.04)));
 next.length=Math.min(p.maxLength,c.length+Math.max(0,potential-c.length)*condition);
 let offspring=null;
 if(days>0&&stage(next)==='adult'&&next.lastSpawnYear!==year&&temp>=p.spawn[0]&&temp<=p.spawn[1]&&condition>.5&&nursery>0){
 const n=Math.min(Math.max(0,Math.floor(capacity)),Math.floor(c.count*.5*p.eggs*.002*clamp(nursery)*condition));
 if(n>0){offspring=cohort(c.species,0,c.generation+1,n);next.lastSpawnYear=year}
 }
 return {cohort:next,offspring};
}
