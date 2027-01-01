// Half-extents in grid units. Row ends touch along the local X axis.
const atlasCatalogue=new Map([
  ['hunter-hut',{name:'猎人小屋',icon:'hunterCabin',a:.39,b:.31,height:.62,limit:.32}],
  ['bench',{name:'长椅',icon:'bench',a:.23,b:.09,height:.21,limit:.09}],
  ['lamp',{name:'路灯',icon:'lamp',a:.08,b:.08,height:.56,limit:.09}],
  ['victorian',{name:'维多利亚住宅',icon:'victorianRow',a:.5,b:.36,height:1.26,limit:.36,row:true}],
  ['edward',{name:'爱德华式公寓',icon:'edwardFlats',a:.5,b:.36,height:1.51,limit:.36,row:true}],
  ['arcade',{name:'伦敦商业街 · 2格',icon:'fogArcade',a:1,b:.34,height:1.27,limit:.42,row:true}]
]);
if(typeof atlasImports!=='undefined'){
  for(const [kind,item] of Object.entries(atlasImports)){
    if(['vecasa','veshop','vecafe','vepalace'].includes(kind)){item.row=true;item.a=.5}
    if(item.group==='vehicles')item.train=railVehicles.has(item.icon);
    if(item.group==='transit'){
      item.station=typeof railStations!=='undefined'?railStations.has(item.icon):!['moonBridge','towerBridge'].includes(item.icon);
      item.span=Math.round(item.a*2);
      item.a=item.span/2;item.cx=item.span===2?.5:0;
      item.b+=Math.abs(item.cz);item.cz=0;
      item.landmarkBridge=kind==='moonbridge'||kind==='towerbridge';
    }
    atlasCatalogue.set(kind,item);
  }
}
const lotGrid=typeof atlasCell==='function'?{atlasCell,atlasLayout}:require('./atlas-grid.js');
for(const info of atlasCatalogue.values()){
  info.layouts=Array.from({length:6},(_,turn)=>lotGrid.atlasLayout(info,turn));
}
function atlasLots(world,build,hydro,loadSites){
  const roads=typeof atlasRoads==='function'?atlasRoads(world,hydro):null;
  const transport=typeof atlasTransport==='function'?atlasTransport(world,roads,hydro):null;
  const path=kind=>roads&&atlasPaths.has(kind);
  const {w,h,c}=world,bins=new Map(),filtered=new WeakMap();
  let revision=0;
  const landmarks=new Map(),connections=new WeakMap();
  function observe(k,patch){
    if(landmarks.has(k))return;
    if(landmarks.size>=512)landmarks.delete(landmarks.keys().next().value);
    landmarks.set(k,patch.filter(p=>p.landmark));
  }
  function blocked(p){
    for(let y=Math.max(0,Math.floor((p.y-3)/8)*8);y<=Math.min(h-1,p.y+3);y+=8)
      for(let x=Math.floor((p.x-3)/8)*8;x<=p.x+3;x+=8){
        if(!c.wrap&&(x<0||x>=w))continue;
        const k=key(x,y);
        if(!landmarks.has(k)&&loadSites)observe(k,loadSites(wrap(x),y));
        const sites=landmarks.get(k);
        if(sites?.some(q=>contains(p,q.u,q.v,.36*q.size)))return true;
      }
    return false;
  }
  const wrap=x=>c.wrap?x-w*Math.floor(x/w):x;
  const key=(x,y)=>Math.floor(y/8)*8*w+Math.floor(wrap(x)/8)*8;
  const delta=x=>c.wrap?x-w*Math.round(x/w):x;
  // Records store the footprint centre. Only the pointer refers to the anchor.
  function locate(p,anchor=false){
    const layout=atlasCatalogue.get(p.kind)?.layouts[p.turn];
    if(!layout&&!path(p.kind))return p;
    const dx=layout?.x||0,dy=layout?.y||0;
    const [x,y]=lotGrid.atlasCell(p.x-(anchor?0:dx),p.y-(anchor?0:dy));
    return {...p,x:wrap(x+dx),y:y+dy};
  }
  function propose(p){return shape(locate(p,true))}
  function shape(p){
    if(path(p.kind))return roads.site(p);
    const info=atlasCatalogue.get(p.kind),{b,height,row,limit}=info;
    p=locate(p);
    if(info.group==='vehicles'||info.group==='vessels')return transport.fit(p,info);
    const cells=info.layouts[p.turn]?.cells;
    const link=info.span&&roads?roads.align(p,info):null;
    if(link)p={...p,...link};
    if(row){
      const theta=p.turn*Math.PI/3,dx=Math.cos(theta),dy=Math.round(Math.sin(theta)*2/Math.sqrt(3));
      p={...p,stretch:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)};
    }
    const a=info.a*(p.stretch||1),angle=p.angle??p.turn*Math.PI/3;
    const u=Math.cos(angle),v=Math.sin(angle);
    const point=(i,j)=>[p.x+u*i-v*j,p.y+v*i+u*j];
    const corners=[point(-a,-b),point(a,-b),point(a,b),point(-a,b)];
    const lot={...p,x:wrap(p.x),cells,a,b,height,limit,row,u,v,angle,point,corners};
    if(cells)for(const [dx,dy] of cells){
      const x=wrap(Math.round((p.x+dx)*2)/2),y=Math.round((p.y+dy)*2)/2;
      if(y<0||y>=h||x<0||x>=w){lot.error='占地超出地图边界';break}
      if(info.landmarkBridge)continue;
      const col=wrap(Math.floor(x-.5*(Math.floor(y)&1)));
      const terrain=world.landform.form[Math.floor(y)*w+col];
      if(terrain!==1&&terrain!==2){lot.error='请选择平原或丘陵';break}
      if(hydro.query(x,y)?.type!=='land'||hydro.channel?.(x,y)?.edge<.05){
        lot.error='请避开水域和地图边界';break;
      }
    }
    // Same three edge families as atlas-hydro.pick. The building base can
    // cross a ridge between two corners, even within a single hex.
    let low=Infinity,high=-Infinity;
    function sample(x,y){
      if(y<0||y>=h||!c.wrap&&(x<0||x>=w))return;
      const z=hydro.height?hydro.height(x,y):hydro.query(x,y).z;
      low=Math.min(low,z);high=Math.max(high,z);return z;
    }
    const center=sample(p.x,p.y);
    if(info.group&&!info.span&&Number.isFinite(center)){
      // Local ground plane for spreading the model's lowest vertices
      // down to the slope without stretching the roof or adding a slab.
      const grade=(i,j)=>((sample(...point(i,j))??center)-(sample(...point(-i,-j))??center))/(2*Math.hypot(i,j));
      lot.grade=[grade(a,0),grade(0,b)];
      lot.center=center;
    }
    for(let i=0;i<4;i++){
      const [x,y]=corners[i],[X,Y]=corners[(i+1)%4];
      sample(x,y);
      for(const [s,t] of [[2*x,2*X],[1.5*(y-.5)+x-.5,1.5*(Y-.5)+X-.5],
        [1.5*(y-.5)-x-.5,1.5*(Y-.5)-X-.5]]){
        for(let n=Math.floor(Math.min(s,t))+1;n<Math.max(s,t);n++){
          const f=(n-s)/(t-s);
          sample(x+(X-x)*f,y+(Y-y)*f);
        }
      }
    }
    const r=Math.hypot(a,b);
    // Include hex centres and shared corners inside the actual model base.
    // Retain interior probes at integer coordinates for legacy surfaces.
    for(let x=Math.ceil(p.x-r);x<=p.x+r;x++)
      for(let y=Math.ceil(p.y-r);y<=p.y+r;y++)if(contains(lot,x,y))sample(x,y);
    for(let k=Math.ceil(2*(p.x-r));k<=2*(p.x+r);k++){
      const x=k/2;
      const start=Math.ceil(1.5*(p.y-r-.5)+x-.5);
      for(let n=start;n<=1.5*(p.y+r-.5)+x-.5;n++){
        const y=(2*n+2.5-k)/3;
        const dx=x-p.x,dy=y-p.y;
        if(Math.abs(dx*u+dy*v)<=a+1e-8&&Math.abs(dy*u-dx*v)<=b+1e-8)sample(x,y);
      }
    }
    if(info.landmarkBridge){
      const cross=hydro.bridge(p.x,p.y,{angle,width:.24,maxSpan:2.55,grid:true});
      const banks=[-1,1].map(s=>hydro.query(...point(a*s,0)));
      const endHeights=banks.map(q=>q?.z??0);
      if(!cross||banks.some(q=>q?.type!=='land')||Math.abs(endHeights[0]-endHeights[1])>.16)
        lot.error='桥心对准河道，旋转至两端落在同高河岸';
      high=Math.max(...endHeights);low=Math.min(...endHeights);
    }
    return {...lot,z:high,depth:high-low};
  }
  function joins(p){
    if(!p.row)return 0;
    const bin=bins.get(key(p.x,p.y)),cache=connections.get(p);
    if(!bin)return 0;
    if(cache?.version===bin.version)return cache.mask;
    let mask=0;
    for(const q of bin.rows.values()){
      if(p.kind!==q.kind||p.turn!==q.turn||p.id===q.id||Math.abs(p.z-q.z)>.004)continue;
      const dx=delta(q.x-p.x),dy=q.y-p.y,along=dx*p.u+dy*p.v;
      if(Math.abs(Math.abs(along)-2*p.a)<1e-6&&Math.abs(dx*p.v-dy*p.u)<1e-6)mask|=along<0?1:2;
    }
    connections.set(p,{version:bin.version,mask});
    return mask;
  }
  function owns(p,x,y,margin=0){
    return p.cells?.some(([u,v])=>{
      const a=Math.abs(delta(x-p.x-u)),b=Math.abs(y-p.y-v);
      return a<=.5+margin+1e-8&&a+1.5*b<=1+1.803*margin+1e-8;
    });
  }
  function contains(p,x,y,margin=0){
    const dx=delta(x-p.x),dy=y-p.y;
    if(p.road){
      if(Math.abs(dx)>.78+margin||Math.abs(dy)>.78+margin)return false;
      if(p.tunnel==='bore')return Math.hypot(dx,dy)<=.58+margin;
      return roads.segments(p).some(s=>{
        const u=Math.cos(s.angle),v=Math.sin(s.angle);
        const x=dx-(s.ox||0),y=dy-(s.oy||0);
        if(s.line){
          const a=x*u+y*v,b=y*u-x*v;
          return s.line.some(([i,j])=>Math.hypot(i-a,j-b)<=p.road.b+margin+.03);
        }
        const t=Math.max(0,Math.min(s.length,x*u+y*v));
        return Math.hypot(x-u*t,y-v*t)<=p.road.b+margin+.025;
      });
    }
    if(p.cells)return owns(p,x,y,margin);
    return Math.abs(dx*p.u+dy*p.v)<=p.a+margin&&Math.abs(dy*p.u-dx*p.v)<=p.b+margin;
  }
  function overlap(p,q){
    if(p.cells&&q.cells)return p.cells.some(([u,v])=>owns(q,p.x+u,p.y+v));
    if(q.cells)[p,q]=[q,p];
    if(p.cells){
      // Separating axes of the occupied hex and a freely rotated small prop.
      const axes=[[1,0],[1,1.5],[1,-1.5],[q.u,q.v],[-q.v,q.u]];
      return p.cells.some(([u,v])=>{
        const dx=delta(q.x-p.x-u),dy=q.y-p.y-v;
        return axes.every(([a,b])=>{
          const hex=Math.max(Math.abs(b)*2/3,Math.abs(a)/2+Math.abs(b)/3);
          return Math.abs(dx*a+dy*b)<hex+q.a*Math.abs(a*q.u+b*q.v)+q.b*Math.abs(b*q.u-a*q.v)-1e-7;
        });
      });
    }
    const dx=delta(q.x-p.x),dy=q.y-p.y;
    const co=Math.abs(p.u*q.u+p.v*q.v),si=Math.abs(p.u*q.v-p.v*q.u);
    return Math.abs(dx*p.u+dy*p.v)<p.a+q.a*co+q.b*si-1e-7&&
      Math.abs(dy*p.u-dx*p.v)<p.b+q.b*co+q.a*si-1e-7&&
      Math.abs(dx*q.u+dy*q.v)<q.a+p.a*co+p.b*si-1e-7&&
      Math.abs(dy*q.u-dx*q.v)<q.b+p.b*co+p.a*si-1e-7;
  }
  // One texel per occupied lot. Update only the cells touched by edits.
  // The fragment shader shades the existing terrain, so paving cannot float.
  const paving={pixels:null,dirty:null};
  function markGround(p,adding){
    const info=atlasCatalogue.get(p.kind);
    const layout=info?.layouts[p.turn];
    if(!layout||info.landmarkBridge||info.group==='vehicles')return;
    const urban=info.station||info.row||p.kind==='office'||['london','venice','forgotten','gusu','shio'].includes(info.group);
    const pixels=paving.pixels??=new Uint8Array(w*h*2);
    for(const [u,v] of layout.cells){
      const y=Math.floor(p.y+v),x=wrap(Math.round(p.x+u-.5-.5*(y&1)));
      if(x<0||x>=w||y<0||y>=h)continue;
      const i=2*(y*w+x);
      pixels[i]=adding&&urban?255:0;
      pixels[i+1]=adding&&!urban?255:0;
      const d=paving.dirty??={x,y,r:x,b:y};
      d.x=Math.min(d.x,x);d.y=Math.min(d.y,y);
      d.r=Math.max(d.r,x);d.b=Math.max(d.b,y);
    }
  }
  // Patch origins can differ from a plant's position by nearly one cell
  // on odd rows. Include that halo across both patch and world seams.
  function index(item,adding){
    if(!item||!atlasCatalogue.has(item.kind)&&!path(item.kind))return;
    const p=adding?shape(item):locate(item);
    markGround(p,adding);
    if(roads&&(path(item.kind)||atlasCatalogue.get(item.kind)?.span))
      roads.change(adding?null:item,adding?p:null);
    const {a,b}=atlasCatalogue.get(item.kind)||{a:.5,b:.5},halo=Math.hypot(a,b)+2;
    for(let y=Math.max(0,Math.floor((p.y-halo)/8)*8);y<=Math.min(h-1,p.y+halo);y+=8)
      for(let x=Math.floor((p.x-halo)/8)*8;x<=p.x+halo;x+=8){
        if(!c.wrap&&(x<0||x>=w))continue;
        const k=key(x,y),bin=bins.get(k)||{rows:new Map()};
        if(adding)bin.rows.set(p.id,p);else bin.rows.delete(p.id);
        bin.version=revision;
        if(bin.rows.size)bins.set(k,bin);else bins.delete(k);
      }
  }
  for(const p of build.values())index(p,true);
  const nearby=p=>bins.get(key(p.x,p.y))?.rows.values()||[];
  const consumes=(p,q)=>atlasCatalogue.get(p.kind)?.station&&q.road?.rail&&overlap(p,q);
  function inCell(x,y){
    return Array.from(nearby({x,y})).filter(q=>{
      if(q.cells)return owns(q,x,y);
      const [a,b]=lotGrid.atlasCell(q.x,q.y);
      return Math.abs(delta(a-x))<.001&&b===y;
    });
  }
  function batchError(list){
    const ignored=new Set(list.map(p=>p.id));
    for(const p of list){
      if(p.road||p.vehicle||p.span)return '道路、桥梁、车站和交通工具需单独移动';
      const error=check(p,ignored);
      if(error)return error;
    }
    return '';
  }
  function guard(before,after,removing,moved){
    if(moved){
      const error=batchError(moved.map(shape));
      if(error)throw Error(error);
      return;
    }
    if(before&&path(before.kind)){
      for(const q of nearby(before))if(!removing?.has(q.id)&&q.vehicle&&!q.boat&&shape(q).routeId===before.id)
        throw Error('请先移开该路段的车辆');
    }
    if(!after)return [];
    const info=atlasCatalogue.get(after.kind);
    if(path(after.kind)){
      const message=check(shape(after));
      if(message)throw Error(message);
      return [];
    }
    if(!info?.station&&info?.group!=='vehicles'&&info?.group!=='vessels')return [];
    const p=shape(after),error=check(p);
    if(error)throw Error(error);
    return info.station?Array.from(nearby(p)).filter(q=>consumes(p,q)).map(q=>q.id):[];
  }
  build.watch((a,b)=>{revision++;index(a,false);index(b,true)},locate,guard);
  function plants(k,patch){
    const bin=bins.get(k);
    if(!bin)return patch;
    const cache=filtered.get(patch);
    if(cache?.version===bin.version)return cache.rows;
    const kept=patch.filter(r=>{
      if(r.landmark)return true;
      if(r.animal||r.benthic){
        // Keep the entire animation in the animal's original cell. Suppress
        // groups in occupied cells and restore them when the obstacle goes.
        const row=Math.floor(r.i/w);
        const [x,y]=Number.isInteger(r.i)?[r.i%w+.5+(row&1)*.5,row+.5]:lotGrid.atlasCell(r.u,r.v);
        for(const p of bin.rows.values())if(p.cells?owns(p,x,y):contains(p,r.u,r.v,.24))return false;
        return true;
      }
      for(const p of bin.rows.values())if(contains(p,r.u,r.v,p.road?r.tree?Math.min(.32,.08+(r.size||0)*.38):.042+(r.size||0)*.074:0))return false;
      return true;
    });
    const rows=kept.length===patch.length?patch:kept;
    filtered.set(patch,{version:bin.version,rows});
    return rows;
  }
  function check(p,ignored){
    if(p.error)return p.error;
    if(p.road){
      const error=roads.check(p);
      if(error)return error;
      if(p.road.rail)for(const car of nearby(p)){
        if(!car.train||Math.abs(delta(car.x-p.x))>1||Math.abs(car.y-p.y)>1)continue;
        const under=roads.get(car.x,car.y,true);
        if(under&&roads.ports(under,p).length!==2)return '请先移开道岔上的列车';
      }
    }
    if(blocked(p))return '请避开自然地标';
    for(const q of nearby(p)){
      if(ignored?.has(q.id)||q.id===p.id||p.road&&q.road||!overlap(p,q))continue;
      if(consumes(p,q)){
        if(ignored)return '批量移动不能覆盖铁轨';
        continue;
      }
      if(p.vehicle&&q.road&&!p.boat)continue;
      if(p.road&&q.vehicle&&!q.boat&&q.routeId)continue;
      if(roads&&roads.compatible(p,q))continue;
      return q.vehicle?'请先移开车辆或船只':'与已有建筑重叠';
    }
    if(p.vehicle)return '';
    if(p.road||p.span&&atlasCatalogue.get(p.kind).landmarkBridge)return '';
    if(p.cells)return p.depth>p.limit?'此处坡度过大':'';
    // Sample a rotated grid and include a channel clearance for narrow streams.
    const nx=Math.ceil(p.a*20),ny=Math.ceil(p.b*20);
    for(let i=0;i<=nx;i++)for(let j=0;j<=ny;j++){
      const [x,y]=p.point(p.a*(2*i/nx-1),p.b*(2*j/ny-1));
      const q=hydro.query(x,y);
      if(q?.type!=='land'||hydro.channel(x,y)?.edge<.05)return '请避开水域和地图边界';
      const row=Math.floor(y),col=wrap(Math.floor(x-.5*(row&1)));
      const form=world.landform.form[row*w+Math.max(0,col)];
      if(form!==1&&form!==2)return '请选择平原或丘陵';
    }
    if(p.depth>p.limit)return '此处坡度过大';
    return '';
  }
  // Resolve only on selection. A chain of neighbouring occupied hexes can
  // share a name, but two already named centres never overwrite one another.
  function settlement(start){
    if(!start.cells||start.vehicle||start.road)return null;
    const queue=[start],seen=new Set([start.id]),named=[];
    for(const p of queue){
      if(p.name)named.push(p);
      for(const q of nearby(p)){
        if(seen.has(q.id)||!q.cells||q.vehicle||q.road)continue;
        if(!p.cells.some(([x,y])=>q.cells.some(([u,v])=>{
          const dx=delta(p.x+x-q.x-u),dy=p.y+y-q.y-v;
          return dx*dx+.75*dy*dy<1.01;
        })))continue;
        seen.add(q.id);queue.push(q);
      }
    }
    const anchor=start.name?start:named[0]||start;
    return {anchor,count:queue.length};
  }
  const empty=[];
  function visible(k){
    const bin=bins.get(k);
    if(!bin)return empty;
    return Array.from(bin.rows.values()).filter(p=>key(p.x,p.y)===k).map(p=>{
      if(!p.vehicle||p.boat)return p;
      if(p.version!==revision){p.version=revision;p.pose=shape(build.get(p.id))}
      return p.pose;
    });
  }
  return {inCell,batchError,paving,roads,shape,propose,delta,owns,overlap,settlement,observe,joins,contains,check,plants,visible,get occupied(){return !!bins.size},get revision(){return revision}};
}
if(typeof module!=='undefined')module.exports=atlasLots;