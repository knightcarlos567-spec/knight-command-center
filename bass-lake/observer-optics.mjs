// Bounded, single-pass observer optics. No shadow maps, postprocessing,
// network textures or extra render pass. The safe geometry remains unchanged.
export function applyObserverMaterial(material,{waterTime,waterSurface,waterColor,waterSun,detail,contact=null,regionalContact=null,habitat=material.userData?.habitat??'default'}){
 if(!material||!material.isMeshStandardMaterial||material.userData.observerOptics)return;
 material.userData.observerOptics=true;
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{waterTime,waterSurface,waterColor,waterSun,observerDetail:detail,observerLamp:waterTime.lamp,observerDaylight:waterTime.daylight??{value:1},observerClearAerial:waterTime.clearAerial??{value:0}});
  if(habitat==='sediment'&&contact&&regionalContact){shader.uniforms.observerContact={value:contact};shader.uniforms.observerRegional={value:regionalContact.texture};shader.uniforms.observerRegionalBounds={value:regionalContact.bounds};}
  shader.vertexShader='varying vec3 observerWorld; varying vec3 observerLocal; uniform float waterTime;\n'+shader.vertexShader;
  if(habitat==='fish')shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float swimTail=smoothstep(.02,.52,-position.z);vec3 origin=modelMatrix[3].xyz;
  #ifdef USE_INSTANCING
  origin=(modelMatrix*instanceMatrix[3]).xyz;
  #endif
  transformed.x+=swimTail*swimTail*.075*sin(waterTime*8.-position.z*8.+dot(origin.xz,vec2(2.1,1.7)));`);
  if(habitat==='ribbon')shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n vec3 rootOrigin=modelMatrix[3].xyz;\n #ifdef USE_INSTANCING\n rootOrigin=(modelMatrix*instanceMatrix[3]).xyz;\n #endif\n float tip=clamp(position.y,0.,1.);float phase=dot(rootOrigin.xz,vec2(.8,.5));transformed.x+=tip*tip*(.38*sin(waterTime*.75+phase+position.y*2.)+.12*sin(waterTime*1.17+phase*.7));`);
  shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
    vec4 observerP=vec4(transformed,1.0);
    #ifdef USE_INSTANCING
    observerP=instanceMatrix*observerP;
    #endif
    observerWorld=(modelMatrix*observerP).xyz;
    observerLocal=position;`);
  shader.fragmentShader='varying vec3 observerWorld; varying vec3 observerLocal; uniform float waterTime,waterSurface,observerDetail,observerLamp,observerDaylight,observerClearAerial; uniform vec3 waterColor,waterSun;\n'+shader.fragmentShader;
  if(habitat==='sediment'&&contact&&regionalContact)shader.fragmentShader='uniform sampler2D observerContact,observerRegional; uniform vec4 observerRegionalBounds;\n'+shader.fragmentShader;
  if(habitat==='sediment'){
   shader.fragmentShader=`float bankHash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float bankNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(bankHash(i),bankHash(i+vec2(1.,0.)),f.x),mix(bankHash(i+vec2(0.,1.)),bankHash(i+vec2(1.)),f.x),f.y);}
   `+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float bankHeight=observerWorld.y-waterSurface;
    if(bankHeight>0.){
      vec2 q=observerWorld.xz;
      float n=.62*bankNoise(q*.075)+.25*bankNoise(q*.23)+.13*bankNoise(q*.81);
      float coarse=bankNoise(q*.49+vec2(71.,-13.));
      float fine=bankNoise(q*3.1);
      float land=smoothstep(.3,3.0,bankHeight);
      vec3 wet=mix(vec3(.095,.080,.048),vec3(.19,.16,.10),coarse);
      vec3 soil=mix(vec3(.18,.14,.075),vec3(.30,.25,.15),coarse);
      vec3 scrub=mix(vec3(.080,.106,.040),vec3(.19,.19,.081),n);
      vec3 landColor=mix(soil,scrub,smoothstep(.31,.63,n));
      landColor*=.83+.34*fine;
      diffuseColor.rgb=mix(diffuseColor.rgb,mix(wet,landColor,land),observerDetail*.95);
    }else if(observerClearAerial>.5){
      // Clear mode removes water optics; show actual bottom materials instead of a flat brown bowl.
      vec2 q=observerWorld.xz;float depth=-bankHeight;
      float sedimentVariation=.64*bankNoise(q*.055)+.36*bankNoise(q*.23);
      float grit=bankNoise(q*.91);float deep=smoothstep(6.,25.,depth);
      vec3 shoreSand=mix(vec3(.24,.19,.115),vec3(.39,.32,.20),sedimentVariation);
      vec3 shelf=mix(vec3(.17,.15,.105),vec3(.25,.22,.14),sedimentVariation);
      vec3 silt=mix(vec3(.095,.085,.061),vec3(.18,.155,.102),sedimentVariation);
      vec3 bed=mix(mix(shoreSand,shelf,smoothstep(.3,8.,depth)),silt,deep);
      bed*=.87+.26*grit;diffuseColor.rgb=mix(diffuseColor.rgb,bed,.83);
    }
   `);
  }
  if(habitat==='ribbon')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float bladeTip=smoothstep(0.,1.,observerLocal.y);
    float bladeVariation=.5+.5*sin(dot(observerWorld.xz,vec2(1.71,2.13)));
    diffuseColor.rgb*=mix(vec3(.48,.57,.42),vec3(.83,.91,.70),bladeTip)*mix(.82,1.04,bladeVariation);
  `);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    float obsDepth=max(0.0,waterSurface-observerWorld.y);
    vec3 obsRay=observerWorld-cameraPosition;
    float obsRange=length(obsRay);
    float obsUnder=1.0-smoothstep(waterSurface-.15,waterSurface+.35,cameraPosition.y);
    vec2 obsUV=observerWorld.xz+waterSun.xz*obsDepth/max(.35,waterSun.y);
    float obsA=sin(dot(obsUV,vec2(2.2,1.3))+sin(obsUV.y*.72+waterTime*.7));
    float obsB=sin(dot(obsUV,vec2(-1.9,2.7))-waterTime*.46);
    float obsC=sin(dot(obsUV,vec2(4.2,-3.6))+sin(obsUV.x*.7-waterTime*.38));float obsCaustic=pow(max(0.,1.-abs(obsA+obsB+.36*obsC)*.76),5.);
    float obsGrain=${habitat==='wood'?'sin(observerLocal.x*42.+sin(observerLocal.y*5.)*2.)*.8':habitat==='rock'?'sin(dot(observerWorld,vec3(13.1,5.9,8.5)))*sin(dot(observerWorld,vec3(-6.2,13.7,4.1)))':'sin(dot(observerWorld,vec3(11.1,7.9,8.5)))*sin(dot(observerWorld,vec3(-6.2,13.7,4.1)))'};
    float obsClear=observerClearAerial*(1.-obsUnder);
    float obsFade=(1.-obsClear)*(1.0-smoothstep(12.,36.,obsRange));
    float obsAmount=observerDetail*obsFade;
    ${habitat==='sediment'&&contact&&regionalContact?`vec2 localUV=(observerWorld.xz+vec2(20.,40.))/vec2(40.,56.);float localMask=step(0.,localUV.x)*step(localUV.x,1.)*step(0.,localUV.y)*step(localUV.y,1.);vec2 regUV=(observerWorld.xz-observerRegionalBounds.xy)/observerRegionalBounds.zw;float regionMask=step(0.,regUV.x)*step(regUV.x,1.)*step(0.,regUV.y)*step(regUV.y,1.);float contactShade=max(texture2D(observerContact,clamp(localUV,0.,1.)).r*localMask,texture2D(observerRegional,clamp(regUV,0.,1.)).r*regionMask);outgoingLight*=1.-contactShade*.62*observerDetail;`:''}
    outgoingLight*=1.+obsAmount*(.07*obsGrain+.83*obsCaustic*exp(-obsDepth*.13)*observerDaylight)*step(observerWorld.y,waterSurface);
    vec3 obsTransmission=exp(-obsDepth*vec3(.044,.019,.029)*observerDetail);
    outgoingLight=mix(outgoingLight,outgoingLight*obsTransmission,observerDetail*.75*(1.-obsClear));
    float aerialScatter=(1.-exp(-obsDepth*.105))*(1.-obsUnder)*observerDetail*(1.-obsClear);
    outgoingLight=mix(outgoingLight,mix(vec3(.012,.030,.040),vec3(.035,.19,.19),observerDaylight),aerialScatter*.88);
    float underwaterScatter=(1.-exp(-max(0.,obsRange-2.)*.047))*obsUnder*observerDetail;
    outgoingLight=mix(outgoingLight,mix(vec3(.010,.028,.035),waterColor,observerDaylight),underwaterScatter*.63);
    vec3 obsDir=obsRay/max(.001,obsRange);
    vec3 obsForward=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
    outgoingLight+=observerLamp*obsUnder*smoothstep(.84,.97,dot(obsDir,obsForward))*exp(-obsRange*.16)*vec3(.28,.31,.24);
    #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=> 'observer-optics-v14-'+habitat+'-'+!!(contact&&regionalContact);
 material.needsUpdate=true;
}
