// Individual demonstration metabolism, using normalized meal energy rather
// than treating every prey capture as equal. Rates are illustrative, not
// calibrated physiological time or weight predictions.
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export function mealEnergy(preyLength,predatorLength,species){
 if(!Number.isFinite(preyLength)||!Number.isFinite(predatorLength)||preyLength<=0||predatorLength<=0)return 0;
 const ratio=clamp(preyLength/predatorLength,0,.55);
 return clamp(5.5*ratio**2.4*(species==='crayfish'?.72:1),.012,.65);
}
export function createMetabolism(length,phase=0){
 if(!Number.isFinite(length)||length<=0)throw RangeError('Invalid fish length');
 return {length,stomach:0,energy:.66+.07*Math.sin(phase),hunger:.38+.09*Math.cos(phase),mealLedger:0,assimilated:0,spent:0,condition:1,ageDays:0,growthReserve:0};
}
export function stepMetabolism(s,dt,{mealLedger=s.mealLedger,tempC=22,oxygen=6,speed=0,elapsedDays=s.ageDays}={}){
 if(![dt,mealLedger,tempC,oxygen,speed,elapsedDays].every(Number.isFinite)||dt<0||dt>.25||mealLedger<s.mealLedger-1e-9||elapsedDays<0)throw RangeError('Invalid metabolism step');
 const incoming=Math.max(0,mealLedger-s.mealLedger);
 const thermal=clamp((tempC-8)/18,.12,1.1),o=clamp(oxygen/5);
 const stomach=Math.min(1,s.stomach+incoming);
 const digest=Math.min(stomach,dt*.022*thermal*o);
 const spend=dt*(.00045+.00035*Math.min(3,Math.max(0,speed)/s.length))*(.5+thermal);
 const energy=clamp(s.energy+digest*.80-spend);
 const gut=stomach-digest;
 const hunger=clamp(s.hunger+dt*.0011*(.5+thermal)-incoming*.85-digest*.15);
 const days=Math.max(0,elapsedDays-s.ageDays);
 const condition=clamp(s.condition+days*(energy-.60)*.001,.94,1.06);
 const growthReserve=clamp(s.growthReserve+days*.0004*Math.max(0,energy-.58)*thermal*o,0,.05);
 return {...s,stomach:gut,energy,hunger,mealLedger,assimilated:s.assimilated+digest*.8,spent:s.spent+spend,condition,ageDays:Math.max(s.ageDays,elapsedDays),growthReserve};
}
export function canHunt(s){return s.hunger>=.16&&s.stomach<.72&&s.energy>.10}
