// Original, normalized largemouth facial landmarks. +Z is forward.
// Shared by the mesh and texture so lip and opercular shading follow the sculpt.
const clamp=t=>Math.max(0,Math.min(1,t));
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export const jaw4=Object.freeze([[.251,-.055],[.277,-.063],[.310,-.060],[.350,-.048],[.390,-.036],[.430,-.026],[.466,-.016],[.490,-.008],[.500,-.005]].map(Object.freeze));
export function jawHeight(z){for(let i=1;i<jaw4.length;i++){const [a,y]=jaw4[i-1],[b,v]=jaw4[i];if(z<=b&&z>=a)return y+(v-y)*(z-a)/(b-a)}return z<jaw4[0][0]?jaw4[0][1]:jaw4.at(-1)[1]}
export function facialLandmarks(z,y,angle){
 const a=Math.acos(Math.cos(angle)),side=Math.abs(Math.sin(angle)),flank=smooth(.22,.65,side),jawMask=smooth(.247,.273,z)*flank,dy=y-jawHeight(z);
 const gillT=clamp((a-.30)/2.53),gillZ=.247-.037*Math.sin(Math.PI*gillT)+.038*gillT;
 const gillMask=smooth(.26,.48,a)*(1-smooth(2.68,2.90,a));
 const gaussian=(x,r)=>Math.exp(-Math.pow(x/r,2));
 return {jawMask,seam:jawMask*gaussian(dy,.0042),lip:jawMask*gaussian(dy+.009,.007),upperLip:jawMask*gaussian(dy-.006,.005),maxilla:jawMask*gaussian(dy-.016,.013)*(1-smooth(.42,.49,z)),hinge:flank*gaussian(z-.267,.018)*gaussian(y+.055,.019),gill:gillMask*gaussian(z-gillZ,.005),gillEdge:gillMask*gaussian(z-gillZ-.010,.009),plate:gillMask*gaussian(z-gillZ-.042,.039),preop:gillMask*gaussian(z-gillZ-.080,.009),socket:flank*gaussian(z-.377,.024)*gaussian(y-.050,.019),brow:flank*gaussian(z-.377,.035)*gaussian(y-.071,.012),cheek:flank*gaussian(z-.326,.053)*gaussian(y+.018,.047)};
}
export function sculptFace(z,x,y,a){
 const f=facialLandmarks(z,y,a),s=Math.sign(Math.sin(a));
 x+=s*(-.007*f.seam+.006*f.lip+.0025*f.upperLip+.0065*f.maxilla+.004*f.hinge-.005*f.gill+.0035*f.gillEdge+.005*f.plate-.0015*f.preop-.0045*f.socket+.0032*f.brow+.004*f.cheek);
 // Blunt, slightly projecting lower jaw with a tapered upper snout.
 const nose=smooth(.442,.50,z),lower=1-smooth(-.035,.004,y);
 return [x,y-.005*nose*lower,z+nose*(.007*lower-.006*(1-lower))];
}
