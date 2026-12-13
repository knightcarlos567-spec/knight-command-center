// Adaptation of a normalized herring mesh; not taxonomic certification.
// The source model is left intact. The final dorsal ray is an actual tapered
// attached tube, not a color mark or a billboard. All fish share one mesh.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export function addDorsalFilament(T,body){
 const p=body.attributes.position,uv=body.attributes.uv;
 if(!uv||!body.index)throw Error('Expected indexed textured fish');
 let anchor=-1,best=Infinity;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  if(y<.095||z<-.075||z>-.015||Math.abs(x)>.018)continue;
  const score=(z+.048)**2+(y-.135)**2*.65+x*x*2;
  if(score<best){best=score;anchor=i;}
 }
 if(anchor<0)throw Error('Dorsal ray anchor not found in pinned source');
 const a=new T.Vector3().fromBufferAttribute(p,anchor);
 const curve=new T.CatmullRomCurve3([a.clone().add(new T.Vector3(0,-.002,.002)),a.clone().add(new T.Vector3(0,.019,-.037)),a.clone().add(new T.Vector3(0,.013,-.110)),a.clone().add(new T.Vector3(0,-.018,-.215))]);
 const steps=18,sides=6,frames=curve.computeFrenetFrames(steps,false);
 const pos=[],tex=[],indices=[],ray=[];
 for(let i=0;i<=steps;i++){
  const t=i/steps,c=curve.getPointAt(t),r=.0045*(1-t)**1.05+.0005;
  for(let j=0;j<=sides;j++){
   const angle=j/sides*Math.PI*2,v=c.clone().addScaledVector(frames.normals[i],r*Math.cos(angle)).addScaledVector(frames.binormals[i],r*Math.sin(angle));
   pos.push(v.x,v.y,v.z);tex.push(T.MathUtils.clamp(uv.getX(anchor)+(j/sides-.5)*.002,0,1),T.MathUtils.clamp(uv.getY(anchor)+t*.004,0,1));ray.push(t*.98+.02);
   if(i<steps&&j<sides){const k=i*(sides+1)+j;indices.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1);}
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(tex,2));g.setAttribute('dorsalRay',new T.Float32BufferAttribute(ray,1));g.setIndex(indices);g.computeVertexNormals();
 body.setAttribute('dorsalRay',new T.BufferAttribute(new Float32Array(p.count),1));
 const merged=mergeGeometries([body,g]);
 if(!merged)throw Error('Dorsal geometry merge failed');
 merged.computeBoundingSphere();merged.boundingSphere.radius+=.13;
 g.dispose();body.dispose();
 return {geometry:merged,report:{anchor:a.toArray(),length:curve.getLength(),vertices:pos.length/3,triangles:indices.length/3}};
}
