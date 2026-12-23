// Lightweight, illustrative pond-frog population. Coordinates and lengths are metres.
// Frogs shelter among actual lily pads, periodically swim underwater, and become
// edible only while submerged. No claim of measured frog or bass behavior.
export function createPondFrogs({pads=[],surface=8,wet,limit=32,replenish=true}={}){
 if(typeof wet!=='function')throw new TypeError('wet predicate required');
 const frogs=[],regions=new Map(),y=surface-.92;
 for(const p of pads){if(!wet(p.x,y,p.z))continue;const k=p.region??Math.floor(p.x/12)+':'+Math.floor(p.z/12);if(!regions.has(k))regions.set(k,[]);regions.get(k).push(p);}
 for(let round=0;round<2;round++)for(const ps of regions.values()){
  if(frogs.length>=limit)break;
  const p=ps[Math.floor((round+.35)*ps.length/2)]??ps[0];
  if(frogs.some(f=>Math.hypot(f.x-p.x,f.z-p.z)<2))continue;
  const i=frogs.length,phase=i*2.39996,length=.075+(i%5)*.009;
  frogs.push({id:'pond-frog-'+i,species:'pond-frog',length,bodyDepth:length*.45,x:p.x,y:surface-.13,z:p.z,home:{x:p.x,z:p.z},yaw:phase,phase,age:0,timer:2+(i%7)*.9,mode:'shelter',velocity:{x:0,y:0,z:0}});
 }
 let captures=0,recruits=0;
 function update(dt,predators=[]){
  if(!Number.isFinite(dt)||dt<0||dt>.25)throw new RangeError('Invalid frog step');
  for(const f of frogs){
   f.age+=dt;f.timer-=dt;if(f.mode!=='captured'&&f.pulled>0){f.pulled=Math.max(0,f.pulled-dt);continue;}
   if(f.mode==='captured'){
    if(replenish&&f.timer<=0&&wet(f.home.x,y,f.home.z)){f.x=f.home.x;f.z=f.home.z;f.y=surface-.13;f.mode='shelter';f.timer=4;recruits++}
    continue;
   }
   if(f.mode==='shelter'){
    f.velocity={x:0,y:0,z:0};
    if(f.timer<=0&&wet(f.x,y,f.z)){f.mode='swim';f.y=y;f.timer=5+(1+Math.sin(f.phase))*2;f.yaw=f.phase+f.age*.18;}
    continue;
   }
   const near=predators.find(p=>p.length>f.length*2&&Math.hypot(p.x-f.x,p.y-f.y,p.z-f.z)<.8);
   const homeDist=Math.hypot(f.home.x-f.x,f.home.z-f.z);
   if(f.timer<=0){f.mode='return';f.yaw=Math.atan2(f.home.x-f.x,f.home.z-f.z);}
   if(near&&f.mode==='swim'){f.yaw=Math.atan2(f.x-near.x,f.z-near.z);}
   else if(f.mode==='return')f.yaw=Math.atan2(f.home.x-f.x,f.home.z-f.z);
   else f.yaw+=Math.sin(f.age*1.5+f.phase)*dt*.7;
   if(f.mode==='return'&&homeDist<.12){f.x=f.home.x;f.z=f.home.z;f.y=surface-.13;f.mode='shelter';f.timer=6+(f.age%5);f.velocity={x:0,y:0,z:0};continue;}
   const speed=(near?.65:.27)*(.65+.35*Math.max(0,Math.sin(f.age*8+f.phase)));
   const dx=Math.sin(f.yaw)*speed*dt,dz=Math.cos(f.yaw)*speed*dt;
   if(wet(f.x+dx,y,f.z+dz)){f.x+=dx;f.z+=dz;f.y=y;f.velocity={x:dt?dx/dt:0,y:0,z:dt?dz/dt:0};}
   else {f.yaw+=Math.PI*.7;f.velocity={x:0,y:0,z:0};if(f.mode==='return')f.timer=1; }
  }
 }
 const swimmers=()=>frogs.filter(f=>f.mode==='swim'||f.mode==='return');
 const prey=()=>swimmers().map(f=>({id:f.id,species:f.species,length:f.length,bodyDepth:f.bodyDepth,x:f.x,y:f.y,z:f.z,velocity:{...f.velocity}}));
 function capture(id){const f=swimmers().find(f=>f.id===id);if(!f)return false;f.mode='captured';f.timer=180;f.velocity={x:0,y:0,z:0};captures++;return true;}
 function drawToward(id,q,d){const f=swimmers().find(f=>f.id===id);if(!f||!Number.isFinite(d)||d<0)return false;const dist=Math.hypot(q.x-f.x,q.y-f.y,q.z-f.z),k=dist?Math.min(1,d/dist):0;const next={x:f.x+(q.x-f.x)*k,y:f.y+(q.y-f.y)*k,z:f.z+(q.z-f.z)*k};if(!wet(next.x,next.y,next.z))return false;Object.assign(f,next);f.pulled=.22;return true;}
 return {update,prey,capture,drawToward,snapshot:()=>({population:frogs.length-captures+recruits,swimming:swimmers().length,captures,recruits,animals:frogs.map(f=>({...f,home:{...f.home},velocity:{...f.velocity}}))})};
}
export function buildPondFrogVisuals(T,scene,model){
 const count=model.snapshot().animals.length;if(!count)return {update(){}};
 const geo=new T.SphereGeometry(1,12,8),o=new T.Object3D();
 function make(color,mult=1){const mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color,roughness:.64}),count*mult);mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);return mesh;}
 const bodies=make(0x64733c),heads=make(0x818947),eyes=make(0x2e2b12,2),legs=make(0x546637,4);
 function part(mesh,i,f,x,h,z,sx,sy,sz,angle=0){
  const c=Math.cos(f.yaw),s=Math.sin(f.yaw),visible=f.mode!=='captured';o.position.set(f.x+x*c+z*s,f.y+h,f.z-x*s+z*c);o.rotation.set(0,f.yaw+angle,0);o.scale.set(visible?sx:0,visible?sy:0,visible?sz:0);o.updateMatrix();mesh.setMatrixAt(i,o.matrix);
 }
 function update(){model.snapshot().animals.forEach((f,i)=>{const l=f.length,k=f.mode==='shelter'?0:Math.sin(f.age*8+f.phase)*.4;
  part(bodies,i,f,0,0,0,l*.30,l*.19,l*.40);
  part(heads,i,f,0,l*.06,l*.28,l*.28,l*.18,l*.24);
  for(const [j,sign] of [-1,1].entries()){part(eyes,i*2+j,f,sign*l*.19,l*.20,l*.36,l*.065,l*.065,l*.065);
   part(legs,i*4+j,f,sign*l*.30,-l*.04,-l*.25,l*.14,l*.10,l*(.35+Math.abs(k)*.12),sign*(.7+k));
   part(legs,i*4+j+2,f,sign*l*.25,-l*.06,l*.18,l*.085,l*.07,l*.22,sign*-.5);}
 });for(const m of [bodies,heads,eyes,legs])m.instanceMatrix.needsUpdate=true;}
 update();return {update};
}
