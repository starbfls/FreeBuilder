// A tile stores the water brush and its underlying ground separately.
// Keeping a single axial record preserves existing map, picking and undo semantics.
const waterTools=['river','wide','canal','lake','sea','openWater'];
const isWater=type=>waterTools.includes(type)||type==='bend';
const waterRadius={river:1.02,bend:1.02,wide:1.85,canal:1.45};
const bankTypes={
  birches:'drift',winterFir:'drift',rowanWood:'thaw',deadGrove:'thaw',
  bananaGrove:"suMoss",osmanthusGrove:"suMoss",suBamboo:"suMoss",goldGrove:"suAutumn",mapleGrove:"suAutumn",silkGrove:"suAutumn",
  forest:'grass',meadow:'grass',park:'grass',heath:'moor',oakwood:'moor',deadwood:'moor',
  wheat:'moor',vegetables:'moor',plough:'moor',shells:'sand',palms:'sand',jungle:'turf'
};
function shoreBase(i,map){
  if(i.ground)return i.ground;
  const votes=new Map();
  for(const [q,r] of directions){
    const t=map.get((i.q+q)+','+(i.r+r));
    if(!t)continue;
    const type=t.ground?.type||t.type;
    if(isWater(type))continue;
    const base=bankTypes[type]||type;
    votes.set(base,(votes.get(base)||0)+(t.ground?1:3));
  }
  const inferred=[...votes].sort((a,b)=>b[1]-a[1])[0]?.[0];
  return {type:i.type==='sea'?'sand':inferred||(i.type==='canal'?'square':'grass'),rot:0};
}
function groundAt(i,map){
  return {...tile(i.q,i.r,'grass'),...shoreBase(i,map)};
}
function layWater(pos,data,brush){
  const next=data.slice();
  const index=data.findIndex(i=>isTile(i)&&same(i,pos));
  const old=data[index];
  const base=old&&!isWater(old.type)?old:groundAt(old||{...pos,type:brush},network.bases);
  const ground={type:!old&&brush==='smRiver'?'smGrass':!old&&venicePack.channels[brush]?'vePave':base.type,rot:base.rot,variant:base.variant};
  const item={...tile(pos.q,pos.r,brush),ground};
  if(old&&relief.level(old))item.altitude=relief.level(old);
  if(index<0)next.push(item);
  else next[index]=item;
  return next;
}
function waterGraph(bases,routes,outlets){
  const graph=new Map(),edges=[];
  for(const [key,i] of bases){
    if(waterRadius[i.type])graph.set(key,{ports:[],radii:[]});
  }
  // Prefer a continuous channel over a shortcut across the inside of a bend.
  for(const [key] of graph){
    const i=bases.get(key);
    for(let d=0;d<3;d++){
      const other=neighbour(i,d);
      if(!graph.has(other))continue;
      const j=bases.get(other);
      const straight=Number(graph.has(neighbour(i,d+3)))+Number(graph.has(neighbour(j,d)));
      const sameKind=Number(j.type===i.type);
      edges.push({key,other,d,score:straight*3+sameKind});
    }
  }
  for(const {key,other,d} of edges.sort((a,b)=>b.score-a.score)){
    const a=graph.get(key),b=graph.get(other);
    if(a.ports.some(n=>b.ports.some(m=>neighbour(bases.get(key),n)===neighbour(bases.get(other),m))))continue;
    a.ports.push(d);b.ports.push(d+3);
  }
  for(const {target,port} of outlets.values()){
    const link=graph.get(target);
    if(link)link.ports.push(port);
  }
  // A shoreline touching two neighbouring arms gets the straighter inlet.
  const mouths=[];
  for(const [key,link] of graph){
    const i=bases.get(key);
    for(let d=0;d<6;d++){
      const target=neighbour(i,d);
      if(!landmarkWater.includes(bases.get(target)?.type))continue;
      const score=Math.min(3,...link.ports.map(n=>Math.min(mod6(n-d),mod6(d-n))));
      mouths.push({key,d,target,score});
    }
  }
  for(const {key,d,target} of mouths.sort((a,b)=>b.score-a.score)){
    const i=bases.get(key),ports=graph.get(key).ports;
    if(routes.has(key)&&ports.length>=2)continue;
    const duplicate=ports.some(n=>{
      const id=neighbour(i,n),other=graph.get(id);
      if(!other)return [1,5].includes(mod6(d-n));
      return other.ports.some(m=>neighbour(bases.get(id),m)===target);
    });
    if(!duplicate)ports.push(d);
  }
  for(const [key,link] of graph){
    const i=bases.get(key),ports=link.ports;
    const connected=d=>bases.get(neighbour(i,d));
    const old=waterways(i);
    if(ports.length<2){
      const road=routes.get(key);
      const protectedDirs=road?.ports||[0,1,2,3,4,5].filter(d=>road&&routes.has(neighbour(i,d)));
      if(!ports.length){
        const d=old[0];
        ports.push([d,mod6(d+1),mod6(d+2)].find(n=>!protectedDirs.includes(n)&&!protectedDirs.includes(mod6(n+3)))??d);
      }
      const other=old.find(d=>d!==ports[0]);
      const end=!outlets.has(key+':'+ports[0])&&!i.ground&&old.includes(ports[0])?other:mod6(ports[0]+3);
      ports.push(end);
    }
    ports.sort((a,b)=>a-b);
    link.radii=ports.map(d=>(waterRadius[i.type]+(waterRadius[connected(d)?.type]||waterRadius[i.type]))/2);
  }
  // Follow each two-ended chain in a consistent direction.
  const sources=new Set([...outlets.values()].map(o=>o.target));
  const descending=new Map();
  for(const [key,link] of graph){
    if(link.ports.length!==2)continue;
    const i=bases.get(key);
    const heights=link.ports.map(d=>bases.get(neighbour(i,d))).map(t=>relief.height(t&&isWater(t.type)?t:i));
    if(heights[0]!==heights[1])descending.set(key,Math.sign(heights[0]-heights[1]));
  }
  for(const key of descending.keys())sources.add(key);
  for(const [key,link] of [...graph].sort(([a],[b])=>Number(sources.has(b))-Number(sources.has(a)))){
    if(link.sign||link.ports.length!==2)continue;
    link.sign=descending.get(key)??(outlets.has(key+':'+link.ports[1])?-1:1);
    const queue=[key];
    for(let k=0;k<queue.length;k++){
      const from=graph.get(queue[k]);
      from.ports.forEach((d,n)=>{
        const id=neighbour(bases.get(queue[k]),d),to=graph.get(id);
        if(!to||to.sign||to.ports.length!==2)return;
        to.sign=descending.get(id)??from.sign*(to.ports[n]===mod6(d+3)?-1:1);
        queue.push(id);
      });
    }
  }
  return graph;
}
function waterPalette(){
  // One shared group, irrespective of the selected scenery pack.
  const entries=Object.entries(catalog).filter(([id])=>!isWater(id));
  entries.splice(entries.findIndex(([id])=>id==='office'),0,...waterTools.map(id=>[id,catalog[id]]));
  return entries;
}

function waterPreview(positions){
  let next=items;
  for(const pos of positions.values())next=layWater(pos,next,tool);
  const plan=planRoads(next),error=placementError(next,plan);
  clearPreview();
  preview=group(scene);
  for(const [key,pos] of positions){
    const loop=new THREE.LineLoop(outline,lines[error?1:0]);
    loop.position.copy(centre(pos.q,pos.r));loop.renderOrder=11;
    footprintOverlay.add(loop);
    if(error)continue;
    const i=plan.bases.get(key);
    const copy=hydro.surface(i,plan).p.clone();
    venicePack.houses(copy,i,plan);
    const road=plan.routes.get(key);
    if(road?.bridge)copy.add(routeModel(road).clone());
    copy.traverse(m=>{if(m.isMesh){m.material=ghost(m.material);m.castShadow=false}});
    copy.position.copy(loop.position);copy.position.y=.2+relief.height(i);
    preview.add(copy);
  }
  $('hint').textContent=error||(catalog[tool]+' · '+positions.size+' 格 · '+(drag?'松开确认':'点击或拖动铺设'));
  draw();
  return error?null:next;
}
function animateFlow({glints,lines,sign=1},phase){
  glints.children.forEach((m,j)=>{
    const line=lines[j%lines.length],t=(1+phase*sign+j*.618)%1;
    const f=t*24,k=Math.floor(f),a=line[k],b=line[k+1];
    const angle=Math.atan2(b.z-a.z,b.x-a.x);
    const offset=Math.sin(j*71.36)*a.w*(glints.userData.icy?.32:.62);
    m.position.set(a.x+(b.x-a.x)*(f-k)-Math.sin(angle)*offset,.058,a.z+(b.z-a.z)*(f-k)+Math.cos(angle)*offset);
    m.rotation.y=-angle;
    m.scale.set((.14+.073*Math.sin(j))*Math.sin(t*Math.PI),1,.018);
  });
}
