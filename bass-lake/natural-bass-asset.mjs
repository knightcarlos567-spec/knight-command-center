import {berthaSkinMaps} from './bertha-skin-maps.mjs?v=species-anatomy-3';
import {faceField} from './bertha-face.mjs?v=species-anatomy-2';
// Original authored candidate largemouth mesh. Length = 1 m in model space.
// Morphology is an artistic approximation; simulation lengths are unchanged.
export function buildNaturalBass(T){
 const root=new T.Group(),body=new T.Group();body.name='BassBody';root.add(body);
 // z, half breadth, upper contour, lower contour; nose to caudal peduncle.
 const stations=[[.49,.018,.017,-.025],[.475,.047,.035,-.048],[.46,.065,.047,-.062],[.40,.083,.070,-.083],[.33,.091,.104,-.092],[.25,.105,.130,-.112],[.15,.111,.146,-.131],[.03,.107,.139,-.142],[-.10,.095,.112,-.119],[-.23,.070,.083,-.082],[-.34,.040,.048,-.044],[-.40,.026,.034,-.030]];
 function contour(z){let i=0;while(i<stations.length-2&&z<stations[i+1][0])i++;const a=stations[i],b=stations[i+1],t=Math.max(0,Math.min(1,(a[0]-z)/(a[0]-b[0])));return a.slice(1).map((v,k)=>v+(b[k+1]-v)*t)}
 function skinPoint(z,angle){const [w,top,bot]=contour(z),v=Math.cos(angle),s=Math.sin(angle),y=v*(v>=0?top:-bot);let x=s*w;if(z>.19){const f=faceField(z,y,angle);x+=Math.sign(s)*(-.0038*f.seam+.0034*f.lowerLip+.0045*f.maxilla-.0029*f.gill+.0036*f.plate-.0033*f.socket+.0023*f.brow);}return [x,y,z]}
 const p=[],uv=[],ix=[],rows=80,sides=48;
 for(let i=0;i<=rows;i++){let z=.49-.89*i/rows;for(let j=0;j<=sides;j++){p.push(...skinPoint(z,2*Math.PI*j/sides));uv.push(i/rows,j/sides);if(i<rows&&j<sides){let k=i*(sides+1)+j;ix.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)}}}
 // Close the nose and tail with indexed end caps; avoid black openings in head-on views.
 for(const [row,z] of [[0,.49],[rows,-.40]]){const n=p.length/3;p.push(0,0,z);uv.push(row/rows,.5);for(let j=0;j<sides;j++){const k=row*(sides+1)+j;if(row===0)ix.push(n,k+1,k);else ix.push(n,k,k+1)}}
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geometry.setIndex(ix);geometry.computeVertexNormals();
 const skin=new T.MeshStandardMaterial({...berthaSkinMaps(T,contour,{stage4:true}),color:0xffffff,bumpScale:.0012,roughness:.52,side:T.DoubleSide});skin.name='Skin_Bass';body.add(new T.Mesh(geometry,skin));
 const finMat=new T.MeshStandardMaterial({color:0x596343,roughness:.65,transparent:true,opacity:.94,side:T.DoubleSide,vertexColors:true});finMat.name='Fin_Bass';
 function fin(base,edge){const pp=[],cc=[],ii=[];for(let j=0;j<edge.length;j++){const t=j/(edge.length-1),a=base(t),b=edge[j];for(let k=0;k<5;k++){const u=k/4;pp.push(...a.map((v,l)=>v+(b[l]-v)*u));const q=.73+.075*Math.cos(j*Math.PI)+.09*u;cc.push(q,q,q*.89);if(j<edge.length-1&&k<4){const n=j*5+k;ii.push(n,n+1,n+5,n+1,n+6,n+5)}}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pp,3));g.setAttribute('color',new T.Float32BufferAttribute(cc,3));g.setIndex(ii);g.computeVertexNormals();body.add(new T.Mesh(g,finMat))}
 fin(t=>[0,contour(.24-.34*t)[1]-.005,.24-.34*t],Array.from({length:21},(_,i)=>{const t=i/20,z=.24-.34*t;return [0,contour(z)[1]+.064*Math.pow(Math.sin(Math.PI*t),.74)*(.91+.09*Math.cos(i*Math.PI)),z]}));
 fin(t=>[0,contour(-.11-.25*t)[1]-.004,-.11-.25*t],Array.from({length:19},(_,i)=>{const t=i/18,z=-.11-.25*t;return [0,contour(z)[1]+.050*Math.sin(Math.PI*t),z]}));
 fin(t=>[0,-.030+.060*t,-.40],Array.from({length:25},(_,i)=>{const t=i/24,q=2*t-1;return [0,q*.114,-.472-.035*Math.pow(Math.sin(Math.PI*t),.6)-.010*Math.abs(q)*Math.sin(Math.PI*t)+.025*Math.exp(-Math.pow(q/.31,2))]}));
 fin(t=>[0,-.100+.059*t,-.15-.19*t],Array.from({length:12},(_,i)=>{const t=i/11;return [0,-.101+.051*t-.061*Math.sin(Math.PI*t),-.15-.19*t]}));
 for(const s of [-1,1]){fin(t=>[s*.084,-.015-.043*t,.27-.035*t],Array.from({length:12},(_,i)=>{const t=i/11;return [s*(.093+.075*Math.sin(Math.PI*t)),-.034-.104*Math.sin(Math.PI*t),.25-.22*t]}));fin(t=>[s*.044,-.105,.10-.08*t],Array.from({length:10},(_,i)=>{const t=i/9;return [s*(.047+.052*Math.sin(Math.PI*t)),-.108-.070*Math.sin(Math.PI*t),.10-.14*t]}));}
 for(const s of [-1,1]){
   const eye=new T.Group();const v=skinPoint(.378,s*Math.acos(.048/contour(.378)[1]));eye.position.set(v[0]+s*.002,v[1],v[2]);eye.rotation.y=s*(Math.PI/2-.18);body.add(eye);
   for(const [name,color,r,z] of [['Eye',0x182017,.020,0],['Iris_Red',0x806233,.016,.009],['Pupil',0x101411,.0108,.019]]){const m=new T.MeshStandardMaterial({color,roughness:.21});m.name=name;const o=new T.Mesh(new T.SphereGeometry(r,16,10),m);o.scale.z=.46;o.position.z=z;eye.add(o)}
 }
 const swim=new T.NumberKeyframeTrack('BassBody.rotation[y]',[0,.25,.5,.75,1],[0,.028,0,-.028,0]),idle=new T.NumberKeyframeTrack('BassBody.rotation[y]',[0,.5,1],[0,.012,0]);
 return {scene:root,animations:[new T.AnimationClip('Swim',1,[swim]),new T.AnimationClip('Idle',1,[idle])]};
}
