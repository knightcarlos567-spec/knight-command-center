// Render only validated named candidate polygons, never invent an outline.
export function outlinePaths(entry,width=240,height=128){
 if(entry?.status!=='candidate'||!Array.isArray(entry.features)||!entry.features.length)return null;
 const polygons=[];
 for(const f of entry.features){
  const g=f.geometry;
  if(g?.type==='Polygon')polygons.push(g.coordinates);
  else if(g?.type==='MultiPolygon')polygons.push(...g.coordinates);
  else return null;
 }
 if(!polygons.length||polygons.some(p=>!Array.isArray(p)||!p.length||p.some(r=>!Array.isArray(r)||r.length<4||r.some(q=>!Array.isArray(q)||q.length<2||!Number.isFinite(q[0])||!Number.isFinite(q[1])||q[0]<-118||q[0]>-116||q[1]<32||q[1]>34)||r[0][0]!==r.at(-1)[0]||r[0][1]!==r.at(-1)[1])))return null;
 const points=polygons.flat(2);if(points.length>500000)return null;
 let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
 for(const p of points){minX=Math.min(minX,p[0]);maxX=Math.max(maxX,p[0]);minY=Math.min(minY,p[1]);maxY=Math.max(maxY,p[1]);}
 const cos=Math.cos((minY+maxY)/2*Math.PI/180);
 const dx=(maxX-minX)*cos,dy=maxY-minY;
 if(dx<=0||dy<=0||!Number.isFinite(dx+dy))return null;
 const scale=Math.min((width-16)/dx,(height-16)/dy);
 const pos=p=>[(width-dx*scale)/2+(p[0]-minX)*cos*scale,(height-dy*scale)/2+(maxY-p[1])*scale].map(n=>n.toFixed(2)).join(' ');
 return {paths:polygons.map(poly=>poly.map(r=>'M '+r.map(pos).join(' L ')+' Z').join(' ')),bounds:[minX,minY,maxX,maxY],featureCount:entry.features.length,source:entry.source,limitation:entry.limitation};
}
