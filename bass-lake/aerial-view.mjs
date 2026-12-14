// Live overhead observer of existing simulation entities; no second fish simulation.
export function installAerialView({bounds,ground,fish,position,onSceneView=()=>{}}){
 const menu=document.getElementById('cleanMenu');if(!menu)return null;
 const button=document.createElement('button');button.id='aerialToggle';button.type='button';button.textContent='Aerial lake view';menu.prepend(button);
 const panel=document.createElement('section');panel.id='aerialLake';panel.hidden=true;panel.setAttribute('aria-label','Live overhead lake observer');panel.style.cssText='position:absolute;inset:0;z-index:30;background:#102b29;display:flex;flex-direction:column;color:#eaf3de;font:13px system-ui;padding:calc(env(safe-area-inset-top) + 8px) 8px calc(env(safe-area-inset-bottom) + 8px);box-sizing:border-box';
 const style=document.createElement('style');style.textContent='#aerialLake[hidden]{display:none!important} #aerialLake button{position:static;min-height:44px;padding:6px 10px;background:#203d35;color:white;border:1px solid #a9bf99;border-radius:7px} #aerialLake canvas{min-height:0;flex:1;width:100%;height:100%;touch-action:none}';document.head.append(style);
 const top=document.createElement('header');top.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap';
 const close=document.createElement('button');close.textContent='Underwater view';const zoom=document.createElement('button');zoom.textContent='Nearby fish';const label=document.createElement('span');const sceneView=document.createElement('button');sceneView.type='button';sceneView.textContent='3D overhead';top.append(close,zoom,sceneView,label);
 const canvas=document.createElement('canvas');canvas.setAttribute('aria-label','Live overhead map of fish locations');const legend=document.createElement('small');legend.textContent='Gold: bass · Red: Big Bertha · Silver: shad/shiners · Green: bluegill · Brown: catfish · Pink: trout · Orange: carp · White: viewer. Symbols enlarged for visibility.';
 panel.append(top,canvas,legend);document.body.append(panel);const g=canvas.getContext('2d');
 let nearby=false,timer=null,back=null,priorKey='',sceneMode=false;
 function setScene(v){sceneMode=v;canvas.style.visibility=v?'hidden':'visible';panel.style.background=v?'transparent':'#102b29';sceneView.textContent=v?'Fish map':'3D overhead';zoom.hidden=v;legend.textContent=v?'Local 3D overhead · same living fish and habitat · underwater optics remain active':'Gold: bass · Red: Big Bertha · Silver: shad/shiners · Green: bluegill · Brown: catfish · Pink: trout · Orange: carp · White: viewer. Symbols enlarged for visibility.';top.style.background=v?'#102b29d9':'transparent';label.textContent=v?'Local overhead camera':'';onSceneView(v);if(!v)draw();}
 function draw(){
  if(panel.hidden||sceneMode||!g)return;
  const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const p=position(),span=nearby?Math.min(36,bounds.maxX-bounds.minX):bounds.maxX-bounds.minX,spanZ=nearby?Math.min(36,bounds.maxZ-bounds.minZ):bounds.maxZ-bounds.minZ;
  const cx=nearby?p.x:(bounds.minX+bounds.maxX)/2,cz=nearby?p.z:(bounds.minZ+bounds.maxZ)/2,s=Math.min(w/span,h/spanZ),X=x=>w/2+(x-cx)*s,Y=z=>h/2+(z-cz)*s;
  const key=[w,h,nearby,nearby?Math.round(cx):cx,nearby?Math.round(cz):cz].join(':');
  if(!back||priorKey!==key){priorKey=key;back=document.createElement('canvas');back.width=w;back.height=h;const q=back.getContext('2d');for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=4){const x=cx+(i-w/2)/s,z=cz+(j-h/2)/s,d=8-ground(x,z);q.fillStyle=x<bounds.minX||x>bounds.maxX||z<bounds.minZ||z>bounds.maxZ?'#263c29':d<=0?'#6b724d':d<2?'#638f73':d<6?'#3e7770':d<13?'#275763':'#163c50';q.fillRect(i,j,4,4)}}
  g.drawImage(back,0,0);const all=fish();let shown=0;
  for(const f of all){const x=X(f.x),y=Y(f.z);if(x<0||y<0||x>w||y>h)continue;shown++;const big=f.key==='trophy-0'||f.id==='trophy-0';g.fillStyle=big?'#ff654c':f.species==='largemouth-bass'?'#e5c16b':f.species==='channel-catfish'?'#af8055':f.species==='common-carp'?'#e3a35d':f.species==='rainbow-trout'?'#f1a4c2':f.species==='bluegill'?'#a7d674':f.species==='crayfish'?'#d98d6e':'#c2e3ea';g.globalAlpha=Math.max(.42,1-(8-f.y)*.022);g.beginPath();g.ellipse(x,y,big?5:Math.max(1.4,Math.min(4,(f.length??.2)*5)),big?3:1.5,Number.isFinite(f.yaw)?-f.yaw+Math.PI/2:0,0,Math.PI*2);g.fill();if(big){g.globalAlpha=1;g.font='11px system-ui';g.fillText('Big Bertha',x+7,y-4)}}
  g.globalAlpha=1;g.strokeStyle='white';g.beginPath();g.arc(X(p.x),Y(p.z),4,0,Math.PI*2);g.stroke();label.textContent=shown+' / '+all.length+' visible entities · '+(nearby?'local view':'whole lake');
 }
 function show(open){panel.hidden=!open;if(open){document.getElementById('cleanToggle')?.click();draw();timer=setInterval(draw,200)}else{clearInterval(timer);timer=null;setScene(false);document.getElementById('cleanToggle')?.focus({preventScroll:true})}}
 button.onclick=()=>show(true);close.onclick=()=>show(false);sceneView.onclick=()=>setScene(!sceneMode);zoom.onclick=()=>{nearby=!nearby;zoom.textContent=nearby?'Whole lake':'Nearby fish';draw()};document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)show(false)});window.addEventListener('pagehide',()=>clearInterval(timer),{once:true});
 return {open:()=>!panel.hidden,scene:()=>sceneMode};
}
