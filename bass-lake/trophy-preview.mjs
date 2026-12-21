import {buildLegendFish} from './legend-fish-assets.mjs?v=realism-6a';
import {legendFor} from './lake-legends.mjs';
import {buildBertha} from './bertha-hero-asset.mjs?v=realism-6a';
import {buildNaturalBass} from './natural-bass-asset.mjs?v=realism-6a';
import {compactFishAsset,compactCrayfishAsset} from './compact-fish-model.mjs?v=realism-6a';
import {edible} from './weather-biology.mjs';
import {bassCondition,shapeCondition,huntingDrive} from './deepwater-realism.mjs';
// Private, opt-in population preview. Crappie uses an explicitly provisional
// recolored and reshaped bluegill derivative until the exact asset is obtainable.
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {planPopulation,habitatPosition,clearFish} from './trophy-population.mjs';
import {createMetabolism,stepMetabolism,canHunt} from './fish-metabolism.mjs';
import {createBassAwareness,stepBassAwareness} from './bass-awareness.mjs';
import {createBassMotion,stepBassMotion} from './bass-swim-motion.mjs';
import {planWolfPack,chooseAmbush,stepAmbush,stepWolfPack,yieldToLargeBass} from './bass-hunting-styles.mjs';
import {createPredator,stepPredator} from './predator-behavior.mjs';
import {stepCatfish} from './catfish-behavior.mjs';
import {stepCrappieGroup,boundTrophyStep} from './crappie-aggregation.mjs';
import {createIndividualBiology,advanceIndividualBiology,chooseHabitat} from './individual-biology.mjs';
export async function createTrophyPopulation(T,{scene,ground,blocked,waterTime,waterSurface,waterColor,waterSun,lakeOptics,getPrey=()=>[],getBottomCues=()=>[],bassOnly=false,catfishPhase=false,finalPhases=false,environmentSample=null,advancedBiology=false,getBiologyClock=()=>({hour:12,nest:{state:'idle'}}),getCaptureCounts=()=>({}),getMealEnergy=()=>({}),getFeedingPose=()=>({gape:0,flare:0,throat:0,protrusion:0,stage:'idle'}),wolfPack=false,huntingCover=[],getActivity=()=> 'normal',expandedLake=false,world=null,camera=null,phoneSafe=false,observerDetail=null}){
 const loader=new GLTFLoader(),sources=new Map();
 for(const id of (bassOnly?['largemouth-bass']:catfishPhase&&!finalPhases?['largemouth-bass','channel-catfish']:['largemouth-bass','channel-catfish','bluegill',...(phoneSafe?['black-crappie-preview']:[])])){
  const gltf=phoneSafe?compactFishAsset(T,id):await loader.loadAsync('../forage-intake/'+id+'.glb');
  const box=new T.Box3().setFromObject(gltf.scene),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  if(!(size.z>size.x&&size.z>size.y))throw Error('Unexpected body axis: '+id);
  const swim=gltf.animations.find(a=>a.name==='Swim'),idle=gltf.animations.find(a=>a.name==='Idle');
  if(!swim||!idle)throw Error('Missing fish motion clips: '+id);
  // A shared bind-pose coordinate field keeps patterns continuous across animated body segments.
  if(finalPhases){gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{
   if(!o.isMesh)return;
   const mats=Array.isArray(o.material)?o.material:[o.material];
   if(id!=='largemouth-bass'&&!mats.some(m=>/^Skin_|^Fin_/.test(m.name)))return;
   o.geometry=o.geometry.clone();const p=o.geometry.attributes.position,coords=new Float32Array(p.count*3),v=new T.Vector3();
   for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(center).divideScalar(size.z);coords.set([v.x,v.y,v.z],i*3);}
   o.geometry.setAttribute('fishBind',new T.BufferAttribute(coords,3));
  });}
  sources.set(id,{gltf,size,center,swim,idle});
 }
 const materials=new Map();
 function shade(source,crappie,trophy=false,bass=null){
  const key=source.uuid+'-'+crappie+'-'+trophy+'-'+(bass?.key??'');if(materials.has(key))return materials.get(key);
  const m=source.clone();if(phoneSafe&&!bass?.detailed){materials.set(key,m);return m}const skin=crappie&&source.name.includes('Skin_Bluegill'),fin=crappie&&source.name.includes('Fin_Bluegill');
  if(skin){m.color.setRGB(.55,.60,.49);m.roughness=.49;m.metalness=.13;}
  if(fin)m.color.setRGB(.25,.29,.22);
  const bassSkin=finalPhases&&source.name==='Skin_Bass',crappieSkin=finalPhases&&skin,finDetail=finalPhases&&/^Fin_/.test(source.name),detail=bassSkin||crappieSkin||finDetail||!!bass;
  if(bassSkin){m.roughness=bass?.stage2?1:bass?.hero?.49:.38;m.metalness=bass?.hero?0:.025;\n   // Stage V splits the jaw skin into two animated UV islands. Screen-space\n   // derivative bump can produce a false bright band across the split in\n   // WebKit at low projected resolution. Keep the original scale albedo and\n   // independent roughness, but use continuous geometric normals here.\n   if(bass?.stage5){m.bumpMap=null;m.normalMap=null;m.bumpScale=0;}\n  }
  if(bass&&source.name==='Iris_Red'){m.color.setRGB(.36,.27,.14);m.roughness=bass?.stage2?.17:.28;}
  if(bass&&source.name==='Eye'){m.roughness=.12;m.metalness=0;}
  if(bass&&finDetail){m.roughness=bass?.stage2?.67:.56;m.metalness=0;if(bass.stage3){m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;}}
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{waterTime,waterSurface,waterColor,waterSun,lakeLamp:waterTime.lamp??{value:0}});
   if(bass){shader.uniforms.bassShape=bass.shape;shader.uniforms.bassPose=bass.pose;shader.uniforms.bassFinPose=bass.finPose;shader.uniforms.bassFeedPose=bass.feedPose;shader.uniforms.bassLength={value:bass.modelLength};if(bass.stage3)shader.uniforms.bassWave=bass.wave;if(bass.stage5)shader.uniforms.berthaResp=bass.resp;if(bass.detailed){shader.uniforms.bassMark={value:bass.mark};shader.uniforms.heroBertha={value:bass.key==='detail-trophy-0'?1:0};shader.uniforms.fishDaylight=waterTime.daylight??{value:1};shader.uniforms.fishLamp=waterTime.lamp??{value:0};}}
   shader.vertexShader=(detail?'attribute vec3 fishBind; varying vec3 vFishBind;\n':'')+'varying vec3 predatorWorld; varying vec3 predatorLocal;\n'+shader.vertexShader;
   if(bass&&(bassSkin||finDetail||source.name==='Mouth'||source.name==='Gill'||source.name==='BerthaMouthInterior')){
    shader.vertexShader='uniform vec2 bassShape; uniform vec3 bassPose; uniform vec3 bassFinPose; uniform vec2 bassFeedPose; uniform float bassLength;\n'+shader.vertexShader;
    if(bass.stage3){shader.vertexShader='uniform vec4 bassWave;\nfloat berthaWave(float z){float k=clamp((.13-z)/.64,0.,1.);float amp=k*k*(.65+.35*k);return .12*bassWave.y*amp*sin(bassWave.x-4.4*k)+clamp(bassWave.w,-2.,2.)*.017*k*k;}\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>\nfloat bend=(berthaWave(fishBind.z+.002)-berthaWave(fishBind.z-.002))/.004;objectNormal=normalize(vec3(objectNormal.x,objectNormal.y,objectNormal.z-bend*objectNormal.x));`);}
    if(bass.stage5&&(bassSkin||source.name==='BerthaMouthInterior')){
      shader.vertexShader='attribute float berthaJaw; uniform vec3 berthaResp;\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
       float jawNormalAngle=berthaResp.x*berthaJaw*smoothstep(.245,.29,position.z);
       objectNormal.yz=mat2(cos(jawNormalAngle),sin(jawNormalAngle),-sin(jawNormalAngle),cos(jawNormalAngle))*objectNormal.yz;`);
    }
    shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vec3 bq=fishBind;
     ${bass?.stage3?`transformed.x+=bassLength*berthaWave(bq.z);float recoil=smoothstep(.02,.48,-bq.z);transformed.z+=bassLength*.008*recoil*recoil*abs(sin(bassWave.x))*bassWave.y;`:bass?.natural?`float tailMask=smoothstep(.04,.48,-bq.z);transformed.x+=bassLength*${bass?.stage2?'.090':bass?.hero?'.100':'.065'}*tailMask*tailMask*bassPose.z;${bass?.stage2?'transformed.z+=bassLength*.012*tailMask*tailMask*abs(bassPose.z);':''}`:''}
     float trunkU=(bq.z-.015)/.23; float trunkShape=exp(-trunkU*trunkU);
     float ventral=smoothstep(.005,.115,-bq.y);
     transformed.y-=bassLength*${bass?.hero&&bass?.stage3?'.012':bass?.detailed?'.044':'.115'}*bassShape.x*trunkShape*ventral;
     transformed.x+=transformed.x*bassShape.y*trunkShape*${bass?.hero&&bass?.stage3?'.10':bass?.detailed?'.72':'1.'};
     ${bass?.detailed&&!bass?.stage5?`// A long, compressed bass profile with a broad lower jaw, not a rounded panfish body.
     float headMask=smoothstep(.23,.43,bq.z);float lowerJaw=headMask*(1.-smoothstep(-.075,.005,bq.y));
     transformed.z+=bassLength*${bass?.hero?'.005':'.024'}*lowerJaw;
     transformed.y-=bassLength*${bass?.hero?'.004':'.014'}*lowerJaw;`:''}
     ${bass?.stage5&&(bassSkin||source.name==='BerthaMouthInterior')?`float hinge=smoothstep(.245,.29,position.z);float angle=berthaResp.x*berthaJaw*hinge;vec2 jawPivot=position.yz-vec2(-.071,.252);transformed.y+=jawPivot.x*(cos(angle)-1.)-jawPivot.y*sin(angle);transformed.z+=jawPivot.x*sin(angle)+jawPivot.y*(cos(angle)-1.);float gillMask=exp(-pow((position.z-.270)/.044,2.))*smoothstep(.04,.095,abs(position.x));transformed.x+=sign(position.x)*.009*berthaResp.y*gillMask;float throatMask=exp(-pow((position.z-.295)/.068,2.))*smoothstep(.025,.095,-position.y);transformed.y-=.009*berthaResp.z*throatMask;`:bass?.stage5?'':`float jaw=smoothstep(.29,.46,bq.z)*(1.0-smoothstep(-.055,.035,bq.y));
     float throat=exp(-pow((bq.z-.30)*8.0,2.0))*exp(-pow((bq.y+.06)*8.0,2.0));
     float operculum=exp(-pow((bq.z-.30)*12.0,2.0))*smoothstep(.025,.08,abs(bq.x));
     transformed.y-=bassLength*(.105*bassPose.x*jaw+.045*bassFeedPose.x*throat);
     transformed.x+=sign(bq.x)*bassLength*.018*bassPose.y*operculum;
     transformed.z+=bassLength*.035*bassFeedPose.y*smoothstep(.32,.49,bq.z);
     ${source.name==='Mouth'?'transformed.y+=(bq.y+.045)*bassLength*1.6*bassPose.x;':''}`}
     ${finDetail?`float pectoral=${bass?.stage3?'uv.y*uv.y*':''}smoothstep(.025,.075,abs(bq.x))*smoothstep(-.17,-.07,bq.z)*(1.0-smoothstep(.17,.25,bq.z))*(1.0-smoothstep(-.035,.025,bq.y)); float caudal=(1.0-smoothstep(-.39,-.25,bq.z))${bass?.stage3?'*uv.y':''}; transformed.x+=bassLength*(.009*bassPose.z*caudal+sign(bq.x)*pectoral*(.013*bassFinPose.x+.015*bassFinPose.y)); transformed.y-=bassLength*pectoral*.009*bassFinPose.x; transformed.z+=bassLength*pectoral*.013*bassFinPose.y;`:''}
     ${bass?.stage3&&finDetail&&['pectoral','pelvic'].includes(source.userData?.kind)?`float finTip=uv.y*uv.y;float fbeat=sin(bassWave.z+${source.userData.kind==='pelvic'?'1.2':'0.'}+sign(bq.x)*.8);transformed.x+=sign(bq.x)*bassLength*.014*finTip*fbeat;transformed.y-=bassLength*.009*finTip*fbeat;transformed.z+=bassLength*.010*finTip*cos(bassWave.z);`:''}`);
   }
   shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
    predatorWorld=(modelMatrix*vec4(transformed,1.0)).xyz;predatorLocal=position;${detail?'vFishBind=fishBind;':''}`);
   shader.fragmentShader=(bass?.detailed?'uniform vec3 bassMark;uniform float heroBertha,fishDaylight,fishLamp;\n':'')+(detail?'varying vec3 vFishBind;\n':'')+'varying vec3 predatorWorld; varying vec3 predatorLocal;\n'+(bass?.detailed?'uniform float waterSurface,waterTime; uniform vec3 waterColor,waterSun;\n':lakeOptics)+shader.fragmentShader;
   if(skin&&!crappieSkin)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 c=predatorLocal*vec3(210.0,155.0,145.0);
    float field=sin(c.x+sin(c.z*.83))*cos(c.y+sin(c.z*.58))+.66*sin(c.z*.71+c.y*.53)+.3*cos(c.z*2.0+c.x);
    float blotch=smoothstep(.28,.8,field);
    float back=smoothstep(.015,.07,predatorLocal.y);
    diffuseColor.rgb=mix(vec3(.52,.57,.47),vec3(.047,.065,.038),blotch*(.70+.23*back));
    diffuseColor.rgb*=1.0-.25*back;`);
   if((bassSkin||crappieSkin)&&!bass?.stage2)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 q=vFishBind;
    float dorsal=smoothstep(-.015,.10,q.y),belly=1.0-smoothstep(-.12,-.035,q.y);
    float noise=sin(q.z*49.0+sin(q.y*71.0))*cos(q.y*87.0+q.z*11.0)+.40*cos(q.z*113.0-q.y*51.0);
    float mask=smoothstep(.12,.69,noise);
    ${crappieSkin?`vec2 st=vec2(q.z*98.0,q.y*91.0);st.x+=mod(floor(st.y),2.0)*.5;
    vec2 cell=fract(st)-vec2(.5,.28);
    float edge=1.0-smoothstep(.025,.085,abs(length(cell*vec2(1.0,.88))-.40));
    // Attenuate high-frequency scales as their projected size falls below a pixel.
    float detailFade=1.0-smoothstep(.45,1.1,max(length(dFdx(st)),length(dFdy(st))));`:''}
    ${bassSkin?`// 60-70 approximate lateral scales over the scaled body; no scales on the head.
    float trunk=(1.0-smoothstep(.26,.35,q.z))*smoothstep(-.42,-.35,q.z);
    float band=(1.0-smoothstep(.015,.045,abs(q.y-.005-.012*sin(q.z*17.0)-.006*sin(q.z*47.0))))*trunk;
    float marks=smoothstep(-.64,.63,sin(q.z*50.0+sin(q.y*47.0)*1.15${bass?.detailed?'+bassMark.x':''})+.38*cos(q.z*94.0+q.y*70.${bass?.detailed?'+bassMark.x*1.7':''}));
    vec3 pigment=mix(vec3(.38,.43,.24),vec3(.10,.16,.07),dorsal);
    pigment=mix(pigment,vec3(.73,.72,.57),belly*.94);
    pigment=mix(pigment,vec3(.043,.075,.035),band*(.48+.32*marks));
    pigment*=1.-.13*mask*(1.-belly)*smoothstep(.01,.06,q.y);
    pigment*=1.0-.22*mask*dorsal;
    ${bass?.detailed?'pigment*=mix(vec3(bassMark.y,bassMark.y*.98,bassMark.y*.90),vec3(1.+bassMark.z*.18,1.+bassMark.z*.12,1.),belly);':''}
    vec2 scales=vec2(q.z*89.0,q.y*106.0);scales.x+=.5*mod(floor(scales.y),2.0);
    vec2 sc=fract(scales)-vec2(.48,.50);
    float arc=abs(length(vec2(sc.x+.15,sc.y*.76))-.44);
    float rim=(1.0-smoothstep(.025,.095,arc))*smoothstep(-.22,.04,sc.x);
    float sf=1.0-smoothstep(.38,1.05,max(length(dFdx(scales)),length(dFdy(scales))));
    pigment*=1.0+trunk*sf*(.24*rim-.075);
    ${bass?.detailed?`// Lateral-line sensory pores are separate from the irregular pigmented flank stripe.
    float flank=smoothstep(.025,.075,abs(q.x));
    float lineY=.018+.025*smoothstep(-.40,.22,q.z)-.008*sin(q.z*12.);
    float lineDist=abs(q.y-lineY);
    float pore=1.-smoothstep(.075,.22,abs(fract(q.z*82.+.37)-.5));
    float poreAA=1.-smoothstep(.45,1.4,fwidth(q.z*82.));
    float lineAA=max(.001,fwidth(q.y));
    float lateral=(1.-smoothstep(.0014,.0035+lineAA,lineDist))*trunk*flank;
    pigment=mix(pigment,vec3(.075,.10,.046),lateral*(.26+.48*pore*poreAA)*heroBertha);
    float scaleFleck=fract(sin(dot(floor(scales),vec2(12.9898,78.233)))*43758.5453);
    pigment*=1.+heroBertha*trunk*sf*(.105*(scaleFleck-.5)+.095*rim);
    float freckle=smoothstep(.76,.96,sin(q.z*191.+sin(q.y*82.))*cos(q.y*133.-q.z*17.));
    pigment*=1.-heroBertha*freckle*.13*(1.-belly)*trunk;
    float cheek=exp(-pow((q.z-.335)/.085,2.)-pow((q.y+.016)/.075,2.));
    pigment=mix(pigment,vec3(.49,.51,.32),heroBertha*cheek*flank*.25);float opercular=exp(-pow((q.z-(.255-.020*sin(q.y*24.)))/.016,2.))*flank;float headMottle=(1.-trunk)*flank*(.5+.5*sin(q.z*119.+sin(q.y*71.))*cos(q.y*91.));pigment*=1.-heroBertha*(.15*opercular+.08*headMottle);
    `:''}
    diffuseColor.rgb=mix(diffuseColor.rgb,pigment,${bass?.detailed?'.94':'.82'});`:`vec3 pigment=mix(vec3(.53,.59,.51),vec3(.22,.30,.23),dorsal);
    pigment=mix(pigment,vec3(.65,.67,.54),belly*.7);
    pigment=mix(pigment,vec3(.04,.055,.034),mask*.83);
    diffuseColor.rgb=mix(diffuseColor.rgb,pigment,.91);
    diffuseColor.rgb*=1.0+detailFade*(edge*.16-.055);`}
   `);
   if(bassSkin&&bass?.stage2)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    // Preserve the mapped skin's pigment, but resolve individual overlapping
    // scale edges at the actual screen-space footprint of the hero fish.
    vec3 q=vFishBind;
    float trunk=(1.-smoothstep(.255,.34,q.z))*smoothstep(-.43,-.34,q.z);
    vec2 grid=vec2(q.z*89.,q.y*106.);
    vec2 cell=grid;cell.x+=.5*mod(floor(cell.y),2.);
    vec2 p=fract(cell)-vec2(.48,.50);
    float arc=abs(length(vec2(p.x+.15,p.y*.76))-.44);
    float aa=clamp(fwidth(arc)*.65,.018,.12);
    float edge=(1.-smoothstep(.025,.085+aa,arc))*smoothstep(-.22,.04,p.x);
    float res=1.-smoothstep(.46,1.2,max(length(dFdx(grid)),length(dFdy(grid))));
    float plate=1.-smoothstep(.32,.50,length(vec2(p.x+.05,p.y*.85)));
    float variation=fract(sin(dot(floor(cell),vec2(12.9898,78.233)))*43758.5453)-.5;
    diffuseColor.rgb*=1.+trunk*res*(.035*variation+.015*plate);
    `);
   if(bassSkin&&bass?.stage3)shader.fragmentShader=shader.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n    roughnessFactor=clamp(roughnessFactor*(1.-.07*trunk*res*plate+.05*trunk*res*edge),.27,.80);`);
   if(bassSkin&&trophy&&!bass?.stage2)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 sUV=vec2(vFishBind.z*89.0,vFishBind.y*106.0);
    vec2 stUV=sUV;stUV.x+=.5*mod(floor(stUV.y),2.0);
    vec2 sc2=fract(stUV)-vec2(.48,.50);
    float rib=(1.0-smoothstep(.03,.12,abs(length(vec2(sc2.x+.15,sc2.y*.76))-.44)))*smoothstep(-.22,.04,sc2.x);
    float fade=1.0-smoothstep(.36,1.05,max(length(dFdx(sUV)),length(dFdy(sUV))));
    float bump=rib*fade*(1.0-smoothstep(.26,.35,vFishBind.z))*smoothstep(-.42,-.35,vFishBind.z)*${bass?.detailed?'mix(.00024,.00030,heroBertha)':'.00024'};
    vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
    vec3 rx=cross(sy,normal),ry=cross(normal,sx);
    float determinant=dot(sx,rx);
    if(abs(determinant)>1e-10)normal=normalize(abs(determinant)*normal-sign(determinant)*(dFdx(bump)*rx+dFdy(bump)*ry));
    `);
   if(finDetail&&!bass?.stage2)shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 fq=vFishBind;
    float tailFin=1.0-smoothstep(-.36,-.27,fq.z);
    float rays=mix(fq.z*166.0+fq.y*20.0,atan(fq.y,fq.z+.33)*16.0,tailFin);
    float ray=1.0-smoothstep(.10,.43,abs(fract(rays/6.283)-.5));
    float clarity=1.0-smoothstep(.35,1.0,fwidth(rays)/6.283);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.35,.20),.40);
    diffuseColor.rgb*=.80+.40*ray*clarity;
   `);
   if(bass?.stage2&&finDetail){
    shader.vertexShader='varying vec2 berthaFinUV;\n'+shader.vertexShader;
    shader.vertexShader=shader.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n berthaFinUV=uv;');
    shader.fragmentShader='varying vec2 berthaFinUV;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 finUV=berthaFinUV;float r=finUV.x*${bass?.stage3?Number(source.userData?.rays??18).toFixed(1):'18.'}+.3*sin(finUV.y*3.);
      float ray=1.-smoothstep(.07,.26,abs(fract(r)-.5));
      float aa=1.-smoothstep(.35,1.,fwidth(r));
      float fiber=.5+.5*sin(finUV.x*115.+sin(finUV.y*18.));
      diffuseColor.rgb*=.90+.14*ray*aa+.035*fiber;
      ${bass?.stage3?`diffuseColor.rgb*=1.+.09*finUV.y*ray;`:''}
    `);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`float finBack=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);outgoingLight+=diffuseColor.rgb*finBack*${bass?.stage3?'.22':'.12'}*fishDaylight;
    #include <opaque_fragment>`);
   }
   if(bass?.stage2&&source.name==='Iris_Red')shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 ir=predatorLocal.xy/${Number(source.userData?.irisRadius??.016).toFixed(4)};float a=atan(ir.y,ir.x),r=length(ir);
      float fibers=.5+.24*sin(a*51.+r*14.)+.16*sin(a*83.-r*11.);
      diffuseColor.rgb=mix(vec3(.14,.085,.035),vec3(.45,.29,.105),fibers*smoothstep(.30,.72,r))*(1.-.62*smoothstep(.78,1.,r));
    `);
   if(bassSkin&&bass?.stage3)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`vec3 berthaV=normalize(vViewPosition);float rimView=pow(1.-abs(dot(normal,berthaV)),3.);float wetHighlight=pow(max(0.,dot(normal,normalize(berthaV+vec3(.05,.86,.42)))),24.);outgoingLight+=vec3(.15,.19,.17)*(wetHighlight*.10+rimView*.026)*fishDaylight;\n#include <opaque_fragment>`);
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',bass?.detailed?`float depth=max(0.,waterSurface-predatorWorld.y);float range=length(predatorWorld-cameraPosition);vec2 lightUV=predatorWorld.xz+waterSun.xz*depth/max(.35,waterSun.y);float ripple=pow(max(0.,1.-abs(sin(dot(lightUV,vec2(2.2,1.4))+waterTime*.65)+sin(dot(lightUV,vec2(-2.1,2.7))-waterTime*.48))*.65),4.);outgoingLight*=exp(-depth*vec3(.028,.013,.019)-range*vec3(.045,.024,.030))*(1.+.30*ripple*exp(-depth*.13)*fishDaylight);outgoingLight+=diffuseColor.rgb*(.009+.035*fishDaylight);outgoingLight=mix(outgoingLight,waterColor*(.10+.25*fishDaylight),(1.-exp(-max(0.,range-1.2)*.030))*.35);vec3 beamRay=normalize(predatorWorld-cameraPosition);vec3 beamForward=-vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);outgoingLight+=diffuseColor.rgb*fishLamp*smoothstep(.80,.95,dot(beamRay,beamForward))*exp(-length(predatorWorld-cameraPosition)*.13)*${bass?.stage2?'.68':'1.55'};\n#include <opaque_fragment>`:`
    float depth=max(0.0,waterSurface-predatorWorld.y);
    outgoingLight*=exp(-depth*vec3(.08,.035,.047))*(.96+lakeFocus(predatorWorld)*.48*exp(-depth*.24));
    outgoingLight=lakeTransport(outgoingLight/(vec3(1.0)+outgoingLight*.25),predatorWorld);
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=> 'trophy-optics-v21-'+!!bass?.stage5+'-'+!!bass?.stage3+'-'+(source.userData?.rays??0)+'-'+!!bass?.stage2+'-'+!!bass?.hero+'-'+!!bass?.natural+'-'+!!bass?.detailed+'-'+!!bass+'-'+source.name+'-'+skin+'-'+fin+'-'+bassSkin+'-'+crappieSkin+'-'+finDetail+'-'+trophy;materials.set(key,m);return m;
 }
 const animals=[];
 const pack=wolfPack?planWolfPack(ground,(r,p)=>clearFish(r,p,ground,blocked,waterSurface.value-.6)):null;
 let packIndex=pack?(pack.start+1)%pack.route.length:0;
 for(const r of [...planPopulation(ground,blocked,expandedLake,world),...(pack?.members??[])].filter(r=>bassOnly?r.species==='largemouth-bass':catfishPhase&&!finalPhases?r.species!=='black-crappie-preview':true)){
  const crappie=r.species==='black-crappie-preview',legendHero=!!legendFor(r.key)&&['channel-catfish','black-crappie-preview'].includes(r.species)&&new URLSearchParams(location.search).get('legacyLegends')!=='1';let source=sources.get(crappie&&phoneSafe?'black-crappie-preview':crappie?'bluegill':r.species);if(legendHero){const gltf=buildLegendFish(T,r.species),box=new T.Box3().setFromObject(gltf.scene);source={gltf,size:box.getSize(new T.Vector3()),center:box.getCenter(new T.Vector3()),swim:gltf.animations[0],idle:gltf.animations[1]};}const model=source.gltf.scene.clone(true);
  model.position.sub(source.center);
  const bass=finalPhases&&r.species==='largemouth-bass'?{key:r.key,modelLength:source.size.z,shape:{value:new T.Vector2()},pose:{value:new T.Vector3()},finPose:{value:new T.Vector3()},feedPose:{value:new T.Vector2()},wave:{value:new T.Vector4()},resp:{value:new T.Vector3()}}:null;
  model.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>shade(m,crappie&&!legendHero,r.id==='trophy'&&finalPhases,bass)):shade(o.material,crappie&&!legendHero,r.id==='trophy'&&finalPhases,bass)});
  const body=new T.Group(),actor=new T.Group(),scale=r.length/source.size.z;
  body.scale.set(scale*(legendHero?1:crappie?(legendFor(r.key)?.key==='crappie-0-0'?.96:.82):r.body),scale*(legendHero?1:crappie?1.08:r.body),scale);
  if(legendHero){const seed=Array.from(r.key).reduce((h,ch)=>(h*31+ch.charCodeAt(0))>>>0,7);const tint=.94+(seed%17)/100;model.traverse(o=>{if(o.isMesh&&o.material?.name?.startsWith('LegendSkin')){const original=o.material;o.material=original.clone();o.material.onBeforeCompile=original.onBeforeCompile;o.material.customProgramCacheKey=original.customProgramCacheKey;o.material.color.multiplyScalar(tint);}});}body.add(model);actor.add(body);actor.name=r.key;scene.add(actor);
  const mixer=new T.AnimationMixer(model),swim=mixer.clipAction(source.swim),idle=mixer.clipAction(source.idle);
  swim.play();idle.play();swim.setEffectiveWeight(.72);idle.setEffectiveWeight(.28);
  swim.time=source.swim.duration*((animals.length*.271)%1);idle.time=source.idle.duration*((animals.length*.37)%1);
  const base=r.position??habitatPosition(r,0,ground),ambush=wolfPack&&['adult','large','trophy'].includes(r.id)?chooseAmbush(r,base,huntingCover,ground,(x,y,z)=>clearFish(r,{x,y,z},ground,blocked,waterSurface.value-.6)):null;
  const start=ambush??base,state=crappie?null:createPredator(r.species,start,r.length);
  const route=r.id==='wolf'?pack.route:Array.from({length:12},(_,i)=>habitatPosition(r,i/12,ground));
  // Small fish cruise their cover from the start; mature bass retain ambush holds.
  if((bassOnly||catfishPhase||finalPhases)&&state&&['fingerling','juvenile','subadult','trophy'].includes(r.id)){state.mode=ambush?'hold':'patrol';state.visits=1;}
  const a={r,actor,body,model,mixer,swim,idle,bass,ambush,feedingStage:'idle',phase:0,state,route,travel:0,position:start,velocity:{x:0,y:0,z:0},homePosition:start};
  if(advancedBiology){
   const sex=r.sex??(r.key==='adult-0'?'male':r.key==='adult-1'?'female':'unknown');
   a.bio=createIndividualBiology({key:r.key,species:r.species,length:r.length,sex,home:start});
   a.lastCaptureCount=0;a.decision=null;a.bioClock=0;
   if(sex==='male'&&r.species==='largemouth-bass')a.nestSite=route.map(q=>({x:q.x,y:ground(q.x,q.z)+.38,z:q.z})).find(q=>clearFish(r,q,ground,blocked,waterSurface.value-.6))??null;
  }
  actor.position.set(start.x,start.y,start.z);
  const q=route[1];actor.rotation.order='YXZ';actor.rotation.y=r.heading??Math.atan2(q.x-start.x,q.z-start.z);
  if(bass){a.trait=bassCondition(r);a.bass.shape.value.set(a.trait.belly,a.trait.width);a.motion=createBassMotion({yaw:actor.rotation.y,phase:r.phase,length:r.length});a.awareness=createBassAwareness(r.phase);a.metabolism=createMetabolism(r.length,r.phase);}
  animals.push(a);
 }
 if(!animals.some(a=>a.r.id==='trophy'))throw Error('No safe trophy territory');
 let ticks=0,elapsedTime=0,featuredEnabled=false,featuredStatus='off',featuredPromise=null,featuredSource=null,berthaSource=null,featuredLimit=2,visibleDetail=new Set();
 function prepareFeatured(gltf,natural){const box=new T.Box3().setFromObject(gltf.scene),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),swim=gltf.animations.find(a=>a.name==='Swim'),idle=gltf.animations.find(a=>a.name==='Idle');if(!swim||!idle||size.z<=0)throw Error('Missing bass model clips');gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(!o.isMesh)return;o.geometry=o.geometry.clone();const p=o.geometry.attributes.position,coords=new Float32Array(p.count*3),v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).sub(center).divideScalar(size.z);coords.set([v.x,v.y,v.z],i*3)}o.geometry.setAttribute('fishBind',new T.BufferAttribute(coords,3));});return {gltf,size,center,swim,idle,natural,stages:gltf.scene.userData.anatomyStages??{}};}
 function setFeaturedDetail(enabled,limit=2){featuredEnabled=!!enabled;featuredLimit=Math.max(1,Math.min(3,limit));if(!enabled){visibleDetail.clear();for(const a of animals){if(a.detailBody)a.detailBody.visible=false;a.body.visible=true}return Promise.resolve(featuredStatus)}if(!phoneSafe||!observerDetail)return Promise.resolve('full-detail');if(featuredPromise)return featuredPromise;featuredStatus='loading';featuredPromise=(async()=>{try{const natural=new URLSearchParams(location.search).get('legacyBass')!=='1';const gltf=natural?buildNaturalBass(T):await loader.loadAsync('../forage-intake/largemouth-bass.glb');featuredSource=prepareFeatured(gltf,natural);if(natural&&new URLSearchParams(location.search).get('berthaLegacy')!=='1')berthaSource=prepareFeatured(buildBertha(T,{stage2:new URLSearchParams(location.search).get('berthaStage1')!=='1',stage3:new URLSearchParams(location.search).get('berthaStage2')!=='1'&&new URLSearchParams(location.search).get('berthaStage1')!=='1',stage4:!['berthaStage1','berthaStage2','berthaStage3'].some(k=>new URLSearchParams(location.search).get(k)==='1'),stage5:!['berthaStage1','berthaStage2','berthaStage3','berthaStage4'].some(k=>new URLSearchParams(location.search).get(k)==='1')}),true);featuredStatus='ready';return featuredStatus}catch(e){featuredStatus='unavailable';console.warn('Detailed bass unavailable; compact fish retained',String(e));return featuredStatus}})();return featuredPromise;}
 function installDetail(a){if(a.detailBody||!featuredSource)return;const hero=a.r.key==='trophy-0'&&!!berthaSource;const {gltf,size,center,swim,idle,natural,stages}=hero?berthaSource:featuredSource,model=gltf.scene.clone(true);model.position.sub(center);const bass={...a.bass,key:'detail-'+a.r.key,modelLength:size.z,detailed:true,natural,hero,stage5:!!stages.stage5,stage2:!!stages.stage2,stage3:!!stages.stage3,mark:new T.Vector3(a.r.key==='trophy-0'?1.3:a.r.key==='large-0'?3.6:a.r.phase*1.7,a.r.key==='large-0'?.81:a.r.key==='trophy-0'?1.07:.92+.12*Math.sin(a.r.phase+1),a.r.key==='trophy-0'?1:.25)};model.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(m=>shade(m,false,a.r.id==='trophy',bass)):shade(o.material,false,a.r.id==='trophy',bass)});
 const group=new T.Group(),scale=a.r.length/size.z;const named=a.r.key==='trophy-0'||a.r.key==='large-0';const breadth=a.r.key==='trophy-0'?(hero?(new URLSearchParams(location.search).get('berthaStage2')==='1'?1.13:1.02):1.29):a.r.key==='large-0'?1.13:a.r.id==='wolf'?.91:1;const height=a.r.key==='trophy-0'?.94:a.r.key==='large-0'?.85:a.r.id==='wolf'?.70:.77;group.scale.set(scale*breadth,scale*(natural?(a.r.key==='trophy-0'?(hero?(new URLSearchParams(location.search).get('berthaStage2')==='1'?.99:.95):1.08):a.r.key==='large-0'?.89:.79):height),scale);group.name='Detailed '+(named?a.trait.name:a.r.key);group.add(model);group.visible=false;a.actor.add(group);const mixer=new T.AnimationMixer(model),s=mixer.clipAction(swim),i=mixer.clipAction(idle);s.play();i.play();Object.assign(a,{detailBody:group,detailMixer:mixer,detailSwim:s,detailIdle:i})}
 function selectDetail(){visibleDetail.clear();if(!featuredEnabled||!featuredSource||!camera||camera.position.y>8)return;const eligible=animals.filter(a=>a.bass&&a.r.length>=.23).map(a=>({a,d:Math.hypot(a.position.x-camera.position.x,a.position.y-camera.position.y,a.position.z-camera.position.z),named:a.r.key==='trophy-0'||a.r.key==='large-0'})).filter(q=>q.d<(q.named?8:4.5)).sort((a,b)=>(a.d-(a.named?2:0))-(b.d-(b.named?2:0)));for(const q of eligible.slice(0,featuredLimit)){installDetail(q.a);visibleDetail.add(q.a.r.key)}}
 function update(dt){
  const delta=Math.min(.1,Math.max(0,dt));ticks++;elapsedTime+=delta;if(ticks%4===1)selectDetail();
  const prey=[...getPrey(),...animals.filter(a=>!legendFor(a.r.key)&&['largemouth-bass','black-crappie-preview'].includes(a.r.species)).map(a=>({id:a.r.key,key:a.r.key,species:a.r.species,length:a.r.length,...a.position,velocity:a.state?.velocity??a.velocity}))],cues=(catfishPhase||finalPhases)?getBottomCues():[];
  const clock=advancedBiology?getBiologyClock():null,captureCounts=advancedBiology?getCaptureCounts():{},mealEnergy=getMealEnergy();
  const threats=advancedBiology?animals.filter(a=>a.r.species==='largemouth-bass').map(a=>({...a.position,length:a.r.length,key:a.r.key})):[];
  const schools=new Map();
  if(finalPhases)for(const school of [0,1]){
   const group=animals.filter(a=>a.r.school===school),byKey=new Map(group.map(a=>[a.r.key,a]));
   for(const f of stepCrappieGroup(group.map(a=>({key:a.r.key,length:a.r.length,phase:a.r.phase,position:a.position,home:a.homePosition,velocity:a.velocity})),delta,{time:elapsedTime,predators:threats,wet:(key,x,y,z)=>clearFish(byKey.get(key).r,{x,y,z},ground,blocked,waterSurface.value-.6)}))schools.set(f.key,f);
  }
  const sensed=new Map();
  const visible=(a,b)=>{const d=Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z),n=Math.max(1,Math.ceil(d/.10));for(let i=1;i<=n;i++){const k=i/n,x=a.x+(b.x-a.x)*k,y=a.y+(b.y-a.y)*k,z=a.z+(b.z-a.z)*k;if(y<=ground(x,z)+.08||blocked(x,y,z))return false}return true};
  for(const a of animals){if(!a.awareness)continue;
   const sampled=environmentSample?.(a.position.x,a.position.y,a.position.z),env=sampled?{...sampled,hour:clock?.hour??12}:undefined;
   a.metabolism=stepMetabolism(a.metabolism,delta,{mealLedger:mealEnergy[a.r.key]??0,tempC:env?.tempC??22,oxygen:env?.oxygenMgL??6,speed:Math.hypot(a.state.velocity.x,a.state.velocity.y,a.state.velocity.z),elapsedDays:clock?.elapsedDays??0});
   a.awareness=stepBassAwareness(a.awareness,delta,{position:a.position,yaw:a.actor.rotation.y,length:a.r.length},prey.filter(q=>q.id!==a.r.key&&edible(a.r.length,q)),{clear:visible,light:env?Math.min(1,env.relativeLight*5):.6,clarity:.65,captures:captureCounts[a.r.key]??0,hunger:huntingDrive(a.metabolism,getActivity(),a.trait,env??{}).hunger,activity:getActivity()});
   a.drive=huntingDrive(a.metabolism,getActivity(),a.trait,env??{});
   const q=a.drive.allowed&&a.awareness.stage==='pursue'?prey.find(q=>q.id===a.awareness.targetId):null;
   sensed.set(a.r.key,q?[q]:[]);
  }
  const packMoves=new Map();
  if(pack){const step=stepWolfPack(animals.filter(a=>a.r.id==='wolf').map(a=>({key:a.r.key,length:a.r.length,position:a.position,velocity:a.state.velocity,mode:a.state.mode,drive:a.drive?.drive??1,huntAllowed:a.drive?.allowed??true})),pack.route,packIndex,delta,{wet:(f,x,y,z)=>clearFish(pack.members.find(r=>r.key===f.key),{x,y,z},ground,blocked,waterSurface.value-.6),prey,time:elapsedTime,preyFor:key=>sensed.get(key)??prey,feeding:key=>getFeedingPose(key).stage!=='idle'});packIndex=step.index;for(const f of step.members)packMoves.set(f.key,f)}
  const dominant=animals.find(a=>a.r.id==='trophy');
  for(const a of animals){
   const old=a.position,r=a.r,wet=(x,y,z)=>clearFish(r,{x,y,z},ground,blocked,waterSurface.value-.6);
   let target,velocity,mode;
   const huntPrey=(sensed.get(r.key)??prey).filter(q=>q.id!==r.key&&edible(r.length,q));
   const env=advancedBiology&&environmentSample?environmentSample(old.x,old.y,old.z):null;
   if(r.id==='trophy'&&a.ambush&&a.state&&getFeedingPose(r.key).stage==='idle'){
    a.relocateClock=(a.relocateClock??0)+delta;
    // Switch to another reachable ambush location periodically, never teleport.
    if(a.relocateClock>(a.bio?.hunger>.55?18:75)&&a.state.mode==='hold'){
     a.relocateClock=0;
     const nearby=huntingCover.filter(q=>Math.hypot(q.x-old.x,q.z-old.z)>1.3&&Math.hypot(q.x-old.x,q.z-old.z)<7);
     const ranked=nearby.map(q=>({q,score:huntPrey.reduce((s,p)=>s+Math.max(0,1-Math.hypot(p.x-q.x,p.z-q.z)/4),0)})).sort((a,b)=>b.score-a.score); const home=chooseAmbush({...r,x:old.x,z:old.z,radius:6},old,ranked.slice(0,5).map(v=>v.q),ground,wet);
     if(home.coverKind!=='open-water-fallback'&&Math.hypot(home.x-old.x,home.z-old.z)>.9){a.ambush=home;a.state={...a.state,mode:'recover',elapsed:0};}
    }
   }
   if(a.bio&&env){const n=captureCounts[r.key]??0;const meal=mealEnergy[r.key]??0,gain=Math.max(0,meal-(a.lastMealEnergy??0));a.lastMealEnergy=meal;a.lastCaptureCount=n;a.bio=advanceIndividualBiology(a.bio,delta,{position:old,env,hour:clock.hour,foodGain:gain,nestStage:clock.nest.state,nestSite:a.nestSite,threats});}
   if(r.id==='wolf'&&packMoves.has(r.key)){
    const f=packMoves.get(r.key);target=f.position;velocity=f.velocity;mode=f.mode;a.state={...a.state,position:target,velocity,mode,clock:a.state.clock+delta};a.huntTarget=f.preyId;
   }else if(a.ambush&&a.state&&(!a.bio||!['seek-oxygen','shelter','nest-building','nest-spawning','nest-guarding','conserve'].includes(a.bio.mode))){
    a.state=stepAmbush(a.state,delta,{wet,home:a.ambush,prey:huntPrey,feeding:getFeedingPose(r.key).stage!=='idle',drive:a.drive?.drive??1});target=a.state.position;velocity=a.state.velocity;mode=a.state.mode;
   }else if(a.state){
    // Trophy stays in its private territory; no camera-driven movement and
    // no food removal. Other adults may approach the nearby live baitfish.
    const localPrey=huntPrey;
    const prior=a.state;
    const special=a.bio&&['seek-oxygen','shelter','nest-building','nest-spawning','nest-guarding','conserve'].includes(a.bio.mode);
    if(special&&r.species==='largemouth-bass'){
     a.bioClock+=delta;
     if(!a.decision||a.bioClock>=.8){
      a.bioClock=0;
      const range=r.id==='trophy'?r.radius+.35:r.length<.18?1.6:2.4;
      const candidate=[old,...a.route,...[.35,.75,1.15].map(dy=>({...old,y:old.y+dy}))];
      if(a.bio.nest)candidate.unshift(a.bio.nest);
      const cover=(x,y,z)=>{let nearby=0;for(const [dx,dz] of [[.32,0],[-.32,0],[0,.32],[0,-.32],[.6,0],[-.6,0],[0,.6],[0,-.6]])if(blocked(x+dx,y,z+dz))nearby++;return nearby/8;};
      const options=a.bio.nest?[a.bio.nest,old]:candidate;
      a.decision=chooseHabitat({...a.bio,position:old},options,{sample:environmentSample,wet,cover,prey,threats:threats.filter(t=>t.key!==r.key),hour:clock.hour,territory:range,roaming:!a.bio.nest});
      if(a.bio.nest&&a.decision&&wet(a.bio.nest.x,a.bio.nest.y,a.bio.nest.z))a.decision.target=a.bio.nest;
     }
     const q=a.decision?.target??old,dx=q.x-old.x,dy=q.y-old.y,dz=q.z-old.z,d=Math.hypot(dx,dy,dz);
     const speed=a.bio.mode==='conserve'?.08:a.bio.mode==='shelter'?.28:.20,ratio=d>1e-8?Math.min(1,speed*delta/d):0;
     const next={x:old.x+dx*ratio,y:old.y+dy*ratio,z:old.z+dz*ratio};
     const safe=[.25,.5,.75,1].every(t=>wet(old.x+(next.x-old.x)*t,old.y+(next.y-old.y)*t,old.z+(next.z-old.z)*t));
     a.state={...prior,clock:prior.clock+delta,mode:a.bio.mode,position:safe?next:old,velocity:safe&&delta>0?{x:(next.x-old.x)/delta,y:(next.y-old.y)/delta,z:(next.z-old.z)/delta}:{x:0,y:0,z:0}};
    }else{
     if(prior.mode.startsWith('nest-')||['seek-oxygen','shelter','conserve'].includes(prior.mode))a.state={...prior,mode:'recover',elapsed:0};

    a.state=(catfishPhase||finalPhases)&&r.species==='channel-catfish'?stepCatfish(a.state,delta,{wet,ground,patrol:a.route,cues,tempC:env?.tempC??24,light:environmentSample?Math.min(1,environmentSample(old.x,old.y,old.z).relativeLight*5):.65}):stepPredator(a.state,delta,{wet,ground,patrol:a.route,prey:localPrey,strikeFraction:environmentSample?.42:.7,drive:a.drive?.drive??1,feeding:getFeedingPose(r.key).stage!=='idle'});
    }
    if(finalPhases&&r.id==='trophy'&&!a.ambush)a.state=boundTrophyStep(prior,a.state,{x:r.x,z:r.z},r.radius+.65);
    target=a.state.position;velocity=a.state.velocity;mode=a.state.mode;
   }else if(finalPhases){
    const f=schools.get(r.key);target=f.position;velocity=f.velocity;a.velocity=velocity;mode='suspend';
   }else{
    const next=a.phase+delta/r.period;
    const safe=Array.from({length:4},(_,i)=>habitatPosition(r,a.phase+(next-a.phase)*(i+1)/4,ground)).every(p=>wet(p.x,p.y,p.z));
    if(safe)a.phase=next;
    target=habitatPosition(r,a.phase,ground);velocity={x:(target.x-old.x)/Math.max(delta,.001),y:(target.y-old.y)/Math.max(delta,.001),z:(target.z-old.z)/Math.max(delta,.001)};mode='suspend';
   }
   if(dominant&&a!==dominant&&r.species==='largemouth-bass'&&a.state&&getFeedingPose(r.key).stage==='idle'&&a.bio?.mode!=='seek-oxygen'&&!a.bio?.nest){
    const y=yieldToLargeBass(old,r.length,{...dominant.position,length:dominant.r.length},delta,wet);
    if(y){target=y.position;velocity=y.velocity;mode=y.mode;a.state={...a.state,...y};}
   }
   const speed=Math.hypot(velocity.x,velocity.y,velocity.z);
   a.travel+=Math.hypot(target.x-old.x,target.y-old.y,target.z-old.z);a.position=target;
   a.actor.position.set(target.x,target.y,target.z);if(phoneSafe&&camera)a.actor.visible=Math.hypot(target.x-camera.position.x,target.z-camera.position.z)<(camera.position.y>8?Math.min(100,24+(camera.position.y-8)*1.25):25);
   if(a.motion){
    const p=getFeedingPose(r.key);
    const feedingPrey=p.targetId?prey.find(q=>q.id===p.targetId):null;
    a.lookYaw=feedingPrey?Math.atan2(feedingPrey.x-target.x,feedingPrey.z-target.z):a.awareness?.lookYaw??null;
    a.motion=stepBassMotion(a.motion,delta,{velocity,mode,feeding:p.stage,lookYaw:feedingPrey||mode==='hold'||a.awareness?.stage==='track'?a.lookYaw:null});
    const s=a.motion;
    a.actor.rotation.set(s.pitch,s.yaw,s.roll,'YXZ');
    a.swim.setEffectiveWeight(s.swimWeight);a.idle.setEffectiveWeight(1-s.swimWeight);
    a.swim.timeScale=s.clipRate;a.idle.timeScale=Math.max(.45,Math.min(1.7,s.finHz/1.35));
    if(!world||!camera||Math.hypot(a.position.x-camera.position.x,a.position.z-camera.position.z)<45)a.mixer.update(delta);
    a.feedingStage=p.stage;const breathing=.5+.5*Math.sin(elapsedTime*(3.2+Math.min(2,s.drive*2))+r.phase);
    a.bass.pose.value.set(p.gape,.08+.09*breathing+.83*p.flare,Math.sin(s.tailPhase)*s.drive);{const rate=(r.key==='trophy-0'?.46:.57)+.32*Math.min(1,s.drive)+.12*Math.max(0,.5-r.length),phase=(a.respPhase??0)+delta*rate*2*Math.PI;a.respPhase=phase%(2*Math.PI);const intake=.5-.5*Math.cos(phase),exhaust=.5-.5*Math.cos(phase-1.15);a.bass.resp.value.set(.005+.024*intake+.42*Math.max(0,Math.min(1,p.gape)),.12+.55*exhaust+.28*(p.flare??0),.12+.60*intake+.25*(p.throat??0));}a.bass.wave.value.set(s.tailPhase,s.drive,s.finPhase,s.turnRate);
    if(a.detailBody){const near=featuredEnabled&&a.actor.visible&&visibleDetail.has(a.r.key);a.detailBody.visible=!!near;a.body.visible=!near;if(near){a.detailSwim.setEffectiveWeight(s.swimWeight);a.detailIdle.setEffectiveWeight(1-s.swimWeight);a.detailSwim.timeScale=s.clipRate*(a.r.id==='trophy'?.72:a.r.id==='large'?.90:1);a.detailMixer.update(delta)}}
    a.bass.finPose.value.set(s.finSpread,s.finSweep,s.turnRate);a.bass.feedPose.value.set(p.throat??0,p.protrusion??0);
    // Growth reserve is represented in condition, not an unvalidated change
    // in length or collision bounds. Preserve the authored trophy size.
    const shape=shapeCondition(a.trait,a.metabolism);a.bass.shape.value.set(shape.belly,shape.width);
    const scale=a.r.length/a.bass.modelLength;a.body.scale.set(scale*(a.r.id==='wolf'?.94:a.r.body),scale*(a.r.id==='wolf'?.95:a.r.body),scale);
   }else{
    if(speed>.015){const yaw=Math.atan2(velocity.x,velocity.z),d=Math.atan2(Math.sin(yaw-a.actor.rotation.y),Math.cos(yaw-a.actor.rotation.y));a.actor.rotation.y+=d*Math.min(1,delta*5);a.actor.rotation.x=-Math.atan2(velocity.y,Math.hypot(velocity.x,velocity.z))*.35;}
    const weight=mode==='hold'||mode==='rest'?.12:finalPhases&&r.school!==undefined?Math.min(.6,.16+speed*2):Math.min(.96,.32+speed*1.7);
    a.swim.setEffectiveWeight(weight);a.idle.setEffectiveWeight(1-weight);
    a.swim.timeScale=(.7+speed)*.85;a.mixer.update(delta);
   }
  }
 }
 return {biology:key=>{const a=animals.find(a=>a.r.key===key);if(!a?.bio)return null;return {...a.bio,position:{...a.position},movement:a.state?.mode,decision:a.decision?.reasons??null,preyTarget:a.huntTarget??null,environment:environmentSample?.(a.position.x,a.position.y,a.position.z)}},update,setFeaturedDetail,featuredDetail:()=>({enabled:featuredEnabled,status:featuredStatus,asset:featuredSource?.natural?'reconstructed':'original',berthaAsset:berthaSource?'hero':'standard',berthaMaterial:berthaSource&&new URLSearchParams(location.search).get('berthaStage1')!=='1'?'atlas':'procedural',berthaStage:berthaSource&&new URLSearchParams(location.search).get('berthaStage1')!=='1'?(new URLSearchParams(location.search).get('berthaStage2')==='1'?2:new URLSearchParams(location.search).get('berthaStage3')==='1'?3:new URLSearchParams(location.search).get('berthaStage4')==='1'?4:5):1,respiration:(()=>{const a=animals.find(a=>a.r.key==='trophy-0');const v=a?.bass?.resp?.value;return v?{jawRadians:v.x,gill:v.y,throat:v.z}:null})(),limit:featuredLimit,visible:animals.filter(a=>a.detailBody?.visible).map(a=>a.r.key)}),tracking:()=>animals.map(a=>({...a.position,key:a.r.key,id:a.r.key,species:a.r.species,length:a.r.length,yaw:a.actor.rotation.y,mode:a.state?.mode??'suspend'})),prey:()=>animals.filter(a=>!legendFor(a.r.key)&&['largemouth-bass','black-crappie-preview'].includes(a.r.species)).map(a=>({...a.position,id:a.r.key,species:a.r.species,length:a.r.length,velocity:a.state?.velocity??a.velocity})),capture:id=>{const i=animals.findIndex(a=>a.r.key===id&&!legendFor(a.r.key)&&['largemouth-bass','black-crappie-preview'].includes(a.r.species));if(i<0)return false;const a=animals[i];scene.remove(a.actor);a.mixer.stopAllAction();animals.splice(i,1);return true},drawToward:(id,q,d)=>{const a=animals.find(a=>a.r.key===id&&!legendFor(a.r.key));if(!a)return false;const p=a.position,n=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z),k=n?Math.min(1,d/n):0,next={x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:p.z+(q.z-p.z)*k};if(!clearFish(a.r,next,ground,blocked,waterSurface.value-.6))return false;a.position=next;if(a.state)a.state={...a.state,position:next};a.actor.position.set(next.x,next.y,next.z);return true},predators:()=>animals.filter(a=>a.r.species==='largemouth-bass').map(a=>({...a.position,key:a.r.key,species:a.r.species,length:a.r.length,mode:a.state?.mode??'hold',yaw:a.actor.rotation.y,pitch:a.motion?.pitch??0,targetId:a.huntTarget??a.awareness?.targetId??null,huntAllowed:a.drive?.allowed??(a.metabolism?canHunt(a.metabolism):true)})),inspectionActor:key=>animals.find(a=>a.r.key===key)?.actor??null,inspectionTarget:key=>{const a=animals.find(a=>a.r.key===key);return a?{...a.position,yaw:a.actor.rotation.y,length:a.r.length,mode:a.state?.mode??'suspend'}:null;},metrics:()=>({ticks,wolfPack:pack?{count:animals.filter(a=>a.r.id==='wolf').length,routeIndex:packIndex,route:pack.route}:null,bassOnly,catfishPhase,finalPhases,advancedBiology,counts:Object.fromEntries(['largemouth-bass','channel-catfish','black-crappie-preview'].map(s=>[s,animals.filter(a=>a.r.species===s).length])),allSafe:animals.every(a=>clearFish(a.r,a.position,ground,blocked,waterSurface.value-.6)),animals:animals.map(a=>({key:a.r.key,species:a.r.species,class:a.r.id,region:a.r.region??'central',length:a.r.length,inches:a.r.inches,weightLb:a.r.weightLb??null,sex:a.r.sex??null,body:a.r.body,displayName:legendFor(a.r.key)?.name??a.trait?.name??a.r.key,bodyCondition:a.trait?shapeCondition(a.trait,a.metabolism):null,activity:getActivity(),school:a.r.school??null,position:a.position,biology:a.bio?{...a.bio,position:{...a.position},habitatTarget:a.decision?.target??null}:null,yaw:a.actor.rotation.y,bottomClearance:a.position.y-ground(a.position.x,a.position.z),home:{x:a.r.x,z:a.r.z},patrolRadius:a.r.radius,huntTarget:a.huntTarget??a.awareness?.targetId??null,huntDrive:a.drive??null,huntingStyle:a.r.id==='wolf'?'roaming-pack':a.ambush?'ambush':'individual',ambushCover:a.ambush?.coverKind??null,ambushHome:a.ambush??null,metabolism:a.metabolism?{...a.metabolism,huntAllowed:canHunt(a.metabolism)}:null,awareness:a.awareness?{...a.awareness}:null,motion:a.motion?{stage:a.motion.stage,speed:a.motion.speed,acceleration:a.motion.acceleration,tailHz:a.motion.tailHz,finHz:a.motion.finHz,finSpread:a.motion.finSpread,swimWeight:a.motion.swimWeight,roll:a.motion.roll,pitch:a.motion.pitch,turnRate:a.motion.turnRate}:null,feedingStage:a.feedingStage,feedingTarget:getFeedingPose(a.r.key).targetId??null,gillFlare:a.bass?.pose.value.y??0,throatExpansion:a.bass?.feedPose.value.x??0,jawProtrusion:a.bass?.feedPose.value.y??0,gape:a.bass?.pose.value.x??0,mode:a.state?.mode??'suspend',travel:a.travel,animationTime:a.mixer.time})),crappieStatus:'animated bluegill derivative; exact black crappie asset not acquired',metabolismDetail:finalPhases?'size-dependent meals, temperature-sensitive digestion, energy expenditure and satiety':'legacy',huntingDetail:wolfPack?'bounded pursuit allocation, mouth-centered interception, ambush retreat and pack regrouping':'individual',awarenessDetail:finalPhases?'directional vision, local motion detection, cover occlusion, reaction delay and post-capture rest':'legacy',motionDetail:finalPhases?'velocity-driven bass propulsion, glide, hover, braking and coordinated turning':'original animation blend',appearanceDetail:finalPhases?'overlapping flank scale relief, natural banding, fin rays and breathing/strike deformation':'original asset textures',trophyStatus:'20-pound scenario female; structure ambush when enabled; weight is scenario label',credits:'Bass, catfish and modified bluegill by vinish.dev, CC BY 4.0'})};
}
