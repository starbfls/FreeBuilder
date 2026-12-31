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
    if(item.group==='transit'){
      item.span=Math.round(item.a*2);
      item.a=item.span/2;item.cx=item.span===2?.5:0;
      item.b+=Math.abs(item.cz);item.cz=0;
      item.landmarkBridge=kind==='moonbridge'||kind==='towerbridge';
    }
    atlasCatalogue.set(kind,item);
  }
}
function atlasLots(world,build,hydro,loadSites){
  const roads=typeof atlasRoads==='function'?atlasRoads(world,hydro):null;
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
  function shape(p){
    if(path(p.kind))return roads.site(p);
    const info=atlasCatalogue.get(p.kind),{b,height,row,limit}=info;
    const link=info.span&&roads?roads.align(p,info):null;
    if(link)p={...p,...link};
    const a=info.a*(p.stretch||1),angle=link?link.angle:p.turn*Math.PI/3;
    const u=Math.cos(angle),v=Math.sin(angle);
    const point=(i,j)=>[p.x+u*i-v*j,p.y+v*i+u*j];
    const corners=[point(-a,-b),point(a,-b),point(a,b),point(-a,b)];
    const lot={...p,a,b,height,limit,row,u,v,angle,point,corners};
    // Terrain triangles meet along integer x, y and x+y lines.
    let low=Infinity,high=-Infinity;
    function sample(x,y){
      if(y<0||y>=h||!c.wrap&&(x<0||x>=w))return;
      const z=hydro.height?hydro.height(x,y):hydro.query(x,y).z;
      low=Math.min(low,z);high=Math.max(high,z);
    }
    sample(p.x,p.y);
    for(let i=0;i<4;i++){
      const [x,y]=corners[i],[X,Y]=corners[(i+1)%4];
      sample(x,y);
      for(const [s,t] of [[x,X],[y,Y],[x+y,X+Y]]){
        for(let n=Math.floor(Math.min(s,t))+1;n<Math.max(s,t);n++){
          const f=(n-s)/(t-s);
          sample(x+(X-x)*f,y+(Y-y)*f);
        }
      }
    }
    const r=Math.hypot(a,b);
    for(let x=Math.ceil(p.x-r);x<=p.x+r;x++)
      for(let y=Math.ceil(p.y-r);y<=p.y+r;y++)if(contains(lot,x,y))sample(x,y);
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
  function snap(p){
    if(!p.row)return p;
    let best=.225,result=p;
    for(const q of bins.get(key(p.x,p.y))?.rows.values()||[]){
      if(p.kind!==q.kind||p.turn!==q.turn||p.id===q.id)continue;
      for(const sign of [-1,1]){
        const [x,y]=q.point(sign*2*p.a,0),dx=delta(x-p.x),distance=Math.hypot(dx,y-p.y);
        if(distance<best){
          best=distance;
          result=shape({id:p.id,kind:p.kind,turn:p.turn,x:p.x+dx,y});
        }
      }
    }
    return result;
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
  function contains(p,x,y,margin=0){
    const dx=delta(x-p.x),dy=y-p.y;
    if(p.road){
      if(Math.abs(dx)>.78+margin||Math.abs(dy)>.78+margin)return false;
      if(p.tunnel==='bore')return Math.hypot(dx,dy)<=.58+margin;
      return roads.segments(p).some(s=>{
        const u=Math.cos(s.angle),v=Math.sin(s.angle);
        const x=dx-(s.ox||0),y=dy-(s.oy||0);
        const t=Math.max(0,Math.min(s.length,x*u+y*v));
        return Math.hypot(x-u*t,y-v*t)<=p.road.b+margin+.025;
      });
    }
    return Math.abs(dx*p.u+dy*p.v)<=p.a+margin&&Math.abs(dy*p.u-dx*p.v)<=p.b+margin;
  }
  function overlap(p,q){
    const dx=delta(q.x-p.x),dy=q.y-p.y;
    const co=Math.abs(p.u*q.u+p.v*q.v),si=Math.abs(p.u*q.v-p.v*q.u);
    return Math.abs(dx*p.u+dy*p.v)<p.a+q.a*co+q.b*si-1e-7&&
      Math.abs(dy*p.u-dx*p.v)<p.b+q.b*co+q.a*si-1e-7&&
      Math.abs(dx*q.u+dy*q.v)<q.a+p.a*co+p.b*si-1e-7&&
      Math.abs(dy*q.u-dx*q.v)<q.b+p.b*co+p.a*si-1e-7;
  }
  // Patch origins can differ from a plant's position by nearly one cell
  // on odd rows. Include that halo across both patch and world seams.
  function index(item,adding){
    if(!item||!atlasCatalogue.has(item.kind)&&!path(item.kind))return;
    const p=adding?shape(item):item;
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
  build.watch((a,b)=>{revision++;index(a,false);index(b,true)});
  function plants(k,patch){
    const bin=bins.get(k);
    if(!bin)return patch;
    const cache=filtered.get(patch);
    if(cache?.version===bin.version)return cache.rows;
    const kept=patch.filter(r=>{
      if(r.animal||r.benthic||r.landmark)return true;
      for(const p of bin.rows.values())if(contains(p,r.u,r.v))return false;
      return true;
    });
    const rows=kept.length===patch.length?patch:kept;
    filtered.set(patch,{version:bin.version,rows});
    return rows;
  }
  function check(p){
    if(p.error)return p.error;
    if(p.road){
      const error=roads.check(p);
      if(error)return error;
    }
    if(blocked(p))return '请避开自然地标';
    const nearby=bins.get(key(p.x,p.y));
    if(nearby)for(const q of nearby.rows.values())if(q.id!==p.id&&!(p.road&&q.road)&&!(roads&&roads.compatible(p,q))&&overlap(p,q))return '与已有建筑重叠';
    if(p.road||p.span&&atlasCatalogue.get(p.kind).landmarkBridge)return '';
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
  const empty=[];
  function visible(k){
    const bin=bins.get(k);
    if(!bin)return empty;
    return Array.from(bin.rows.values()).filter(p=>key(p.x,p.y)===k);
  }
  return {roads,shape,snap,observe,joins,contains,check,plants,visible,get occupied(){return !!bins.size},get revision(){return revision}};
}
if(typeof module!=='undefined')module.exports=atlasLots;