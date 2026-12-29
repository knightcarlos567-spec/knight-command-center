import {buildLegendFish} from './legend-fish-assets.mjs?v=realism-5c';
import {legendFor,legendLength} from './lake-legends.mjs';
import {compactFishAsset,compactCrayfishAsset} from './compact-fish-model.mjs?v=realism-5c';
// Opt-in integration of the pinned, zero-cost forage candidates.
// Bluegill: vinish.dev CC BY 4.0. Crayfish: Mint CC0 generic adaptation.
// Movement coefficients and placement are illustrative, not calibrated ecology.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {stepCrayfish,forageCentre} from './bottom-forage.mjs';
import {createForageRecruitment,selectRecruitPoint} from './forage-recruitment.mjs';
import {cohort,profiles,stage,advanceCohort} from './life-history.mjs';
import {stepCoverFish} from './forage-behavior.mjs';
import {planSpeciesRoutes,habitatRoutePoint,stepSpeciesRoute,speciesPointSafe} from './species-routes.mjs';

export async function createSpeciesDiversity(T,{scene,ground,blocked,waterTime,waterSurface,waterColor,waterSun,lakeOptics,batchCrayfish=false,abundant=false,advancedBiology=false,cover=[],foodField=null,camera=null,ecosystem=false,world=null,phoneSafe=false,environmentSample=null}){
 const loader=new GLTFLoader();
 const [blue,cray]=phoneSafe?[compactFishAsset(T,'bluegill'),compactCrayfishAsset(T)]:await Promise.all([loader.loadAsync('../forage-intake/bluegill.glb'),loader.loadAsync('../forage-intake/crayfish-base.glb')]);
 const materialCache=new Map();
 function opticalMaterial(source){
  if(materialCache.has(source))return materialCache.get(source);
  const m=source.clone();if(phoneSafe){materialCache.set(source,m);return m}
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{waterTime,waterSurface,waterColor,waterSun,lakeLamp:waterTime.lamp??{value:0}});
   shader.vertexShader='varying vec3 diversityWorld;\n'+shader.vertexShader;
   shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
    vec4 diversityP=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
    diversityP=instanceMatrix*diversityP;
    #endif
    diversityWorld=(modelMatrix*diversityP).xyz;`);
   shader.fragmentShader='varying vec3 diversityWorld;\n'+lakeOptics+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float animalDepth=max(0.0,waterSurface-diversityWorld.y);
    outgoingLight*=exp(-animalDepth*vec3(.08,.035,.047))*(.96+lakeFocus(diversityWorld)*.48*exp(-animalDepth*.24));
    outgoingLight=lakeTransport(outgoingLight/(vec3(1.0)+outgoingLight*.25),diversityWorld);
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=> 'lake-diversity-optics-v2';
  materialCache.set(source,m);return m;
 }
 function shade(obj){obj.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(opticalMaterial):opticalMaterial(o.material)});}
 const swim=blue.animations.find(a=>a.name==='Swim');
 if(!swim||!swim.tracks.length)throw Error('Pinned bluegill swimming animation missing');
 const box=new T.Box3().setFromObject(blue.scene),center=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
 if(!(size.z>size.x&&size.z>size.y))throw Error('Unexpected bluegill body axis');
 const crayMesh=cray.scene.children.find(o=>o.isMesh);
 if(!crayMesh)throw Error('Pinned crayfish mesh missing');
 // Orientation measured from the pinned GLB: long axis and thin dorsal plane.
 // This is an explicit candidate orientation; review the pose before approval.
 const up=new T.Vector3(.01645131,.6352366,.77214235).normalize();
 const forward=new T.Vector3(.00381542,.77220136,-.63536644).normalize();
 const right=new T.Vector3().crossVectors(up,forward).normalize();
 up.crossVectors(forward,right).normalize();
 const rot=new T.Matrix4().set(right.x,right.y,right.z,0,up.x,up.y,up.z,0,forward.x,forward.y,forward.z,0,0,0,0,1);
 const cg=phoneSafe?crayMesh.geometry.clone():crayMesh.geometry.clone().applyMatrix4(rot);
 cg.computeBoundingBox();const cb=cg.boundingBox,cs=cb.getSize(new T.Vector3()),cc=cb.getCenter(new T.Vector3());
 cg.translate(-cc.x,-cb.min.y,-cc.z);cg.scale(1/cs.z,1/cs.z,1/cs.z);cg.computeBoundingSphere();
 const cm=opticalMaterial(crayMesh.material);
 const animals=[];let predators=[],alarmTicks=0,serial=0,captures=0;const recruitment=createForageRecruitment(10);
 function make(species,route,i){
  const actor=new T.Group();actor.name=legendFor(species+'-'+i)?.name??species+' · forage candidate';
  let mixer=null,model,length;
  if(species==='bluegill'){
   length=i===0?legendLength('bluegill-0'):.0762+.0045*Math.sin(i*2.39996+1);
   const hero=i===0&&new URLSearchParams(location.search).get('legacyLegends')!=='1'?buildLegendFish(T,'bluegill'):null,box=hero?new T.Box3().setFromObject(hero.scene):null,heroSize=box?box.getSize(new T.Vector3()):size,heroCenter=box?box.getCenter(new T.Vector3()):center,clip=hero?hero.animations[0]:swim;model=(hero??blue).scene.clone(true);model.position.sub(heroCenter);shade(model);
   const body=new T.Group();body.scale.setScalar(length/heroSize.z);body.add(model);actor.add(body);
   mixer=new T.AnimationMixer(model);const action=mixer.clipAction(clip);action.play();action.time=clip.duration*(i*.271%1);action.timeScale=.83+.13*Math.sin(i*1.7+1);
  }else{
   length=abundant&&i>=4?.045+.085*(.5+.5*Math.cos(i*2.39996)):.105+.025*(.5+.5*Math.cos(i*2.39996));model=new T.Mesh(cg,cm);model.scale.setScalar(length);actor.add(model);
  }
  if(advancedBiology&&species==='bluegill'&&i>0){const factor=[.55,1,1.7,2.6][i%4];length*=factor;actor.scale.setScalar(factor)}
  const profile=profiles[species],age=Math.max(0,-Math.log(Math.max(.001,1-length/profile.maxLength))/profile.k-.04);
  const life={...cohort(species,age,0),length};
  const state={life,id:species+'-'+i,species,route,phase:0,actor,model,mixer,length,travel:0,alarm:0,mode:'browse',velocity:{x:0,y:0,z:0},alive:true,suction:0};
  if(!batchCrayfish||species!=='crayfish')scene.add(actor);animals.push(state);position(state,0);
 }
 function position(a,dt){
  const p=habitatRoutePoint(a.route,a.phase,ground),q=habitatRoutePoint(a.route,a.phase+.002,ground);
  const y=a.species==='crayfish'?ground(p.x,p.z)+.006:p.y;
  a.actor.position.set(p.x,y,p.z);
  const yaw=Math.atan2(q.x-p.x,q.z-p.z);
  const d=Math.atan2(Math.sin(yaw-a.actor.rotation.y),Math.cos(yaw-a.actor.rotation.y));
  a.actor.rotation.y+=d*(dt?Math.min(1,dt*6):1);
  if(a.species==='bluegill'){
   a.actor.rotation.x=-Math.atan2(q.y-p.y,Math.hypot(q.x-p.x,q.z-p.z))*.42;
   a.actor.rotation.z=.055*Math.sin(a.phase*6.283);
  }else{
   // Static mesh: grounded locomotion preview only. No claimed leg articulation.
   a.actor.rotation.x=.018*Math.sin(a.phase*6.283*9);
   a.actor.rotation.z=.022*Math.cos(a.phase*6.283*9);
  }
 }
 for(const species of ['bluegill','crayfish'])planSpeciesRoutes(species,ground,blocked,abundant,world).forEach((r,i)=>make(species,r,i));
 if(!animals.some(a=>a.species==='bluegill')||!animals.some(a=>a.species==='crayfish'))throw Error('No safe species habitat placements');
 const crustaceans=animals.filter(a=>a.species==='crayfish');
 const crabBatch=batchCrayfish?new T.InstancedMesh(cg,cm,crustaceans.length):null;
 const matrix=new T.Matrix4();
 function updateCrayfishBatch(){
  if(!crabBatch)return;
  const live=crustaceans.filter(a=>a.alive);crabBatch.count=live.length;live.forEach((a,i)=>{a.actor.updateMatrix();a.model.updateMatrix();matrix.multiplyMatrices(a.actor.matrix,a.model.matrix);crabBatch.setMatrixAt(i,matrix);});crabBatch.visible=live.length>0;
  crabBatch.instanceMatrix.needsUpdate=true;if(crabBatch.count)crabBatch.computeBoundingSphere();
 }
 if(crabBatch){crabBatch.name='Crayfish · shared instanced mesh';crabBatch.instanceMatrix.setUsage(T.DynamicDrawUsage);updateCrayfishBatch();scene.add(crabBatch);}
 const initialCount=animals.length;
 const probe=new T.Vector3(),eye=new T.Vector3(),offset=new T.Vector3();
 const clear=(a,x,y,z)=>a.species==='bluegill'?speciesPointSafe(a.route,{x,y,z},ground,blocked):Number.isFinite(y)&&x>(world?.bounds.minX??-19)&&x<(world?.bounds.maxX??19)&&z>(world?.bounds.minZ??-37)&&z<(world?.bounds.maxZ??13)&&y>=ground(x,z)+.003&&y<7.1&&!blocked(x,y+.035,z);
 function recruit(a){
  if(a.alive||!camera)return false;
  const candidates=Array.from({length:12},(_,i)=>habitatRoutePoint(a.route,i/12,ground)).map(p=>a.species==='crayfish'?{...p,y:ground(p.x,p.z)+.006}:p);
  camera.updateMatrixWorld();camera.getWorldDirection(eye);
  const q=selectRecruitPoint(candidates,{wet:(x,y,z)=>clear(a,x,y,z),predators,fish:animals.filter(a=>a.alive).map(a=>a.actor.position),visible:p=>{
   offset.set(p.x-camera.position.x,p.y-camera.position.y,p.z-camera.position.z);
   if(offset.length()<1.5)return true;if(offset.dot(eye)<=0)return false;
   probe.set(p.x,p.y,p.z).project(camera);return Math.abs(probe.x)<1.25&&Math.abs(probe.y)<1.25&&probe.z<1;
  }});
  if(!q)return false;
  const parent=animals.find(b=>b.alive&&b.species===a.species&&b.pendingYoung>0);
  if(advancedBiology&&!parent)return false;
  if(parent){parent.pendingYoung--;const young=cohort(a.species,.12,parent.life.generation+1);a.actor.scale.multiplyScalar(young.length/a.length);a.length=young.length;a.life=young;}
  a.id=a.species+'-recruit-'+(++serial);a.actor.position.set(q.x,q.y,q.z);a.actor.visible=true;a.alive=true;a.suction=0;a.alarm=0;a.foodTarget=null;a.velocity={x:0,y:0,z:0};a.mode='browse';return true;
 }
 function capture(id){
  const a=animals.find(a=>a.alive&&a.id===id);if(!ecosystem||!a||legendFor(id))return false;
  a.alive=false;a.actor.visible=false;captures++;recruitment.record(a);updateCrayfishBatch();return true;
 }
 function drawToward(id,target,maxDistance,dt=.05){
  const a=animals.find(a=>a.alive&&a.id===id);if(!ecosystem||!a||legendFor(id)||!Number.isFinite(maxDistance)||maxDistance<0)return false;
  const p=a.actor.position,c=forageCentre(a.species,p,a.length),dx=target.x-c.x,dy=target.y-c.y,dz=target.z-c.z,l=Math.hypot(dx,dy,dz),k=l?Math.min(1,maxDistance/l):0;
  const next={x:p.x+dx*k,y:p.y+dy*k,z:p.z+dz*k};
  if(![.25,.5,.75,1].every(s=>clear(a,p.x+(next.x-p.x)*s,p.y+(next.y-p.y)*s,p.z+(next.z-p.z)*s)))return false;
  a.actor.position.set(next.x,next.y,next.z);a.suction=.12;a.velocity={x:dx*k/Math.max(.01,dt),y:dy*k/Math.max(.01,dt),z:dz*k/Math.max(.01,dt)};updateCrayfishBatch();return true;
 }
 let ticks=0,lifeClock=0;
 function update(dt){
  const delta=Math.min(.1,Math.max(0,dt));ticks++;
  for(const a of animals){
   if(!a.alive)continue;if(phoneSafe&&camera)a.actor.visible=Math.hypot(a.actor.position.x-camera.position.x,a.actor.position.z-camera.position.z)<(camera.position.y>8?70:20);if(a.suction>0){a.suction=Math.max(0,a.suction-delta);continue;}
   const old=habitatRoutePoint(a.route,a.phase,ground);
   let pace=1;
   if(advancedBiology&&a.species==='bluegill'){
    const p=a.actor.position,home=habitatRoutePoint(a.route,0,ground),legend=!!legendFor(a.id);
    a.phase=stepSpeciesRoute(a.route,a.phase,delta*(legend?.65:1),ground,blocked);
    let routeTarget=habitatRoutePoint(a.route,a.phase,ground);
    if(foodField&&a.alarm<.12){if(ticks%12===0||a.foodTarget===undefined)a.foodTarget=foodField.target('bluegill',p,1.6,(v,q)=>[.25,.5,.75,1].every(t=>speciesPointSafe(a.route,{x:v.x+(q.x-v.x)*t,y:v.y+(q.y-v.y)*t,z:v.z+(q.z-v.z)*t},ground,blocked)));if(a.foodTarget&&(!legend||Math.hypot(a.foodTarget.x-home.x,a.foodTarget.z-home.z)<2)){routeTarget=a.foodTarget;if(foodField.eat('bluegill',a.id,p,a.foodTarget.id))a.lastMeal=ticks}}
    const next=stepCoverFish({x:p.x,y:p.y,z:p.z,velocity:a.velocity,alarm:a.alarm},delta,{home,routeTarget,predators,cover,ground,neighbors:animals.filter(b=>b!==a&&b.alive&&b.species==='bluegill').map(b=>b.actor.position),length:a.length,wet:(x,y,z)=>speciesPointSafe(a.route,{x,y,z},ground,blocked)});
    a.travel+=Math.hypot(next.x-p.x,next.y-p.y,next.z-p.z);
    a.actor.position.set(next.x,next.y,next.z);a.velocity=next.velocity;a.alarm=next.alarm;a.mode=next.mode;
    const speed=Math.hypot(next.velocity.x,next.velocity.y,next.velocity.z);
    if(speed>.008){const yaw=Math.atan2(next.velocity.x,next.velocity.z),dyaw=Math.atan2(Math.sin(yaw-a.actor.rotation.y),Math.cos(yaw-a.actor.rotation.y));a.actor.rotation.y+=dyaw*Math.min(1,delta*(a.mode==='escape'?12:5));a.actor.rotation.x=-Math.atan2(next.velocity.y,Math.hypot(next.velocity.x,next.velocity.z))*.55;}
    if(next.alarm>.12)alarmTicks++;if(!world||!camera||Math.hypot(p.x-camera.position.x,p.z-camera.position.z)<45)a.mixer?.update(delta*(legend?.72:1)*(a.mode==='escape'?1.7:a.mode==='shelter'?.55:1));
    continue;
   }
   if(advancedBiology&&a.species==='crayfish'){
    const p=a.actor.position,home=habitatRoutePoint(a.route,0,ground);
    a.phase=stepSpeciesRoute(a.route,a.phase,delta,ground,blocked);
    let food=habitatRoutePoint(a.route,a.phase,ground);
    if(foodField&&a.alarm<.15){if(ticks%20===0||a.foodTarget===undefined)a.foodTarget=foodField.target('crayfish',forageCentre(a.species,p,a.length),1.3);if(a.foodTarget){food=a.foodTarget;foodField.eat('crayfish',a.id,forageCentre(a.species,p,a.length),food.id)}}
    const next=stepCrayfish({position:p,alarm:a.alarm},delta,{ground,wet:(x,y,z)=>clear(a,x,y,z),home,food,predators,length:a.length});
    a.travel+=Math.hypot(next.position.x-p.x,next.position.y-p.y,next.position.z-p.z);a.actor.position.set(next.position.x,next.position.y,next.position.z);a.alarm=next.alarm;a.mode=next.mode;a.velocity=next.velocity;
    const speed=Math.hypot(next.velocity.x,next.velocity.z);
    if(speed>.005){const yaw=Math.atan2(next.velocity.x,next.velocity.z)+(a.mode==='tail-flip'?Math.PI:0),dyaw=Math.atan2(Math.sin(yaw-a.actor.rotation.y),Math.cos(yaw-a.actor.rotation.y));a.actor.rotation.y+=dyaw*Math.min(1,delta*8);}
    a.actor.rotation.x=a.mode==='tail-flip'?.18*Math.sin(ticks*.7):.014*Math.sin(ticks*.3);continue;
   }
   a.phase=stepSpeciesRoute(a.route,a.phase,delta*pace,ground,blocked);
   const p=habitatRoutePoint(a.route,a.phase,ground);a.travel+=Math.hypot(p.x-old.x,p.y-old.y,p.z-old.z);
   position(a,delta);a.mixer?.update(delta);
  }
  if(ecosystem)recruitment.update(delta,recruit);
  if(advancedBiology&&environmentSample){
   lifeClock+=delta;
   if(ticks%120===0){
    for(const a of animals){
     if(!a.alive||legendFor(a.id))continue;
     const p=a.actor.position,e=environmentSample(p.x,p.y,p.z);
     const old=a.length;
     const result=advanceCohort(a.life,Math.min(1,lifeClock/86400),{food:a.lastMeal!=null&&ticks-a.lastMeal<600?.8:.6,oxygen:e.oxygenMgL??6,temp:e.tempC??20,year:new Date().getUTCFullYear(),nursery:cover.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<2)?1:0,capacity:Math.max(0,animals.filter(b=>!b.alive&&b.species===a.species).length-(a.pendingYoung??0))});
     a.life=result.cohort;a.length=a.life.length;if(result.offspring)a.pendingYoung=(a.pendingYoung??0)+result.offspring.count;
     if(old>0)a.actor.scale.multiplyScalar(a.length/old);
    }
    lifeClock=0;
   }
  }
  updateCrayfishBatch();
 }
 return {update,capture,drawToward,inspectionActor:key=>animals.find(a=>a.id===key&&a.alive)?.actor??null,inspectionTarget:key=>{const a=animals.find(a=>a.id===key&&a.alive);return a?{x:a.actor.position.x,y:a.actor.position.y,z:a.actor.position.z,yaw:a.actor.rotation.y,pitch:a.actor.rotation.x??0,species:a.species,length:a.length,mode:a.mode}:null},prey:()=>animals.filter(a=>a.alive&&!legendFor(a.id)).map(a=>({id:a.id,species:a.species,length:a.length,...forageCentre(a.species,a.actor.position,a.length),velocity:{...a.velocity}})),setPredators:p=>{if(advancedBiology)predators=p;},metrics:()=>({ticks,abundant,advancedBiology,alarmTicks,initialCount,captures,recruits:recruitment.snapshot().recruits,pendingRecruits:recruitment.snapshot().pending,counts:{bluegill:animals.filter(a=>a.alive&&a.species==='bluegill').length,crayfish:animals.filter(a=>a.alive&&a.species==='crayfish').length},allSafe:animals.filter(a=>a.alive).every(a=>advancedBiology?clear(a,a.actor.position.x,a.actor.position.y,a.actor.position.z):speciesPointSafe(a.route,habitatRoutePoint(a.route,a.phase,ground),ground,blocked)),prey:animals.filter(a=>a.alive).map(a=>({id:a.id,species:a.species,length:a.length,...forageCentre(a.species,a.actor.position,a.length),velocity:{...a.velocity}})),animals:animals.filter(a=>a.alive).map(a=>({id:a.id,species:a.species,length:a.length,ageYears:a.life.age,lifeStage:stage(a.life),generation:a.life.generation,alarm:a.alarm,mode:a.mode,position:a.actor.position.toArray(),travel:a.travel,animationTime:a.mixer?.time??null,route:a.route,groundClearance:a.actor.position.y-ground(a.actor.position.x,a.actor.position.z)})),crayfishRenderObjects:crabBatch?1:crustaceans.length,crayfishRenderedInstances:crabBatch?crabBatch.count:crustaceans.length,bluegillAnimation:swim.name,crayfishStatus:'generic mesh; bottom browsing, backward escape and shelter; no articulated legs',credits:['Bluegill by vinish.dev · CC BY 4.0 · https://vinish.dev/free-3d-models/freshwater-fish','Crayfish adaptation base · Mint · CC0']})};
}

