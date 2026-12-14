import {berthaSkinMaps} from './bertha-skin-maps.mjs';
// Dedicated one-metre Big Bertha artist model; actual actor retains its scenario length.
// The mesh follows a largemouth's compressed body, protruding lower jaw,
// long maxilla, opercular plate, spiny/soft dorsal and swept paired fins.
export function buildBertha(T,{stage2=true}={}){
 const root=new T.Group(),body=new T.Group();body.name='BassBody';root.add(body);
 const S=[[.500,.019,.004,-.025],[.486,.040,.027,-.050],[.455,.063,.049,-.069],[.415,.079,.071,-.083],[.367,.088,.093,-.098],[.31,.100,.119,-.118],[.245,.113,.143,-.139],[.16,.119,.153,-.148],[.05,.116,.150,-.153],[-.055,.103,.127,-.140],[-.17,.080,.096,-.099],[-.285,.049,.059,-.052],[-.374,.028,.034,-.031],[-.405,.025,.029,-.027]];
 // Monotone Hermite interpolation prevents shoulders and jaw acquiring polygonal steps.
 function section(z){let i=0;while(i<S.length-2&&z<S[i+1][0])i++;const a=S[i],b=S[i+1],u=Math.max(0,Math.min(1,(a[0]-z)/(a[0]-b[0]))),h=a[0]-b[0];return [1,2,3].map(k=>{const d=(b[k]-a[k])/h;function slope(j){if(j===0)return (S[1][k]-S[0][k])/(S[0][0]-S[1][0]);if(j===S.length-1)return (S[j][k]-S[j-1][k])/(S[j-1][0]-S[j][0]);const l=(S[j][k]-S[j-1][k])/(S[j-1][0]-S[j][0]),r=(S[j+1][k]-S[j][k])/(S[j][0]-S[j+1][0]);return l*r<=0?0:2*l*r/(l+r)}return (2*u*u*u-3*u*u+1)*a[k]+(u*u*u-2*u*u+u)*h*slope(i)+(-2*u*u*u+3*u*u)*b[k]+(u*u*u-u*u)*h*slope(i+1)})}
 function point(z,a){const [w,t,b]=section(z),s=Math.sin(a),v=Math.cos(a),head=Math.max(0,Math.min(1,(z-.24)/.17));return [w*s*(1+.045*head*Math.cos(a*2)),v*(v>=0?t:-b),z]}
 function surface(z,y,s){const [w,t,b]=section(z);const v=Math.max(-1,Math.min(1,y/(y>=0?t:-b)));const a=Math.acos(v)*s;return point(z,a)}
 const p=[],ix=[],uv=[],rows=96,sides=56;
 for(let i=0;i<=rows;i++){const z=.50-.905*i/rows;for(let j=0;j<=sides;j++){p.push(...point(z,j/sides*Math.PI*2));uv.push(i/rows,j/sides);if(i<rows&&j<sides){const n=i*(sides+1)+j;ix.push(n,n+1,n+sides+1,n+1,n+sides+2,n+sides+1)}}}
 for(const [row,z] of [[0,.5],[rows,-.405]]){const n=p.length/3;p.push(0,0,z);uv.push(row/rows,.5);for(let j=0;j<sides;j++){const k=row*(sides+1)+j;if(row===0)ix.push(n,k+1,k);else ix.push(n,k,k+1)}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();geo.computeBoundingSphere();
 const skin=new T.MeshStandardMaterial({color:0x89925b,roughness:.49,side:T.DoubleSide});if(stage2){Object.assign(skin,berthaSkinMaps(T,section));skin.color.setHex(0xffffff);skin.roughness=1;skin.bumpScale=.00115;skin.metalness=0;}skin.name='Skin_Bass';body.add(new T.Mesh(geo,skin));
 const finmat=new T.MeshStandardMaterial({color:0x66704b,roughness:.72,vertexColors:true,side:T.DoubleSide});finmat.name='Fin_Bass';
 // Curved fan membranes with individually tapering rays; no thick cartoon fins.
 function fan(base,edge,curve=.008){const p=[],col=[],ix=[],uv=[],n=edge.length;for(let i=0;i<n;i++){const t=i/(n-1),a=base(t),b=edge[i];for(let j=0;j<=6;j++){const u=j/6,v=a.map((x,k)=>x+(b[k]-x)*u);v[0]+=curve*Math.sin(Math.PI*u)*Math.sin(Math.PI*t);p.push(...v);uv.push(t,u);const shade=stage2?.77+.035*Math.sin(i*2.6)+.10*u:.72+.08*Math.sin(i*2.6)+.08*u;col.push(shade,shade*.98,shade*.89);if(i<n-1&&j<6){const k=i*7+j;ix.push(k,k+1,k+7,k+1,k+8,k+7)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();body.add(new T.Mesh(g,finmat))}
 const edge=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/(n-1),i));
 // Dorsal: spines rise in front and descend into a distinct notch.
 fan(t=>[0,section(.245-.35*t)[1]-.007,.245-.35*t],edge(21,(t,i)=>[0,section(.245-.35*t)[1]+.066*Math.pow(Math.sin(Math.PI*t),.75)*(.86+.14*Math.cos(i*Math.PI)),.245-.35*t]),.002);
 fan(t=>[0,section(-.12-.26*t)[1]-.004,-.12-.26*t],edge(18,(t,i)=>[0,section(-.12-.26*t)[1]+.055*Math.sin(Math.PI*t)*(.92+.08*Math.cos(i*Math.PI)),-.12-.26*t]),.003);
 fan(t=>[0,-.027+.056*t,-.405],edge(31,(t)=>[0,(t-.5)*.226,-.510+.029*(1-Math.abs(2*t-1))]),.006);
 fan(t=>[0,section(-.12-.24*t)[2]+.005,-.12-.24*t],edge(19,t=>[0,section(-.12-.24*t)[2]-.055*Math.sin(Math.PI*t),-.12-.24*t]),.004);
 for(const s of [-1,1]){
  fan(t=>[s*(.091+.008*t),-.020-.034*t,.256-.034*t],edge(19,t=>[s*(.100+.050*Math.sin(Math.PI*t)),-.034-.067*Math.sin(Math.PI*t),.255-.195*t]),s*.012);
  fan(t=>[s*.043,-.127,.13-.065*t],edge(15,t=>[s*(.047+.035*Math.sin(Math.PI*t)),-.135-.043*Math.sin(Math.PI*t),.12-.14*t]),s*.006);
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
  const operculum=edge(27,t=>{const z=.272-.041*Math.sin(Math.PI*t)+.018*t,a=s*(.38+2.48*t);const p=point(z,a);p[0]+=s*(stage2?.0023:.0008);return p});if(!stage2)groove(operculum,.0011,gill);if(stage2){const nostril=new T.Mesh(new T.SphereGeometry(.0031,12,8),new T.MeshStandardMaterial({color:0x343927,roughness:.82}));const n=surface(.437,.032,s);nostril.position.set(n[0]+s*.001,n[1],n[2]);nostril.rotation.y=s*Math.PI/2;nostril.scale.set(1,.48,.25);body.add(nostril);}
  const e=surface(.385,.041,s),eye=new T.Group();eye.position.set(e[0]+s*.001,e[1],e[2]);eye.rotation.y=s*(Math.PI/2-.16);body.add(eye);
  const eyeParts=stage2?[['Eye',0x272b20,.0195,0,.55],['Iris_Red',0x776442,.0157,.0078,.42],['Pupil',0x090d0c,.0105,.013,.42]]:[['Eye',0x232817,.019,0,.48],['Iris_Red',0x857145,.0156,.0078,.35],['Pupil',0x101210,.0109,.0124,.46]];
  for(const [name,c,r,z,sz] of eyeParts){const m=new T.MeshStandardMaterial({color:c,roughness:stage2?.18:.25});m.name=name;const o=new T.Mesh(new T.SphereGeometry(r,24,16),m);o.scale.z=sz;o.position.z=z;eye.add(o)}
 }
 // The deformation shader provides tail flex and respiratory gill movement;
 // a small whole-body yaw animation preserves the natural heading.
 const swim=new T.NumberKeyframeTrack('BassBody.rotation[y]',[0,.25,.5,.75,1],[0,.014,0,-.014,0]),idle=new T.NumberKeyframeTrack('BassBody.rotation[y]',[0,.5,1],[0,.006,0]);
 return {scene:root,animations:[new T.AnimationClip('Swim',1,[swim]),new T.AnimationClip('Idle',1,[idle])]};
}
