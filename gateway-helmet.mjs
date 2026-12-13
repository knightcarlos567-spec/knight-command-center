// Original procedural 3D helmet, smooth normals and physically-inspired steel lighting.
export function createHelmet(){
 const canvas=document.createElement('canvas');canvas.width=540;canvas.height=540;
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:true});
 if(!gl)return null;
 const vertex=`
 attribute vec3 aPosition,aNormal; attribute float aMetal;
 uniform float uAngle; varying vec3 vN,vP,vObject; varying float vMetal;
 void main(){
 float c=cos(uAngle),s=sin(uAngle);
 mat3 r=mat3(c,0.,-s,0.,1.,0.,s,0.,c);
 vec3 p=r*aPosition;vec3 n=r*aNormal;
 float ct=.9968,st=-.08;
 p=vec3(p.x,p.y*ct-p.z*st,p.y*st+p.z*ct);
 n=vec3(n.x,n.y*ct-n.z*st,n.y*st+n.z*ct);
 vN=n;vP=p;vObject=aPosition;vMetal=aMetal;
 float w=1.-p.z*.12;
 gl_Position=vec4(p.x*.80,-p.y*.80-.035*w,-p.z*.28,w);
 }`;
 const fragment=`
 precision mediump float;
 varying vec3 vN,vP,vObject; varying float vMetal;
 float noise(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 void main(){
 vec3 n=normalize(vN),view=normalize(vec3(-vP.x*.12,-vP.y*.12,1.));
 vec3 refl=reflect(-view,n);
 vec3 l=normalize(vec3(-.65,-.7,.75)),r=normalize(vec3(.8,-.15,.55));
 float a=max(dot(n,l),0.),b=max(dot(n,r),0.);
 float spec=pow(max(dot(n,normalize(l+view)),0.),26.);
 float rim=pow(1.-max(dot(n,view),0.),2.5);
 float streak=exp(-pow(abs(refl.x+.53)*6.,2.))*.62+exp(-pow(abs(refl.x-.73)*11.,2.))*.44;
 float band=exp(-pow(abs(refl.y+.38)*7.,2.))*.26;
 float grain=noise(floor(vObject.xz*430.+vObject.y*98.))-.5;
 float scratch=step(.985,noise(vec2(floor(vObject.x*110.),floor(vObject.y*8.))))*.13;
 vec3 col=vec3(.075,.083,.087)+a*vec3(.23,.215,.19)+b*vec3(.12,.10,.075)+spec*vec3(.80,.72,.56)+streak*vec3(.51,.50,.44)+band*vec3(.26,.30,.32)+rim*vec3(.12,.11,.085)+grain*.045+scratch;
 if(vMetal>2.5)col=vec3(.018,.014,.01)+a*.017;
 else if(vMetal>1.5)col=col*vec3(1.18,.91,.51)+vec3(.105,.052,.012);
 else if(vMetal>.5)col*=.73;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
 }`;
 function shader(type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 const program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 const N=96,TAU=2*Math.PI;
 // y, horizontal radius, depth radius, front visor prominence.
 const rings=[[-1.20,.055,.055,0],[-1.18,.22,.21,0],[-1.12,.42,.39,0],[-1.03,.61,.53,0],[-.88,.73,.63,0],[-.68,.80,.70,0],[-.45,.83,.73,.025],[-.32,.84,.75,.055],[-.28,.86,.77,.07],[-.23,.83,.74,.075],[-.14,.83,.74,.085],[-.11,.87,.78,.105],[-.05,.88,.79,.15],[.10,.84,.77,.24],[.23,.79,.72,.27],[.38,.73,.66,.21],[.54,.65,.61,.125],[.70,.57,.56,.035],[.80,.52,.54,0],[.83,.59,.58,0],[.90,.61,.60,0],[.94,.55,.54,0]];
 const p=(k,j)=>{const [y,rx,rz,front]=rings[k],a=j/N*TAU,c=Math.cos(a),s=Math.sin(a);return [s*rx,y+(k>=12&&k<=17?-.035*Math.max(c,0):0),c*rz+front*Math.max(c,0)**9]};
 const sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d)};
 const normal=(k,j)=>norm(cross(sub(p(k,j+1),p(k,j-1)),sub(p(Math.min(rings.length-1,k+1),j),p(Math.max(0,k-1),j))));
 const data=[];
 function put(pos,n,mat){data.push(...pos,...n,mat)}
 for(let k=0;k<rings.length-1;k++)for(let j=0;j<N;j++){
 const a=((j+.5)/N*TAU+Math.PI)%TAU-Math.PI;
 let mat=0;if(k===8||k===10||k===19||k===20)mat=2;
 if(k===9&&Math.abs(a)<1.30)mat=3;
 else if(k>=11&&k<=17&&Math.abs(a)<1.48)mat=1;
 if(k>=14&&k<=16&&Math.abs(a)>.21&&Math.abs(a)<.9&&j%4===1)mat=3;
 for(const [i,l] of [[k,j],[k+1,j],[k+1,j+1],[k,j],[k+1,j+1],[k,j+1]])put(p(i,l),normal(i,l),mat);
 }
 // Rounded rivets placed on the brass visor rim and lower collar.
 for(const k of [8,20])for(let j=0;j<N;j+=8){
 const center=p(k,j),n=normal(k,j),rad=.022;
 for(let i=0;i<5;i++)for(let q=0;q<8;q++){
 const point=(u,t)=>{const a=u/5*Math.PI,b=t/8*TAU;const z=[Math.sin(a)*Math.cos(b),Math.cos(a),Math.sin(a)*Math.sin(b)];return [center.map((x,l)=>x+n[l]*.012+z[l]*rad),z]};
 for(const [u,t] of [[i,q],[i+1,q],[i+1,q+1],[i,q],[i+1,q+1],[i,q+1]]){const [x,v]=point(u,t);put(x,v,2)}
 }}
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 gl.useProgram(program);for(const [name,size,offset] of [['aPosition',3,0],['aNormal',3,12],['aMetal',1,24]]){const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,28,offset)}
 const angle=gl.getUniformLocation(program,'uAngle');gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 return {canvas,render(a){gl.viewport(0,0,540,540);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(angle,a);gl.drawArrays(gl.TRIANGLES,0,data.length/7)}};
}
