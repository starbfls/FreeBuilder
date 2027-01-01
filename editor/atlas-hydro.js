// Coordinates are fractional atlas cells. Angles are radians, +Y points south.
// Only derived geometry is cached. Culture packs query this layer, never paint it.
const waterViews=new WeakMap();
function atlasWaters(world,network){
  if(waterViews.has(world))return waterViews.get(world);
  const {w,h,c,elevation,water,features}=world;
  network??=(typeof atlasChannelNetwork==='function'?atlasChannelNetwork:require('./atlas-rivers.js').network)(world);
  const ground=typeof atlasGround==='function'?atlasGround:require('./atlas-forest.js').atlasGround;
  let grid,heights;
  const index=()=>grid??=network.index();
  const wrap=x=>c.wrap?x-w*Math.floor(x/w):x;
  const valid=(x,y)=>Number.isFinite(x+y)&&y>=0&&y<h&&(c.wrap||x>=0&&x<w);
  const clamp=t=>Math.max(0,Math.min(1,t));
  function height(x,y){
    heights??=Uint8Array.from(elevation,(z,i)=>Math.round(255*clamp((water.kind[i]===2?water.surface[i]:z)/4800)));
    return ground(world,heights,wrap(x),Math.min(y,h-1e-6)).z;
  }
  // Match the staggered, linearly sampled wet mask in atlas-surface.
  function open(x,y){
    const row=Math.floor(y-.5),f=y-.5-row;
    let lake=0,sea=0;
    for(let d=0;d<2;d++){
      const b=Math.min(h-1,Math.max(0,row+d)),u=x-.5-(b&1)*.5,j=Math.floor(u);
      for(let a=0;a<2;a++){
        const i=b*w+Math.min(w-1,Math.max(0,wrap(j+a)));
        const weight=(d?f:1-f)*(a?u-j:1-u+j);
        if(water.kind[i]===2)lake+=weight;
        else if(elevation[i]<=0)sea+=weight;
      }
    }
    return lake+sea>=.5?(lake>=sea?'lake':'sea'):null;
  }
  // Same eight intervals, interpolated widths and signed union as the GPU.
  function channel(x,y){
    if(!valid(x,y))return null;
    const {cells,lines:L}=index();
    const col=Math.floor(wrap(x)),row=Math.floor(y),k=(row*w+col)*2;
    const count=cells[k+1];
    if(!count)return null;
    const px=x-Math.floor(x),py=y-row;
    let best=Infinity,hit=null;
    for(let i=cells[k]*12,stop=i+count*12;i<stop;i+=12){
      const a=L[i],b=L[i+1],u=3*(L[i+2]-a),v=3*(L[i+3]-b);
      const m=3*(a-2*L[i+2]+L[i+4]),n=3*(b-2*L[i+3]+L[i+5]);
      const r=L[i+6]-a-u-m,s=L[i+7]-b-v-n;
      let ax=a,ay=b;
      for(let j=1;j<=8;j++){
        const t=j/8,bx=a+t*(u+t*(m+r*t)),by=b+t*(v+t*(n+s*t));
        const dx=bx-ax,dy=by-ay;
        const f=clamp(((px-ax)*dx+(py-ay)*dy)/Math.max(1e-7,dx*dx+dy*dy));
        const p=(j-1+f)/8,rad=L[i+8]+(L[i+9]-L[i+8])*p;
        const ex=px-ax-f*dx,ey=py-ay-f*dy,dist=Math.sqrt(ex*ex+ey*ey)-rad;
        if(dist<best){
          best=dist;
          const source=Math.abs(L[i+11])-1;
          hit={x:x-ex,y:y-ey,width:rad*2,edge:dist,source,branch:L[i+11]<0,
            falls:!!L[i+10],angle:Math.atan2(v+p*(2*n+3*s*p),u+p*(2*m+3*r*p))};
        }
        ax=bx;ay=by;
      }
    }
    return hit;
  }
  function query(x,y){
    if(!valid(x,y))return null;
    const body=open(x,y),axis=channel(x,y);
    const river=!body&&axis&&axis.edge<=0;
    const type=body||(river?(axis.falls?'falls':'river'):'land');
    const width=river?axis.width:null;
    const level=river?(width<.16?1:width<.32?2:width<.62?3:width<1?4:5):0;
    return {type,x,y,z:height(x,y),width,level,axis:river?axis:null};
  }
  function point(p,angle,d,side=0){
    return {x:p.x+d*Math.cos(angle)-side*Math.sin(angle),y:p.y+d*Math.sin(angle)+side*Math.cos(angle)};
  }
  function body(p){return query(p.x,p.y)}
  // Find the first change of medium and refine the bank, even across a map seam.
  function shore(p,angle,limit=5){
    const start=body(p);
    if(!start||start.type==='falls'||!Number.isFinite(angle)||!(limit>0&&limit<=32))return null;
    const land=start.type==='land';
    for(let d=.04;d<=limit+.001;d+=.04){
      const q=body(point(p,angle,d));
      if(!q||q.type==='falls')return null;
      if((q.type==='land')===land)continue;
      let lo=d-.04,hi=d;
      for(let k=0;k<8;k++){
        const m=(lo+hi)*.5;
        if((body(point(p,angle,m)).type==='land')===land)lo=m;else hi=m;
      }
      return {...body(point(p,angle,hi)),distance:hi};
    }
    return null;
  }
  // Footprint sampling also accepts an occupancy callback for future piers,
  // buildings and boats. Keep a margin for the shader's fine bank noise.
  function fits(p,angle,length,width,land,blocked){
    if(!Number.isFinite(angle)||!(length>0&&width>0&&length<=32&&width<=32))return false;
    const nx=Math.ceil(length/.065),ny=Math.ceil(width/.065);
    for(let a=0;a<=nx;a++)for(let b=0;b<=ny;b++){
      const q=body(point(p,angle,length*(a/nx-.5),width*(b/ny-.5)));
      if(!q||q.type==='falls'||(q.type==='land')!==land||blocked?.(q))return false;
      if(q.axis&&q.axis.edge>-.03)return false;
      if(land&&(channel(q.x,q.y)?.edge??1)<.035)return false;
      if(!land){
        const i=Math.floor(q.y)*w+Math.min(w-1,Math.max(0,wrap(Math.floor(q.x-(Math.floor(q.y)&1)*.5))));
        if(features.kind[i]===7||features.kind[i]===8||Math.abs(q.z-p.z)>.065)return false;
      }
    }
    return true;
  }
  function boat(x,y,{length=.36,width=.12,angle=0,reverse=false,blocked}={}){
    const q=query(x,y);
    if(!q||q.type==='falls')return null;
    const a=q.axis||(!open(x,y)&&channel(x,y));
    if(a&&(a.falls||a.edge>.13))return null;
    if(!a&&q.type==='land')return null;
    const center=a?body(a):q,heading=(a?a.angle:angle)+(reverse?Math.PI:0);
    return fits(center,heading,length,width,false,blocked)?{...center,angle:heading}:null;
  }
  function bridge(x,y,{angle,maxSpan=4,width=.18,blocked,grid=false}={}){
    const q=query(x,y);
    if(q?.type!=='river'||!(width>0&&width<=4))return null;
    const a=q.axis,dir=angle??a.angle+Math.PI/2;
    if(Math.abs(Math.sin(dir-a.angle))<.55)return null;
    const banks=[];
    for(const sign of [-1,1]){
      const normal=dir+(sign<0?Math.PI:0);
      const bank=shore(grid?q:a,normal,Math.min(16,maxSpan+.04));
      if(!bank||bank.type!=='land')return null;
      // A grid-aligned crossing can meet an oblique bank. Move the
      // abutment inland until its entire width has dry footing.
      let end;
      for(let d=.105;d<=(grid ? .62:.106);d+=.04){
        const candidate=body(point(bank,normal,d));
        if(!candidate||candidate.type!=='land')break;
        if(fits(candidate,normal,.12,width,true,blocked)){end=candidate;break}
      }
      if(!end)return null;
      banks.push(end);
    }
    const span=Math.hypot(banks[1].x-banks[0].x,banks[1].y-banks[0].y);
    if(span>maxSpan||Math.abs(banks[0].z-banks[1].z)>.32)return null;
    for(let i=0;i<=Math.ceil(span/.05);i++){
      const t=span*i/Math.ceil(span/.05);
      for(const lateral of [-width/2,0,width/2]){
        const sample=body(point(banks[0],dir,t,lateral));
        if(!sample||sample.type==='falls'||blocked?.(sample))return null;
      }
    }
    return {banks,angle:dir,span};
  }
  // Input is on land, pointing toward water. Return a dry foundation and a
  // separate wet footprint for a wheel, landing stage or overhanging room.
  function waterfront(x,y,{angle,depth=.32,reach=.16,width=.2,blocked}={}){
    const origin=query(x,y);
    if(origin?.type!=='land')return null;
    let best=null;
    for(let i=0;i<(angle==null?16:1);i++){
      const dir=angle??i*Math.PI/8,bank=shore(origin,dir,1.5);
      if(!bank||best&&best.bank.distance<=bank.distance)continue;
      const base=body(point(bank,dir,-depth*.5-.045)),tip=body(point(bank,dir,reach*.5+.045));
      if(!base||!tip||Math.abs(base.z-tip.z)>.19)continue;
      if(fits(base,dir,depth,width,true,blocked)&&fits(tip,dir,reach,width,false,blocked))
        best={base,tip,bank,angle:dir};
    }
    return best;
  }
  // Three line families contain every hex edge and centre-to-corner spoke.
  // Intersect near to far, without a GPU depth readback.
  function pick(frame,px,py,relief=true){
    const ray=frame.ray||((a,b,z=0)=>[(a-frame.x)/frame.sx,(b-frame.y+.68*z*frame.sx)/frame.sy]);
    const [x,y]=ray(px,py);
    if(!Number.isFinite(x+y))return null;
    if(!relief)return query(x,y);
    const [a,b]=ray(px,py,1),dx=a-x,dy=b-y;
    // Split the camera ray at every terrain triangle boundary. Walk from
    // the eye so steep overlapping slopes return the frontmost surface.
    const cuts=[0,11];
    for(const [u,v] of [[2*x,2*dx],[1.5*(y-.5)+x-.5,1.5*dy+dx],[1.5*(y-.5)-x-.5,1.5*dy-dx]]){
      const end=u+11*v;
      for(let i=Math.floor(Math.min(u,end))+1;i<Math.max(u,end);i++)cuts.push((i-u)/v);
    }
    cuts.sort((i,j)=>j-i);
    let prev,above;
    for(const z of cuts){
      const u=x+z*dx,v=y+z*dy;
      if(!valid(u,v)){prev=undefined;continue}
      const d=z-height(u,v);
      if(d<=1e-8){
        const hit=prev===undefined?z:z+(prev-z)*d/(d-above);
        return query(x+dx*hit,y+dy*hit);
      }
      prev=z;above=d;
    }
    return null;
  }
  const api={index,channel,height,
    get terrainHeights(){if(!heights)height(0,0);return heights},
    query,shore,boat,bridge,waterfront,pick,axis:network.axis,
    setHeights(data){heights=data}};
  waterViews.set(world,api);
  return api;
}
if(typeof module!=='undefined')module.exports=atlasWaters;

