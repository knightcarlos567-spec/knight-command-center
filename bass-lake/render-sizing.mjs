// Some WebKit contexts retain a stale native viewport when the canvas backing
// store changes. Reconcile the native viewport with the actual drawing buffer.
export function ensureViewport(renderer){
 const gl=renderer.getContext();
 if(gl.isContextLost()||!gl.drawingBufferWidth||!gl.drawingBufferHeight)return false;
 const v=gl.getParameter(gl.VIEWPORT),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 if(v[0]===0&&v[1]===0&&v[2]===w&&v[3]===h)return false;
 gl.viewport(0,0,w,h);return true;
}
// Resize only when the logical viewport or render scale actually changes.
export function createRenderSizer(renderer,camera){
 let width=0,height=0,scale=0;
 return function resize(w,h,dpr){
  if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(dpr)||w<=0||h<=0||dpr<=0)return false;
  if(w===width&&h===height&&dpr===scale)return false;
  renderer.setDrawingBufferSize(w,h,dpr);
  renderer.resetState();renderer.setViewport(0,0,w,h);ensureViewport(renderer);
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
