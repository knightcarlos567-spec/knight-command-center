// Authored trophy scenarios, not measured wild specimens. Stable keys for tracking.
export const legends=Object.freeze([
 {key:'trophy-0',name:'Big Bertha',species:'largemouth-bass',label:'Largemouth bass',inches:31,weightLb:20,home:'Ambush cover'},
 {key:'large-0',name:'Old Henry',species:'largemouth-bass',label:'Largemouth bass',inches:25,weightLb:10,home:'Secondary cover'},
 {key:'bluegill-0',name:'Bluezilla',species:'bluegill',label:'Bluegill',inches:15,weightLb:3,home:'Shallow cover'},
 {key:'catfish-giant',name:'Old Whiskers',species:'channel-catfish',label:'Channel catfish',inches:36,weightLb:20,home:'Deep bottom lanes'},
 {key:'crappie-0-0',name:'Slab Daddy',species:'black-crappie-preview',label:'Black crappie',inches:18,weightLb:3.5,home:'Brush suspension'},
 {key:'common-carp-0',name:'The Mule',species:'common-carp',label:'Common carp',inches:42,weightLb:35,home:'Soft-bottom flats'},
 {key:'rainbow-trout-13',name:'Silver Queen',species:'rainbow-trout',label:'Rainbow trout',inches:30,weightLb:12,home:'Cool open water'}
].map(Object.freeze));
export const legendFor=key=>legends.find(f=>f.key===key);
export const legendLength=key=>legendFor(key)?.inches*.0254;
