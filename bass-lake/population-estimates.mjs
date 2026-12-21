// Representative probability samples only; angler reports are not representative.
export function summarizeWeights(fish){
 if(!Array.isArray(fish)||!fish.length||fish.some(w=>!Number.isFinite(w)||w<=0))throw RangeError('Positive measured weights required');
 const bins=[0,0,0,0,0];for(const w of fish)bins[w<1?0:w<3?1:w<5?2:w<10?3:4]++;
 return {sampleSize:fish.length,bins,atLeastFive:bins[3]+bins[4],atLeastTen:bins[4]};
}
export function estimatePopulation({marked,captured,recaptured}){
 if(![marked,captured,recaptured].every(Number.isInteger)||marked<1||captured<1||recaptured<1||recaptured>Math.min(marked,captured))throw RangeError('Valid mark-recapture counts required');
 const estimate=(marked+1)*(captured+1)/(recaptured+1)-1;
 const variance=(marked+1)*(captured+1)*(marked-recaptured)*(captured-recaptured)/((recaptured+1)**2*(recaptured+2));
 return {estimate,standardError:Math.sqrt(variance),method:'Chapman estimator',assumptions:'closed population, representative capture, retained marks'};
}
export const sutherlandPopulation={status:'awaiting representative survey',total:null,trophyCount:null};
