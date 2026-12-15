// Soft inspection light, restricted to the selected fish's materials.
// No scene light, bloom, or extra rendering pass.
export function lightProfile({enabled,tracking,aerial,distance,daylight=1}){
 const active=enabled&&!aerial;
 return {ambient:active&&!tracking?.34:0,fish:active&&tracking?(.30+.24*(1-Math.max(0,Math.min(1,daylight))))*(1-Math.max(0,Math.min(1,(distance-1.6)/2.4))):0};
}
export function createTrackingLight(T){
 let actor=null,entries=[],gain={value:0},center={value:new T.Vector3()},radius={value:1},ambient=0,key=null;
 function restore(){for(const e of entries){if(e.mesh.material===e.replacement)e.mesh.material=e.original;for(const m of e.clones)m.dispose();}entries=[];actor=null;}
 function add(mesh){if(!mesh.isMesh||entries.some(e=>e.mesh===mesh))return;const original=mesh.material,clones=[];const replace=m=>{if(!m.isMeshStandardMaterial)return m;const copy=m.clone(),hook=m.onBeforeCompile,cache=m.customProgramCacheKey();copy.onBeforeCompile=function(s,r){hook.call(this,s,r);Object.assign(s.uniforms,{inspectGain:gain,inspectCenter:center,inspectRadius:radius});s.vertexShader='varying vec3 inspectWorld;\n'+s.vertexShader;s.vertexShader=s.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ninspectWorld=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader='uniform float inspectGain,inspectRadius;uniform vec3 inspectCenter;varying vec3 inspectWorld;\n'+s.fragmentShader;s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', 'vec3 inspectDelta=inspectWorld-cameraPosition;float inspectDistance=length(inspectDelta);float inspectSpot=1.-smoothstep(inspectRadius*.65,inspectRadius,length(inspectWorld-inspectCenter));float inspectFacing=.28+.72*max(0.,dot(normal,normalize(vViewPosition)));float inspectFalloff=1.-smoothstep(2.,4.,inspectDistance);outgoingLight+=diffuseColor.rgb*inspectGain*inspectSpot*inspectFacing*inspectFalloff;\n#include <opaque_fragment>');};copy.customProgramCacheKey=()=>cache+'-fish-inspection-v1';clones.push(copy);return copy;};const replacement=Array.isArray(original)?original.map(replace):replace(original);if(!clones.length)return;mesh.material=replacement;entries.push({mesh,original,replacement,clones});}
 function update({target,targetActor,targetKey,camera,enabled,aerial,daylight,dt}){
  const distance=target?Math.hypot(target.x-camera.position.x,target.y-camera.position.y,target.z-camera.position.z):Infinity,tracking=!!targetKey;
  const p=lightProfile({enabled,tracking,aerial,distance,daylight}),k=1-Math.exp(-Math.max(0,Math.min(.2,dt))*8);
  ambient+=(p.ambient-ambient)*k;
  if(targetActor&&targetActor!==actor&&p.fish>0){restore();gain.value=0;actor=targetActor;key=targetKey;}
  if(actor&&targetActor===actor&&target){center.value.set(target.x,target.y,target.z);radius.value=Math.max(.10,target.length*.74);actor.traverse(add);}
  gain.value+=((actor&&targetActor===actor?p.fish:0)-gain.value)*k;
  if(actor&&gain.value<.001&&(!enabled||aerial||!targetActor||p.fish===0)){restore();gain.value=0;key=null;}
  return {ambient:ambient<.001?0:ambient,gain:gain.value,key,meshes:entries.length,distance:Number.isFinite(distance)?distance:null,radius:radius.value};
 }
 return {update};
}
