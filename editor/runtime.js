// Instance only identical opaque leaves. Keep the original hierarchy for
// precise ray hits, selection boxes and undo. Geometry belongs to the library.
function instancePool(parent){
  const bins=new Map(),pending=new Set(),batches=new Set();
  let total=0;
  function collect(root){
    const members=[];
    root.traverseVisible(m=>{
      if(!m.isMesh||m.children.length||m.isInstancedMesh||m.isSkinnedMesh||m.morphTargetInfluences||
        m.userData.bakedSurface||m.userData.motion||m.matrixWorld.determinant()<=0)return;
      const mat=m.material;
      if(!mat.isMeshStandardMaterial||mat.transparent||mat.map||m.renderOrder||
        mat.onBeforeCompile!==THREE.Material.prototype.onBeforeCompile&&!mat.userData.instanceWind)return;
      const geo=m.geometry;
      // Identical stock flower heads and pebbles occur in many variants.
      const id=geo.type==='DodecahedronGeometry'&&!geo.attributes.position.version&&
        !geo.attributes.color?'stone:'+geo.parameters.radius+':'+geo.parameters.detail:geo.uuid;
      const key=id+':'+mat.id+':'+Number(m.castShadow)+Number(m.receiveShadow);
      let bin=bins.get(key);
      if(!bin)bins.set(key,bin={key,parts:new Set(),batch:null});
      bin.parts.add(m);pending.add(bin);members.push([bin,m]);
    });
    return members;
  }
  function release(members){
    for(const [bin,m] of members){
      bin.parts.delete(m);pending.add(bin);
    }
  }
  function flush(){
    for(const bin of pending){
      const size=bin.parts.size,first=bin.parts.values().next().value;
      let mesh=bin.batch;
      if(mesh){
        total-=bin.order.length;
        if(size<2||size>mesh.instanceMatrix.count){
          batches.delete(bin);parent.remove(mesh);mesh.dispose();mesh=bin.batch=null;
        }
      }
      if(!size){bins.delete(bin.key);continue}
      if(size===1){first.visible=true;continue}
      if(!mesh){
        mesh=bin.batch=new THREE.InstancedMesh(first.geometry,first.material,THREE.MathUtils.ceilPowerOfTwo(size));
        mesh.castShadow=first.castShadow;mesh.receiveShadow=first.receiveShadow;
        mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        // The camera renders only the compact visible prefix. Keep every
        // potential offscreen caster available to the directional light.
        mesh.onBeforeShadow=()=>{mesh.count=bin.parts.size};
        mesh.onAfterShadow=()=>{mesh.count=bin.shown};
        parent.add(mesh);batches.add(bin);
      }
      bin.order=Array.from(bin.parts);
      let n=0;
      for(const m of bin.order){
        mesh.setMatrixAt(n++,m.matrixWorld);
        m.visible=false;
      }
      bin.shown=mesh.count=n;total+=n;mesh.instanceMatrix.needsUpdate=true;
      mesh.computeBoundingSphere();
    }
    pending.clear();
  }
  function cull(view){
    for(const bin of batches){
      const {batch,order}=bin;
      let end=0,moved=false;
      for(let j=0;j<order.length;j++){
        const m=order[j];
        if(!view.intersectsObject(m))continue;
        if(j!==end){
          order[j]=order[end];order[end]=m;
          batch.setMatrixAt(j,order[j].matrixWorld);batch.setMatrixAt(end,m.matrixWorld);
          moved=true;
        }
        end++;
      }
      bin.shown=batch.count=end;
      if(moved)batch.instanceMatrix.needsUpdate=true;
    }
  }
  return {collect,release,flush,cull,count:()=>total};
}

// The saved array remains authoritative. Derived network changes may reach
// farther than the edited cell (viaducts, stream directions, tunnels).
function landscapeRuntime(world){
  const chunks=new Map(),active=[],frustum=new THREE.Frustum(),matrix=new THREE.Matrix4();
  const stats={};
  const lastView=new THREE.Matrix4();
  let viewDirty=true;
  let previous=new Map(),signatures=new Map(),cuts='',motionMode=null;
  const models=[];
  function changes(plan){
    const fresh=new Map(),dirty=new Set();
    function mark(i){
      dirty.add(hexKey(i));
      for(let d=0;d<6;d++){
        const key=neighbour(i,d);dirty.add(key);
        const water=plan.bases.get(key);
        if(water&&isWater(water.type))for(let j=0;j<6;j++)dirty.add(neighbour(water,j));
      }
    }
    for(const [key,i] of plan.bases){
      const plain=streaming&&!plan.routes.has(key)&&!plan.hydro.has(key)&&!plan.rows.has(key)&&
        !plan.stationAxes.has(key)&&!plan.oaks.has(key)&&!plan.seats.has(key)&&!plan.pads.has(key)&&
        !plan.blocked.has(key)&&!plan.outlets.size;
      const owner=plan.owners?.get(key);
      const value=plain?i:JSON.stringify([i,siamPack.decks.has(owner?.type)?owner:null,plan.routes.get(key),plan.hydro.get(key),plan.rows.get(key),
        plan.stationAxes.get(key),plan.oaks.has(key),plan.seats.get(key),plan.pads.get(key),
        (shoreSoils[i.type]||alpineTerrain.rolling.has(i.type)||i.type==='veLane')&&plan.blocked.has(key),
        directions.map((_,d)=>plan.outlets.get(key+':'+d))]);
      fresh.set(key,{i,value});
      if(signatures.size&&signatures.get(key)?.value!==value)mark(i);
    }
    for(const [key,{i}] of signatures)if(!fresh.has(key))mark(i);
    // Landmark cuts can reach several cells beyond the footprint.
    const nextCuts=JSON.stringify(plan.cuts);
    if(cuts!==nextCuts)for(const [key,i] of plan.bases){
      if(plan.seats.has(key)||alpineTerrain.levels[i.type])dirty.add(key);
    }
    cuts=nextCuts;signatures=fresh;
    return dirty;
  }
  function chunkFor(i){
    const side=streaming?5:8;
    const key=Math.floor(i.q/side)+','+Math.floor(i.r/side);
    if(!chunks.has(key)){
      const node=group(world);
      const chunk={node,key,entries:new Set(),bounds:new THREE.Box3(),pool:instancePool(node),animated:0,detail:[],nextDetail:0};
      chunks.set(key,chunk);
      // A sleeping chunk is static until its next edit or wake-up.
      node.updateMatrixWorld=function(force){
        if(!this.visible)return;
        // Chunk nodes are identity transforms. Static leaves and instance
        // matrices were already updated when attached.
        if(chunk.animated)for(const rec of chunk.entries){
          if(rec.animated)rec.root.updateMatrixWorld(force);
        }
      };
    }
    return chunks.get(key);
  }
  function attach(rec,plan){
    const {root,i,chunk}=rec;
    chunk.node.add(root);
    chunk.entries.add(rec);
    if(!reduced.matches){
      rec.motion=sceneryMotion.bind(root,i,rec.index,plan);
      const g=root.getObjectByName('lakeRipples');
      if(g){
        const stream=isTile(i)&&plan.hydro.get(hexKey(i));
        if(stream)rec.current={glints:g,sign:stream.sign,lines:hydro.surface(i,plan).lines};
        else if(!g.userData.stream)rec.wave=g;
      }
      rec.animated=!!(rec.motion.shader||rec.motion.jobs.length||rec.wave||rec.current||
        i.type==='wheat'||i.ground?.type==='wheat');
      if(rec.animated)chunk.animated++;
    }
    assets.retain(root);
    root.updateMatrixWorld(true);
    rec.bounds=new THREE.Box3().setFromObject(root).expandByScalar(rec.animated?6:.2);
    // Moving, transparent, network-derived and water meshes stay independent.
    if(!rec.motion?.jobs.length&&!isWater(i.type)&&!routeItem(i)&&!rec.wave&&!rec.current){
      rec.members=chunk.pool.collect(root);
    }
  }
  function remove(rec){
    const {chunk,root}=rec;
    if(rec.members)chunk.pool.release(rec.members);
    if(rec.animated)chunk.animated--;
    chunk.node.remove(root);chunk.entries.delete(rec);
    assets.release(root);
    root.traverse(m=>{if(m.userData.bakedSurface)m.geometry.dispose()});
  }
  // One static mesh per chunk for map-scale views. Cluster vertices within
  // each original mesh, keeping shared terrain rims in world coordinates.
  // Large worlds keep immutable record references per cell. A chunk can own
  // a baked overview, full detail, or neither. Only detail owns live assets.
  let streaming=false,livePlan,slots=[],clock=0;
  function expand(box,start){
    if(!streaming){
      for(let j=start;j<models.length;j++)box.expandByObject(models[j]);
      return;
    }
    for(let n=start;n<slots.length;n++){
      const i=slots[n].i,p=centre(i.q,i.r);
      box.expandByPoint(p);p.y=relief.height(i)+6;box.expandByPoint(p);
    }
    box.expandByScalar(6);
  }
  // Keep CPU attributes only. A complete world key also covers neighbours,
  // multi-cell footprints and water networks crossing chunk boundaries.
  const panoramas=new Map(),budget=48*1024*1024;
  let cacheBytes=0,panorama=null;
  function selectPanorama(data){
    const key=JSON.stringify(data);
    panorama=panoramas.get(key)||{chunks:new Map(),bytes:0};
    panoramas.delete(key);
    panoramas.set(key,panorama);
    while(panoramas.size>3)evictOldest();
  }
  function evictOldest(){
    const key=panoramas.keys().next().value;
    cacheBytes-=panoramas.get(key).bytes;
    panoramas.delete(key);
  }
  function remember(chunk,geo){
    if(!panorama)return;
    const {position,color,normal}=geo.attributes,index=geo.index;
    const bytes=position.array.byteLength*3+index.array.byteLength;
    while(cacheBytes+bytes>budget&&panoramas.size>1)evictOldest();
    if(cacheBytes+bytes>budget||panorama.chunks.has(chunk.key))return;
    panorama.chunks.set(chunk.key,{position,color,normal,index});
    panorama.bytes+=bytes;cacheBytes+=bytes;
  }
  function forgetFar(c){
    if(!c.far)return;
    world.remove(c.far);c.far.geometry.dispose();c.far=null;
  }
  function unload(c){
    for(const rec of c.entries){
      if(isTile(rec.i))livePlan?.slopeMap?.delete(hexKey(rec.i));
      remove(rec);
      rec.root=rec.motion=rec.members=rec.current=rec.wave=null;
      rec.animated=false;
      if(slots[rec.index]===rec)models[rec.index]=null;
    }
    c.pool.flush();c.detail=[];c.nextDetail=0;c.ready=false;c.node.visible=false;
  }
  function clearWorld(){
    for(const c of chunks.values()){
      unload(c);forgetFar(c);world.remove(c.node);
    }
    chunks.clear();active.length=0;previous.clear();models.length=slots.length=0;
    signatures.clear();cuts='';viewDirty=true;livePlan=null;
  }
  function makeRoot(i,plan){
    const root=buildItem(i,plan);
    if(waters.includes(i.type)||streams.includes(i.type))alignSurface(root);
    if(i.type==='pfFalls')alignSurface(root,'plungePool');
    return root;
  }
  function mount(rec){
    if(rec.root)return;
    const {i,index}=rec;
    rec.root=models[index]=makeRoot(i,livePlan);
    attach(rec,livePlan);
    if(isTile(i))for(const m of rec.root.children)if(m.userData.slope)livePlan.slopeMap.set(hexKey(i),m);
  }
  function* detail(c){
    for(const rec of c.rows){mount(rec);yield}
    c.pool.flush();c.detail=sceneDetail.collect(c.node);c.nextDetail=0;
    c.ready=c.dirty=true;
  }
  function ensure(index){
    if(!models[index]&&streaming)mount(slots[index]);
    return models[index];
  }
  function* streamMap(data,plan,samePlan,loading){
    const start=performance.now(),reset=motionMode!==reduced.matches;
    motionMode=reduced.matches;
    const dirty=samePlan?new Set():changes(plan);
    const groups=new Map();
    for(let index=0;index<data.length;index++){
      const i=data[index],c=chunkFor(i);
      if(!groups.has(c))groups.set(c,[]);
      groups.get(c).push(index);
    }
    let rebuilt=0,touched=0;
    models.length=slots.length=data.length;
    for(const c of chunks.values()){
      const indices=groups.get(c);
      if(!indices){unload(c);forgetFar(c);world.remove(c.node);chunks.delete(c.key);continue}
      const changed=reset||indices.length!==c.rows?.length||indices.some((n,j)=>{
        const i=data[n];
        return i!==c.original[j].i||dirty.has(hexKey(i))||
          (buildingRows.has(i.type)||shioTown.profiles[i.type]||siamPack.decks.has(i.type))&&occupied(i).some(p=>dirty.has(hexKey(p)));
      });
      if(changed){
        // Reuse unchanged residents even when a neighbour modifies this chunk.
        const reuse=new Map();
        if(!reset&&c.ready)for(const rec of c.entries){
          const i=rec.i;
          if(!dirty.has(hexKey(i))&&(!(buildingRows.has(i.type)||shioTown.profiles[i.type]||siamPack.decks.has(i.type))||!occupied(i).some(p=>dirty.has(hexKey(p)))))
            reuse.set(i,rec);
        }
        c.wasReady=c.ready&&c.node.visible;
        c.ready=false;c.stale=!!c.far;touched++;
        const retained=new Set();
        c.bounds.makeEmpty();
        c.rows=indices.map(index=>{
          const i=data[index],p=centre(i.q,i.r);
          c.bounds.expandByPoint(p);p.y=relief.height(i);c.bounds.expandByPoint(p);
          const keep=reuse.get(i);
          if(keep){retained.add(keep);reuse.delete(i);return keep}
          rebuilt++;return {i,index,chunk:c};
        });
        for(const rec of c.entries)if(!retained.has(rec))remove(rec);
        c.pool.flush();c.detail=[];c.nextDetail=0;
        // Terrain first, so that props can sample the exact slope.
        c.rows.sort((a,b)=>Number(isTile(b.i))-Number(isTile(a.i)));
        const pad=c.rows.some(rec=>footprints[rec.i.type])?12:7;
        c.bounds.min.add(new THREE.Vector3(-pad,-3,-pad));
        c.bounds.max.add(new THREE.Vector3(pad,pad===12?30:14,pad));
      }
      if(changed)c.original=c.rows.slice().sort((a,b)=>a.index-b.index);
      indices.forEach((index,j)=>{
        const rec=c.original[j];rec.index=index;slots[index]=rec;models[index]=rec.root||null;
      });
    }
    livePlan=plan;
    if(!samePlan){
      plan.slopeMap=new Map();
      for(const c of chunks.values())for(const rec of c.entries)if(isTile(rec.i))
        for(const m of rec.root.children)if(m.userData.slope)plan.slopeMap.set(hexKey(rec.i),m);
    }
    // Finish tiny visible edits before drawing, so a single prop cannot
    // blank an entire chunk. Larger batches use the normal frame budget.
    for(const c of chunks.values())if(c.wasReady){
      if(rebuilt<=16)for(const _ of detail(c)){}
      c.wasReady=false;
    }
    viewDirty=true;
    Object.assign(stats,{items:data.length,networkReused:samePlan,rebuilt,dirtyChunks:touched,
      chunks:chunks.size,updateMs:performance.now()-start});
    if(!loading)return;
    if(!loading.posed)home();
    setCamera();
    camera.updateMatrixWorld();
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);
    const ordered=Array.from(chunks.values()).filter(c=>frustum.intersectsBox(c.bounds)||
      !distant()&&sun.shadow.getFrustum().intersectsBox(c.bounds)).sort((a,b)=>a.bounds.distanceToPoint(focus)-b.bounds.distanceToPoint(focus));
    let count=data.length-ordered.reduce((n,c)=>n+c.rows.length,0);
    for(const c of ordered){
      const task=distant()?bake(c):detail(c);
      for(const _ of task)yield count;
      count+=c.rows.length;
    }
  }
  let queue=[],pendingFrame=0,lastPaint=0;
  function cancelWork(){
    queue=[];clearTimeout(pendingFrame);pendingFrame=0;
  }
  function scheduleWork(){
    if(!queue.length||pendingFrame||loadingWorld)return;
    pendingFrame=setTimeout(()=>{
      pendingFrame=0;
      if(loadingWorld)return;
      const end=performance.now()+8;
      let complete=false;
      while(queue.length&&performance.now()<end){
        const job=queue[0];
        if(job.task.next().done){
          queue.shift();complete=true;
          job.c.job=null;
        }
      }
      if(complete&&(!queue.length||performance.now()-lastPaint>145)){
        lastPaint=performance.now();
        viewDirty=true;
        // A final shadow pass covers all new casters. Avoid repeating the
        // full depth pass for every intermediate group during a zoom.
        if(!queue.length)renderer.shadowMap.needsUpdate=true;
        draw();
      }
      scheduleWork();
    },0);
  }
  function streamView(far,shadow){
    const waiting=[],sleeping=[];
    // Retain a small detail cache around the zoom focus even in panorama.
    const distance=c=>c.bounds.getCenter(center).distanceToSquared(focus);
    const center=new THREE.Vector3();
    const warm=far?new Set([...chunks.values()].filter(c=>c.far&&!c.stale&&frustum.intersectsBox(c.bounds))
      .sort((a,b)=>distance(a)-distance(b)).slice(0,5)):null;
    let resident=0,instances=0;
    clock++;
    for(const c of chunks.values()){
      const visible=frustum.intersectsBox(c.bounds);
      const needed=visible||!far&&shadow.intersectsBox(c.bounds);
      c.onScreen=visible;
      if(needed){
        c.last=clock;
        const coarse=far&&!warm.has(c);
        if(coarse?(!c.far||c.stale):!c.ready){
          if(!c.job||c.job.far!==coarse)c.job={c,far:coarse,task:coarse?bake(c):detail(c)};
          waiting.push(c.job);
        }else c.job=null;
      }else c.job=null;
      if(c.entries.size&&(!needed||far&&c.far&&!warm.has(c))&&!c.entries.has(slots[selected]))sleeping.push(c);
      c.node.visible=needed&&(!far||!c.far)&&!!c.ready;
      if(c.far)c.far.visible=visible&&!c.node.visible;
      if(visible){
        active.push(c);
        if(c.node.visible)c.pool.cull(frustum);
      }
      instances+=c.pool.count();resident+=c.entries.size;
    }
    sleeping.sort((a,b)=>a.last-b.last);
    for(const c of sleeping){
      if(resident<=512&&(far||c.bounds.distanceToPoint(focus)<span*4+80))continue;
      resident-=c.entries.size;instances-=c.pool.count();unload(c);
    }
    queue=waiting.sort((a,b)=>Number(b.far)-Number(a.far)||Number(b.c.onScreen)-Number(a.c.onScreen)||distance(a.c)-distance(b.c));
    Object.assign(stats,{resident,instances,pending:queue.length});
    scheduleWork();
  }

  function overview(chunk){for(const _ of bake(chunk)){}}
  // Distant water samples the same depth and shoreline functions. The editor,
  // selection and full-detail meshes always use the original 26 subdivisions.
  function overviewRoot(i){
    if(isWater(i.type)&&!relief.level(i)&&!landforms.canyon(i)){
      const root=hydro.model(i,livePlan,6);
      place(root,i,livePlan);
      return root;
    }
    return makeRoot(i,livePlan);
  }
  function* bake(chunk){
    if(chunk.far&&!chunk.stale)return;
    const saved=panorama?.chunks.get(chunk.key);
    if(saved){
      const geo=new THREE.BufferGeometry();
      for(const key of ['position','normal','color'])geo.setAttribute(key,saved[key]);
      geo.setIndex(saved.index);
      installOverview(chunk,geo);stats.cacheHits++;
      return;
    }
    const xyz=[],rgb=[],idx=[],v=new THREE.Vector3(),size=new THREE.Vector3();
    const cells=new Map();
    function append(m){
      if(!m.isMesh||m.material.transparent||!m.material.color)return;
      const geo=m.geometry,{position,color}=geo.attributes;
      if(!position)return;
      if(!geo.boundingBox)geo.computeBoundingBox();
      geo.boundingBox.getSize(size);
      if(Math.max(size.x,size.y,size.z)*m.matrixWorld.getMaxScaleOnAxis()<.46)return;
      cells.clear();
      const tint=m.material.color,indices=geo.index?.array;
      const rock=m.material.userData.overviewRock;
      const tone=new THREE.Color();
      function paint(j){
        if(rock){
          const slope=Math.abs(geo.attributes.normal.getY(j));
          const grain=.945+.026*Math.sin(v.x*.77+v.z*.41+v.y*1.31)
            +.029*Math.cos(v.z*1.19-v.x*.55+Math.sin(v.x*.37)*2);
          tone.setHex(rock==='snow'?0x616d80:0x827565);
          if(rock==='spring'){
            const snow=THREE.MathUtils.smoothstep(geo.attributes.snowLine.getX(j)+.063*Math.sin(v.x*.21+v.z*.36)+.11*THREE.MathUtils.smoothstep(position.getY(j),2.4,6.8),.37,.64);
            tone.lerp(slate,snow);toneTop.setHex(0x84984d).lerp(white,snow);
          }
          if(rock==='spring')tone.lerp(toneTop,Math.max(THREE.MathUtils.smoothstep(slope,.58,.77),THREE.MathUtils.smoothstep(position.getY(j),6.2,8.2)));
          else if(rock!=='cliff')tone.lerp(toneTop,THREE.MathUtils.smoothstep(slope,.46,.78));
          rgb.push(tone.r*grain,tone.g*grain,tone.b*grain);
        }else if(color)rgb.push(color.getX(j),color.getY(j),color.getZ(j));
        else rgb.push(tint.r,tint.g,tint.b);
      }
      const slate=rock==='spring'&&new THREE.Color(0x626979),white=rock==='spring'&&new THREE.Color(0xe4ecf7);
      const toneTop=rock&&new THREE.Color(rock==='snow'?0xe2eaf3:0x729655);
      const grid=geo.userData.detailGrid,fan=grid&&(grid+1)*(grid+2)/2;
      const map=new Int32Array(position.count),step=streaming?(grid?2:1):grid?3:2;
      // Preserve top/bottom normals on thin bases and exact shared water rims.
      const exact=grid===6||position.count<(streaming?48:128)||size.y<.3&&!grid;
      for(let j=0;j<position.count;j++){
        v.fromBufferAttribute(position,j).applyMatrix4(m.matrixWorld);
        if(exact||grid&&j%fan>=fan-grid-1){
          map[j]=xyz.length/3;xyz.push(v.x,v.y,v.z);
          paint(j);
          continue;
        }
        const key=Math.round(v.x*step)*1048576+Math.round(v.z*step)*1024+Math.round(v.y*step);
        let id=cells.get(key);
        if(id===undefined){
          id=xyz.length/3;cells.set(key,id);xyz.push(v.x,v.y,v.z);
          paint(j);
        }
        map[j]=id;
      }
      for(let j=0;j<(indices?.length??position.count);j+=3){
        const a=map[indices?indices[j]:j],b=map[indices?indices[j+1]:j+1],c=map[indices?indices[j+2]:j+2];
        if(a!==b&&b!==c&&a!==c)idx.push(a,b,c);
      }
    }
    for(const rec of streaming?chunk.rows:chunk.entries){
      const i=rec.i;
      // Only a fully surrounded stretch of sea has no shoreline or rim.
      const ocean=streaming&&i.type==='sea'&&!relief.level(i)&&directions.every((_,d)=>{
        const adjacent=livePlan.bases.get(neighbour(i,d));
        return adjacent?.type==='sea'&&!relief.level(adjacent);
      });
      const garden=streaming&&gardens.has(i.type);
      if(streaming&&!relief.level(i)&&(ocean||garden||['grass','meadow','vePave'].includes(i.type))&&!livePlan.routes.has(hexKey(i))&&!livePlan.seats.has(hexKey(i))){
        const p=centre(i.q,i.r),base=xyz.length/3;
        const tint=new THREE.Color(ocean?0x227e80:garden?shoreSoils[i.type]:i.type==='vePave'?0xbba996:i.type==='grass'?0x94a95e:0x9dae63);
        for(let j=0;j<6;j++){
          const x=p.x+4*Math.sin(j*step),z=p.z+4*Math.cos(j*step);
          xyz.push(x,ocean ? .042 : 0,z);rgb.push(tint.r,tint.g,tint.b);
          if(j>=2)idx.push(base,base+j-1,base+j);
        }
        if(ocean){yield;continue}
        for(let j=0;j<6;j++){
          const a=base+j,b=base+(j+1)%6;
          const d=mod6(j-1);
          if(livePlan.bases.has(neighbour(i,d)))continue;
          const k=xyz.length/3;
          for(const n of [a,b])for(const y of [0,-.8]){
            xyz.push(xyz[n*3],y,xyz[n*3+2]);rgb.push(.23,.18,.12);
          }
          idx.push(k,k+1,k+2,k+2,k+1,k+3);
        }
        if(garden&&!livePlan.blocked.has(hexKey(i))){
          const rng=randomSource(variantFor(i)),start=rng()*6.28;
          const crowns=i.type==='park'?[0xac512e,0xc58a39,0x985032]:[0x476447,0x72804a,0x415944];
          for(let k=0;k<3;k++){
            const angle=start+2.094*k,x=p.x+2*Math.cos(angle),z=p.z+2*Math.sin(angle);
            const top=2.6+rng()*2.2,b=xyz.length/3;
            tint.setHex(crowns[k]);
            for(const y of [0,top]){xyz.push(x,y,z);rgb.push(tint.r,tint.g,tint.b)}
            for(let j=0;j<6;j++){
              xyz.push(x+1.12*Math.sin(j*step),top*.46,z+1.12*Math.cos(j*step));
              rgb.push(tint.r,tint.g,tint.b);
              idx.push(b+1,b+2+j,b+2+(j+1)%6,b,b+2+(j+1)%6,b+2+j);
            }
          }
        }
        yield;continue;
      }
      const root=streaming&&isWater(i.type)?overviewRoot(i):rec.root||makeRoot(i,livePlan);
      if(root!==rec.root)root.updateMatrixWorld(true);
      root.traverse(append);
      if(root!==rec.root)root.traverse(m=>{if(m.userData.bakedSurface)m.geometry.dispose()});
      if(streaming)yield;
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    remember(chunk,geo);
    installOverview(chunk,geo);
  }
  function installOverview(chunk,geo){
    forgetFar(chunk);chunk.stale=false;
    chunk.far=new THREE.Mesh(geo,bankMaterial);
    chunk.far.visible=false;world.add(chunk.far);
  }
  function distant(){return models.length>=400&&span>=(streaming?[150,125,105][qualityLevel()]:150)}
  function reconcile(data,plan,samePlan){
    rebuild(data,plan,samePlan).next(); // Only world loads yield.
  }
  async function load(data,plan,progress,posed){
    const pause=()=>new Promise(resolve=>setTimeout(resolve,0));
    if(streaming&&data.length<=STREAM_AT){cancelWork();clearWorld();streaming=false}
    if(data.length>STREAM_AT){
      let end=performance.now()+9;
      for(const count of rebuild(data,plan,false,{posed})){
        if(performance.now()<end)continue;
        progress(count,data.length,distant());await pause();end=performance.now()+9;
      }
      return;
    }
    const order=data.map((i,index)=>{
      const p=centre(i.q,i.r);
      return {index,dist:p.distanceToSquared(focus)};
    }).sort((a,b)=>a.dist-b.dist).map(o=>o.index);
    let deadline=performance.now()+12;
    for(const count of rebuild(data,plan,false,order)){
      if(performance.now()<deadline)continue;
      progress(count,data.length);
      await pause();deadline=performance.now()+12;
    }
    if(!posed)home();
    if(distant()){
      let n=0;
      for(const chunk of chunks.values()){
        overview(chunk);n++;
        if(performance.now()>deadline){
          progress(n,chunks.size,true);await pause();deadline=performance.now()+12;
        }
      }
    }
  }
  const STREAM_AT=2200;
  function* rebuild(data,plan,samePlan,order){
    const large=data.length>STREAM_AT||streaming&&!order&&data.length>=1800;
    cancelWork();
    if(streaming!==large||order&&large){
      clearWorld();streaming=large;samePlan=false;
    }
    panorama=null;
    stats.cacheHits=0;
    if(large&&order)selectPanorama(data);
    stats.streaming=large;
    if(large){
      for(const c of chunks.values())c.job=null;
      yield* streamMap(data,plan,samePlan,order);
      return;
    }
    stats.resident=data.length;stats.pending=0;
    const started=performance.now(),dirty=samePlan?new Set():changes(plan),touched=new Set(),created=[];
    const next=new Map(),reset=motionMode!==reduced.matches;
    motionMode=reduced.matches;
    if(order){
      active.length=0;
      for(const list of previous.values())for(const rec of list){touched.add(rec.chunk);remove(rec)}
      previous.clear();models.length=0;
      for(const chunk of touched){
        chunk.pool.flush();chunk.detail=[];
        if(chunk.far){world.remove(chunk.far);chunk.far.geometry.dispose();chunk.far=null}
        yield 0;
      }
    }
    models.length=data.length;
    if(!samePlan)plan.slopeMap=new Map();
    for(let n=0;n<data.length;n++){
      const index=order?order[n]:n,i=data[index];
      const key=hexKey(i),id=JSON.stringify(i);
      let rec;
      if(!reset&&!dirty.has(key)&&!((buildingRows.has(i.type)||shioTown.profiles[i.type]||siamPack.decks.has(i.type))&&occupied(i).some(c=>dirty.has(hexKey(c)))))
        rec=previous.get(id)?.pop();
      if(!rec){
        rec={root:makeRoot(i,plan),i,index,chunk:chunkFor(i)};
        created.push(rec);touched.add(rec.chunk);
      }
      rec.index=index;
      const root=models[index]=rec.root;
      if(!next.has(id))next.set(id,[]);
      next.get(id).push(rec);
      if(!samePlan&&(alpineTerrain.levels[i.type]||plan.seats.has(key))){
        for(const m of root.children)if(m.userData.slope){
          root.updateMatrixWorld(true);plan.slopeMap.set(key,m);
        }
      }
      if(order)yield n+1;
    }
    for(const list of previous.values())for(const rec of list){touched.add(rec.chunk);remove(rec)}
    previous=next;
    if(touched.size)viewDirty=true;
    for(const rec of created){attach(rec,plan);if(order)yield data.length}
    let instances=0;
    for(const chunk of touched){
      if(chunk.far){world.remove(chunk.far);chunk.far.geometry.dispose();chunk.far=null}
      chunk.dirty=true;chunk.pool.flush();
      if(order)yield data.length;
      if(!chunk.entries.size){world.remove(chunk.node);chunks.delete(chunk.key);continue}
      chunk.detail=sceneDetail.collect(chunk.node);
      chunk.nextDetail=0;
      chunk.bounds.makeEmpty();
      for(const rec of chunk.entries)chunk.bounds.union(rec.bounds);
    }
    for(const chunk of chunks.values())instances+=chunk.pool.count();
    Object.assign(stats,{items:data.length,networkReused:samePlan,rebuilt:created.length,dirtyChunks:touched.size,
      chunks:chunks.size,instances,updateMs:performance.now()-started});
  }
  function visibility(camera,sun){
    camera.updateMatrixWorld();
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    const far=distant(),changed=!lastView.equals(matrix)||stats.overview!==far;
    stats.overview=far;
    if(!viewDirty&&!changed)return;
    viewDirty=false;lastView.copy(matrix);
    frustum.setFromProjectionMatrix(matrix);
    sun.updateMatrixWorld();sun.target.updateMatrixWorld();sun.shadow.updateMatrices(sun);
    const shadow=sun.shadow.getFrustum();
    active.length=0;
    if(streaming)streamView(far,shadow);
    else for(const chunk of chunks.values()){
      const visible=frustum.intersectsBox(chunk.bounds);
      if(far&&visible)overview(chunk);
      if(chunk.far)chunk.far.visible=far&&visible;
      chunk.node.visible=!far&&(visible||shadow.intersectsBox(chunk.bounds));
      if(visible){
        if(!far&&(changed||chunk.dirty))chunk.pool.cull(frustum);
        chunk.dirty=false;active.push(chunk);
      }
    }
    if(!far)sceneDetail.warm(active);else stats.lod=streaming?4:3;
    stats.visibleChunks=active.length;
    $('streamStatus').textContent=stats.pending?'正在细化 · 剩余 '+stats.pending+' 区':'';
    stats.animating=!far&&active.some(c=>c.node.visible&&c.animated>0);
  }
  function animate(seconds){
    if(stats.overview||reduced.matches||!active.some(c=>c.animated))return false;
    const h=sceneryMotion.tick(seconds),phase=(seconds/9.6)%1;
    briarFields.time.value=seconds;
    for(const chunk of active)if(chunk.node.visible&&chunk.animated)for(const rec of chunk.entries){
      if(!rec.animated||streaming&&!frustum.intersectsBox(rec.bounds))continue;
      if(rec.index!==selected)for(const job of rec.motion.jobs)job(seconds,h);
      if(rec.current)animateFlow(rec.current,phase);
      const g=rec.wave;
      if(!g)continue;
      if(g.userData.flow){
        g.position.x=(phase-.5)*.54;g.scale.z=1;
      }else g.position.x=.09*Math.sin(phase*Math.PI*2+rec.index);
      g.children.forEach((m,j)=>m.scale.z=g.userData.flow?.028*Math.sin(phase*Math.PI):.014+.01*Math.sin(phase*Math.PI*4+j));
    }
    return true;
  }
  function pick(ray,slopes=false){
    let best;
    for(const chunk of active){
      if(!ray.ray.intersectsBox(chunk.bounds))continue;
      for(const rec of streaming?chunk.rows:chunk.entries){
        if(!rec.root){
          const i=rec.i;
          if(slopes&&(!isTile(i)||!alpineTerrain.levels[i.type]&&!landforms.field(i)))continue;
          const p=centre(i.q,i.r),pad=footprints[i.type]?14:7;
          const box=new THREE.Box3(p.clone().addScalar(-pad),p.clone().addScalar(pad));
          box.max.y+=32;
          if(!ray.ray.intersectsBox(box))continue;
          mount(rec);
        }
        if(!ray.ray.intersectsBox(rec.bounds))continue;
        const obj=slopes?network.slopeMap.get(hexKey(rec.i)):rec.root;
        if(!obj||slopes&&!isTile(rec.i))continue;
        const hit=ray.intersectObject(obj,!slopes)[0];
        if(hit&&(!best||hit.distance<best.distance||hit.distance===best.distance&&rec.index<best.index))
          best={distance:hit.distance,index:rec.index,point:hit.point};
      }
    }
    return best;
  }
  return {models,ensure,expand,load,reconcile,visibility,animate,pick,stats,active};
}
