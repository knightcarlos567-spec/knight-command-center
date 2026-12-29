import {compactFishAsset} from './compact-fish-model.mjs?v=realism-5c';
import {buildLegendFish} from './legend-fish-assets.mjs?v=realism-5c';
import {legendFor,legendLength} from './lake-legends.mjs';
// Original provisional 3D species previews; no external models or unverified asset licenses.
export function createAdditionalFish(T,{scene,ground,blocked,world,sample,foodField=null,predators=()=>[],camera=null,phoneSafe=false}){
 const fish=[],compactSources=new Map(),clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 const specs=[['common-carp',.72,8],['common-carp',.22,5],['rainbow-trout',.37,14],['rainbow-trout',.18,8]];
 function safe(f,p){const b=world.bounds,r=f.length*.38;return p.x>b.minX+r&&p.x<b.maxX-r&&p.z>b.minZ+r&&p.z<b.maxZ-r&&p.y>ground(p.x,p.z)+Math.max(.12,r*.45)&&p.y<7.5-r&&!blocked(p.x,p.y,p.z)}
 // Original low-poly tapered body with vertex pigmentation and fins.
 function make(species,length){
  const carp=species==='common-carp',body=new T.Group(),finMat=new T.MeshStandardMaterial({color:carp?0x776344:0x718b83,side:T.DoubleSide,roughness:.83}),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.035});
  const pos=[],cols=[],idx=[],R=36,S=24;
  const profile=carp?[[0,.04],[.11,.28],[.23,.68],[.40,1],[.54,.94],[.70,.66],[.87,.30],[1,.02]]:[[0,.03],[.10,.31],[.24,.77],[.42,1],[.58,.92],[.75,.63],[.90,.28],[1,.02]];
  function width(t){for(let j=1;j<profile.length;j++)if(t<=profile[j][0]){const [a,b]=profile[j-1],[d,e]=profile[j],u=(t-a)/(d-a);return b+(e-b)*u}return .02}
  for(let i=0;i<=R;i++){const t=i/R,w=width(t);for(let j=0;j<=S;j++){
   const a=j/S*Math.PI*2,y=Math.cos(a),x=Math.sin(a),z=(.46-t*.90)*length;
   pos.push(x*w*length*(carp?.115:.080),y*w*length*(carp?.186:.105),z);
   const back=Math.max(0,y),belly=Math.max(0,-y),base=carp?[.53,.45,.24]:[.53,.63,.59],dark=carp?[.20,.21,.10]:[.16,.25,.20],pale=carp?[.73,.69,.48]:[.82,.82,.73];
   let k=base.map((v,n)=>v*(1-back*.72-belly*.65)+dark[n]*back*.72+pale[n]*belly*.65);
   if(!carp){const band=Math.max(0,1-Math.abs(y+.03)*4)*Math.sin(Math.PI*t);k=k.map((v,n)=>v*(1-.60*band)+[.69,.24,.34][n]*.60*band);
    if(y>-.25&&t>.10&&t<.88&&((i*19+j*37+i*j*11)%41)<4)k=k.map(v=>v*.38);
   }else if(t>.14&&t<.88){const pattern=.88+.12*Math.cos(i*2.6+j*3.1);k=k.map(v=>v*pattern);}
   cols.push(...k);
   if(i<R&&j<S){const n=i*(S+1)+j;idx.push(n,n+1,n+S+1,n+1,n+S+2,n+S+1)}
  }}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();body.add(new T.Mesh(g,mat));
  const tail=new T.Group();tail.position.z=-length*.43;body.add(tail);
  function fin(parent,verts,indices){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts.map(v=>v*length),3));g.setIndex(indices);g.computeVertexNormals();parent.add(new T.Mesh(g,finMat))}
  fin(tail,[0,0,0,0,.145,-.20,0,.045,-.11,0,0,-.065,0,-.045,-.11,0,-.145,-.20],[0,1,2,0,2,3,0,3,4,0,4,5]);
  if(carp)fin(body,[0,.14,.12,0,.27,.03,0,.22,-.09,0,.11,-.24,0,.08,-.26],[0,1,2,0,2,3,0,3,4]);
  else{fin(body,[0,.085,.10,0,.19,.015,0,.11,-.12,0,.07,-.12],[0,1,2,0,2,3]);fin(body,[0,.045,-.27,0,.09,-.31,0,.028,-.35],[0,1,2]);}
  for(const s of [-1,1]){
   fin(body,[s*.055,-.035,.17,s*.16,-.09,.03,s*.07,-.065,-.025],[0,1,2]);
   fin(body,[s*.045,-.065,-.035,s*.12,-.13,-.105,s*.035,-.07,-.16],[0,1,2]);
   const eye=new T.Mesh(new T.SphereGeometry(length*.016,10,8),new T.MeshStandardMaterial({color:0x1b2118,roughness:.26}));eye.position.set(s*length*(carp?.063:.050),length*.038,length*.33);body.add(eye);
   if(carp){const curve=new T.LineCurve3(new T.Vector3(s*.024*length,-.025*length,.437*length),new T.Vector3(s*.046*length,-.050*length,.466*length));body.add(new T.Mesh(new T.TubeGeometry(curve,3,length*.003,5,false),finMat));}
  }
  return {body,tail};
 }
 let serial=0,clock=0;
 for(const [species,length,count] of specs)for(let i=0;i<count;i++){
 const id=species+'-'+serial++;const f={id,species,length:legendFor(id)?legendLength(id):length,alive:true,velocity:{x:0,y:0,z:0},phase:i*2.39996,age:0,goal:null,mode:'cruise',hunger:.55,meals:0};
 const sites=world.destinations.filter(s=>species==='common-carp'?['shallows','ledge','timber','home'].includes(s.id):['channel','basin','ledge','home'].includes(s.id));
 for(let k=0;k<48&&!f.p;k++){const s=sites[(i+k)%sites.length],a=f.phase+k*2.4,r=1.5+(k%6)*1.1,x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r,y=species==='common-carp'?ground(x,z)+Math.max(.45,f.length*.26):Math.max(ground(x,z)+Math.max(.6,f.length*.35),8-(3+(i%5)*2));const p={x,y,z};if(safe(f,p))f.p=p}
 if(!f.p)continue;f.home={...f.p};if(legendFor(id)&&new URLSearchParams(location.search).get('legacyLegends')!=='1'||phoneSafe){const detailed=!!legendFor(id)&&new URLSearchParams(location.search).get('legacyLegends')!=='1';if(!detailed&&!compactSources.has(species))compactSources.set(species,compactFishAsset(T,species));const asset=detailed?buildLegendFish(T,species):compactSources.get(species),model=asset.scene.clone(true),box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3());model.position.sub(center);const body=new T.Group();body.add(model);if(detailed)body.userData.legendSpecies=species;const mixer=new T.AnimationMixer(model),swim=mixer.clipAction(asset.animations[0]),idle=mixer.clipAction(asset.animations[1]);swim.play();idle.play();swim.time=asset.animations[0].duration*((Math.sin(f.phase)+1)*.5);Object.assign(f,{body,mixer,swim,idle,swimDuration:asset.animations[0].duration});}else Object.assign(f,make(species,f.length));f.body.name=legendFor(f.id)?.name??f.id;const size=new T.Box3().setFromObject(f.body).getSize(new T.Vector3());f.body.scale.setScalar(f.length/size.z);f.body.position.set(f.p.x,f.p.y,f.p.z);scene.add(f.body);fish.push(f);
 }
 function update(dt){clock+=dt;const threats=predators();for(const f of fish){if(!f.alive)continue;const p=f.p,e=sample(p.x,p.y,p.z),carp=f.species==='common-carp',thermal=clamp(Math.pow(2,(e.tempC-(carp?24:15))/10),.14,1.1);
 const legend=!!legendFor(f.id),territory=carp?12:22;const threat=threats.find(q=>q.length>f.length*1.8&&dist(p,q)<1.7);if(phoneSafe&&camera)f.body.visible=Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<(camera.position.y>8?85:25);f.hunger=clamp(f.hunger+dt*.005*thermal,0,1);
 f.age-=dt;
 if(f.age<=0||!f.goal){f.age=5+(Math.sin(clock+f.phase)+1)*4;let best=null,score=-Infinity;for(let k=0;k<12;k++){const a=f.phase+clock*.06+k*2.4,r=1+(k%4)*1.4,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,y=carp?ground(x,z)+Math.max(.45,f.length*.26):clamp(p.y+Math.sin(a)*2,ground(x,z)+.6,7);const q={x,y,z};if(!safe(f,q)||(legend&&Math.hypot(q.x-f.home.x,q.z-f.home.z)>territory))continue;const env=sample(x,y,z),v=-(Math.abs(env.tempC-(carp?23:15)))*.12+(env.oxygenMgL>= (carp?3:5)?1:-3)+(carp?-.2*(y-ground(x,z)):0);if(v>score){score=v;best=q}}f.goal=best??p;f.foodTarget=!threat&&f.hunger>.24?foodField?.target(f.species,p,carp?3.5:4.5,(a,b)=>[.25,.5,.75,1].every(t=>safe(f,{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}))):null;if(f.foodTarget&&legend&&Math.hypot(f.foodTarget.x-f.home.x,f.foodTarget.z-f.home.z)>territory)f.foodTarget=null;if(f.foodTarget)f.goal=f.foodTarget;}
 let q=f.goal;f.mode=carp?'bottom browsing':'cool-water cruising';if(legend&&Math.hypot(p.x-f.home.x,p.z-f.home.z)>territory){q=f.home;f.foodTarget=null;f.mode='returning to territory';}if(f.foodTarget&&!threat){f.mode='foraging';if(foodField?.eat(f.species,f.id,p,f.foodTarget.id)){f.meals++;f.hunger=clamp(f.hunger-.22,0,1);f.foodTarget=null;f.age=0;}}if(threat){q={x:p.x+(p.x-threat.x),y:p.y+.1,z:p.z+(p.z-threat.z)};f.mode='escape'}
 const d=dist(p,q),speed=threat?.65:carp?(legend?.18:.14)*thermal:(legend?.34:.24)*thermal;const k=d>1e-5?Math.min(1,speed*dt/d):0,n={x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:p.z+(q.z-p.z)*k};
 if(safe(f,n)&&safe(f,{x:(n.x+p.x)/2,y:(n.y+p.y)/2,z:(n.z+p.z)/2})){f.velocity={x:(n.x-p.x)/Math.max(dt,.001),y:(n.y-p.y)/Math.max(dt,.001),z:(n.z-p.z)/Math.max(dt,.001)};f.p=n;f.body.position.set(n.x,n.y,n.z);if(d>.03){const yaw=Math.atan2(q.x-p.x,q.z-p.z),turn=Math.atan2(Math.sin(yaw-f.body.rotation.y),Math.cos(yaw-f.body.rotation.y));f.body.rotation.y+=turn*Math.min(1,dt*(legend?1.7:4));}}else{f.age=0;f.velocity={x:0,y:0,z:0}}
 const bodyLengths=Math.hypot(f.velocity.x,f.velocity.y,f.velocity.z)/f.length;
 const cadence=clamp((carp?.65:.95)+bodyLengths*(carp?1.15:1.55),.4,4.2)*(1+.06*Math.sin(f.phase));
 f.tailPhase=((f.tailPhase??f.phase)+Math.max(0,dt)*cadence*Math.PI*2)%(Math.PI*2);
 const amplitude=clamp(.035+bodyLengths*.15,.035,threat?.48:.30);
 f.tailAmplitude=(f.tailAmplitude??.035)+(amplitude-(f.tailAmplitude??.035))*(1-Math.exp(-Math.max(0,dt)*5));
 if(f.body.visible){if(f.mixer){const weight=clamp(bodyLengths*.65,.10,1);f.swim.setEffectiveWeight(weight);f.idle.setEffectiveWeight(1-weight);f.swim.timeScale=cadence*f.swimDuration;f.mixer.update(dt);}else if(f.tail)f.tail.rotation.y=Math.sin(f.tailPhase)*f.tailAmplitude;}
 }}
 function prey(){return fish.filter(f=>f.alive).map(f=>({id:f.id,key:f.id,species:f.species,length:f.length,...f.p,velocity:f.velocity,yaw:f.body.rotation.y,mode:f.mode,hunger:f.hunger,meals:f.meals}))}
 function capture(id){const f=fish.find(f=>f.id===id&&f.alive);if(!f||legendFor(id))return false;f.alive=false;f.body.visible=false;return true}
 function drawToward(id,target,d){const f=fish.find(f=>f.id===id&&f.alive);if(!f||legendFor(id))return false;const p=f.p,l=dist(p,target),k=l?Math.min(1,d/l):0,q={x:p.x+(target.x-p.x)*k,y:p.y+(target.y-p.y)*k,z:p.z+(target.z-p.z)*k};if(!safe(f,q))return false;f.p=q;f.body.position.set(q.x,q.y,q.z);return true}
 return {update,prey,capture,drawToward,inspectionActor:key=>fish.find(f=>f.id===key&&f.alive)?.body??null,inspectionTarget:key=>{const f=fish.find(f=>f.id===key&&f.alive);return f?{...f.p,yaw:f.body.rotation.y,pitch:f.body.rotation.x??0,species:f.species,length:f.length,mode:f.mode}:null}};
}

