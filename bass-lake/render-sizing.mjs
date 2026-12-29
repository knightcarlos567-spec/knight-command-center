// Resize only when the logical viewport or render scale actually changes.
export function createRenderSizer(renderer,camera){
 let width=0,height=0,scale=0;
 return function resize(w,h,dpr){
  if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(dpr)||w<=0||h<=0||dpr<=0)return false;
  if(w===width&&h===height&&dpr===scale)return false;
  // Use an integer-sized physical framebuffer. CSS alone sets the logical canvas size.
  if(renderer.getPixelRatio()!==1)renderer.setPixelRatio(1);
  renderer.setSize(Math.max(1,Math.round(w*dpr)),Math.max(1,Math.round(h*dpr)),false);
  const aspect=w/h;
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix();}
  width=w;height=h;scale=dpr;
  return true;
 };
}

// Restrict fixed resolution to explicit diagnostic camera URLs.
export function fixedReviewScale(review,raw){
 if(!review||typeof raw!=='string'||raw.trim()==='')return null;
 const scale=Number(raw);
 return Number.isFinite(scale)&&scale>=.5&&scale<=1.65?scale:null;
}

// Aerial observation is large-scale: retain a stable CSS-pixel framebuffer on phones.
// Avoid recurrent backing-store reallocations while the user compares water modes.
export function stableAerialScale(width,height,dpr){
 if(![width,height,dpr].every(Number.isFinite)||width<=0||height<=0||dpr<=0)throw RangeError('Invalid aerial render dimensions');
 return Math.min(1,dpr,Math.sqrt(650000/(width*height)));
}
