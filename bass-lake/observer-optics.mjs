// Bounded, single-pass observer optics. No shadow maps, postprocessing,
// network textures or extra render pass. The safe geometry remains unchanged.
export function applyObserverMaterial(material,{waterTime,waterSurface,waterColor,waterSun,detail,contact=null,habitat=material.userData?.habitat??'default'}){
 if(!material||!material.isMeshStandardMaterial||material.userData.observerOptics)return;
 material.userData.observerOptics=true;
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{waterTime,waterSurface,waterColor,waterSun,observerDetail:detail,observerLamp:waterTime.lamp});if(contact)Object.assign(shader.uniforms,{observerContact:{value:contact.texture},observerContactSpan:{value:contact.span},observerContactX:{value:contact.minX},observerContactZ:{value:contact.minZ}});
  shader.vertexShader='varying vec3 observerWorld; varying vec3 observerLocal; uniform float waterTime;\n'+shader.vertexShader;
  if(habitat==='fish')shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec3 swimOrigin=modelMatrix[3].xyz;
  #ifdef USE_INSTANCING
  swimOrigin=(modelMatrix*instanceMatrix[3]).xyz;
  #endif
  float swimPhase=dot(swimOrigin.xz,vec2(9.7,4.3));
  float swimTail=smoothstep(.02,.52,-position.z);transformed.x+=swimTail*swimTail*.07*sin(waterTime*8.-position.z*8.+swimPhase);`);
  if(habitat==='ribbon-grass')shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 rootOrigin=modelMatrix[3].xyz;
    #ifdef USE_INSTANCING
    rootOrigin=(modelMatrix*instanceMatrix[3]).xyz;
    #endif
    transformed.x+=position.y*position.y*.4*sin(waterTime*.9+dot(rootOrigin.xz,vec2(.8,.5)));
  `);
  shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
    vec4 observerP=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
    observerP=instanceMatrix*observerP;
    #endif
    observerWorld=(modelMatrix*observerP).xyz;
    observerLocal=position;`);
  if(contact)shader.fragmentShader='uniform sampler2D observerContact; uniform float observerContactSpan,observerContactX,observerContactZ;\n'+shader.fragmentShader;
  shader.fragmentShader='varying vec3 observerWorld; varying vec3 observerLocal; uniform float waterTime,waterSurface,observerDetail,observerLamp; uniform vec3 waterColor,waterSun;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float obsDepth=max(0.0,waterSurface-observerWorld.y);
    vec3 obsRay=observerWorld-cameraPosition;
    float obsRange=length(obsRay);
    float obsUnder=1.0-step(waterSurface+.3,cameraPosition.y);
    vec2 obsUV=observerWorld.xz+waterSun.xz*obsDepth/max(.35,waterSun.y);
    float obsA=sin(dot(obsUV,vec2(2.2,1.3))+sin(obsUV.y*.72+waterTime*.7));
    float obsB=sin(dot(obsUV,vec2(-1.9,2.7))-waterTime*.46);
    float obsCaustic=pow(max(0.,1.-abs(obsA+obsB)*.76),4.);
    float obsGrain=${habitat==='wood'?'sin(observerLocal.x*42.+sin(observerLocal.y*5.)*2.)*.8':habitat==='rock'?'sin(dot(observerWorld,vec3(13.1,5.9,8.5)))*sin(dot(observerWorld,vec3(-6.2,13.7,4.1)))':'sin(dot(observerWorld,vec3(11.1,7.9,8.5)))*sin(dot(observerWorld,vec3(-6.2,13.7,4.1)))'};
    float obsFade=1.0-smoothstep(12.,36.,obsRange);
    float obsAmount=observerDetail*obsFade;
    outgoingLight*=1.+obsAmount*(.17*obsGrain+.60*obsCaustic*exp(-obsDepth*.11));
    ${contact&&habitat==='sediment'?'vec2 shadeUV=(observerWorld.xz-vec2(observerContactX,observerContactZ))/observerContactSpan; outgoingLight*=1.-.72*texture2D(observerContact,clamp(shadeUV,0.,1.)).r*observerDetail;':''}
    vec3 obsTransmission=exp(-obsDepth*vec3(.044,.019,.029)*observerDetail);
    outgoingLight=mix(outgoingLight,outgoingLight*obsTransmission,observerDetail*.75);
    vec3 obsDir=obsRay/max(.001,obsRange);
    vec3 obsForward=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    outgoingLight+=observerLamp*obsUnder*smoothstep(.84,.97,dot(obsDir,obsForward))*exp(-obsRange*.16)*vec3(.28,.31,.24);
    #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=> 'observer-optics-v3-'+habitat+'-'+!!contact;
 material.needsUpdate=true;
}
