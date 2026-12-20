// World-anchored suspended sediment/plankton visual layer (not a population model).
// Single depth-tested draw, bounded drift, no simulation-side changes to fish or terrain.
export function makeWaterParticles(T,scene,ground,blocked,waterTime,waterColor,waterSun,waterSurface){
 let seed=902341;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const positions=[],properties=[],count=1800;
 for(let i=0;i<count&&positions.length<count*3;i++){
  // Stratified depth and distance, weighted toward the navigable foreground.
  const near=i<1100,x=(rand()-.5)*(near?15:36),z=near?5-rand()*20:12-rand()*48,y=ground(x,z)+.30+rand()*5.7;
  if(y>waterSurface.value-.35||blocked(x,y,z))continue;
  positions.push(x,y,z);properties.push(.4+rand()*.6,rand()*6.283,.45+rand()*.8);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geo.setAttribute('particleInfo',new T.Float32BufferAttribute(properties,3));
 geo.computeBoundingSphere();geo.boundingSphere.radius+=.18;
 const material=new T.ShaderMaterial({uniforms:{waterTime,waterColor,waterSun,waterSurface,daylight:waterTime.daylight??{value:1},lamp:waterTime.lamp??{value:0}},transparent:true,depthTest:true,depthWrite:false,blending:T.NormalBlending,
 vertexShader:`
 uniform float waterTime;uniform float waterSurface;uniform float daylight,lamp;uniform vec3 waterSun;
 attribute vec3 particleInfo;varying float opacity;varying float glow;
 void main(){
  vec3 q=position;float phase=particleInfo.y,t=waterTime*.21;
  q.x+=.09*sin(t+phase);q.z+=.08*cos(t*.81+phase);q.y+=.045*sin(t*.68+phase);
  vec4 mv=modelViewMatrix*vec4(q,1.0);float dist=max(.01,-mv.z);
  vec2 uv=q.xz+waterSun.xz*max(0.0,waterSurface-q.y)/max(.2,waterSun.y);
  float beam=pow(max(0.0,.5+.5*sin(uv.x*1.16+uv.y*.24+.42*sin(uv.y*.45))),3.0);
  glow=(.23+.77*beam)*daylight;
  glow=max(glow,clamp(lamp,0.,1.)*exp(-dist*.25));
  opacity=particleInfo.x*smoothstep(.22,.55,dist)*(1.0-smoothstep(9.0,23.0,dist))*(.025+.425*glow);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(particleInfo.z*8.0/max(.75,dist),1.0,4.5);
 }`,
 fragmentShader:`
 varying float opacity;varying float glow;uniform vec3 waterColor;
 void main(){
  float r=length(gl_PointCoord-.5)*2.0;
  float edge=1.0-smoothstep(.15,1.0,r);
  if(edge<.012||opacity<.004)discard;
  vec3 c=mix(waterColor,vec3(.65,.72,.45),.32+.38*glow);
  gl_FragColor=vec4(c,opacity*edge);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const points=new T.Points(geo,material);points.name='Suspended freshwater particles';points.renderOrder=30;scene.add(points);
 return {count:positions.length/3,drawObjects:1,worldAnchored:true,driftBound:.18};
}
