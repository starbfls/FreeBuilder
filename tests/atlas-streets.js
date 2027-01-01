(async()=>{
  const assert=(ok,label)=>{if(!ok)throw Error(label)};
  $('size').value='6';$('seed').value='486173';$('rain').value='wet';
  $('generate').click();
  while(job)await new Promise(r=>setTimeout(r,40));
  $('relief').click();
  const {w,h,water,ecology}=world;
  const site=(surface,x,y,turn=0,form='straight')=>lots.shape({kind:'path-'+surface+'-'+form+'-auto',x,y,turn});
  const put=p=>construction.add(p.kind,p.x,p.y,p.turn).after;
  const points={};
  let center;
  for(let i=40*w;i<(h-30)*w;i+=5){
    if(ecology.biome[i]!==6||i%w<9||i%w>w-9)continue;
    const y=Math.floor(i/w)+.5,x=i%w+.5+((y|0)&1)*.5;
    const line=Array.from({length:9},(_,j)=>site('rail',x+j-4,y));
    const road=[site('dirt',x,y,5,'bend')];
    for(const s of [-1,1])for(let n=1;n<5;n++)road.push(site('dirt',x+n*.5,y+s*n,s>0?1:5));
    const plots=line.concat(road);
    if(plots.some(p=>p.deck||p.tunnel||lots.check(p)||Math.abs(p.z-line[4].z)>.028))continue;
    for(const p of plots)put(p);
    points.crossing=center={x,y,z:line[4].z};break;
  }
  assert(center,'flat crossing');
  for(const rail of [true,false]){
    const p=lots.roads.get(center.x,center.y,rail);
    assert(lots.roads.segments(p).every(s=>s.style==='crossing'),'crossing');
  }
  const styles={rail:'steel',stone:'stone',dirt:'wood'};
  for(const i of water.channels){
    const y=Math.floor(i/w)+.5,x=i%w+.5+((y|0)&1)*.5;
    if(x<8||x>w-8||y<8||y>h-8||Object.values(points).some(p=>Math.hypot(p.x-x,p.y-y)<14))continue;
    const q=waterways.hydro.query(x,y);
    if(q.type!=='river'||q.width<.38||Math.abs(Math.sin(q.axis.angle))<.8)continue;
    const surface=Object.keys(styles).find(s=>!points[s]);
    const line=[0,-1,1,-2,2].map(n=>site(surface,x+n,y));
    if(!line[0].deck||line[0].fixed[0]!==0||line.some(p=>lots.check(p)||p.tunnel||Math.abs(p.z-q.z)>.15)||line.slice(1).some(p=>p.deck))continue;
    line.forEach(put);
    const deck=lots.roads.get(x,y,surface==='rail');
    assert(lots.roads.segments(deck).every(s=>s.style===styles[surface]),'bridge');
    points[surface]={x,y,z:q.z};
    if(Object.keys(points).length===4)break;
  }
  assert(Object.keys(points).length===4,'missing bridges '+JSON.stringify(points));
  window.streetView=name=>{
    fit();magnify(160/frame.sx);holdPivot(points[name],frame.pitch);draw();
    assert(inRelief&&!surface.getContext('webgl2').getError(),'render '+name);
    return reliefStats.plantTriangles;
  };
  Object.keys(points).forEach(streetView);
  return points;
})()
