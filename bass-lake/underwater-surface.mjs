// Analytic water interface, with a distorted Snell window and total internal
// reflection. Reflected underwater colors are an approximation, not a second scene render.
export function buildUnderwaterSurface(T,{waterTime,waterColor,waterSun,detail}){
 return new T.ShaderMaterial({side:T.DoubleSide,toneMapped:false,transparent:true,depthWrite:false,uniforms:{waterTime,waterColor,waterSun,detail,daylight:waterTime.daylight??{value:1}},vertexShader:`varying vec3 w;
 void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 uniform float waterTime,detail,daylight;uniform vec3 waterColor,waterSun;varying vec3 w;
 void main(){
 vec3 ray=normalize(w-cameraPosition);vec2 p=w.xz;
 float a=dot(p,vec2(.93,1.12))+waterTime*.75,b=dot(p,vec2(-1.86,.62))-waterTime*.51,c=dot(p,vec2(.35,2.8))+waterTime*1.03;
 float e=dot(p,vec2(4.3,-3.1))-waterTime*1.27;float f=dot(p,vec2(-7.2,2.6))+waterTime*1.62;
 vec3 N=normalize(vec3(-.041*cos(a)+.027*cos(b)-.011*cos(c)+detail*(.016*cos(e)-.008*cos(f)),1.,-.048*cos(a)-.017*cos(b)-.033*cos(c)+detail*(-.012*cos(e)+.005*cos(f))));
 float cosI=clamp(dot(ray,N),0.,1.),sinT2=1.333*1.333*(1.-cosI*cosI);
 float windowMask=1.-smoothstep(.90,1.04,sinT2);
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
 float wavelets=.5+.5*sin(dot(p,vec2(4.1,6.3))+sin(dot(p,vec2(-2.8,3.4))+waterTime*.83));
 vec3 mirrored=mix(vec3(.035,.095,.075),vec3(.14,.29,.23),reflectedPattern*.56+.22*max(0.,-R.y)+.17*wavelets*detail);
 float fres=.02+.98*pow(1.-cosI,5.);
 vec3 col=mix(mirrored,sky,windowMask*(1.-fres));
 float ripples=pow(max(0.,1.-abs(sin(a)+sin(b))*.70),5.);
 float fine=pow(max(0.,1.-abs(sin(e)+sin(f))*.73),5.);float fade=1.-smoothstep(4.,16.,length(w-cameraPosition));
 col*=.91+.13*ripples*detail+.10*fine*fade*detail;
 float d=length(w-cameraPosition);
 vec3 transmission=exp(-d*vec3(.060,.028,.038));
 col=mix(waterColor,col,transmission);col=mix(col,waterColor,1.-exp(-d*.085));
 float horizonFade=smoothstep(.025,.20,abs(ray.y));
 col=mix(waterColor,col,horizonFade);
 col=mix(vec3(.012,.027,.038)+col*.055,col,daylight);
 
 // The background uniform already contains the current day/night color.
 col=mix(waterColor,col,1.-smoothstep(10.,24.,d));// Blend the distant roof into the actual framebuffer rather than assuming identical background color conversion.
 float opacity=(1.-smoothstep(10.,24.,d))*smoothstep(.025,.16,abs(ray.y));
 gl_FragColor=vec4(clamp(col,0.,.82),opacity);
 #include <colorspace_fragment>
 }`});
}
