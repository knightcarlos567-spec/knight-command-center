// Facts from City of San Diego water-level table, dated 2026-12-07.
// No measured bathymetry, location-specific fish census or limnology implied.
// Lake depth gauges refer to reservoir measurements, not depth at our preview site.
const root='https://www.sandiego.gov/reservoirs-lakes/';
export const levelSource=root+'about/water-levels';
export const snapshotDate='2026-12-07';
const common=['largemouth bass','sunfish (group)','catfish (group)','crappie (group)','carp'];
const rows=[
 ['sutherland','Sutherland',145,62.80,29508.11,2394.40,8,556.8,5.25,common],
 ['san-vicente','San Vicente',306,182.88,249358,82507,33,null,null,common],
 ['el-capitan','El Capitan',197,85.42,107176.15,9181.10,9,1562,22,common],
 ['hodges','Hodges',115,74.07,30632.61,4049.20,13,1234,27,common],
 ['lower-otay','Lower Otay',137.50,114.27,47066.90,26604.60,57,1100,25,common],
 ['barrett','Barrett',160.88,137.56,34805.50,19539.10,56,null,null,['largemouth bass','sunfish (group)','bullhead catfish','crappie (group)','carp']],
 ['miramar','Miramar',114,106.26,6682.40,5576,83,162,4,[...common,'trout']],
 ['murray','Murray',95,89.60,4684.20,3824.90,82,171.1,3.2,[...common,'trout']]
];
const shapes={
 sutherland:{ridge:.55,drop:.5,phase:1.2,water:0x49654a},
 'san-vicente':{ridge:.88,drop:.8,phase:2.4,water:0x355c51},
 'el-capitan':{ridge:.42,drop:.52,phase:3.2,water:0x456348},
 hodges:{ridge:.26,drop:.28,phase:4.4,water:0x526747},
 'lower-otay':{ridge:.32,drop:.40,phase:5.2,water:0x405e46},
 barrett:{ridge:.65,drop:.7,phase:6.1,water:0x3c5f47},
 miramar:{ridge:.33,drop:.34,phase:7.1,water:0x3b6054},
 murray:{ridge:.22,drop:.22,phase:8.2,water:0x4b6450}
};
export const reservoirs=Object.freeze(Object.fromEntries(rows.map(([id,name,fullDepthFt,reportedDepthFt,capacityAF,storageAF,reportedPercentFull,fullAreaAcres,shorelineMiles,reportedFishGroups])=>[id,Object.freeze({id,name:name+' Reservoir',fullDepthFt,reportedDepthFt,capacityAF,storageAF,reportedPercentFull,fullAreaAcres,shorelineMiles,reportedFishGroups:Object.freeze([...reportedFishGroups]),snapshotDate,levelSource,source:root+id+'-reservoir',geometryStatus:'authored local habitat scenario; no surveyed bathymetry',fishStatus:'city angling groups; incomplete inventory; exact forage presence unknown; rendered animals are generic demonstration stock',fishSource:root+'fishing-hunting',shape:Object.freeze(shapes[id])})])));
export function getReservoir(id){
 if(!Object.hasOwn(reservoirs,id))throw RangeError('Unknown reservoir: '+id);
 return reservoirs[id];
}
export function localTerrainOffset(profile,x,z){
 if(!profile||![x,z].every(Number.isFinite))throw RangeError('Invalid terrain sample');
 const {ridge,drop,phase}=profile.shape;
 // Deliberately local, bounded synthetic terrain variations. Do not scale the
 // existing 100 m habitat to the whole reservoir or equate gauge with depth here.
 return ridge*.5*Math.sin(x*.18+phase)*Math.cos(z*.15+phase*.4)-drop*.55/(1+Math.exp((z+12)*.20))+.12*Math.sin(z*.31+x*.17+phase);
}
export function reservoirReview(profile){
 return {id:profile.id,name:profile.name,snapshotDate,reportedDepthFt:profile.reportedDepthFt,fullDepthFt:profile.fullDepthFt,reportedDepthM:profile.reportedDepthFt*.3048,drawdownFt:profile.fullDepthFt-profile.reportedDepthFt,reportedPercentFull:profile.reportedPercentFull,capacityAF:profile.capacityAF,storageAF:profile.storageAF,fullAreaAcres:profile.fullAreaAcres,shorelineMiles:profile.shorelineMiles,reportedFishGroups:[...profile.reportedFishGroups],source:profile.source,levelSource,geometryStatus:profile.geometryStatus,fishStatus:profile.fishStatus,fishSource:profile.fishSource,simulationAreaM:100,scenarioNotSurvey:true};
}
