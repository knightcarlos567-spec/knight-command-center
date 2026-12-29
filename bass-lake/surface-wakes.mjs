// Small, bounded surface-wake effects linked to simulation events, not fluid dynamics.
export function createSurfaceWakes({surface=8,limit=12}={}){
 let active=[],serial=0,feeding=0,motion=0;
 function emit(kind,p){
  if(!p||![p.x,p.y,p.z].every(Number.isFinite)||p.y>surface+.1||surface-p.y>1.25)return false;
  const depth=Math.max(0,surface-p.y),strength=Math.max(.12,1-depth/1.4);
  if(kind==='feeding')feeding++;else motion++;
  active.push({id:++serial,kind,x:p.x,z:p.z,age:0,strength,lifetime:kind==='feeding'?1.8:1.15});if(active.length>limit)active.shift();return true;
 }
 function step(dt){if(!Number.isFinite(dt)||dt<0||dt>.25)throw RangeError('Invalid wake step');for(const a of active)a.age+=dt;active=active.filter(a=>a.age<a.lifetime);}
 function snapshot(){return {feeding,motion,active:active.map(a=>({...a,radius:(a.kind==='feeding'?.12:.06)+a.age*(a.kind==='feeding'?.69:.36),opacity:a.strength*(1-a.age/a.lifetime)}))};}
 return {emit,step,snapshot};
}
export function buildSurfaceWakes(T,scene,model,surface,limit=12){
 const group=new T.Group();group.name='Simulation-driven surface wakes';scene.add(group);
 const geo=new T.RingGeometry(.93,1,40);geo.rotateX(-Math.PI/2);
 const meshes=Array.from({length:limit},()=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xb3d7cf,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));m.visible=false;m.renderOrder=12;m.frustumCulled=false;group.add(m);return m;});
 function update(show=true){group.visible=show;const a=model.snapshot().active;meshes.forEach((m,i)=>{const w=a[i];m.visible=!!w;if(!w)return;m.position.set(w.x,surface+.027,w.z);m.scale.set(w.radius,1,w.radius);m.material.opacity=Math.min(.65,w.opacity*.7);});}
 return {update};
}
