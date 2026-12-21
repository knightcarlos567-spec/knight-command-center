// Original overlapping scale-edge field. Coordinates follow the fish from snout
// to tail. Narrow posterior arcs, not closed circles or stamped dots.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
export function scaleField(col,row,hash,{ctenoid=true}={}){
 const iy=Math.floor(row),u=col+.5*(iy%2),ix=Math.floor(u),x=u-ix,y=row-iy;
 const seed=hash(ix,iy),dy=2*y-1;
 // Exposed edge points tailward; adjacent rows overlap rather than showing
 // the buried anterior rim. Taper across the row boundary.
 const arc=.79-.34*dy*dy+.045*(seed-.5);
 const mask=1-smooth(.77,1,Math.abs(dy));
 const edge=(1-smooth(.025,.085,Math.abs(x-arc)))*mask;
 const plate=smooth(.12,.40,x)*(1-smooth(arc-.12,arc+.06,x))*mask;
 const teeth=ctenoid?edge*(.5+.5*Math.cos(y*26*Math.PI+seed*6.28)):0;
 return {seed,edge,plate,teeth};
}
