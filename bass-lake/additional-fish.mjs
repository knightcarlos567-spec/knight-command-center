// Original provisional 3D species previews; no external models or unverified asset licenses.
export function createAdditionalFish(T,{scene,ground,blocked,world,sample,foodField=null,predators=()=>[]}){
 const fish=[],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
 const specs=[['common-carp',.72,8],['common-carp',.22,5],['rainbow-trout',.37,14],['rainbow-trout',.18,8]];
 function safe(f,p){const b=world.bounds,r=f.length*.38;return p.x>b.minX+r&&p.x<b.maxX-r&&p.z>b.minZ+r&&p.z<b.maxZ-r&&p.y>ground(p.x,p.z)+Math.max(.12,r*.45)&&p.y<7.5-r&&!blocked(p.x,p.y,p.z)}
 function make(species,length){const carp=species==='common-carp',body=new T.Group(),mat=new T.MeshStandardMaterial({color:carp?0x8b7b4a:0xa5b9af,roughness:.58}),fin=new T.MeshStandardMaterial({color:carp?0x796041:0x748c82,side:T.DoubleSide,roughness:.85});
 const mesh=new T.Mesh(new T.SphereGeometry(1,22,14),mat);mesh.scale.set(length*(carp?.115:.085),length*(carp?.19:.11),length*.43);body.add(mesh);
 const tail=new T.Group();tail.position.z=-length*.40;body.add(tail);
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,length*.13,-length*.17,0,0,-length*.105,0,-length*.13,-length*.17,0,0,0,0,0,-length*.105],3));geo.computeVertexNormals();tail.add(new T.Mesh(geo,fin));
 const dorsal=new T.Mesh(new T.ConeGeometry(length*.055,length*.13,4),fin);dorsal.position.set(0,length*(carp?.18:.10),-length*.04);body.add(dorsal);
 if(!carp){const stripe=new T.Mesh(new T.SphereGeometry(1,20,10),new T.MeshStandardMaterial({color:0xc98597,roughness:.65}));stripe.scale.set(length*.087,length*.021,length*.36);body.add(stripe)}
 for(const s of [-1,1]){const eye=new T.Mesh(new T.SphereGeometry(length*.017,8,6),new T.MeshStandardMaterial({color:0x111c18}));eye.position.set(s*length*(carp?.08:.061),length*.035,length*.29);body.add(eye)}
 return {body,tail};}
 let serial=0,clock=0;
 for(const [species,length,count] of specs)for(let i=0;i<count;i++){
 const f={id:species+'-'+serial++,species,length,alive:true,velocity:{x:0,y:0,z:0},phase:i*2.39996,age:0,goal:null,mode:'cruise',hunger:.55,meals:0};
 const sites=world.destinations.filter(s=>species==='common-carp'?['shallows','ledge','timber','home'].includes(s.id):['channel','basin','ledge','home'].includes(s.id));
 for(let k=0;k<48&&!f.p;k++){const s=sites[(i+k)%sites.length],a=f.phase+k*2.4,r=1.5+(k%6)*1.1,x=s.x+Math.cos(a)*r,z=s.z+Math.sin(a)*r,y=species==='common-carp'?ground(x,z)+.45:Math.max(ground(x,z)+.6,8-(3+(i%5)*2));const p={x,y,z};if(safe(f,p))f.p=p}
 if(!f.p)continue;Object.assign(f,make(species,length));f.body.position.set(f.p.x,f.p.y,f.p.z);scene.add(f.body);fish.push(f);
 }
 function update(dt){clock+=dt;const threats=predators();for(const f of fish){if(!f.alive)continue;const p=f.p,e=sample(p.x,p.y,p.z),carp=f.species==='common-carp',thermal=clamp(Math.pow(2,(e.tempC-(carp?24:15))/10),.14,1.1);
 const threat=threats.find(q=>q.length>f.length*1.8&&dist(p,q)<1.7);f.hunger=clamp(f.hunger+dt*.005*thermal,0,1);
 f.age-=dt;
 if(f.age<=0||!f.goal){f.age=5+(Math.sin(clock+f.phase)+1)*4;let best=null,score=-Infinity;for(let k=0;k<12;k++){const a=f.phase+clock*.06+k*2.4,r=1+(k%4)*1.4,x=p.x+Math.cos(a)*r,z=p.z+Math.sin(a)*r,y=carp?ground(x,z)+.45:clamp(p.y+Math.sin(a)*2,ground(x,z)+.6,7);const q={x,y,z};if(!safe(f,q))continue;const env=sample(x,y,z),v=-(Math.abs(env.tempC-(carp?23:15)))*.12+(env.oxygenMgL>= (carp?3:5)?1:-3)+(carp?-.2*(y-ground(x,z)):0);if(v>score){score=v;best=q}}f.goal=best??p;f.foodTarget=!threat&&f.hunger>.24?foodField?.target(f.species,p,carp?3.5:4.5,(a,b)=>[.25,.5,.75,1].every(t=>safe(f,{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t}))):null;if(f.foodTarget)f.goal=f.foodTarget;}
 let q=f.goal;f.mode=carp?'bottom browsing':'cool-water cruising';if(f.foodTarget&&!threat){f.mode='foraging';if(foodField?.eat(f.species,f.id,p,f.foodTarget.id)){f.meals++;f.hunger=clamp(f.hunger-.22,0,1);f.foodTarget=null;f.age=0;}}if(threat){q={x:p.x+(p.x-threat.x),y:p.y+.1,z:p.z+(p.z-threat.z)};f.mode='escape'}
 const d=dist(p,q),speed=threat?.65:carp?.14*thermal:.24*thermal;const k=d>1e-5?Math.min(1,speed*dt/d):0,n={x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,z:p.z+(q.z-p.z)*k};
 if(safe(f,n)&&safe(f,{x:(n.x+p.x)/2,y:(n.y+p.y)/2,z:(n.z+p.z)/2})){f.velocity={x:(n.x-p.x)/Math.max(dt,.001),y:(n.y-p.y)/Math.max(dt,.001),z:(n.z-p.z)/Math.max(dt,.001)};f.p=n;f.body.position.set(n.x,n.y,n.z);if(d>.03)f.body.rotation.y=Math.atan2(q.x-p.x,q.z-p.z)}else{f.age=0;f.velocity={x:0,y:0,z:0}}
 f.tail.rotation.y=Math.sin(clock*(threat?12:3+thermal*4)+f.phase)*(.13+thermal*.18);
 }}
 function prey(){return fish.filter(f=>f.alive).map(f=>({id:f.id,key:f.id,species:f.species,length:f.length,...f.p,velocity:f.velocity,yaw:f.body.rotation.y,mode:f.mode,hunger:f.hunger,meals:f.meals}))}
 function capture(id){const f=fish.find(f=>f.id===id&&f.alive);if(!f)return false;f.alive=false;f.body.visible=false;return true}
 function drawToward(id,target,d){const f=fish.find(f=>f.id===id&&f.alive);if(!f)return false;const p=f.p,l=dist(p,target),k=l?Math.min(1,d/l):0,q={x:p.x+(target.x-p.x)*k,y:p.y+(target.y-p.y)*k,z:p.z+(target.z-p.z)*k};if(!safe(f,q))return false;f.p=q;f.body.position.set(q.x,q.y,q.z);return true}
 return {update,prey,capture,drawToward};
}
