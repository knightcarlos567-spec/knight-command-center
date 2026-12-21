import {membraneMaterial} from './fish-surface-detail.mjs';
import {faceField,jawLine} from './bertha-face.mjs?v=species-anatomy-2';
import {berthaSkinMaps} from './bertha-skin-maps.mjs?v=realism-5b';
// Dedicated one-metre Big Bertha artist model; actual actor retains its scenario length.
// The mesh follows a largemouth's compressed body, protruding lower jaw,
// long maxilla, opercular plate, spiny/soft dorsal and swept paired fins.
export function buildBertha(T,{stage2=true,stage3=false,stage4=stage3,stage5=stage4,variant='trophy'}={}){
 const root=new T.Group(),body=new T.Group();body.name='BassBody';root.add(body);
 const adult=variant==='adult';root.userData.anatomyVariant=variant;root.userData.anatomyStages={stage2,stage3,stage4,stage5};
 const S=adult?[[.500,.032,.008,-.025],[.493,.041,.022,-.040],[.482,.054,.039,-.051],[.459,.067,.055,-.065],[.427,.079,.070,-.080],[.385,.091,.091,-.097],[.342,.098,.108,-.110],[.300,.104,.121,-.118],[.245,.111,.134,-.130],[.16,.114,.141,-.143],[.05,.110,.135,-.147],[-.055,.099,.117,-.129],[-.17,.076,.087,-.091],[-.285,.047,.055,-.052],[-.374,.027,.033,-.031],[-.405,.025,.029,-.027]]:stage4?[[.500,.044,.007,-.030],[.493,.054,.023,-.044],[.482,.068,.039,-.060],[.459,.081,.058,-.080],[.427,.093,.077,-.099],[.385,.108,.103,-.117],[.342,.122,.121,-.134],[.300,.132,.140,-.151],[.245,.143,.155,-.168],[.16,.150,.164,-.187],[.05,.148,.158,-.190],[-.055,.127,.136,-.166],[-.17,.088,.099,-.110],[-.285,.052,.060,-.058],[-.374,.029,.035,-.032],[-.405,.026,.030,-.028]]:stage3?[[.500,.029,.008,-.036],[.486,.051,.025,-.061],[.455,.074,.049,-.085],[.415,.089,.072,-.102],[.367,.100,.099,-.115],[.31,.116,.124,-.134],[.245,.129,.150,-.155],[.16,.135,.159,-.167],[.05,.132,.156,-.171],[-.055,.117,.132,-.155],[-.17,.080,.096,-.099],[-.285,.049,.059,-.052],[-.374,.028,.034,-.031],[-.405,.025,.029,-.027]]:[[.500,.019,.004,-.025],[.486,.040,.027,-.050],[.455,.063,.049,-.069],[.415,.079,.071,-.083],[.367,.088,.093,-.098],[.31,.100,.119,-.118],[.245,.113,.143,-.139],[.16,.119,.153,-.148],[.05,.116,.150,-.153],[-.055,.103,.127,-.140],[-.17,.080,.096,-.099],[-.285,.049,.059,-.052],[-.374,.028,.034,-.031],[-.405,.025,.029,-.027]];
 // Monotone Hermite interpolation prevents shoulders and jaw acquiring polygonal steps.
 function section(z){let i=0;while(i<S.length-2&&z<S[i+1][0])i++;const a=S[i],b=S[i+1],u=Math.max(0,Math.min(1,(a[0]-z)/(a[0]-b[0]))),h=a[0]-b[0];return [1,2,3].map(k=>{const d=(b[k]-a[k])/h;function slope(j){if(j===0)return (S[1][k]-S[0][k])/(S[0][0]-S[1][0]);if(j===S.length-1)return (S[j][k]-S[j-1][k])/(S[j-1][0]-S[j][0]);const l=(S[j][k]-S[j-1][k])/(S[j-1][0]-S[j][0]),r=(S[j+1][k]-S[j][k])/(S[j][0]-S[j+1][0]);return l*r<=0?0:2*l*r/(l+r)}return (2*u*u*u-3*u*u+1)*a[k]+(u*u*u-2*u*u+u)*h*slope(i)+(-2*u*u*u+3*u*u)*b[k]+(u*u*u-u*u)*h*slope(i+1)})}
 const smooth=(lo,hi,x)=>{const t=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return t*t*(3-2*t)};
 const jawPts=[[.284,-.065],[.316,-.061],[.365,-.048],[.410,-.036],[.450,-.026],[.478,-.017],[.498,-.009]];
 function jawAt(z){for(let j=0;j<jawPts.length-1;j++){const p=jawPts[j],q=jawPts[j+1];if(z>=p[0]&&z<=q[0])return p[1]+(q[1]-p[1])*(z-p[0])/(q[0]-p[0]);}return z>.498?-.009:-.065;}
 function point(z,a){const [w,t,b]=section(z),s=Math.sin(a),v=Math.cos(a),head=Math.max(0,Math.min(1,(z-.24)/.17));let x=w*s*(1+.045*head*Math.cos(a*2)),y=v*(v>=0?t:-b);
 if(stage4&&z>.29){const f=faceField(z,y,a),flank=Math.abs(s);const jawShelf=smooth(.29,.42,z)*smooth(.05,.70,flank)*Math.exp(-Math.pow((f.d+.021)/.022,2));x+=Math.sign(s)*(adult?.0042:.006)*jawShelf;}
 if(stage4&&z>.19){const f=faceField(z,y,a);x+=Math.sign(s)*(-.0084*f.seam+.0065*f.lowerLip+.0050*f.upperLip+.0095*f.maxilla-.0067*f.gill+.0098*f.plate-.0070*f.socket+.0065*f.brow+.0050*f.cheek);z+=f.front*(.015*smooth(.004,.030,-y)-.013*smooth(.002,.028,y));}else if(stage3&&z>.19){const flank=smooth(.22,.68,Math.abs(s)),jawMask=smooth(.28,.32,z)*flank,dy=y-jawAt(z),aa=Math.acos(Math.max(-1,Math.min(1,v)));
  const seam=Math.exp(-Math.pow(dy/.0048,2)),lip=Math.exp(-Math.pow((dy+.007)/.006,2)),maxilla=Math.exp(-Math.pow((dy-.011)/.009,2))*(1-smooth(.44,.50,z));
  const gillZ=.272-.041*Math.sin(Math.PI*Math.max(0,Math.min(1,(aa-.38)/2.48)))+.018*Math.max(0,Math.min(1,(aa-.38)/2.48));
  const gillMask=smooth(.35,.5,aa)*(1-smooth(2.73,2.89,aa)),gill=Math.exp(-Math.pow((z-gillZ)/.006,2))*gillMask,operculum=Math.exp(-Math.pow((z-gillZ-.023)/.025,2))*gillMask;
  const socket=Math.exp(-Math.pow((z-.385)/.025,2)-Math.pow((y-.041)/.021,2))*flank,brow=Math.exp(-Math.pow((z-.385)/.033,2)-Math.pow((y-.059)/.011,2))*flank;
  x+=Math.sign(s)*(jawMask*(-.0054*seam+.0047*lip+.0048*maxilla)-.0031*gill+.0038*operculum-.0030*socket+.0031*brow);
 }
 return [x,y,z]}
 function surface(z,y,s){const [w,t,b]=section(z);const v=Math.max(-1,Math.min(1,y/(y>=0?t:-b)));const a=Math.acos(v)*s;return point(z,a)}
 const p=[],ix=[],uv=[],rows=adult?112:stage4?160:stage3?144:96,sides=adult?64:stage3?80:56;
 if(!stage5){for(let i=0;i<=rows;i++){const z=.50-.905*i/rows;for(let j=0;j<=sides;j++){p.push(...point(z,j/sides*Math.PI*2));uv.push(i/rows,j/sides);if(i<rows&&j<sides){const n=i*(sides+1)+j;ix.push(n,n+1,n+sides+1,n+1,n+sides+2,n+sides+1)}}}
 for(const [row,z] of (stage4?[[rows,-.405]]:[[0,.5],[rows,-.405]])){const n=p.length/3;p.push(0,stage4&&row===0?-.006:0,z);uv.push(row/rows,.5);for(let j=0;j<sides;j++){const k=row*(sides+1)+j;if(row===0)ix.push(n,k+1,k);else ix.push(n,k,k+1)}}
 // Close the blunt snout with a continuous lip seam across the front, not a flat fan.
 if(stage4){const n=p.length/3,R=sides/2,C=16;for(let i=0;i<=R;i++){const a=Math.PI*(1-i/R),l=point(.5,-a),r=point(.5,a);for(let j=0;j<=C;j++){const t=j/C,x=l[0]+(r[0]-l[0])*t,y=l[1],z=l[2]+(r[2]-l[2])*t+.0018*Math.sin(Math.PI*t)*Math.sin(a);p.push(x,y,z);uv.push(.0005,(t<.5?1-a/(2*Math.PI):a/(2*Math.PI)));if(i<R&&j<C){const k=n+i*(C+1)+j;ix.push(k,k+1,k+C+1,k+1,k+C+2,k+C+1);}}}}
 }
 // Split the skin along the actual jaw line, duplicate the lips and create a
 // recessed interior. The lower lip can rotate independently about the jaw hinge.
 const jawWeights=[],innerP=[],innerI=[],innerW=[],skinStarts=[];
 if(stage5){
  const half=sides/2,ring=(i,lower,j)=>{const z=.5-.905*i/rows,[w,t,b]=section(z),y=jawLine(z)*smooth(.20,.27,z),a=Math.acos(Math.max(-.985,Math.min(.985,y/(y>=0?t:-b)))),u=j/half,theta=lower?a+(2*Math.PI-2*a)*u:-a+2*a*u;return {p:point(z,theta),v:theta/(2*Math.PI)}};
  const push=(q,w,u,v)=>{const i=p.length/3;p.push(...q);jawWeights.push(w);uv.push(u,v);return i};
  for(const lower of [false,true]){const start=p.length/3;skinStarts.push(start);for(let i=0;i<=rows;i++)for(let j=0;j<=half;j++){const q=ring(i,lower,j);push(q.p,lower?1:0,i/rows,q.v);if(i<rows&&j<half){const k=start+i*(half+1)+j;ix.push(k,k+1,k+half+1,k+1,k+half+2,k+half+1)}}
   // The snout closes independently above and below the jaw seam.
   // The front cap is a curved lip-to-crown surface; keep its UVs at the
   // actual elevation rather than interpolating to a pale belly-colored pole.
   const cap=p.length/3,C=16,R=half/2;
   for(let i=0;i<=R;i++){const l=ring(0,lower,i),r=ring(0,lower,half-i);
    for(let j=0;j<=C;j++){const t=j/C,q=l.p.map((v,k)=>v+(r.p[k]-v)*t);
     q[2]+=(lower?.005:.0025)*Math.sin(Math.PI*t)*Math.sin(Math.PI*i/R);
     push(q,lower?1:0,0,lower?l.v:r.v);
     if(i<R&&j<C){const k=cap+i*(C+1)+j;ix.push(k,k+1,k+C+1,k+1,k+C+2,k+C+1);}
    }
   }
   const l=ring(rows,lower,0).p,r=ring(rows,lower,half).p,mid=l.map((v,k)=>(v+r[k])*.5),center=push(mid,lower?1:0,1,ring(rows,lower,half/2).v);for(let j=0;j<half;j++){const k=start+rows*(half+1)+j;ix.push(center,k,k+1)}
  }
  function ribbon(points){const base=innerP.length/3;for(let i=0;i<points.length;i++){const q=points[i];for(let j=0;j<3;j++){const w=j/2,mid=j===1,pt=[q[0]*(mid?.83:1),q[1],q[2]-(mid?.010:0)];innerP.push(...pt);innerW.push(w);if(i<points.length-1&&j<2){const k=base+i*3+j;innerI.push(k,k+1,k+3,k+1,k+4,k+3)}}}}
  const last=Math.ceil((.50-.252)/.905*rows);
  for(const j of [0,half])ribbon(Array.from({length:last+1},(_,i)=>ring(i,false,j).p));
  const l=ring(0,false,0).p,r=ring(0,false,half).p;ribbon(Array.from({length:25},(_,i)=>l.map((v,k)=>v+(r[k]-v)*i/24)));
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();if(stage5){geo.setAttribute('berthaJaw',new T.Float32BufferAttribute(jawWeights,1));const n=geo.attributes.normal,h=sides/2+1,count=skinStarts[1];for(let i=0;i<=rows;i++){for(const [a,b] of [[i*h,count+i*h+h-1],[i*h+h-1,count+i*h]]){const v=new T.Vector3(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v.x,v.y,v.z);n.setXYZ(b,v.x,v.y,v.z)}}}geo.computeBoundingSphere();
 const skin=new T.MeshStandardMaterial({color:0x89925b,roughness:.49,side:T.DoubleSide});if(stage2){Object.assign(skin,berthaSkinMaps(T,section,{stage4,stage5,variant}));skin.color.setHex(0xffffff);skin.roughness=1;skin.bumpScale=.00145;skin.metalness=0;}skin.name='Skin_Bass';body.add(new T.Mesh(geo,skin));if(stage5){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(innerP,3));g.setAttribute('berthaJaw',new T.Float32BufferAttribute(innerW,1));g.setIndex(innerI);g.computeVertexNormals();const m=new T.MeshStandardMaterial({color:0x231b16,roughness:.88,side:T.DoubleSide});m.name='BerthaMouthInterior';body.add(new T.Mesh(g,m));}
 const finmat=new T.MeshStandardMaterial({color:0x66704b,roughness:.72,vertexColors:true,side:T.DoubleSide});finmat.name='Fin_Bass';
 // Curved fan membranes with individually tapering rays; no thick cartoon fins.
 function fan(base,edge,curve=.008,kind='median'){const p=[],col=[],ix=[],uv=[],n=edge.length;for(let i=0;i<n;i++){const t=i/(n-1),a=base(t),b=edge[i];for(let j=0;j<=6;j++){const u=j/6,v=a.map((x,k)=>x+(b[k]-x)*u);v[0]+=curve*Math.sin(Math.PI*u)*Math.sin(Math.PI*t);p.push(...v);uv.push(t,u);const shade=stage2?.64+.14*(i%2===0?1:0)+.12*u+.045*Math.sin(i*2.6):.72+.08*Math.sin(i*2.6)+.08*u;col.push(shade,shade*.97,shade*.88);if(i<n-1&&j<6){const k=i*7+j;ix.push(k,k+1,k+7,k+1,k+8,k+7)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();const mat=stage4?membraneMaterial(T,{rays:Math.max(8,Math.round(n*.65)),kind,pigment:kind==='caudal'?[119,126,88]:kind==='pectoral'||kind==='pelvic'?[162,151,113]:[137,142,100],name:'Fin_Bass_'+kind}):stage3?finmat.clone():finmat;if(stage3&&!stage4){mat.name='Fin_Bass_'+kind;mat.userData={rays:Math.max(8,n-1),kind};}const mesh=new T.Mesh(g,mat);if(stage3)mesh.renderOrder=1;body.add(mesh)}
 const edge=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
 // Dorsal: spines rise in front and descend into a distinct notch.
 fan(t=>[0,section(.245-.35*t)[1]-.007,.245-.35*t],edge(21,(t,i)=>[0,section(.245-.35*t)[1]+.078*Math.pow(Math.sin(Math.PI*t),.76)*(1.16-.48*t)*(.89+.11*Math.cos(i*Math.PI)),.245-.35*t ]),.002,'spiny');
 fan(t=>[0,section(-.12-.26*t)[1]-.004,-.12-.26*t],edge(18,(t,i)=>[0,section(-.12-.26*t)[1]+.052*Math.pow(Math.sin(Math.PI*t),.8)*(.98+.02*Math.cos(i*Math.PI)),-.12-.26*t ]),.003,'soft');
 fan(t=>[0,-.027+.056*t,-.405],edge(31,t=>{const q=2*t-1;return [0,q*.109,-.476-.035*Math.pow(Math.sin(Math.PI*t),.6)-.012*Math.abs(q)*Math.sin(Math.PI*t)+.024*Math.exp(-Math.pow(q/.30,2))]}),.006,'caudal');
 fan(t=>[0,section(-.12-.24*t)[2]+.005,-.12-.24*t],edge(19,t=>[0,section(-.12-.24*t)[2]-.055*Math.sin(Math.PI*t),-.12-.24*t ]),.004,'anal');
 for(const s of [-1,1]){
  fan(t=>{const v=surface(.246-.035*t,-.025-.038*t,s);v[0]+=s*.001;return v},edge(19,t=>{const u=Math.sin(Math.PI*t);return [s*(section(.246-.035*t)[0]*.96+(adult?.052:.068)*u),-.025-.038*t-.105*u*(.35+.65*t),.246-.035*t-.176*Math.pow(u,.85)*(1.16-.32*t)]}),s*.012,'pectoral');
  fan(t=>surface(.13-.065*t,section(.13-.065*t)[2]*.92,s),edge(15,t=>[s*((adult?.047:.063)+.038*Math.sin(Math.PI*t)),section(.13-.065*t)[2]-.056*Math.sin(Math.PI*t),.12-.14*t ]),s*.006,'pelvic');
 }
 const lip=new T.MeshStandardMaterial({color:0x52553a,roughness:.67});lip.name='Mouth';const gill=new T.MeshStandardMaterial({color:0x565f40,roughness:.71});gill.name='Gill';
 function groove(points,r,mat){const c=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));body.add(new T.Mesh(new T.TubeGeometry(c,36,r,7,false),mat))}
 for(const s of [-1,1]){
  // Straight oblique jaw extends behind the eye. Dark seam inset into skin,
  // with a subtle pale maxillary ridge rather than a curved black smile.
  const seam=(stage2?[[.498,-.009],[.478,-.017],[.450,-.026],[.410,-.036],[.365,-.048],[.316,-.061],[.284,-.065]]:[[.498,-.005],[.478,-.013],[.450,-.025],[.410,-.036],[.365,-.046],[.316,-.058],[.284,-.065]]).map(([z,y])=>{const v=surface(z,y,s);v[0]+=s*(stage2?.0028:.00065);return v});
  if(!stage2)groove(seam,.00165,lip);
  const maxilla=seam.slice(2).map(([x,y,z])=>{const v=surface(z,y+.006,s);v[0]+=s*(stage2?.0024:.0007);return v});
  const ridge=new T.MeshStandardMaterial({color:0x81835c,roughness:.65});ridge.name='Gill';if(!stage2)groove(maxilla,.0012,ridge);
  const operculum=edge(27,t=>{const z=.272-.041*Math.sin(Math.PI*t)+.018*t,a=s*(.38+2.48*t);const p=point(z,a);p[0]+=s*(stage2?.0023:.0008);return p});if(!stage2)groove(operculum,.0011,gill);if(stage4){for(const [z,y,r] of [[.451,.035,.0032],[.431,.049,.0022]]){const n=surface(z,y,s),nostril=new T.Mesh(new T.SphereGeometry(r,10,6),new T.MeshStandardMaterial({color:0x383c29,roughness:.78}));nostril.position.set(n[0]+s*.0005,n[1],n[2]);nostril.rotation.y=s*Math.PI/2;nostril.scale.set(1.25,.58,.18);body.add(nostril);}}else if(stage2){const nostril=new T.Mesh(new T.SphereGeometry(.0031,12,8),new T.MeshStandardMaterial({color:0x343927,roughness:.82}));const n=surface(.437,.032,s);nostril.position.set(n[0]+s*.001,n[1],n[2]);nostril.rotation.y=s*Math.PI/2;nostril.scale.set(1,.48,.25);body.add(nostril);}
  const e=surface(stage4?.378:.385,stage4?.048:.041,s),eye=new T.Group();eye.position.set(e[0]+s*(stage4?.0044:stage3?.0035:.001),e[1],e[2]);eye.rotation.y=s*(Math.PI/2-(stage4?.21:stage3?.26:.16));body.add(eye);
  const eyeParts=stage4?[['Eye',0x444631,adult?.0189:.0212,0,.55],['Iris_Red',0xaf9156,adult?.0165:.0188,.0090,.35],['Pupil',0x080b0b,adult?.0105:.0119,.0133,.32]]:stage3?[['Eye',0x292c20,.0197,0,.62],['Iris_Red',0x776442,.0158,.0082,.45],['Pupil',0x090d0c,.0111,.0141,.40]]:stage2?[['Eye',0x272b20,.0195,0,.55],['Iris_Red',0x776442,.0157,.0078,.42],['Pupil',0x090d0c,.0105,.013,.42]]:[['Eye',0x232817,.019,0,.48],['Iris_Red',0x857145,.0156,.0078,.35],['Pupil',0x101210,.0109,.0124,.46]];
  for(const [name,c,r,z,sz] of eyeParts){const m=new T.MeshStandardMaterial({color:c,roughness:stage2?(name==='Pupil'?.10:.20):.25});m.name=name;if(stage4&&name==='Iris_Red')m.userData.irisRadius=r;const o=new T.Mesh(new T.SphereGeometry(r,24,16),m);o.scale.z=sz;o.position.z=z;if(stage4&&name==='Iris_Red'){const pos=o.geometry.attributes.position,colors=[];for(let k=0;k<pos.count;k++){const angle=Math.atan2(pos.getY(k),pos.getX(k)),rad=Math.hypot(pos.getX(k),pos.getY(k))/r,grain=.82+.12*Math.sin(angle*29+rad*7)+.06*Math.cos(angle*43-rad*5),rim=1-.32*smooth(.78,.99,rad);colors.push(grain*rim,grain*rim*(.94+.06*Math.sin(angle*13)),grain*rim*.85)}o.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));m.vertexColors=true;}eye.add(o)}
 }
 // The deformation shader provides tail flex and respiratory gill movement;
 // a small whole-body yaw animation preserves the natural heading.
 const swim=new T.NumberKeyframeTrack('BassBody.rotation[y]',[0,.25,.5,.75,1],stage3?[0,.006,0,-.006,0]:[0,.014,0,-.014,0]),idle=new T.NumberKeyframeTrack('BassBody.rotation[y]',[0,.5,1],stage3?[0,.003,0]:[0,.006,0]);
 return {scene:root,animations:[new T.AnimationClip('Swim',1,[swim]),new T.AnimationClip('Idle',1,[idle])]};
}
