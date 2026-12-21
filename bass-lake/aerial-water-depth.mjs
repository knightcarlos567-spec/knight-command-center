// Single-pass aerial interface. Depth is sampled from the same triangulated
// terrain used for collisions, not a separately drawn shoreline polygon.
export function makeAerialWater(T,{ground,gridSize,waterTime,waterSun,detail,clarity={value:1}}){
 const N=384,data=new Uint8Array(N*N*4);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const x=(i/(N-1)-.5)*gridSize,z=(j/(N-1)-.5)*gridSize,k=(j*N+i)*4;
  data[k]=Math.round(Math.max(0,Math.min(1,(8-ground(x,z))/25))*255);data[k+3]=255;
 }
 const bathy=new T.DataTexture(data,N,N,T.RGBAFormat);bathy.minFilter=T.LinearFilter;bathy.magFilter=T.LinearFilter;bathy.needsUpdate=true;
 const geometry=new T.PlaneGeometry(gridSize,gridSize);geometry.rotateX(-Math.PI/2);
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{waterTime,waterSun,detail,clarity,daylight:waterTime.daylight??{value:1},bathy:{value:bathy},span:{value:gridSize}},vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 uniform float waterTime,detail,span,daylight,clarity;uniform vec3 waterSun;uniform sampler2D bathy;varying vec3 p;
 void main(){
 vec3 V=normalize(cameraPosition-p);vec2 q=p.xz;
 float d=texture2D(bathy,q/span+.5).r*25.;
 if(d<.025)discard;
 float a=dot(q,vec2(.82,1.16))+waterTime*.76,b=dot(q,vec2(-1.6,.61))-waterTime*.52,c=dot(q,vec2(4.1,-3.6))-waterTime*1.12,e=dot(q,vec2(7.3,5.4))+waterTime*1.65;
 vec3 N=normalize(vec3(.037*cos(a)-.025*cos(b)+detail*(.016*cos(c)+.006*cos(e)),1.,.048*cos(a)+.017*cos(b)+detail*(-.013*cos(c)+.008*cos(e))));
 float fres=.025+.975*pow(1.-max(0.,dot(V,N)),5.);
 vec3 R=reflect(-V,N);
 float cloud=smoothstep(.48,.85,.5+.26*sin(R.x*8.+sin(R.z*7.))+.16*cos(R.z*11.+R.x*5.));
 vec3 sky=mix(vec3(.25,.44,.55),vec3(.65,.72,.70),cloud*.7);
 float glint=pow(max(0.,dot(R,normalize(waterSun))),65.);
 float deep=1.-exp(-d*.11);
 vec3 col=mix(vec3(.19,.32,.22),vec3(.055,.19,.23),deep);
 col=mix(col,sky,min(.85,mix(.13,.07,clarity)+fres*.75))+vec3(.45,.42,.31)*glint*mix(1.,.36,clarity);
 float wave=.5+.5*sin(a+sin(b)*.7)*cos(b+c*.25);col*=.89+.18*wave;
 col=mix(vec3(.012,.032,.047)+fres*.035,col,daylight);float naturalOpacity=clamp(.06+deep*.29+fres*.32+glint*.08*daylight,0.,.74);float clearOpacity=clamp(.008+deep*.018+fres*.035+glint*.004*daylight+wave*.003,0.,.065);float opacity=mix(naturalOpacity,clearOpacity,clarity);
 gl_FragColor=vec4(col,opacity);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 return {geometry,material};
}
