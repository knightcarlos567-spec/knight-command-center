// Low-cost visual representatives of otherwise microscopic plankton and
// small aquatic larvae. Not exact species anatomy or true organism density.
export function createFoodVisuals(T,scene,field,waterTime){
 const patches=field.patches(),plankton=patches.filter(p=>p.kind==='plankton'),insects=patches.filter(p=>p.kind==='insect'),worms=patches.filter(p=>p.kind==='worm');
 const coords=[],sizes=[];
 for(const [i,p] of plankton.entries())for(let j=0;j<9;j++){const a=j*2.39996+i;coords.push(p.x+.20*Math.cos(a),p.y+.13*Math.sin(a*2),p.z+.19*Math.sin(a));sizes.push(.8+(j%3)*.4)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));g.setAttribute('foodSize',new T.Float32BufferAttribute(sizes,1));
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{waterTime},vertexShader:`uniform float waterTime;attribute float foodSize;varying float opacity;void main(){vec3 p=position;p.x+=.025*sin(waterTime*.7+p.z);p.y+=.018*cos(waterTime*.9+p.x);vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(foodSize*5./max(.25,-v.z),1.,4.);opacity=.18*exp(v.z*.10);}`,fragmentShader:`varying float opacity;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.77,.83,.65,opacity*(1.-smoothstep(.1,.5,r)));}`});
 const points=new T.Points(g,material);points.name='Plankton patch representatives';scene.add(points);
 const larvaGeo=new T.SphereGeometry(1,7,5),larvaMat=new T.MeshStandardMaterial({color:0x726449,roughness:.85});
 const larvae=new T.InstancedMesh(larvaGeo,larvaMat,insects.length*3),dummy=new T.Object3D();larvae.name='Aquatic larva representatives';
 insects.forEach((p,i)=>{for(let j=0;j<3;j++){dummy.position.set(p.x,p.y+j*.002,p.z+(j-1)*.009);dummy.scale.set(.0055,.0045,.008);dummy.rotation.set(0,i*2.39996,0);dummy.updateMatrix();larvae.setMatrixAt(i*3+j,dummy.matrix)}});
 larvae.computeBoundingSphere();scene.add(larvae);
 const wormMat=new T.MeshStandardMaterial({color:0x70483e,roughness:.96});const wormBatch=new T.InstancedMesh(larvaGeo,wormMat,worms.length*4);wormBatch.name='Illustrative aquatic worm segments';worms.forEach((p,i)=>{for(let j=0;j<4;j++){dummy.position.set(p.x+(j-1.5)*.009,p.y-.03,p.z+.005*Math.sin(j));dummy.scale.set(.006,.003,.004);dummy.rotation.set(0,0,0);dummy.updateMatrix();wormBatch.setMatrixAt(i*4+j,dummy.matrix)}});wormBatch.computeBoundingSphere();scene.add(wormBatch);
 return {planktonPoints:coords.length/3,larvaInstances:larvae.count,wormInstances:wormBatch.count,renderObjects:3};
}
