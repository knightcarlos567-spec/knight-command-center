// Original adult trophy meshes, with approximate artistic proportions (not measured specimens).
// +Z is head. Profiles [z, half-width, top, bottom]. All dimensions relative to total length.
export const profiles={
 'channel-catfish':{sections:[[.46,.045,.025,-.035],[.40,.092,.048,-.063],[.32,.112,.076,-.080],[.20,.104,.103,-.105],[.02,.088,.106,-.098],[-.18,.060,.076,-.065],[-.34,.028,.035,-.032],[-.40,.018,.025,-.023]],back:[.19,.24,.25],side:[.39,.43,.42],belly:[.72,.73,.66],eye:[.351,.036,.009],jaw:[.33,-.038,.46,-.027],rate:.52,tail:.095,fin:[.20,.24,.23]},
 'bluegill':{sections:[[.46,.018,.012,-.025],[.40,.041,.055,-.056],[.32,.065,.13,-.13],[.20,.085,.205,-.198],[.04,.086,.215,-.212],[-.14,.067,.15,-.153],[-.33,.026,.045,-.046],[-.40,.018,.029,-.029]],back:[.16,.25,.16],side:[.44,.54,.30],belly:[.82,.57,.19],eye:[.365,.056,.018],jaw:[.398,-.024,.46,-.014],rate:.95,tail:.045,fin:[.35,.37,.21]},
 'black-crappie-preview':{sections:[[.46,.021,.020,-.034],[.38,.043,.060,-.084],[.29,.064,.122,-.147],[.14,.077,.183,-.189],[-.02,.074,.177,-.182],[-.19,.056,.117,-.134],[-.33,.025,.039,-.039],[-.40,.017,.024,-.026]],back:[.20,.29,.24],side:[.63,.68,.60],belly:[.81,.82,.73],eye:[.351,.054,.021],jaw:[.29,-.070,.46,-.025],rate:.72,tail:.055,fin:[.44,.49,.40]},
 'common-carp':{sections:[[.46,.025,.010,-.045],[.40,.059,.053,-.077],[.30,.091,.103,-.115],[.18,.120,.159,-.159],[.02,.125,.180,-.174],[-.15,.095,.126,-.125],[-.33,.036,.047,-.043],[-.40,.023,.029,-.025]],back:[.29,.27,.13],side:[.66,.53,.28],belly:[.79,.72,.46],eye:[.345,.052,.012],jaw:[.385,-.052,.46,-.035],rate:.60,tail:.074,fin:[.42,.30,.16]},
 'rainbow-trout':{sections:[[.46,.021,.015,-.024],[.39,.053,.047,-.064],[.30,.075,.084,-.092],[.15,.096,.124,-.128],[-.02,.092,.126,-.125],[-.18,.068,.086,-.088],[-.34,.028,.037,-.036],[-.40,.018,.024,-.024]],back:[.21,.32,.25],side:[.66,.73,.66],belly:[.85,.87,.80],eye:[.358,.042,.014],jaw:[.31,-.053,.46,-.012],rate:.85,tail:.088,fin:[.32,.42,.34]}
};
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)},gauss=x=>Math.exp(-x*x),hash=(i,j)=>{let x=Math.imul(i+17,374761393)^Math.imul(j+43,668265263);x=Math.imul(x^(x>>>13),1274126177);return ((x^(x>>>16))>>>0)/4294967295};
export function buildLegendHero(T,species){
 const d=profiles[species];if(!d)throw Error('Unknown hero '+species);
 const cat=species==='channel-catfish',blue=species==='bluegill',crap=species==='black-crappie-preview',carp=species==='common-carp',trout=species==='rainbow-trout';
 const root=new T.Group();root.name='LegendHero:'+species;root.userData.heroSpecies=species;
 function section(z){const S=d.sections;let i=0;while(i<S.length-2&&z<S[i+1][0])i++;const a=S[i],b=S[i+1],t=clamp((a[0]-z)/(a[0]-b[0]));return [1,2,3].map(k=>{const h=a[0]-b[0],slope=j=>{if(j===0)return (S[1][k]-S[0][k])/(S[0][0]-S[1][0]);if(j===S.length-1)return (S[j][k]-S[j-1][k])/(S[j-1][0]-S[j][0]);const l=(S[j][k]-S[j-1][k])/(S[j-1][0]-S[j][0]),r=(S[j+1][k]-S[j][k])/(S[j][0]-S[j+1][0]);return l*r<=0?0:2*l*r/(l+r);};return (2*t*t*t-3*t*t+1)*a[k]+(t*t*t-2*t*t+t)*h*slope(i)+(-2*t*t*t+3*t*t)*b[k]+(t*t*t-t*t)*h*slope(i+1);});}
 const jawY=z=>mix(d.jaw[1],d.jaw[3],clamp((z-d.jaw[0])/(d.jaw[2]-d.jaw[0])));
 function point(z,a){const [w,top,bottom]=section(z),s=Math.sin(a),v=Math.cos(a),y=v*(v>=0?top:-bottom),side=smooth(.18,.7,Math.abs(s)),head=smooth(.20,.30,z);
 const gillZ=(cat?.23:blue?.275:crap?.24:.25)-.032*Math.sin(Math.acos(v)),gill=gauss((z-gillZ)/.008)*side;
 const lip=gauss((y-jawY(z))/.004)*smooth(d.jaw[0]-.01,d.jaw[0]+.01,z)*side;
 return [s*w+Math.sign(s)*(-.004*gill-.0025*lip+.003*head*gauss((z-.29)/.042)*side),y,z];}
 function skin(z,a,i,j){const v=Math.cos(a),x=Math.abs(Math.sin(a)),back=smooth(.1,.92,v),belly=smooth(.06,.95,-v),flank=gauss((v+.05)/.28),trunk=1-smooth(.25,.34,z);
 let c=d.side.map((n,k)=>mix(mix(n,d.back[k],back),d.belly[k],belly));
 const mott=.035*(hash(i,j)-.5)+.025*Math.sin(z*89+Math.sin(a*17))*Math.cos(a*21+z*51);
 const spots=hash(Math.floor(i/(crap?3:2)),Math.floor(j/(crap?3:2))),patch=crap?smooth(.43,.80,spots)*(.65+.35*Math.sin(i*1.1+j*.8)):trout&&v>-.35&&spots>.86?.75:cat&&spots>.96?.3:0;
 const bar=blue?(.5+.5*Math.cos((z+.05)*48))**5*.25*trunk:0;
 const ear=blue?.91*gauss((z-.274)/.026)*gauss((v-.22)/.25)*x:0;
 const scale=cat?0:trunk*.06*Math.sin((i+(j%2)*.5)*(carp?1.75:2.9))*Math.sin(j*2.3);
 const line=trunk*gauss((v-.03)/.035)*.085;const gill=.26*gauss((z-((cat?.23:blue?.275:crap?.24:.25)-.032*Math.sin(Math.acos(v))))/.008)*x;const mouth=.18*gauss((point(z,a)[1]-jawY(z))/.004)*smooth(d.jaw[0]-.01,d.jaw[0]+.01,z)*x;
 return c.map((n,k)=>clamp((n+mott+scale+(trout?flank*[.19,.015,.055][k]:0)+(blue?gauss((z-.32)/.09)*x*[.02,.035,.09][k]:0))*(1-.68*patch-bar-ear-line-gill-mouth)));}
 const moving=[];
 function mesh(p,idx,col,name,mat,animate=true){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));if(col)g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;root.add(m);if(animate){const base=Float32Array.from(p),morph=[];for(const mode of ['tail','gill','jaw','fin']){const a=new Float32Array(base.length);for(let i=0;i<base.length;i+=3){const [x,y,z]=[base[i],base[i+1],base[i+2]];if(mode==='tail')a[i]=d.tail*smooth(.02,-.47,z)**2;else if(mode==='gill')a[i]=Math.sign(x)*.009*gauss((z-.25)/.045)*smooth(.018,.075,Math.abs(x));else if(mode==='fin'){if(/^Pectoral|^Pelvic/.test(name)){const tip=smooth(.055,.10,Math.abs(x));a[i]=Math.sign(x)*.018*tip;a[i+1]=.012*tip;a[i+2]=.012*tip;}}else{const lower=1-smooth(jawY(z)-.012,jawY(z)+.004,y),head=smooth(d.jaw[0],d.jaw[2],z);a[i+1]=-.014*lower*head;a[i+2]=(carp?.012:.002)*lower*head;}}morph.push(new T.Float32BufferAttribute(a,3));}g.morphAttributes.position=morph;g.morphTargetsRelative=true;m.updateMorphTargets();moving.push(m);}return m;}
 // Seamless procedural scale relief: larger overlapping scales on carp,
 // finer on trout/panfish, and smooth pores rather than scales on catfish.
 const W=512,H=256,data=new Uint8Array(W*H*4),bump=new Uint8Array(W*H*4);
 const nx=carp?32:trout?78:blue||crap?48:65,ny=carp?22:trout?48:32;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=x/W,v=y/H,xx=u*nx+.5*(Math.floor(v*ny)%2),yy=v*ny,fx=xx-Math.floor(xx),fy=yy-Math.floor(yy),trunk=smooth(.17,.28,u);
  const arc=gauss((Math.hypot((fx-.15)*1.1,(fy-.5)*1.4)-.62)/.075),grain=hash(x,y)-.5;
  const shade=cat?1+grain*.035:1-trunk*.16*arc+trunk*.08*(hash(Math.floor(xx),Math.floor(yy))-.5);
  const k=(y*W+x)*4,b=clamp(.5+(cat?.045*grain:trunk*(.14*(1-arc)+.025*grain)));
  for(let j=0;j<3;j++){data[k+j]=Math.round(255*clamp(shade));bump[k+j]=Math.round(b*255)}data[k+3]=bump[k+3]=255;
 }
 const texture=bytes=>{const t=new T.DataTexture(bytes,W,H,T.RGBAFormat);t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;};
 const colorMap=texture(data);colorMap.colorSpace=T.SRGBColorSpace;
 const mat=new T.MeshStandardMaterial({vertexColors:true,map:colorMap,bumpMap:texture(bump),bumpScale:cat?.00045:carp?.0018:.0009,roughness:cat?.63:.51,metalness:0,side:T.DoubleSide});
 const R=76,S=48,p=[],c=[],idx=[];
 for(let i=0;i<=R;i++){const z=.46-.86*i/R;for(let j=0;j<=S;j++){const a=j/S*2*Math.PI;p.push(...point(z,a));c.push(...skin(z,a,i,j));if(i<R&&j<S){const k=i*(S+1)+j;idx.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1)}}}
 for(const row of [0,R]){const k=p.length/3;p.push(0,row===0?jawY(.46):0,row===0?.46:-.40);c.push(...d.side);for(let j=0;j<S;j++)idx.push(k,row*(S+1)+j,row*(S+1)+j+1)}
 const skinMesh=mesh(p,idx,c,'Sculpted skin',mat),uv=[];for(let i=0;i<=R;i++)for(let j=0;j<=S;j++)uv.push(i/R,j/S);uv.push(0,.5,1,.5);skinMesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const finMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.68,side:T.DoubleSide});
 function fan(name,z0,z1,baseY,height,rays,sign=1,x=0){const P=[],C=[],I=[];for(let i=0;i<=rays;i++){const t=i/rays,z=mix(z0,z1,t),h=height(t),b=baseY(z);for(let j=0;j<=5;j++){const u=j/5;P.push(x*(1+.45*u)+Math.sign(x)*.045*u*Math.sin(Math.PI*t),b+sign*h*u,z-.018*u*Math.sin(Math.PI*t));C.push(...d.fin.map(v=>clamp(v*(.65+.35*u+.12*Math.cos(i*Math.PI))*(blue&&name==='Soft dorsal'&&t>.77&&u<.4?.30:1))));if(i<rays&&j<5){const k=i*6+j;I.push(k,k+1,k+6,k+1,k+7,k+6)}}}return mesh(P,I,C,name,finMat);}
 const top=z=>section(z)[1]-.004,bot=z=>section(z)[2]+.004;
 if(cat||trout){fan('Dorsal',cat?.22:.16,cat?.025:-.09,top,t=>.095*Math.sin(Math.PI*t)**.65,16);fan('Adipose',-.25,-.35,top,t=>.033*Math.sin(Math.PI*t),12);}
 else{const sp=crap?7:blue?10:carp?1:10;fan('Spiny dorsal',.24,crap?-.035:carp?.14:-.045,top,t=>.08*Math.sin(Math.PI*t)**.55,sp);fan('Soft dorsal',crap?-.035:carp?.14:-.045,carp?-.30:-.28,top,t=>.083*Math.sin(Math.PI*t)**.6,24);}
 fan('Anal',cat?.04:-.035,-.34,bot,t=>(cat?.071:crap?.095:.063)*Math.sin(Math.PI*t)**.7,22,-1);
 for(const s of [-1,1]){fan('Pectoral '+s,.23,.04,z=>-.035,t=>.065*Math.sin(Math.PI*t),16,-1,s*.055);fan('Pelvic '+s,.02,-.16,z=>bot(z)*.73,t=>.045*Math.sin(Math.PI*t),12,-1,s*.036);}
 // Fork depth varies by species; rounded panfish have a shallower notch.
 const tailP=[],tailC=[],tailI=[],fork=cat?.075:carp?.060:trout?.045:.027,span=blue||crap?.145:.13;
 for(let i=0;i<=28;i++){const t=i/28,y=(t*2-1)*span,z=-.54+fork*(1-Math.abs(2*t-1));for(let j=0;j<=6;j++){const u=j/6;tailP.push(.006*Math.sin(Math.PI*u)*Math.sin(2*Math.PI*t),mix(y*.16,y,u),mix(-.397,z,u));tailC.push(...d.fin.map(v=>v*(.70+.25*u+.08*Math.cos(i*Math.PI))));if(i<28&&j<6){const k=i*7+j;tailI.push(k,k+1,k+7,k+1,k+8,k+7)}}}mesh(tailP,tailI,tailC,'Caudal rays',finMat);
 const eyeMat=new T.MeshStandardMaterial({color:0x302e20,roughness:.26}),irisMat=new T.MeshStandardMaterial({color:trout?0xb1a16b:0x817044,roughness:.22}),pupilMat=new T.MeshStandardMaterial({color:0x080c0b,roughness:.14});
 const [ez,ey,er]=d.eye;function sidePoint(z,y,s){const [w,t,b]=section(z);return point(z,s*Math.acos(Math.max(-.99,Math.min(.99,y/(y>=0?t:-b)))));}
 const mouthMat=new T.MeshStandardMaterial({color:carp?0x726046:0x38372c,roughness:.75});
 function tube(name,pts,r,material){const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>new T.Vector3(...v))),18,r,6,false);const o=new T.Mesh(g,material);o.name=name;root.add(o);return o;}
 const lips=[];
 for(const s of [-1,1]){const e=sidePoint(ez,ey,s);for(const [r,offset,m] of [[er,0,eyeMat],[er*.80,er*.36,irisMat],[er*.52,er*.58,pupilMat]]){const o=new T.Mesh(new T.SphereGeometry(r,18,12),m);o.scale.x=.48;o.position.set(e[0]+s*offset,e[1],e[2]);root.add(o);}
 const points=Array.from({length:12},(_,i)=>{const z=mix(d.jaw[0],d.jaw[2],i/11),v=sidePoint(z,jawY(z),s);v[0]+=s*.001;return v;});lips.push(tube('Lower lip '+s,points,carp?.004:.0018,mouthMat));
 if(cat||carp){const bars=cat?[[.41,-.015,.17],[.43,.016,.055],[.42,-.048,.085],[.37,-.055,.065]]:[[.44,-.029,.045],[.40,-.037,.058]];for(const [z,y,len] of bars){const v=sidePoint(z,y,s);tube('Sensory barbel',[v,[v[0]+s*len*.45,y-.015,z+.015],[v[0]+s*len*.83,y-.040,z-len*.45]],cat?.0027:.0022,mouthMat);}}
 }
 let clock=0;
 function update(dt,speed=0,feeding=false){clock+=Math.min(.1,Math.max(0,dt));const wave=Math.sin(clock*(2.8+Math.min(4,speed*5))*(blue?1.25:trout?1.15:1)),phase=clock*d.rate*2*Math.PI,intake=.5-.5*Math.cos(phase),gill=.5-.5*Math.cos(phase-1.1),jaw=intake*.42+(feeding?.48:0);for(const m of moving){m.morphTargetInfluences[0]=wave*(.22+Math.min(.78,speed*2));m.morphTargetInfluences[1]=gill;m.morphTargetInfluences[2]=jaw;m.morphTargetInfluences[3]=Math.sin(clock*(blue?7:trout?5:3.5)+(m.name.endsWith('-1')?1.2:0));}for(const lip of lips){lip.position.y=-.004*jaw;lip.position.z=carp?.007*jaw:0;}root.userData.motion={jaw,gill,tail:wave};}
 return {root,update};
}

 // Only five authored giants receive this higher-detail mesh. Compact originals
 // remain available beyond inspection range and for explicit comparison.
export function createLegendHeroManager(T,{legends,lookup,inspect,camera,enabled=true}){
 const rigs=new Map();
 function update(dt,aerial=false){
  if(!enabled)return;
  for(const legend of legends){if(!profiles[legend.species])continue;const actor=lookup(legend.key),target=inspect(legend.key);if(!actor||!target)continue;
   let r=rigs.get(legend.key);const distance=Math.hypot(target.x-camera.position.x,target.y-camera.position.y,target.z-camera.position.z);
   const near=!aerial&&actor.visible&&distance<(r?.active?7:5);
   if(!r&&near){const rig=buildLegendHero(T,legend.species),old=actor.children.slice(),box=new T.Box3().setFromObject(rig.root),size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3()),g=new T.Group(),scale=target.length/size.z;rig.root.position.sub(center);g.add(rig.root);g.scale.set(scale/actor.scale.x,scale/actor.scale.y,scale/actor.scale.z);actor.add(g);r={rig,g,old,active:false,position:{...target}};rigs.set(legend.key,r);}
   if(!r)continue;
   if(near!==r.active){for(const child of r.old)child.visible=!near;r.g.visible=near;r.active=near;}
   const speed=dt>0?Math.hypot(target.x-r.position.x,target.y-r.position.y,target.z-r.position.z)/dt:0;r.position={...target};if(near)r.rig.update(dt,Math.min(2,speed),/feed|forag|brows/i.test(target.mode??''));
  }
 }
 return {update,metrics:()=>Array.from(rigs,([key,r])=>({key,species:r.rig.root.userData.heroSpecies,active:r.active,motion:r.rig.root.userData.motion??null}))};
}
