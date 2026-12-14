import {bounds,destinations,safeDestination,lakeDepth,regionAt} from './expanded-terrain.mjs';
export function installLakeMap({ground,blocked,position,heading=()=>NaN,travel,sample,world=null}){
 const area=world?.bounds??bounds,locations=world?.destinations??destinations,safe=world?.safeDestination??safeDestination,region=world?.regionAt??regionAt;
 const panel=document.createElement('section');panel.id='expandedLakeMap';panel.setAttribute('aria-label','Lake navigation');panel.style.cssText='position:absolute;z-index:8;left:calc(env(safe-area-inset-left) + 10px);top:calc(env(safe-area-inset-top) + 90px);max-width:calc(100% - 20px);color:#f0ead8;font:12px system-ui;pointer-events:none';
 const toggle=document.createElement('button');toggle.type='button';toggle.id='lakeMapToggle';toggle.setAttribute('aria-label','Open lake navigation map');toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','lakeMapDetails');toggle.style.cssText='position:static;min-height:44px;padding:8px 12px;background:#142d27ee;color:#f0e3c8;border:1px solid #9aaa85;border-radius:7px;pointer-events:auto;display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px;font-size:10px';
 const mini=document.createElement('canvas');mini.width=84;mini.height=70;mini.setAttribute('aria-hidden','true');mini.style.cssText='width:76px;height:64px;display:block;border-radius:4px;pointer-events:none';const mg=mini.getContext('2d');const toggleLabel=document.createElement('span');toggleLabel.textContent='Lake map ▾';toggle.append(mini,toggleLabel);
 const box=document.createElement('div');box.id='lakeMapDetails';box.hidden=true;box.style.cssText='margin-top:5px;width:min(330px,calc(100vw - 28px));max-height:calc(100dvh - 240px);overflow:auto;box-sizing:border-box;padding:8px;background:#102721f5;border:1px solid #91a88c;border-radius:8px;pointer-events:auto';
 const title=document.createElement('strong');title.textContent='DEEPWATER · fictional reservoir';
 const c=document.createElement('canvas');c.width=244;c.height=240;c.setAttribute('aria-label','Depth map of the expanded lake');c.style.cssText='width:100%;height:140px;touch-action:auto;display:block;margin:4px 0';
 const g=c.getContext('2d'),sx=x=>(x-area.minX)/(area.maxX-area.minX)*c.width,sz=z=>(z-area.minZ)/(area.maxZ-area.minZ)*c.height;
 const bg=document.createElement('canvas');bg.width=c.width;bg.height=c.height;const q=bg.getContext('2d');
 for(let j=0;j<c.height;j+=3)for(let i=0;i<c.width;i+=3){const x=area.minX+i/c.width*(area.maxX-area.minX),z=area.minZ+j/c.height*(area.maxZ-area.minZ),d=lakeDepth(x,z,ground);q.fillStyle=d<=0?'#746449':d<1.5?'#8fae78':d<5?'#527f70':d<10?'#305c62':d<15?'#203e53':'#15293e';q.fillRect(i,j,3,3);}
 const legend=document.createElement('small');legend.textContent='Green: shallows · Dark blue: deepest water · White arrow: your heading';
 const readout=document.createElement('p');readout.style.cssText='margin:6px 0;line-height:1.3';
 const list=document.createElement('div');list.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:5px';
 let selected='home',lastTravel=null;
 function drawMini(){
  if(!mg)return;
  mg.drawImage(bg,0,0,mini.width,mini.height);
  const p=position(),x=sx(p.x)/c.width*mini.width,y=sz(p.z)/c.height*mini.height;
  if(!Number.isFinite(x)||!Number.isFinite(y))return;
  const px=Math.max(6,Math.min(mini.width-6,x)),py=Math.max(6,Math.min(mini.height-6,y)),a=heading();
  mg.fillStyle='#fff';mg.strokeStyle='#132321';mg.lineWidth=2;
  mg.beginPath();
  if(Number.isFinite(a)){mg.moveTo(px-7*Math.sin(a),py-7*Math.cos(a));mg.lineTo(px+5*Math.sin(a)+4*Math.cos(a),py+5*Math.cos(a)-4*Math.sin(a));mg.lineTo(px+5*Math.sin(a)-4*Math.cos(a),py+5*Math.cos(a)+4*Math.sin(a));mg.closePath()}
  else mg.arc(px,py,4,0,Math.PI*2);
  mg.fill();mg.stroke();
 }
 function draw(){g.drawImage(bg,0,0);g.font='10px system-ui';for(let i=0;i<locations.length;i++){const s=locations[i];g.fillStyle='#e1c58d';g.beginPath();g.arc(sx(s.x),sz(s.z),4,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.fillText(String(i+1),sx(s.x)+6,sz(s.z)-3)}
 const p=position(),e=sample();g.fillStyle='#fff';g.strokeStyle='#161c1b';g.lineWidth=2;g.beginPath();g.arc(sx(p.x),sz(p.z),5,0,Math.PI*2);g.fill();g.stroke();readout.textContent=(e.depthM*3.28084).toFixed(1)+' ft deep · '+(e.tempC*1.8+32).toFixed(1)+'°F · '+e.oxygenMgL.toFixed(1)+' mg/L oxygen (scenario)';}
 for(let i=0;i<locations.length;i++){const site=locations[i],b=document.createElement('button');b.type='button';b.dataset.destination=site.id;b.textContent=(i+1)+'. '+site.name;b.style.cssText='position:static;min-height:44px;padding:5px;background:#244439;color:#f2e7cf;border:1px solid #819b83;border-radius:5px;font:12px system-ui';b.onclick=()=>{const p=safe(site,ground,blocked);if(!p){readout.textContent='No safe viewing position available.';return}travel(p,site);selected=site.id;lastTravel=p;draw();setOpen(false);drawMini()};list.append(b)}
 box.append(title,c,legend,readout,list);panel.append(toggle,box);document.body.append(panel);
 function alignMap(){const rect=toggle.getBoundingClientRect(),bottomDock=document.body.classList.contains('clean-view');const available=bottomDock?rect.top-12:window.innerHeight-rect.bottom-20;box.style.maxHeight=Math.max(0,Math.floor(available))+'px';}
 function setOpen(open){box.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'Close lake navigation map':'Open lake navigation map');panel.style.zIndex=open?'10001':'8';toggleLabel.textContent=open?'Close map ▴':'Lake map ▾';if(open){alignMap();draw()}}
 toggle.onclick=()=>setOpen(box.hidden);
 document.addEventListener('pointerdown',e=>{if(!box.hidden&&!panel.contains(e.target))setOpen(false)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){setOpen(false);toggle.focus({preventScroll:true})}});
 window.addEventListener('resize',alignMap);
 // Keep the locator current while swimming without adding work to the 3D render loop.
 function refresh(){if(document.hidden)return;drawMini();if(!box.hidden)draw()}
 refresh();const timer=setInterval(refresh,250);
 window.addEventListener('pagehide',e=>{if(!e.persisted)clearInterval(timer)});
 return {metrics:()=>({selected,lastTravel,region:region(position().x,position().z),destinations:locations.map(s=>({id:s.id,name:s.name,safe:!!safe(s,ground,blocked),bottomDepth:lakeDepth(s.x,s.z,ground)}))})};
}
