import {bounds,destinations,safeDestination,lakeDepth,regionAt} from './expanded-terrain.mjs';
export function installLakeMap({ground,blocked,position,travel,sample,world=null}){
 const area=world?.bounds??bounds,locations=world?.destinations??destinations,safe=world?.safeDestination??safeDestination,region=world?.regionAt??regionAt;
 const panel=document.createElement('section');panel.id='expandedLakeMap';panel.setAttribute('aria-label','Lake navigation');panel.style.cssText='position:absolute;z-index:8;left:10px;top:calc(env(safe-area-inset-top) + 174px);max-width:calc(100% - 20px);color:#f0ead8;font:12px system-ui;pointer-events:none';
 const toggle=document.createElement('button');toggle.type='button';toggle.id='lakeMapToggle';toggle.textContent='Lake map';toggle.setAttribute('aria-expanded','false');toggle.style.cssText='position:static;min-height:44px;padding:8px 12px;background:#142d27ee;color:#f0e3c8;border:1px solid #9aaa85;border-radius:7px;pointer-events:auto';
 const box=document.createElement('div');box.hidden=true;box.style.cssText='margin-top:5px;width:min(330px,calc(100vw - 28px));max-height:calc(100dvh - 240px);overflow:auto;box-sizing:border-box;padding:8px;background:#102721f5;border:1px solid #91a88c;border-radius:8px;pointer-events:auto';
 const title=document.createElement('strong');title.textContent='DEEPWATER · fictional reservoir';
 const c=document.createElement('canvas');c.width=244;c.height=240;c.setAttribute('aria-label','Depth map of the expanded lake');c.style.cssText='width:100%;height:140px;touch-action:auto;display:block;margin:4px 0';
 const g=c.getContext('2d'),sx=x=>(x-area.minX)/(area.maxX-area.minX)*c.width,sz=z=>(z-area.minZ)/(area.maxZ-area.minZ)*c.height;
 const bg=document.createElement('canvas');bg.width=c.width;bg.height=c.height;const q=bg.getContext('2d');
 for(let j=0;j<c.height;j+=3)for(let i=0;i<c.width;i+=3){const x=area.minX+i/c.width*(area.maxX-area.minX),z=area.minZ+j/c.height*(area.maxZ-area.minZ),d=lakeDepth(x,z,ground);q.fillStyle=d<=0?'#746449':d<1.5?'#8fae78':d<5?'#527f70':d<10?'#305c62':d<15?'#203e53':'#15293e';q.fillRect(i,j,3,3);}
 const legend=document.createElement('small');legend.textContent='Green: shallows · Dark blue: deepest water';
 const readout=document.createElement('p');readout.style.cssText='margin:6px 0;line-height:1.3';
 const list=document.createElement('div');list.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:5px';
 let selected='home',lastTravel=null;
 function draw(){g.drawImage(bg,0,0);g.font='10px system-ui';for(let i=0;i<locations.length;i++){const s=locations[i];g.fillStyle='#e1c58d';g.beginPath();g.arc(sx(s.x),sz(s.z),4,0,Math.PI*2);g.fill();g.fillStyle='#fff';g.fillText(String(i+1),sx(s.x)+6,sz(s.z)-3)}
 const p=position(),e=sample();g.fillStyle='#fff';g.strokeStyle='#161c1b';g.lineWidth=2;g.beginPath();g.arc(sx(p.x),sz(p.z),5,0,Math.PI*2);g.fill();g.stroke();readout.textContent=(e.depthM*3.28084).toFixed(1)+' ft deep · '+(e.tempC*1.8+32).toFixed(1)+'°F · '+e.oxygenMgL.toFixed(1)+' mg/L oxygen (scenario)';}
 for(let i=0;i<locations.length;i++){const site=locations[i],b=document.createElement('button');b.type='button';b.dataset.destination=site.id;b.textContent=(i+1)+'. '+site.name;b.style.cssText='position:static;min-height:44px;padding:5px;background:#244439;color:#f2e7cf;border:1px solid #819b83;border-radius:5px;font:12px system-ui';b.onclick=()=>{const p=safe(site,ground,blocked);if(!p){readout.textContent='No safe viewing position available.';return}travel(p,site);selected=site.id;lastTravel=p;draw();box.hidden=true;panel.style.zIndex='8';toggle.textContent='Lake map';toggle.setAttribute('aria-expanded','false')};list.append(b)}
 box.append(title,c,legend,readout,list);panel.append(toggle,box);document.body.append(panel);
 const controls=document.getElementById('predatorControls');
 function alignMap(){if(!controls)return;const top=Math.ceil(controls.getBoundingClientRect().bottom+6);panel.style.top=top+'px';box.style.maxHeight=Math.max(120,window.innerHeight-top-62)+'px';}
 if(controls){new ResizeObserver(alignMap).observe(controls);window.addEventListener('resize',alignMap);alignMap();}
 toggle.onclick=()=>{box.hidden=!box.hidden;toggle.setAttribute('aria-expanded',String(!box.hidden));panel.style.zIndex=box.hidden?'8':'10001';toggle.textContent=box.hidden?'Lake map':'Close map';if(!box.hidden){alignMap();draw()}};
 return {metrics:()=>({selected,lastTravel,region:region(position().x,position().z),destinations:locations.map(s=>({id:s.id,name:s.name,safe:!!safe(s,ground,blocked),bottomDepth:lakeDepth(s.x,s.z,ground)}))})};
}
