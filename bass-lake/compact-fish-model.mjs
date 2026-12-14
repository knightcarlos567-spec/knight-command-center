// Original compact fish geometry for the phone-safe renderer. Same simulation
// entities, lengths and behaviors as detailed mode; reduced anatomical detail.
export function compactFishGeometry(T,species='largemouth-bass'){
 const carp=species==='common-carp',blue=species==='bluegill'||species==='black-crappie-preview',cat=species==='channel-catfish',trout=species==='rainbow-trout',shad=species==='shad'||species==='shiner';
 const pos=[],colors=[],idx=[],rows=shad?20:32,sides=shad?12:18,depth=blue?.24:carp?.19:shad?.11:cat?.12:.145,width=blue?.075:cat?.11:.087;
 const palette=cat?[.34,.38,.33]:trout?[.55,.67,.60]:shad?[.72,.78,.72]:blue?[.48,.57,.32]:carp?[.59,.50,.29]:[.46,.51,.27];
 const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
 for(let i=0;i<=rows;i++){const t=i/rows,z=.47-.89*t,head=smooth(0,.15,t),tail=1-smooth(.48,1,t),profile=Math.max(.045,(.18+.82*head)*(.12+.88*tail));
  for(let j=0;j<=sides;j++){const a=j/sides*2*Math.PI,y=Math.cos(a),x=Math.sin(a);pos.push(x*width*profile,y*depth*profile*(1+.12*Math.sin(t*5))-.013*Math.sin(t*Math.PI),z);
   const mottle=.05*Math.sin(t*83+Math.sin(a*17))*Math.cos(a*29+t*37);
   let c=palette.map(v=>v*(1-.48*Math.max(0,y))+.25*Math.max(0,-y)+mottle);
   const flank=1-smooth(.12,.34,Math.abs(y-.03-.035*Math.sin(t*21)));
   if(!shad&&!cat&&!blue&&!trout)c=c.map(v=>v*(1-.48*flank*(.7+.3*Math.sin(t*91)))*(.92+.08*Math.cos(t*42)));
   if(blue)c=c.map(v=>v*(1-.25*Math.pow(Math.max(0,Math.sin(t*55)),4)));
   if(trout){const spot=Math.pow(Math.max(0,Math.sin(t*121+Math.cos(a*37))*Math.cos(a*53)),9);c=c.map((v,k)=>v*(1-.55*spot)*(1-.25*flank)+flank*[.16,.045,.07][k]);}
   const gill=1-smooth(.014,.033,Math.abs(t-.22-.038*y));if(!shad)c=c.map(v=>v*(1-.23*gill*(1-Math.abs(y)*.5)));colors.push(...c.map(v=>Math.max(0,Math.min(1,v))));
   if(i<rows&&j<sides){const n=i*(sides+1)+j;idx.push(n,n+1,n+sides+1,n+1,n+sides+2,n+sides+1)}
  }
 }
 // Thin two-sided fin surfaces with multiple rays and a gentle swept curvature.
 function fin(points){const n=pos.length/3;for(let i=0;i<points.length;i++){pos.push(...points[i]);colors.push(...palette.map(v=>v*(i===0?.56:.79+.08*Math.sin(i*2.1))))}for(let i=1;i<points.length-1;i++)idx.push(n,n+i,n+i+1,n,n+i+1,n+i)}
 fin([[0,0,-.36],[0,.055,-.43],[.007,.145,-.56],[.005,.085,-.54],[0,.018,-.50],[-.005,-.082,-.54],[-.007,-.13,-.56],[0,-.045,-.43]]);
 fin([[0,depth*.72,.19],[0,depth*1.01,.17],[0,depth*1.38,.08],[0,depth*1.25,.01],[0,depth*.94,-.08],[0,depth*.72,-.16]]);
 fin([[0,depth*.52,-.10],[0,depth*.94,-.19],[0,depth*.74,-.30],[0,depth*.38,-.35]]);
 fin([[0,-depth*.55,-.08],[0,-depth*.89,-.21],[0,-depth*.52,-.32]]);
 for(const s of [-1,1]){fin([[s*.06,-.018,.19],[s*.13,-.055,.07],[s*.17,-.075,-.04],[s*.10,-.045,-.09],[s*.061,-.03,.05]]);fin([[s*.037,-depth*.54,.04],[s*.095,-depth*.92,-.02],[s*.053,-depth*.70,-.14]]);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function compactFishAsset(T,species){
 const scene=new T.Group(),mesh=new T.Mesh(compactFishGeometry(T,species),new T.MeshStandardMaterial({vertexColors:true,roughness:.78,side:T.DoubleSide}));mesh.material.name='Compact_'+species;mesh.material.userData.habitat='fish';mesh.name='CompactBody';scene.add(mesh);
 const eyeMat=new T.MeshBasicMaterial({color:0x17221a});for(const s of [-1,1]){const eye=new T.Mesh(new T.SphereGeometry(.015,10,7),eyeMat);eye.name='Eye'+s;eye.position.set(s*.061,.045,.315);scene.add(eye)}
 const track=new T.NumberKeyframeTrack('CompactBody.rotation[y]',[0,.25,.5,.75,1],[0,.035,0,-.035,0]);const idle=new T.NumberKeyframeTrack('CompactBody.rotation[y]',[0,.5,1],[0,.025,0]);
 return {scene,animations:[new T.AnimationClip('Swim',1,[track]),new T.AnimationClip('Idle',1,[idle])]};
}
export function compactCrayfishAsset(T){
 const scene=new T.Group(),g=new T.SphereGeometry(1,8,5);g.scale(.20,.09,.50);g.translate(0,.09,0);scene.add(new T.Mesh(g,new T.MeshStandardMaterial({color:0x855742,roughness:.9})));return {scene};
}
