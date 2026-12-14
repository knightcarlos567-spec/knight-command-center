// Lightweight aerial sky; no additional scene or postprocessing pass.
export function makeAerialSky(T,{waterSun,daylight={value:1}}){
 const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,toneMapped:false,uniforms:{waterSun,daylight},vertexShader:`varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
 uniform vec3 waterSun;uniform float daylight;varying vec3 direction;
 float hash(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
 void main(){vec3 d=normalize(direction);float h=max(0.,d.y);vec3 color=mix(vec3(.62,.70,.71),vec3(.19,.39,.62),pow(h,.55));
 vec2 q=d.xz/max(.12,h);float cloud=.55*noise(q*1.8)+.29*noise(q*4.1)+.16*noise(q*9.3);
 color=mix(color,vec3(.83,.85,.82),smoothstep(.56,.77,cloud)*smoothstep(.04,.22,h)*.82);
 float sun=pow(max(0.,dot(d,normalize(waterSun))),75.);color+=sun*vec3(.14,.12,.08);
 vec3 night=mix(vec3(.018,.028,.052),vec3(.003,.008,.022),h);float star=step(.9985,hash(floor(q*210.)))*smoothstep(.15,.4,h)*(1.-smoothstep(.5,.75,cloud));night+=star*.19;color=mix(night,color,daylight);gl_FragColor=vec4(clamp(color,0.,1.),1.);
 #include <colorspace_fragment>
 }`});
 const sky=new T.Mesh(new T.SphereGeometry(650,20,12),material);sky.renderOrder=-1000;sky.frustumCulled=false;sky.visible=false;return sky;
}
