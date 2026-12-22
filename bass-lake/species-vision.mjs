// Educational perspective profiles. RGB display approximations are not a fish's subjective view.
// Cone facts: https://pmc.ncbi.nlm.nih.gov/articles/PMC8717294/ (bluegill)
// https://pubmed.ncbi.nlm.nih.gov/4046238/ (carp)
// https://pubmed.ncbi.nlm.nih.gov/8266629/ (adult vs juvenile rainbow trout)
// https://www.fws.gov/species/channel-catfish-ictalurus-punctatus (taste receptors)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const profiles=Object.freeze({
 'largemouth-bass':{name:'Bass spectrum',kind:'red-green',reach:.43,lift:.06,note:'Red-green color approximation; nearby water motion and selected prey are research overlays.'},
 bluegill:{name:'Bluegill spectrum',kind:'red-green',reach:.37,lift:.10,note:'Red-green cone approximation. Bluegill have documented mid- and long-wavelength cones.'},
 'channel-catfish':{name:'Catfish sensory view',kind:'chemical',reach:.33,lift:.09,note:'Uncalibrated color view with a research indicator of the simulated bottom-search cue; not visible chemicals.'},
 'common-carp':{name:'Carp spectrum',kind:'three-channel',reach:.40,lift:.08,note:'Three visible color channels with illustrative local light adaptation, not measured RGB reconstruction.'},
 'rainbow-trout':{name:'Trout spectrum',kind:'three-channel',reach:.42,lift:.06,note:'Adult visible-spectrum approximation; no artificial ultraviolet channel.'},
 'black-crappie-preview':{name:'Crappie perspective',kind:'uncalibrated',reach:.39,lift:.09,note:'Head-level camera and local light; species-specific cone response not calibrated.'}
});
export function visionProfile(species){return profiles[species]??{name:'Fish perspective',kind:'uncalibrated',reach:.40,lift:.08,note:'Uncalibrated head-level view.'};}
export function headEye(p,profile=visionProfile(p.species)){
 const pitch=Number.isFinite(p.pitch)?clamp(p.pitch,-1.2,1.2):0,reach=p.length*profile.reach;
 return {x:p.x+Math.sin(p.yaw)*Math.cos(pitch)*reach,y:p.y-Math.sin(pitch)*reach+p.length*profile.lift,z:p.z+Math.cos(p.yaw)*Math.cos(pitch)*reach,yaw:p.yaw+Math.PI,pitch:-pitch};
}
export function displayFilter(profile,light,enabled=true){
 if(!enabled)return '';
 const l=clamp(Number.isFinite(light)?light:.5,0,1);
 if(profile.kind==='red-green')return 'url(#bassVisionMatrix) saturate('+(.12+.88*l)+') brightness('+(1+.42*(1-l))+') contrast('+(.85+.15*l)+')';
 if(profile.kind==='chemical')return 'saturate('+(.24+.46*l)+') brightness('+(1+.16*(1-l))+') contrast('+(.87+.13*l)+')';
 if(profile.kind==='three-channel')return 'saturate('+(.30+.70*l)+') contrast('+(.90+.10*l)+')';
 return '';
}
export function cueDirection(p,q){const a=Math.atan2(q.x-p.x,q.z-p.z)-p.yaw,s=Math.sin(a);return Math.abs(s)<.18?(Math.cos(a)>0?'ahead':'behind'):s>0?'left':'right';}

// Renderer-side parameters; the actual WebGL framebuffer is transformed, not its CSS layer.
export function visionParameters(profile,light,enabled=true){
 const l=clamp(Number.isFinite(light)?light:.5,0,1),kind=enabled?profile.kind:'uncalibrated';
 if(kind==='red-green')return {mode:1,kind,saturation:.12+.88*l,brightness:1+.42*(1-l),contrast:.85+.15*l};
 if(kind==='chemical')return {mode:2,kind,saturation:.24+.46*l,brightness:1+.16*(1-l),contrast:.87+.13*l};
 if(kind==='three-channel')return {mode:3,kind,saturation:.30+.70*l,brightness:1,contrast:.90+.10*l};
 return {mode:0,kind:'human',saturation:1,brightness:1,contrast:1};
}
