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
export function createRenderSizer(renderer,camera,{stableBuffer=false}={}){
 let width=0,height=0,scale=0;
 return function resize(w,h,dpr){
  if(!Number.isFinite(w)||!Number.isFinite(h)||!Number.isFinite(dpr)||w<=0||h<=0||dpr<=0)return false;
  if(w===width&&h===height&&dpr===scale)return false;
  // WebKit: allocate the canvas before making the context, keep that backing
  // store stable across adaptive quality and viewport changes, and project to
  // the live CSS aspect. Other engines retain the normal adaptive resize.
  if(!stableBuffer){renderer.setDrawingBufferSize(w,h,dpr);renderer.resetState();renderer.setViewport(0,0,w,h);ensureViewport(renderer);}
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

// A GPU can report a full viewport while rasterizing only a lower-left
// rectangle. Identify the characteristic two straight clear-color borders,
// rather than treating ordinary flat sky/water as an error.
export function hasCornerClipping(rgba,w,h){
 if(w<32||h<32||rgba.length!==w*h*4)return false;
 const N=32,ref=(Math.floor(h*.98)*w+Math.floor(w*.98))*4;
 const blank=(x,y)=>{const k=(Math.floor(h*(y+.5)/N)*w+Math.floor(w*(x+.5)/N))*4;return Math.abs(rgba[k]-rgba[ref])+Math.abs(rgba[k+1]-rgba[ref+1])+Math.abs(rgba[k+2]-rgba[ref+2])<=6};
 const a=Array.from({length:N},(_,y)=>Array.from({length:N},(_,x)=>blank(x,y)));
 for(let cy=6;cy<N-3;cy++)for(let cx=6;cx<N-3;cx++){
  let outside=0,clear=0,vertical=0,horizontal=0;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(x>=cx||y>=cy){outside++;if(a[y][x])clear++}
  if(clear/outside<.985)continue;
  for(let y=0;y<cy;y++)if(!a[y][cx-1]&&a[y][cx])vertical++;
  for(let x=0;x<cx;x++)if(!a[cy-1][x]&&a[cy][x])horizontal++;
  if(vertical/cy>.70&&horizontal/cx>.70)return true;
 }
 return false;
}
