// Analytic water interface, with a distorted Snell window and total internal
// reflection. Reflected underwater colors are an approximation, not a second scene render.
export function buildUnderwaterSurface(T,{waterTime,waterColor,waterSun,detail}){
 return new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,uniforms:{waterTime,waterColor,waterSun,detail},vertexShader:`varying vec3 w;
 void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 uniform float waterTime,detail;uniform vec3 waterColor,waterSun;varying vec3 w;
 void main(){
 vec3 ray=normalize(w-cameraPosition);vec2 p=w.xz;
 float a=dot(p,vec2(.93,1.12))+waterTime*.75,b=dot(p,vec2(-1.86,.62))-waterTime*.51,c=dot(p,vec2(.35,2.8))+waterTime*1.03;
 vec3 N=normalize(vec3(-.065*cos(a)+.034*cos(b)-.014*cos(c),1.,-.077*cos(a)-.021*cos(b)-.047*cos(c)));
 float cosI=clamp(dot(ray,N),0.,1.),sinT2=1.333*1.333*(1.-cosI*cosI);
 float windowMask=1.-smoothstep(.93,1.02,sinT2);
 vec3 skyRay=refract(ray,-N,1.333);
 float skyHeight=max(0.,skyRay.y);
 vec2 skyUV=skyRay.xz/max(.18,skyHeight);
 float clouds=smoothstep(.22,.75,.5+.24*sin(skyUV.x*2.3+sin(skyUV.y*2.4))+.16*cos(skyUV.y*4.1-skyUV.x*1.9)+.10*sin(skyUV.x*8.+skyUV.y*6.));
 vec3 sky=mix(vec3(.27,.46,.53),vec3(.13,.34,.52),skyHeight);
 sky=mix(sky,vec3(.62,.70,.67),clouds*.70);
 float sun=pow(max(0.,dot(normalize(skyRay+vec3(0.,.0001,0.)),normalize(waterSun))),48.);
 sky+=vec3(.26,.22,.14)*sun;
 vec3 R=reflect(ray,N);
 float reflectedPattern=.5+.5*sin(dot(R.xz,vec2(13.,8.))+sin(p.x*.35+p.y*.25)+waterTime*.17);
 vec3 mirrored=mix(vec3(.055,.135,.105),vec3(.14,.28,.20),reflectedPattern*.62+.28*max(0.,-R.y));
 float fres=.02+.98*pow(1.-cosI,5.);
 vec3 col=mix(mirrored,sky,windowMask*(1.-fres));
 float ripples=pow(max(0.,1.-abs(sin(a)+sin(b))*.70),5.);
 col*=.94+.12*ripples*detail;
 float d=length(w-cameraPosition);
 vec3 transmission=exp(-d*vec3(.060,.028,.038));
 col=mix(vec3(.09,.23,.19),col,transmission);
 gl_FragColor=vec4(clamp(col,0.,.82),1.);
 #include <colorspace_fragment>
 }`});
}
