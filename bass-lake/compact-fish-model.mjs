// Original compact fish geometry for the phone-safe renderer. Same simulation
// entities, lengths and behaviors as detailed mode; reduced anatomical detail.
export function compactFishGeometry(T,species='largemouth-bass'){
 const carp=species==='common-carp',blue=species==='bluegill'||species==='black-crappie-preview',cat=species==='channel-catfish',trout=species==='rainbow-trout',shad=species==='shad'||species==='shiner';
 const pos=[],colors=[],idx=[],rows=16,sides=10,depth=blue?.24:carp?.19:shad?.14:cat?.11:.14,width=blue?.065:cat?.105:.083;
 const palette=cat?[.32,.35,.32]:trout?[.54,.66,.62]:shad?[.66,.72,.67]:blue?[.45,.56,.30]:carp?[.54,.45,.26]:[.42,.48,.24];
 for(let i=0;i<=rows;i++){const t=i/rows,z=.47-.89*t,profile=Math.max(.035,Math.pow(Math.sin(Math.PI*t),.72)*(1-.40*t));
  for(let j=0;j<=sides;j++){const a=j/sides*2*Math.PI,y=Math.cos(a),x=Math.sin(a);pos.push(x*width*profile,y*depth*profile,z);
   let c=palette.map(v=>v*(1-.46*Math.max(0,y))+.22*Math.max(0,-y));if(!shad&&!cat&&!blue&&!trout&&Math.abs(y)<.26)c=c.map(v=>v*.47);if(trout&&Math.abs(y)<.2)c=[.65,.36,.38];colors.push(...c);
   if(i<rows&&j<sides){const n=i*(sides+1)+j;idx.push(n,n+1,n+sides+1,n+1,n+sides+2,n+sides+1)}
  }
 }
 function triangle(a,b,c){const n=pos.length/3;for(const p of [a,b,c]){pos.push(...p);colors.push(...palette.map(v=>v*.64))}idx.push(n,n+1,n+2,n,n+2,n+1)}
 triangle([0,0,-.37],[0,.145,-.57],[0,.02,-.49]);triangle([0,0,-.37],[0,.02,-.49],[0,-.13,-.57]);triangle([0,depth*.72,.16],[0,depth*1.35,-.02],[0,depth*.55,-.24]);
 for(const s of [-1,1])triangle([s*.045,-.02,.16],[s*.135,-.075,.035],[s*.055,-.045,-.055]);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function compactFishAsset(T,species){
 const scene=new T.Group(),mesh=new T.Mesh(compactFishGeometry(T,species),new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}));mesh.material.name='Compact_'+species;mesh.name='CompactBody';scene.add(mesh);
 const eyeMat=new T.MeshBasicMaterial({color:0x17221a});for(const s of [-1,1]){const eye=new T.Mesh(new T.SphereGeometry(.014,6,4),eyeMat);eye.name='Eye'+s;eye.position.set(s*.041,.032,.30);scene.add(eye)}
 const track=new T.NumberKeyframeTrack('CompactBody.rotation[y]',[0,.25,.5,.75,1],[0,.09,0,-.09,0]);const idle=new T.NumberKeyframeTrack('CompactBody.rotation[y]',[0,.5,1],[0,.025,0]);
 return {scene,animations:[new T.AnimationClip('Swim',1,[track]),new T.AnimationClip('Idle',1,[idle])]};
}
export function compactCrayfishAsset(T){
 const scene=new T.Group(),g=new T.SphereGeometry(1,8,5);g.scale(.20,.09,.50);g.translate(0,.09,0);scene.add(new T.Mesh(g,new T.MeshStandardMaterial({color:0x855742,roughness:.9})));return {scene};
}
