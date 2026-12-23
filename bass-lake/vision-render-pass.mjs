// Avoid SVG/CSS filters on the WebGL canvas: WebKit can retain a partially rasterized buffer.
// Only simulated species spectra use one full-frame GPU color pass. Human and external views draw directly.
export function createVisionRenderPass(T,renderer){
 let target=null,mode='human';
 const fullScene=new T.Scene(),quadCam=new T.Camera();
 const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,transparent:false,toneMapped:true,uniforms:{source:{value:null},spectrumMode:{value:0},saturation:{value:1},brightness:{value:1},contrast:{value:1}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`uniform sampler2D source;uniform float spectrumMode,saturation,brightness,contrast;varying vec2 vUv;
 void main(){vec3 c=texture2D(source,vUv).rgb;if(spectrumMode<1.5)c=vec3(dot(c,vec3(.88,.12,0.)),dot(c,vec3(.08,.78,.14)),dot(c,vec3(.06,.585,.105)));float lum=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(lum),c,saturation)*brightness;c=max(vec3(0.),(c-.5)*contrast+.5);gl_FragColor=vec4(c,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`});
 const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material);mesh.frustumCulled=false;fullScene.add(mesh);
 function viewport(w,h){renderer.setViewport(0,0,w,h);renderer.setScissorTest(false);}
 function render(scene,camera,params){const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;if(w<1||h<1)return;
  // Renderer uses physical buffer dimensions and pixelRatio=1; no fractional viewport rounding.
  if(!params.mode){renderer.setRenderTarget(null);viewport(w,h);renderer.render(scene,camera);mode='human';return;}
  if(!target){const float=renderer.extensions.has('EXT_color_buffer_float');target=new T.WebGLRenderTarget(w,h,{type:float?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});target.texture.generateMipmaps=false;}
  else if(target.width!==w||target.height!==h)target.setSize(w,h);
  target.viewport.set(0,0,w,h);target.scissorTest=false;
  try{renderer.setRenderTarget(target);renderer.render(scene,camera);}finally{renderer.setRenderTarget(null);viewport(w,h);}
  material.uniforms.source.value=target.texture;material.uniforms.spectrumMode.value=params.mode;material.uniforms.saturation.value=params.saturation;material.uniforms.brightness.value=params.brightness;material.uniforms.contrast.value=params.contrast;
  renderer.render(fullScene,quadCam);mode=params.kind;
 }
 return {render,mode:()=>mode,dispose(){target?.dispose();mesh.geometry.dispose();material.dispose();}};
}
