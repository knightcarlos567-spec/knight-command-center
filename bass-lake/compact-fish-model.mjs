// Original compact fish geometry for the phone-safe renderer. Same simulation
// entities, lengths and behaviors as detailed mode; reduced anatomical detail.
function fishProfile(species){
 const crappie=species==='black-crappie-preview',carp=species==='common-carp',blue=species==='bluegill'||crappie,cat=species==='channel-catfish',trout=species==='rainbow-trout',shad=species==='shad',shiner=species==='shiner',forage=shad||shiner;
 const depth=crappie?.22:blue?.24:carp?.19:shad?.11:shiner?.074:cat?.12:trout?.115:.145,width=crappie?.062:blue?.075:cat?.11:carp?.118:trout?.080:shad?.047:shiner?.038:.087;
 const smooth=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
 const point=(t,a)=>{const head=smooth(0,cat?.28:trout?.31:.15,t),tail=1-smooth(carp?.53:trout?.43:.48,1,t),headW=cat?.59:carp?.33:.18,headH=cat?.20:trout?.16:.18;
  const horizontal=(headW+(1-headW)*head)*(.12+.88*tail),vertical=(headH+(1-headH)*head)*(.12+.88*tail);
  return [Math.sin(a)*width*horizontal,Math.cos(a)*depth*vertical*(1+.12*Math.sin(t*5))-.013*Math.sin(t*Math.PI),.47-.89*t]};
 return {crappie,carp,blue,cat,trout,shad,shiner,forage,depth,width,smooth,point};
}
export function compactFishGeometry(T,species='largemouth-bass'){
 const {crappie,carp,blue,cat,trout,shad,shiner,forage,depth,width,smooth,point}=fishProfile(species);
 const pos=[],colors=[],idx=[],rows=forage?20:40,sides=forage?12:24;
 const palette=cat?[.34,.38,.33]:trout?[.55,.67,.60]:forage?[.72,.78,.72]:crappie?[.60,.63,.54]:blue?[.48,.57,.32]:carp?[.59,.50,.29]:[.46,.51,.27];
 for(let i=0;i<=rows;i++){const t=i/rows;
  for(let j=0;j<=sides;j++){const a=j/sides*2*Math.PI,y=Math.cos(a),x=Math.sin(a);pos.push(...point(t,a));
   const mottle=.025*Math.sin(t*83+Math.sin(a*17))*Math.cos(a*29+t*37);
   let c=palette.map(v=>v*(1-.48*Math.max(0,y))+.25*Math.max(0,-y)+mottle);
   const flank=1-smooth(.12,.34,Math.abs(y-.03-.035*Math.sin(t*21)));
   if(!forage&&!cat&&!blue&&!trout&&!carp)c=c.map(v=>v*(1-.48*flank*(.7+.3*Math.sin(t*91)))*(.92+.08*Math.cos(t*42)));
   if(carp)c=c.map((v,k)=>v*(.94+.06*Math.cos(t*31))+Math.max(0,-y)*[.05,.033,.007][k]);
   if(crappie){const spots=Math.pow(Math.max(0,Math.sin(t*126+Math.cos(a*23))*Math.cos(a*31+t*28)),5);c=c.map(v=>v*(1-.58*spots));}else if(blue){const ear=Math.exp(-Math.pow((t-.245)/.035,2)-Math.pow((y-.23)/.25,2)),breast=Math.max(0,-y)*Math.exp(-Math.pow((t-.25)/.24,2));c=c.map((v,k)=>Math.max(0,(v*(1-.25*Math.pow(Math.max(0,Math.sin(t*55)),4))+breast*[.22,.07,-.04][k])*(1-.88*ear)));}
   if(trout){const spot=Math.pow(Math.max(0,Math.sin(t*121+Math.cos(a*37))*Math.cos(a*53)),9);c=c.map((v,k)=>v*(1-.55*spot)*(1-.25*flank)+flank*[.16,.045,.07][k]);}
   const gill=1-smooth(.014,.033,Math.abs(t-.22-.038*y));if(!forage)c=c.map(v=>v*(1-.23*gill*(1-Math.abs(y)*.5)));colors.push(...c.map(v=>Math.max(0,Math.min(1,v))));
   if(i<rows&&j<sides){const n=i*(sides+1)+j;idx.push(n,n+1,n+sides+1,n+1,n+sides+2,n+sides+1)}
  }
 }
 // Close snout and caudal peduncle; eyes and fin roots use the same profile.
 for(const row of [0,rows]){const n=pos.length/3;pos.push(0,-.013*Math.sin(row/rows*Math.PI),.47-.89*row/rows);colors.push(...palette);for(let j=0;j<sides;j++){const k=row*(sides+1)+j;if(row===0)idx.push(n,k+1,k);else idx.push(n,k,k+1);}}
 // Thin two-sided fin surfaces with multiple rays and a gentle swept curvature.
 function fin(points){const n=pos.length/3;for(let i=0;i<points.length;i++){pos.push(...points[i]);colors.push(...palette.map(v=>v*(i===0?.56:.79+.08*Math.sin(i*2.1))))}for(let i=1;i<points.length-1;i++)idx.push(n,n+i,n+i+1,n,n+i+1,n+i)}
 // Match the caudal silhouette rather than using a single generic fork.
 const tailHalf=cat?.145:carp?.135:trout?.117:blue?.111:forage?.092:.108;
 const fork=cat?.081:carp?.065:trout?.040:blue?.022:forage?.045:.017;
 fin([[0,0,-.38],[0,.036,-.42],[0,tailHalf*.93,-.546],[0,tailHalf*.64,-.559],[0,0,-.559+fork],[0,-tailHalf*.64,-.559],[0,-tailHalf*.93,-.546],[0,-.036,-.42]]);
 if(!forage&&!cat&&!carp&&!trout)fin([[0,depth*.72,.19],[0,depth*1.01,.17],[0,depth*1.38,.08],[0,depth*1.25,.01],[0,depth*.94,-.08],[0,depth*.72,-.16]]);
 if(!forage&&!cat&&!carp&&!trout)fin([[0,depth*(blue?.94:.52),-.10],[0,depth*(blue?1.04:.94),-.19],[0,depth*.74,-.30],[0,depth*.38,-.35]]);
 if(forage){fin([point(.31,0),[0,depth*1.40,.095],[0,depth*.98,-.02],point(.58,0)]);}if(carp)fin([[0,.12,.22],[0,.24,.16],[0,.23,.05],[0,.17,-.13],[0,.08,-.30]]);if(trout){fin([[0,.10,.15],[0,.21,.07],[0,.12,-.06]]);fin([[0,.045,-.27],[0,.075,-.30],[0,.035,-.34]]);}if(cat){fin([[0,.072,.26],[0,.19,.20],[0,.125,.09],[0,.065,.03]]);fin([[0,.047,-.24],[0,.09,-.29],[0,.032,-.35]]);fin([[0,-.065,.02],[0,-.12,-.12],[0,-.076,-.35],[0,-.03,-.40]]);}else fin([point(.60,Math.PI),[0,-depth*.89,-.21],point(.85,Math.PI)]);
 for(const s of [-1,1]){const f=forage?.74:1;fin([point(.315,s*1.74),[s*width*1.44,-depth*.42,.09],[s*width*1.57,-depth*.63,.19-.20*f],point(.47,s*1.92)]);fin([point(.48,s*2.49),[s*width*.90,-depth*1.16,-.06],point(.66,s*2.70)]);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function compactFishAsset(T,species){
 const scene=new T.Group(),mesh=new T.Mesh(compactFishGeometry(T,species),new T.MeshStandardMaterial({vertexColors:true,roughness:.55,side:T.DoubleSide}));mesh.material.name='Compact_'+species;mesh.material.userData.habitat='fish-morph';mesh.name='CompactBody';scene.add(mesh);
 const profile=fishProfile(species),eyeMat=new T.MeshBasicMaterial({color:0x17221a});for(const s of [-1,1]){const r=profile.forage?.009:profile.cat?.009:.011,eye=new T.Mesh(new T.SphereGeometry(r,12,8),eyeMat);eye.name='Eye'+s;const e=profile.point(profile.cat?.13:.155,s*1.10);eye.position.set(e[0]+s*r*.32,e[1],e[2]);scene.add(eye)}
 if(species==='channel-catfish'){const whisker=new T.MeshStandardMaterial({color:0x776e59,roughness:.78});for(const s of [-1,1])for(const [y,len,r] of [[-.022,.15,.004],[-.047,.082,.0026]]){const curve=new T.CatmullRomCurve3([new T.Vector3(s*.039,y,.423),new T.Vector3(s*.085,y-.015,.415+len*.24),new T.Vector3(s*(.085+len*.38),y-.037,.415-len*.50)]);const w=new T.Mesh(new T.TubeGeometry(curve,8,r,5,false),whisker);scene.add(w);}}
 // Two relative morph modes create a continuous traveling tail wave.
 // The head stays stationary relative to eyes/barbels and the actor heading;
 // existing behavior mixers provide pace, escape speed and idle blending.
 const gait=profile.cat?{amplitude:.080,waves:4.8,rate:.72}:profile.carp?{amplitude:.074,waves:4.2,rate:.78}:profile.crappie?{amplitude:.050,waves:3.9,rate:1.02}:profile.blue?{amplitude:.045,waves:3.5,rate:1.15}:profile.shad?{amplitude:.052,waves:5.7,rate:1.5}:profile.shiner?{amplitude:.048,waves:5.4,rate:1.38}:profile.trout?{amplitude:.070,waves:5.0,rate:1.2}:{amplitude:.064,waves:4.4,rate:1};
 const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal;
 const bend=(z,phase)=>{const k=profile.smooth(0,1,(.10-z)/.65);return gait.amplitude*k*k*Math.sin(phase-gait.waves*k)};
 g.morphTargetsRelative=true;g.morphAttributes.position=[];g.morphAttributes.normal=[];
 for(const phase of [0,Math.PI/2]){
  const pp=[],nn=[];
  for(let i=0;i<p.count;i++){const z=p.getZ(i),dx=bend(z,phase),slope=(bend(z+.001,phase)-bend(z-.001,phase))/.002;pp.push(dx,0,0);const normal=new T.Vector3(n.getX(i),n.getY(i),n.getZ(i)-slope*n.getX(i)).normalize();nn.push(normal.x-n.getX(i),normal.y-n.getY(i),normal.z-n.getZ(i));}
  g.morphAttributes.position.push(new T.Float32BufferAttribute(pp,3));g.morphAttributes.normal.push(new T.Float32BufferAttribute(nn,3));
 }
 mesh.updateMorphTargets();g.computeBoundingSphere();
 const clip=(name,strength,pace)=>{const duration=1/(gait.rate*pace),times=Array.from({length:17},(_,i)=>i/16*duration),values=offset=>times.map((_,i)=>strength*Math.cos(i/16*2*Math.PI+offset));return new T.AnimationClip(name,duration,[new T.NumberKeyframeTrack('CompactBody.morphTargetInfluences[0]',times,values(0)),new T.NumberKeyframeTrack('CompactBody.morphTargetInfluences[1]',times,values(-Math.PI/2))])};
 return {scene,animations:[clip('Swim',1,1),clip('Idle',.16,.48)]};
}
export function compactCrayfishAsset(T){
 // One batched, vertex-colored mesh so the existing instanced bottom-forage
 // renderer can still draw the entire animal in a single draw call.
 const pos=[],idx=[],colors=[],shell=[.43,.22,.13],joint=[.28,.14,.085],edge=[.55,.30,.17],dark=[.12,.08,.05];
 function append(g,color){const p=g.attributes.position,n=pos.length/3;for(let i=0;i<p.count;i++){pos.push(p.getX(i),p.getY(i),p.getZ(i));const q=.88+.12*Math.sin(i*1.73);colors.push(...color.map(c=>c*q));}for(const i of g.index?.array??Array.from({length:p.count},(_,i)=>i))idx.push(n+i);g.dispose();}
 function oval(x,y,z,w,h,l,color){const g=new T.SphereGeometry(1,6,4);g.scale(w,h,l);g.translate(x,y,z);append(g,color)}
 function limb(a,b,r1,r2,color){const u=new T.Vector3(...a),v=new T.Vector3(...b),d=v.clone().sub(u);const g=new T.CylinderGeometry(r2,r1,d.length(),5,1,true);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate(...u.add(v).multiplyScalar(.5).toArray());append(g,color)}
 oval(0,.115,.13,.135,.105,.205,shell);oval(0,.11,.28,.098,.077,.105,edge);
 for(let i=0;i<5;i++)oval(0,.082-i*.006,-.076-i*.068,.114-i*.011,.070-i*.006,.065,i%2?joint:shell);
 for(const s of [-1,0,1])oval(s*.065,.030,-.444,.069,.019,.085,edge);
 for(const s of [-1,1]){
  oval(s*.075,.157,.287,.018,.021,.021,dark);
  limb([s*.066,.14,.32],[s*.11,.16,.42],.009,.006,joint);
  limb([s*.11,.16,.42],[s*.28,.13,.49],.006,.003,joint);
  for(let i=0;i<4;i++){const z=.19-i*.085,root=[s*.095,.085,z],knee=[s*(.19-i*.006),.055,z-.036],foot=[s*(.255-i*.012),.012,z-.095];limb(root,knee,.015,.009,edge);limb(knee,foot,.009,.004,joint);}
  const elbow=[s*.20,.075,.16],wrist=[s*.247,.080,.31];
  limb([s*.105,.092,.22],elbow,.033,.024,shell);limb(elbow,wrist,.028,.022,edge);oval(s*.257,.077,.35,.054,.037,.085,shell);
  for(const f of [-1,1]){const base=[s*(.257+f*.026),.075,.39],tip=[s*(.257+f*.041),.065,.49],end=[s*(.257+f*.014),.064,.515];limb(base,tip,.022,.011,edge);limb(tip,end,.011,.003,joint);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 const scene=new T.Group();scene.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.82})));return {scene};
}
