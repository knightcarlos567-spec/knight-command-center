// Shared landmark field for the head sculpt and its original texture atlas.
// Normalized model coordinates: +z toward the snout, y up, x across the skull.
export const jawLandmarks=Object.freeze([[.252,-.071],[.280,-.072],[.320,-.064],[.365,-.049],[.408,-.034],[.450,-.019],[.478,-.009],[.498,-.006]].map(Object.freeze));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const smoothFace=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function jawLine(z){for(let i=1;i<jawLandmarks.length;i++){const p=jawLandmarks[i-1],q=jawLandmarks[i];if(z<=q[0])return p[1]+(q[1]-p[1])*clamp((z-p[0])/(q[0]-p[0]));}return -.006;}
export function faceField(z,y,a){
 const flank=Math.abs(Math.sin(a)),angle=Math.acos(clamp(Math.cos(a),-1,1)),d=y-jawLine(z),g=t=>Math.exp(-t*t);
 const front=smoothFace(.463,.50,z);
 const jawMask=smoothFace(.249,.275,z)*Math.max(smoothFace(.14,.55,flank),front*.94);
 const seam=jawMask*g(d/.0025),lowerLip=jawMask*g((d+.006)/.0052),upperLip=jawMask*g((d-.0048)/.0042);
 const maxilla=jawMask*g((d-.015)/.012)*(1-smoothFace(.41,.49,z))*smoothFace(.255,.285,z);
 const t=clamp((angle-.38)/2.48),gillZ=.257-.044*Math.sin(Math.PI*t)+.023*t;
 const gillMask=smoothFace(.35,.55,angle)*(1-smoothFace(2.62,2.88,angle));
 const gill=gillMask*g((z-gillZ)/.0048),plate=gillMask*g((z-gillZ-.027)/.027);
 const socket=g((z-.378)/.027)*g((y-.048)/.022)*smoothFace(.28,.76,flank);
 const brow=g((z-.378)/.037)*g((y-.068)/.012)*smoothFace(.24,.75,flank);
 const cheek=g((z-.309)/.047)*g((y+.014)/.052)*smoothFace(.30,.80,flank);
 return {seam,lowerLip,upperLip,maxilla,gill,plate,socket,brow,cheek,front,d};
}
