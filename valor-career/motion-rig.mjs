// Articulated 2D rig using the existing original painted horse/rider sprite.
// Source guide is 570x512; the WebP is tightly cropped to the figure.
const GW=570,GH=512,CROP=[17,5,533,493],TAU=Math.PI*2;
const P=(x,y)=>[x,y];
const legs=[
 {root:P(151,335),knee:P(133,389),hoof:P(130,477),upper:[[126,329],[173,335],[163,367],[151,395],[121,399],[116,380]],lower:[[119,382],[149,383],[145,410],[132,449],[143,472],[151,491],[112,497],[96,481],[108,451]],phase:.48},
 {root:P(213,337),knee:P(219,398),hoof:P(263,480),upper:[[192,332],[237,332],[239,369],[234,406],[203,412],[194,389]],lower:[[200,389],[235,391],[239,423],[267,461],[286,484],[284,499],[244,498],[234,478],[213,445]],phase:.62},
 {root:P(387,326),knee:P(359,395),hoof:P(333,477),upper:[[363,320],[413,318],[404,350],[380,403],[347,410],[339,389]],lower:[[344,382],[374,389],[367,415],[347,454],[353,481],[364,493],[327,499],[311,482],[320,456]],phase:.04},
 {root:P(436,323),knee:P(459,391),hoof:P(477,477),upper:[[412,315],[455,314],[471,344],[477,388],[467,408],[444,402],[432,365]],lower:[[444,379],[475,382],[483,408],[482,443],[493,476],[491,494],[467,496],[452,477],[455,443]],phase:.20}
];
const bodyMask=[[0,0],[570,0],[570,325],[455,325],[455,343],[406,343],[395,352],[345,353],[316,365],[272,365],[235,363],[192,363],[164,351],[116,344],[103,380],[88,438],[20,470],[0,470]];
const horseMask=[[0,215],[77,211],[134,208],[199,207],[238,220],[280,228],[329,220],[354,170],[389,126],[430,97],[482,72],[530,80],[558,165],[558,230],[485,260],[463,314],[455,343],[406,343],[395,352],[345,353],[316,365],[272,365],[235,363],[192,363],[164,351],[116,344],[103,380],[88,438],[20,470],[0,470]];
const riderMask=[[192,12],[290,0],[327,20],[343,68],[335,97],[344,132],[371,151],[371,177],[344,188],[353,218],[347,265],[346,315],[324,336],[291,338],[273,308],[257,280],[241,276],[209,267],[206,229],[180,218],[151,230],[94,273],[21,298],[9,255],[33,184],[93,152],[149,137],[204,103],[230,76],[192,60]];
function layer(src,poly){
 const c=document.createElement('canvas');c.width=GW;c.height=GH;const g=c.getContext('2d');
 g.beginPath();poly.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.clip();g.drawImage(src,...CROP);return c;
}
const frames=[
 [0,-.68,-.63],[.16,.00,-.17],[.32,.59,.42],[.46,.76,1.19],[.60,.35,1.47],[.77,-.44,.88],[.91,-.91,-.25],[1,-.68,-.63]
];
function angles(phase){
 const t=((phase%1)+1)%1;let i=0;while(i<frames.length-2&&frames[i+1][0]<t)i++;
 const a=frames[i],b=frames[i+1],u=(t-a[0])/(b[0]-a[0]),e=u*u*(3-2*u);return [a[1]+(b[1]-a[1])*e,a[2]+(b[2]-a[2])*e];
}
function dist(a,b){return Math.hypot(b[0]-a[0],b[1]-a[1])}
function dir(a,b){return Math.atan2(b[1]-a[1],b[0]-a[0])}
function segment(g,img,a,b,A,B){
 const scale=dist(A,B)/dist(a,b),rotation=dir(A,B)-dir(a,b);
 g.save();g.translate(...A);g.rotate(rotation);g.scale(scale,scale);g.translate(-a[0],-a[1]);g.drawImage(img,0,0);g.restore();
}
export function makeRig(src){
 const body=layer(src,bodyMask),horse=layer(src,horseMask),rider=layer(src,riderMask);
 const parts=legs.map(l=>({...l,u:layer(src,l.upper),d:layer(src,l.lower)}));
 // Cover the small missing saddle section with existing barding texture; never invent a second rider.
 const q=horse.getContext('2d');q.save();q.beginPath();q.moveTo(235,228);q.lineTo(339,222);q.lineTo(345,333);q.lineTo(235,339);q.closePath();q.clip();
 q.drawImage(body,145,225,88,110,235,225,110,114);q.restore();
 function draw(g,{phase=0,moving=false,riderless=false}={}){
  for(const l of parts){
   if(!moving){g.drawImage(l.u,0,0);g.drawImage(l.d,0,0);continue}
   const [a,b]=angles(phase+l.phase),L=dist(l.root,l.knee),M=dist(l.knee,l.hoof),sign=l.phase>.3?.88:1;
   const knee=[l.root[0]+Math.sin(a*sign)*L,l.root[1]+Math.cos(a*sign)*L],hoof=[knee[0]+Math.sin(b*sign)*M,knee[1]+Math.cos(b*sign)*M];
   segment(g,l.u,l.root,l.knee,l.root,knee);segment(g,l.d,l.knee,l.hoof,knee,hoof);
  }
  g.drawImage(riderless?horse:body,0,0);
 }
 return {draw,rider,width:GW,height:GH};
}
