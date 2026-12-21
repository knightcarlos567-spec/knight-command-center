import {compactFishGeometry} from './compact-fish-model.mjs?v=school-batch-1';
import {bounds as lakeBounds} from './expanded-terrain.mjs';
import {nextSchoolTarget} from './deepwater-realism.mjs';
// Candidate-only integration. Herring source remains intact; not approved as threadfin shad.
// Uses actual local GLB geometry, existing textures, shared geometry and GPU body waves.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {stepShadSchool} from './shad-schooling.mjs';
import {planForageRoutes,advanceRoute,glideTarget} from './forage-routes.mjs';
import {createForageRecruitment,selectRecruitPoint} from './forage-recruitment.mjs';
import {addDorsalFilament} from './shad-anatomy.mjs';
export async function createForageSchool(T,{scene,camera,ground,ceiling,blocked,waterTime,waterSurface,waterColor,waterSun,lakeOptics,living=false,instanced=true,realism=false,expanded=false,anatomy=false,inspection=false,natural=false,large=false,shiner=false,ecosystem=false,replenish=true,cover=[],foodField=null,expandedLake=false,world=null,phoneSafe=false}){
 // R160 InstancedMesh has no per-instance morph weights. Schools use the static
 // compact geometry and their existing batched movement rather than individual morph clips.
 const gltf=phoneSafe?{scene:{children:[new T.Mesh(compactFishGeometry(T,shiner?'shiner':'shad'),new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide}))]}}:await new GLTFLoader().loadAsync('../forage-intake/herring-shad-base.glb');
 const source=gltf.scene.children.find(o=>o.isMesh);
 if(!source||gltf.scene.children.length!==1)throw Error('Unexpected candidate mesh layout');
 let geometry=source.geometry.clone();geometry.computeBoundingBox();
 const box=geometry.boundingBox,center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 if(!(size.z>size.x&&size.z>size.y))throw Error('Unexpected longitudinal axis');
 // Recenter, normalize and modestly deepen the trunk; preserve imported UVs and textures.
 geometry.translate(-center.x,-center.y,-center.z);geometry.scale(1/size.z,1/size.z,1/size.z);
 const p=geometry.attributes.position;
 for(let i=0;i<p.count;i++){const z=p.getZ(i),weight=Math.exp(-(((z-.09)/.23)**2));p.setY(i,p.getY(i)*(1+(shiner?.13:realism?.32:.20)*weight));}
 p.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.12;
 let anatomyReport=null;
 if(shiner||phoneSafe)anatomy=false;
 if(anatomy){const result=addDorsalFilament(T,geometry);geometry=result.geometry;anatomyReport=result.report;}
 const material=source.material.clone();if(phoneSafe)material.userData.habitat='fish';
 if(realism&&!phoneSafe){material.color.multiplyScalar(.69);material.roughness=.50;material.metalness=.14;}
 if(!phoneSafe)material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{waterTime,waterSurface,waterColor,waterSun,lakeLamp:waterTime.lamp??{value:0}});
  shader.vertexShader=(anatomy?'attribute float dorsalRay; varying float fishRay;\n':'')+'uniform float waterTime; varying vec3 fishWorld; varying vec3 fishLocal;\n'+shader.vertexShader;
  if(realism)shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vec3 origin=modelMatrix[3].xyz;
   #ifdef USE_INSTANCING
   origin=(modelMatrix*instanceMatrix[3]).xyz;
   #endif
   float t=clamp((.29-position.z)/.79,0.0,1.0);
   float angle=waterTime*14.0-7.2*t+origin.x*13.0+origin.z*5.0;
   float deriv= -.083/.79*(2.0*t*sin(angle)-7.2*t*t*cos(angle))*step(-.5,position.z)*step(position.z,.29);
   objectNormal.z-=objectNormal.x*deriv;
   objectNormal=normalize(objectNormal);`);
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   fishLocal=position;
   ${anatomy?'fishRay=dorsalRay;':''}
   float tail=clamp((${realism?'.29':'.25'}-position.z)/${realism?'.79':'.75'},0.0,1.0);
   vec3 phaseOrigin=modelMatrix[3].xyz;
   #ifdef USE_INSTANCING
   phaseOrigin=(modelMatrix*instanceMatrix[3]).xyz;
   #endif
   transformed.x+=${realism?'.083':'.065'}*tail*tail*sin(waterTime*${realism?'14.0':'17.0'}-tail*${realism?'7.2':'6.0'}+phaseOrigin.x*13.0+phaseOrigin.z*5.0);
   ${anatomy?'transformed.x+=.022*fishRay*fishRay*sin(waterTime*14.0-fishRay*4.0+phaseOrigin.z*5.0);':''}`);
  shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
   vec4 fishP=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
   fishP=instanceMatrix*fishP;
   #endif
   fishWorld=(modelMatrix*fishP).xyz;`);
  shader.fragmentShader=(anatomy?'varying float fishRay;\n':'')+'varying vec3 fishWorld; varying vec3 fishLocal;\n'+lakeOptics+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   // Provisional shoulder mark and warmer caudal tint; anatomy still needs species review.
   vec2 shoulder=(fishLocal.zy-vec2(.24,.055))/vec2(.028,.026); float spot=exp(-dot(shoulder,shoulder));
   diffuseColor.rgb*=1.0-${shiner?'0.0':'.68'}*spot;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.18,1.08,.65),.55*smoothstep(.32,.46,-fishLocal.z));
   ${realism?`// Countershaded silver body, restrained shoulder spot and staggered scale ridges.
   float dorsal=smoothstep(.025,.12,fishLocal.y);
   float flank=(1.0-smoothstep(.07,.145,abs(fishLocal.y)))*smoothstep(-.36,-.24,fishLocal.z)*(1.0-smoothstep(.30,.41,fishLocal.z));
   vec2 scaleUV=vec2(fishLocal.z*65.0,fishLocal.y*53.0);
   scaleUV.x+=.5*mod(floor(scaleUV.y),2.0);
   vec2 cell=fract(scaleUV)-vec2(.5,.22);
   float rim=smoothstep(.055,.12,abs(length(cell*vec2(1.0,.86))-.44));
   float sheen=.90+.16*rim;
   diffuseColor.rgb*=mix(vec3(.86,.94,.88),vec3(.49,.64,.52),dorsal);
   diffuseColor.rgb*=mix(1.0,sheen,flank*.55);
   float fin=smoothstep(.10,.19,abs(fishLocal.y))+smoothstep(.34,.48,-fishLocal.z);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.83,.91,.77),clamp(fin*.45,0.0,.7));`:''}
   ${shiner?`// Golden shiner candidate: olive back, brass-silver flank; no shad shoulder mark or filament.
   float goldFlank=1.0-smoothstep(.025,.14,fishLocal.y);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.32,1.14,.64),goldFlank*.75);
   diffuseColor.rgb*=mix(vec3(.63,.78,.48),vec3(1.0),goldFlank);`:''}
   ${anatomy?`// Yellow tint restricted to the caudal and lower fin regions, not dorsal filament.
   float lowerFin=smoothstep(.085,.15,-fishLocal.y);
   float tailFin=smoothstep(.37,.48,-fishLocal.z);
   diffuseColor.rgb*=mix(vec3(1.0),vec3(1.12,1.05,.62),clamp(max(lowerFin,tailFin)*.8,0.0,1.0));
   if(fishRay>.0)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.24,.18),.60);`:''}`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float depth=max(0.0,waterSurface-fishWorld.y);
   outgoingLight*=exp(-depth*vec3(.080,.035,.047))*(.96+lakeFocus(fishWorld)*.48*exp(-depth*.24));
   ${realism?`// Compress clipped highlights while retaining the existing photo texture and optical attenuation.
   outgoingLight=outgoingLight/(vec3(1.0)+outgoingLight*.28);`:''}
   outgoingLight=lakeTransport(outgoingLight,fishWorld);
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=> 'forage-candidate-herring-v4-'+realism+'-'+anatomy+'-'+shiner;
 const b=world?.bounds??lakeBounds;
 const wet=(x,y,z)=>x>(expandedLake?b.minX:-19.8)&&x<(expandedLake?b.maxX:19.8)&&z>(expandedLake?b.minZ:-37.8)&&z<(expandedLake?b.maxZ:13.8)&&y>ground(x,z)+.25&&y<ceiling-.18&&!blocked(x,y,z);
 const direction=new T.Vector3();camera.getWorldDirection(direction);
 const anchor=camera.position.clone().addScaledVector(direction,inspection?.45:1.4);
 const offsets=inspection?[[0,0,0]]:[[-.24,-.05,0],[0,.06,0],[.24,-.03,0],[-.12,.13,-.18],[.12,-.11,-.18],[0,.02,.22]];
 const meshes=[],groups=[],batches=[];
 const useBatches=living&&instanced;
 const pose=new T.Object3D();
 const routes=living?planForageRoutes(ground,wet,expanded,large,shiner,expandedLake,world):[[anchor]];
 for(const route of routes){
  const fish=[],center=route[0],groupMeshes=[];
  const heading=natural&&route.length>1?Math.atan2(route[1].x-center.x,route[1].z-center.z):Math.PI/2;
  const schoolPhase=groups.length*1.618;
  // Two larger pelagic aggregations; retain small schools elsewhere to bound CPU cost.
  const schoolOffsets=world&&living&&(large||expanded)&&!shiner&&groups.length<2?Array.from({length:56},(_,i)=>{const a=i*2.39996,r=.14*Math.sqrt(i);return [r*Math.cos(a),.22*Math.sin(i*1.93),r*Math.sin(a)]}):offsets;
  for(const [x,y,z] of schoolOffsets){
   const phase=schoolPhase+fish.length*2.39996;
   const pt={x:center.x+x+(natural?.025*Math.sin(phase):0),y:center.y+y+(natural?.028*Math.cos(phase):0),z:center.z+z+(natural?.025*Math.cos(phase):0)};
   if(!wet(pt.x,pt.y,pt.z))continue;
   fish.push({...pt,id:(shiner?'shiner':'shad')+'-'+groups.length+'-'+fish.length,phase,velocity:{x:.13*Math.sin(heading),y:0,z:.13*Math.cos(heading)}});
   const mesh=new T.Mesh(geometry,material);mesh.name=shiner?'Golden shiner adaptation candidate':'Herring adaptation candidate';mesh.scale.setScalar((.0762+.0045*Math.sin(pt.x*41+pt.z*17+pt.y*7)));mesh.position.set(pt.x,pt.y,pt.z);mesh.rotation.y=heading;if(!useBatches)scene.add(mesh);meshes.push(mesh);groupMeshes.push(mesh);
  }
  if(fish.length>=3||(!living&&fish.length)){
   const batch=useBatches?new T.InstancedMesh(geometry,material,fish.length):null;
   if(batch){
    batch.name='Living forage school · instanced';batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    groupMeshes.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix)});
    batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();scene.add(batch);batches.push(batch);
   }
   groups.push({route,index:living?1:0,visits:0,state:fish,meshes:groupMeshes,batch});
  }
  else{for(const m of groupMeshes){scene.remove(m);meshes.splice(meshes.indexOf(m),1);}}
 }
 if(!groups.length)throw Error('No safe candidate school positions');
 let acc=0,steps=0,alarmSteps=0,captures=0,threats=[],currentFlow={x:.015,y:0,z:0},thermal=1;
 const originalCount=groups.reduce((n,g)=>n+g.state.length,0);
 const profile=shiner?'shiner':'shad';
 const sight=(a,b)=>[.2,.4,.6,.8,1].every(t=>!blocked(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t));
 const recruitment=createForageRecruitment(8),recruitEnabled=ecosystem&&living&&replenish&&!inspection;let recruitSerial=0;
 for(const g of groups)g.capacity=g.state.length;
 // Use each school's validated route, favouring nearby plant beds. Reuse the
 // original instanced buffer capacity; never spawn in the viewing cone.
 const probe=new T.Vector3(),eyeDir=new T.Vector3(),deltaEye=new T.Vector3();
 function recruit(g){
  if(g.state.length>=g.capacity)return false;
  const all=groups.flatMap(s=>s.state);
  camera.updateMatrixWorld();camera.getWorldDirection(eyeDir);
  const candidates=g.route.flatMap((p,i)=>[p,...[0,1,2,3].map(j=>({x:p.x+.23*Math.cos(j*1.57+i),y:p.y-.12,z:p.z+.23*Math.sin(j*1.57+i)}))]);
  const coverScore=p=>cover.reduce((best,c)=>Math.min(best,Math.hypot(p.x-c.x,p.z-c.z)),100);
  candidates.sort((a,b)=>coverScore(a)-coverScore(b));
  const p=selectRecruitPoint(candidates,{wet,predators:threats.filter(q=>q.length>.19),fish:all,visible:q=>{
   deltaEye.set(q.x-camera.position.x,q.y-camera.position.y,q.z-camera.position.z);
   if(deltaEye.length()<1.5)return true;
   if(deltaEye.dot(eyeDir)<=0)return false;
   probe.set(q.x,q.y,q.z).project(camera);
   return Math.abs(probe.x)<1.25&&Math.abs(probe.y)<1.25&&probe.z<1;
  }});
  if(!p)return false;
  const phase=++recruitSerial*2.39996,target=g.route[g.index],yaw=Math.atan2(target.x-p.x,target.z-p.z);
  const fish={...p,id:(shiner?'shiner':'shad')+'-recruit-'+recruitSerial,phase,velocity:{x:.13*Math.sin(yaw),y:0,z:.13*Math.cos(yaw)}};
  const mesh=new T.Mesh(geometry,material);mesh.name='Replacement forage';mesh.scale.setScalar(.0762+.0045*Math.sin(phase));mesh.position.set(p.x,p.y,p.z);mesh.rotation.y=yaw;
  g.state.push(fish);g.meshes.push(mesh);meshes.push(mesh);
  if(g.batch){g.batch.count=g.state.length;mesh.updateMatrix();g.batch.setMatrixAt(g.state.length-1,mesh.matrix);g.batch.instanceMatrix.needsUpdate=true;g.batch.computeBoundingSphere();g.batch.visible=true}else scene.add(mesh);
  return true;
 }
 function update(dt){acc=Math.min(.2,acc+Math.max(0,dt)*thermal);while(acc>=.05){
  for(const g of groups){
   if(inspection||!g.state.length)continue;
   if(living&&!natural){const next=advanceRoute(g.route,g.index,g.state);if(next!==g.index)g.visits++;g.index=next;}
   let threat=null;
   if(ecosystem){
    let best=3;
    for(const p of threats)for(let i=0;i<g.state.length;i++){
     const f=g.state[i],d=Math.hypot(p.x-f.x,p.y-f.y,p.z-f.z);
     if(p.length>=g.meshes[i].scale.x*2.5&&d<best&&sight(f,p)){best=d;threat=p;}
    }
    if(threat)alarmSteps++;
   }
   if(natural&&living&&!threat){const old=g.nav?.serial??0;g.nav=nextSchoolTarget(g.nav??{},g.state,g.route,wet,steps*.05,shiner);if(g.nav.serial!==old)g.visits++;}
   let target=natural&&living?g.nav?.target??g.route[g.index]:g.route[g.index];
   if(foodField&&!threat&&(!natural||steps%180<55)){if(steps%12===0||g.foodTarget===undefined){const center=g.state.reduce((a,p)=>({x:a.x+p.x/g.state.length,y:a.y+p.y/g.state.length,z:a.z+p.z/g.state.length}),{x:0,y:0,z:0});g.foodTarget=foodField.target(profile,center,1.6,sight)}if(g.foodTarget){target=g.foodTarget;for(const p of g.state)if(foodField.eat(profile,p.id,p,g.foodTarget.id))p.lastMeal=steps*.05}}
   g.state=stepShadSchool(g.state,.05,{target,isWet:wet,current:ecosystem?currentFlow:{x:.015,y:0,z:0},threat:null,predators:ecosystem?threats:[],clear:sight,profile:ecosystem?profile:'legacy',natural,time:steps*.05});
  }
  if(recruitEnabled)recruitment.update(.05,recruit);
  acc-=.05;steps++;
 }
 for(const g of groups){for(let i=0;i<g.state.length;i++){
  const p=g.state[i],m=g.meshes[i];m.position.set(p.x,p.y,p.z);const v=p.velocity;
  if(!inspection&&Math.hypot(v.x,v.z)>.015){
   const yaw=Math.atan2(v.x,v.z);
   if(living){const d=Math.atan2(Math.sin(yaw-m.rotation.y),Math.cos(yaw-m.rotation.y));m.rotation.y+=d*Math.min(1,Math.max(0,dt)*7);m.rotation.x=-Math.atan2(v.y,Math.hypot(v.x,v.z))*.65;if(natural){const bank=Math.max(-.22,Math.min(.22,-d*.45));m.rotation.z+=(bank-m.rotation.z)*Math.min(1,Math.max(0,dt)*4); }}
   else m.rotation.y=yaw;
  }
  if(g.batch){pose.position.copy(m.position);pose.rotation.copy(m.rotation);pose.scale.copy(m.scale);pose.updateMatrix();g.batch.setMatrixAt(i,pose.matrix);}
 }
 if(g.batch){g.batch.instanceMatrix.needsUpdate=true;if(g.state.length)g.batch.computeBoundingSphere();if(ecosystem){const c=camera.position;g.batch.visible=g.state.some(p=>Math.hypot(p.x-c.x,p.z-c.z)<(c.y>8?Math.min(110,29+(c.y-8)*1.2):29));}}
 }
 }
 function setEcosystemContext(predators,current,tempC=22){if(ecosystem){threats=predators;currentFlow=current;thermal=Math.max(.22,Math.min(1.1,Math.pow(2,(tempC-22)/10)));}}
 // Suction moves the actual prey along a short, collision-checked path.
 function drawToward(id,target,maxDistance,dt=.05){
  if(!ecosystem||!Number.isFinite(maxDistance)||maxDistance<0)return false;
  for(const g of groups){const i=g.state.findIndex(p=>p.id===id);if(i<0)continue;
   const p=g.state[i],dx=target.x-p.x,dy=target.y-p.y,dz=target.z-p.z,d=Math.hypot(dx,dy,dz),ratio=d>0?Math.min(1,maxDistance/d):0;
   const next={x:p.x+dx*ratio,y:p.y+dy*ratio,z:p.z+dz*ratio};
   if(![.25,.5,.75,1].every(s=>wet(p.x+(next.x-p.x)*s,p.y+(next.y-p.y)*s,p.z+(next.z-p.z)*s)))return false;
   Object.assign(p,next);const v=d>1e-8?Math.min(1.6,maxDistance/Math.max(.01,dt))/d:0;p.velocity={x:dx*v,y:dy*v,z:dz*v};const m=g.meshes[i];m.position.set(p.x,p.y,p.z);if(d>1e-5){m.rotation.y=Math.atan2(dx,dz);m.rotation.x=-Math.atan2(dy,Math.hypot(dx,dz))*.65;}m.updateMatrix();
   if(g.batch){g.batch.setMatrixAt(i,m.matrix);g.batch.instanceMatrix.needsUpdate=true;g.batch.computeBoundingSphere()}return true;
  }return false;
 }
 function capture(id){
  if(!ecosystem)return false;
  for(const g of groups){const i=g.state.findIndex(p=>p.id===id);if(i<0)continue;
   const [m]=g.meshes.splice(i,1);g.state.splice(i,1);meshes.splice(meshes.indexOf(m),1);scene.remove(m);
   if(g.batch){g.batch.count=g.state.length;g.meshes.forEach((m,j)=>{m.updateMatrix();g.batch.setMatrixAt(j,m.matrix)});g.batch.instanceMatrix.needsUpdate=true;if(g.state.length)g.batch.computeBoundingSphere();else g.batch.visible=false;}
   captures++;if(recruitEnabled)recruitment.record(g);return true;
  }return false;
 }
 return {update,setEcosystemContext,capture,drawToward,prey:()=>groups.flatMap(g=>g.state.map((p,i)=>({id:p.id,x:p.x,y:p.y,z:p.z,velocity:{...p.velocity},species:profile,alarm:p.alarm??0,mode:p.mode??'school',length:g.meshes[i].scale.x}))),metrics:()=>{const state=groups.flatMap(g=>g.state);return {count:state.length,steps,originalCount,behaviorProfile:profile,feedingGuild:shiner?'plankton-and-small-invertebrates':'plankton',captures,recruits:recruitment.snapshot().recruits,pendingRecruits:recruitment.snapshot().pending,replenishmentEnabled:recruitEnabled,alarmSteps,ecosystem,prey:groups.flatMap(g=>g.state.map((p,i)=>({id:p.id,x:p.x,y:p.y,z:p.z,velocity:{...p.velocity},species:profile,alarm:p.alarm??0,mode:p.mode??'school',length:g.meshes[i].scale.x}))),positions:state.map(({x,y,z})=>({x,y,z})),allWet:state.every(p=>wet(p.x,p.y,p.z)),sharedGeometry:meshes.every(m=>m.geometry===geometry)&&batches.every(m=>m.geometry===geometry),instanced:useBatches,renderObjects:useBatches?batches.length:meshes.length,renderedInstances:useBatches?batches.reduce((n,b)=>n+b.count,0):meshes.length,schoolCount:groups.length,worldAnchored:living,routeVisits:groups.map(g=>g.visits),navigation:natural?'open-water variable destinations':'fixed route',schoolTargets:groups.map(g=>g.nav?.target??null),routes:groups.map(g=>g.route),realism,expanded,anatomy,anatomyReport,inspection,natural,large,fishLengths:meshes.map(m=>m.scale.x),shiner,speciesStatus:shiner?'golden shiner candidate; adapted herring, not exact species':'unapproved herring adaptation'};}};
}

