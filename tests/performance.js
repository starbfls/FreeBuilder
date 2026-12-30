// This harness is loaded only in the throwaway browser profile of performance.cjs.
(()=>{
  if(location.protocol!=='file:'||!location.pathname.endsWith('/.local/performance.html'))return;
  const report=document.body.dataset;
  const check=(ok,message)=>{if(!ok)throw Error(message)};
  const render=renderer.render;
  function pixels(){
    const gl=renderer.getContext();
    const p=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,p);
    return p;
  }
  function checkFrame(){
    const first=pixels();
    draw();
    const second=pixels();
    check(first.every((v,n)=>v===second[n]),'stale instance buffer on first frame');
  }
  function measure(){
    const region=[];
    for(let q=-10;q<10;q++)for(let r=-10;r<10;r++){
      region.push(tile(q,r,(q+r)%4?'grass':'forest'));
      if((q+r)%2)region.push(tile(q,r,'pine'));
    }
    items=region;span=48;focus.set(0,0,0);yaw=.29;pitch=.81;
    // Measure CPU scene updates separately from GPU rendering and persistence.
    renderer.render=()=>{};
    refresh(false);
    const samples=[];
    for(let n=0;n<6;n++){
      items=items.concat(tile(n,1,'pine'));
      const t=performance.now();
      refresh(false);
      samples.push(Math.round(performance.now()-t));
      check(runtime.stats.rebuilt===1,'unexpected rebuild');
    }
    report.refreshMs=samples;
    renderer.render=render;
    draw();
    report.calls=renderer.info.render.calls;
    report.triangles=renderer.info.render.triangles;
    check(runtime.stats.instances>0&&report.calls>0,'empty frame');
    checkFrame();
    const close=pixels();
    const roots=runtime.models.slice();
    span=58;draw();
    check(runtime.stats.lod>0&&runtime.stats.lod<1,'transition');
    span=115;draw();
    check(runtime.stats.lod===2,'distant view');
    report.farTriangles=renderer.info.render.triangles;
    render.call(renderer,scene,camera);
    report.fullTriangles=renderer.info.render.triangles;
    check(+report.farTriangles<+report.fullTriangles,'no geometry reduction');
    span=48;draw();
    check(runtime.stats.lod===0&&roots.every((m,j)=>m===runtime.models[j]),'LOD mutated models');
    const restored=pixels();
    check(close.every((v,n)=>v===restored[n]),'close-up changed after zoom');
    focus.x+=32;draw();focus.x-=32;draw();checkFrame();
    check(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'shader compilation');
    check(renderer.getContext().getError()===0,'WebGL error');
  }
  function bridgeAlignment(){
    // A perpendicular track at the far rim cannot support a bridge.
    const strip=[0,1,2,3].flatMap(q=>[
      {...tile(q,0,'grass'),altitude:q===0||q===3?3:0},
      q===3?makePath(q,0,'rail','straight',1):makePath(q,0,'rail')
    ]);
    for(let turn=0;turn<6;turn++){
      const data=districtAt(strip,{q:0,r:0},turn);
      const plan=planRoads(data);
      check(!plan.error,plan.error);
      const low=plan.routes.get(hexKey(data[3]));
      check(!low.lift&&!low.ports.includes(mod6(turn+3)),'false bridge at turn '+turn);
      data.at(-1).rot=turn;
      const connected=planRoads(data);
      check(!connected.error&&connected.routes.get(hexKey(data[3])).lift===4.5,'missing bridge at turn '+turn);
    }
  }
  function checkMountainSeams(){
    const data=[tile(0,0,'passMeadow'),tile(1,0,'firHill'),tile(0,1,'thawRidge')];
    data.forEach((i,n)=>i.altitude=3+n);
    const plan=planRoads(data);
    const [west,east]=data.map(i=>alpineTerrain.sampler(i,plan));
    for(let n=-8;n<=8;n++){
      const a=west(width/2,n/4)+relief.height(data[0]);
      const b=east(-width/2,n/4)+relief.height(data[1]);
      check(Math.abs(a-b)<1e-5&&Math.abs(west.cover-east.cover)<1e-5,'alpine seam '+n);
    }
  }
  function rotations(){
    checkMountainSeams();
    const presets=[initialWorld,londonDistrict,treasureDistrict,briarDistrict,gusuDistrict,
      forgottenDistrict,snowPassDistrict,alpineDistrict,snowSpineDistrict,passChainDistrict,plateauDistrict,pastoralDistrict,shioCity,shioForest,shioPort];
    let count=0;
    for(const make of presets){
      const source=upgradeMap(make());
      for(let turn=0;turn<6;turn++){
        const data=districtAt(source,{q:13,r:-9},turn);
        const label=make.name+' turn '+turn;
        if(!valid(data))throw Error(label+' '+placementError(data));
        count++;
        if(make===snowSpineDistrict){
          check(data.every(i=>isTile(i)?relief.level(i)>=2:i.type==='snowTalus'),label+' natural ridge');
          continue;
        }
        if(make!==plateauDistrict&&make!==passChainDistrict&&make!==pastoralDistrict)continue;
        const plan=planRoads(data);
        if(make===plateauDistrict||make===passChainDistrict){
          const routes=[...plan.routes.values()];
          const spans=routes.filter(p=>p.lift&&p.i.surface==='rail');
          check(spans.length===5&&spans.every(p=>p.lift===6&&p.style==='masonry'),label+' viaduct');
          const station=data.find(i=>i.type==='summitTerminus');
          const entry=plan.routes.get(neighbour(station,turn+3));
          check(entry?.ports.includes(turn)&&!entry.tunnel,label+' open station entry');
          const tunnels=routes.filter(p=>p.tunnel==='bore');
          check(tunnels.length===2&&tunnels.every(p=>p.mouths.length===1)&&
            tunnels.some(p=>p.mouths.includes(turn))&&tunnels.some(p=>p.mouths.includes(mod6(turn+3))),label+' portals');
          // Follow both the sockets and the rendered deck heights, bend by bend.
          const visited=new Set();
          let current=entry,back=turn;
          while(current){
            const key=hexKey(current.i);
            check(!visited.has(key)&&current.ports.length===2&&current.ports.includes(back),label+' railway '+key);
            visited.add(key);
            const d=current.ports.find(d=>d!==back),next=plan.routes.get(neighbour(current.i,d));
            if(!next){
              if(make===passChainDistrict){
                const stop=plan.owners.get(neighbour(current.i,d));
                check(stop?.type==='summitTerminus'&&stop!==station&&stop.rot===d,label+' forest station');
                check(relief.level(plan.bases.get(key))===relief.level(plan.bases.get(hexKey(stop))),label+' forest platform height');
              }
              break;
            }
            back=mod6(d+3);
            const height=(p,end)=>relief.height(plan.bases.get(hexKey(p.i)))+(p.lift||0)+(p.rises?.[end]||0);
            check(next.i.surface==='rail'&&height(current,d)===height(next,back),label+' deck gap '+key);
            current=next;
          }
          check(visited.size===(make===plateauDistrict?18:20),label+' feeder length');
          check(routes.some(p=>p.lift&&plan.hydro.get(hexKey(p.i))?.ports.length===2),label+' creek under bridge');
          check(plan.routes.get(neighbour(station,turn+1))?.ports.includes(mod6(turn+4)),label+' rear footpath');
        }else{
          const mill=data.find(i=>i.type==='pfSawmill');
          const stream=plan.hydro.get(hexKey(mill));
          check(stream?.ports.length===2&&stream.ports.every(d=>d%3===turn%3),label+' mill stream');
          const falls=data.find(i=>i.type==='pfFalls');
          const bases=new Map(plan.bases);
          const mouths=[4,5].map(d=>neighbour(falls,turn+d));
          for(const key of mouths)bases.set(key,{...bases.get(key),type:'lake'});
          const outlets=()=>alpineTerrain.connections(falls,bases);
          check(outlets().length===2&&outlets().every(o=>mouths.includes(o.target)&&o.radius===2.34),label+' double lake');
          bases.get(mouths[0]).altitude--;
          check(outlets().length===1&&outlets()[0].target===mouths[1],label+' raised bank');
          bases.get(mouths[1]).type='grass';
          check(!outlets().length,label+' disconnected basin');
        }
      }
    }
    report.rotations=count;
  }
  function gardenChecks(){
    const types=['park','veGarden','veWalkPark','smPark'];
    for(const id of types){
      for(let rot=0;rot<6;rot++){
        const a={...tile(0,0,id,rot),variant:11},b=tile(1,0,id),road=tile(-1,0,'grass');
        const data=[a,b,road,makePath(-1,0,'stone')],plan=planRoads(data);
        const edges=gardens.edges(a,plan);
        check(edges[mod6(-rot)]==='p'&&gardens.edges(b,plan)[3]==='p','park seam '+id);
        check(gardens.access(a,plan,edges)?.d===mod6(3-rot),'park entrance '+id);
        const g=gardens.model(a,plan);
        check(g===gardens.model(JSON.parse(JSON.stringify(a)),plan),'unstable park');
        check(g!==gardens.model({...a,variant:12},plan),'identical garden variant');
        check(gardens.model(a,planRoads([...data,makePath(0,0,'stone')])).children.length===3,'park road collision');
      }
    }
    for(const [type,base] of [['veBeacon','sea'],['veFishHut','lake'],['veTaxi','sea'],
      ['smKratong','lake'],['smLongtail','lake'],['smVillage','lake'],['smForestBuddha','smGrass'],
      ['veFormal','vePave'],['veBurano','vePave'],['smRoyalGarden','smGrass'],['smBazaar','smClay']]){
      for(let n=0;n<6;n++){
        const prop=tile(0,0,type,n);
        const data=[...occupied(prop).map(c=>tile(c.q,c.r,base)),prop];
        check(!placementError(data),'placement '+type);
        const obj=buildItem(prop,planRoads(data));
        check(Number.isFinite(new THREE.Box3().setFromObject(obj).max.y),'bounds '+type);
      }
    }
    check(!placementError([tile(0,0,'smGrass'),makePath(0,0,'stone'),tile(0,0,'smTuk')]),'tuk road');
    for(const [type,water] of [['smMangrove','lake'],['veShoal','sea']]){
      const a=tile(0,0,type),b=tile(1,0,water),plan=planRoads([a,b]);
      check(buildItem(a,plan).getObjectByName('wetland'),'wetland mesh '+type);
      const left=hydro.surface({...a,ground:{type,rot:0}},plan),right=hydro.surface(b,plan);
      for(let n=-9;n<=9;n++)check(Math.abs(left.depth(width/2,n*.2)-right.depth(-width/2,n*.2))<.001,'wetland seam '+type+' '+n);
    }
    report.gardenRotations=24;
  }
  function siamChecks(){
    filterPack('siam');
    for(const id of siamPack.ids){
      check(buttons[id]&&!buttons[id].hidden,'Siam palette '+id);
      const root=library[id],bounds=new THREE.Box3().setFromObject(root);
      check(!bounds.isEmpty()&&Number.isFinite(bounds.max.y)&&bounds.max.y<20,'Siam bounds '+id);
      root.traverse(m=>{if(m.isMesh&&m.geometry.isBufferGeometry)
        check(m.geometry.attributes.position.array.every(Number.isFinite),'Siam geometry '+id)});
    }
    filterPack('london');
    const data=siamAll();
    check(JSON.stringify(data)===JSON.stringify([...siamWild(),...siamCity()]),'Siam joined data');
    for(const id of ['smPalace','smDawn','smTemple','smSummit','smTree','smRuins','smFalls','smMarket','smBarge'])
      check(data.filter(i=>i.type===id).length===1,'Siam duplicate '+id);
    for(const make of [siamWild,siamCity,siamAll])for(let n=0;n<6;n++){
      const d=districtAt(make(),{q:24,r:-13},n),plan=planRoads(d);
      check(valid(d),make.name+' '+n+' '+placementError(d,plan));
      const river=d.filter(i=>i.type==='smRiver'),seen=new Set([hexKey(river[0])]);
      for(const k of seen){
        for(const port of plan.hydro.get(k).ports){
          const next=neighbour(plan.bases.get(k),port);
          if(plan.bases.get(next)?.type==='smRiver')seen.add(next);
        }
      }
      check(seen.size===river.length,'Chao Phraya disconnect '+make.name+' '+seen.size+'/'+river.length);
      for(const i of d.filter(i=>siamPack.bridges.has(i.type))){
        const root=buildItem(i,plan),port=plan.hydro.get(hexKey(i)).ports[0];
        check(Math.abs(Math.sin(root.rotation.y-port*step))<1e-5,'Siam bridge axis');
      }
    }
    const before=[tile(0,0,'lake'),tile(1,0,'lake'),tile(0,0,'smTeak')];
    items=before;selected=null;span=26;focus.set(0,0,0);refresh(false);
    const links=()=>runtime.models[2].children.filter(c=>c.name==='smLink').length;
    check(links()===0,'unexpected pier');
    items=before.concat(tile(1,0,'smWalk'));refresh(false);check(links()===1,'missing pier');
    items=before;refresh(false);check(links()===0,'stale pier');
    items=[tile(0,0,'smJungle'),tile(1,0,'smGrass'),tile(1,0,'smElephant'),tile(0,1,'smGrass'),tile(0,1,'smPeacock')];
    refresh(false);
    if(!reduced.matches){
      const moving=[];
      for(const root of runtime.models)root.traverse(m=>{if(m.userData.motion)moving.push(m)});
      const pose=()=>moving.map(m=>m.rotation.x+m.rotation.y+m.rotation.z);
      runtime.animate(.1);const a=pose();runtime.animate(2.24);
      check(moving.length>=6&&pose().every((v,k)=>v!==a[k]),'Siam wildlife');
      check(runtime.models[0].children[3].children[0].material.userData.instanceWind,'tropical wind');
    }
    report.siamCards=siamPack.ids.size;report.siamItems=data.length;
  }
  function veniceChecks(){
    filterPack('venice');
    check([...venicePack.ids].every(id=>!buttons[id].hidden),'Venice palette');
    filterPack('london');
    for(const make of [veniceWest,veniceEast,veniceAll]){
      const data=make();
      for(let d=0;d<6;d++){
        const map=districtAt(data,{q:7,r:-4},d);
        check(valid(map),make.name+' '+d+' '+placementError(map));
      }
    }
    const data=veniceAll(),plan=planRoads(data);
    check(JSON.stringify(data)===JSON.stringify([...veniceWest(),...veniceEast()]),'Venice join');
    for(const id of ['veMarco','veDoge','veSalute','veStation','veRialto','veScalzi','veAcademy','veLiberty','veSighs'])
      check(data.filter(i=>i.type===id).length===1,'landmark '+id);
    const grand=data.filter(i=>i.type==='veGrand'),visited=new Set([hexKey(grand[0])]);
    let mouths=0;
    for(const key of visited){
      const base=plan.bases.get(key),link=plan.hydro.get(key);
      for(const d of link.ports){
        const k=neighbour(base,d),other=plan.bases.get(k);
        if(other?.type==='veGrand')visited.add(k);
        if(other?.type==='sea')mouths++;
      }
    }
    check(visited.size===grand.length&&mouths>=2,'Grand Canal '+visited.size+'/'+grand.length+' mouths '+mouths);
    const rail=data.filter(routeItem);
    for(const p of rail){
      const key=hexKey(p),route=plan.routes.get(key);
      check(route.ports.includes(0)&&route.ports.includes(3),'broken railway');
      if(plan.bases.get(key).type==='sea')check(route.lift===1.5,'missing span');
    }
    const station=data.find(i=>i.type==='veStation');
    check(rail.length===19&&plan.routes.has((station.q-2)+','+station.r),'station connection');
    for(const i of data.filter(i=>venicePack.bridges[i.type])){
      const m=buildItem(i,plan),ports=plan.hydro.get(hexKey(i)).ports;
      check(Math.abs(Math.sin(m.rotation.y-ports[0]*step))<1e-6,'bridge alignment');
    }
    const rio=[-1,0,1].map(q=>({...tile(q,0,'veLane'),ground:{type:'vePave',rot:0}}));
    items=rio;span=22;focus.set(0,0,0);refresh(false);draw();
    const before=runtime.models[1].children.length;
    items=[...rio,tile(0,0,'veGondola')];refresh(false);draw();
    check(runtime.models[1].children.length<before,'houses not cleared for boat');
    if(!reduced.matches){
      runtime.animate(1);const y=runtime.models[3].position.y;runtime.animate(3);
      check(runtime.models[3].position.y!==y,'static gondola');
    }
    items=rio;refresh(false);check(runtime.models[1].children.length===before,'missing bank after removal');
    report.veniceTiles=plan.bases.size;report.veniceCards=venicePack.ids.size;
  }
  function nileChecks(){
    filterPack('nile');
    check([...nilePack.ids].every(id=>!buttons[id].hidden),'Nile palette');
    filterPack('london');
    for(const id of ['egKarnak','egGate','egAbu','egColossus','egShrine','egSphinx','egManor','egHome','egSilo']){
      const root=library[id],meshes=[];
      root.traverse(m=>{if(m.isMesh)meshes.push(m)});
      check(meshes.length===1,id+' static batching');
      const pos=meshes[0].geometry.attributes.position;
      check(pos.count>0&&pos.array.every(Number.isFinite),id+' invalid vertices');
    }
    for(const make of [nileCity,nileRuins,nileValley]){
      const map=upgradeMap(make());
      for(let d=0;d<6;d++)check(valid(districtAt(map,{q:7,r:-3},d)),make.name+' rotation '+d);
    }
    const map=nileValley(),bases=new Map(map.filter(isTile).map(i=>[hexKey(i),i]));
    const waters=map.filter(i=>isWater(i.type)),seen=new Set([hexKey(waters.find(i=>i.r===18))]);
    for(const key of seen)for(let d=0;d<6;d++){
      const n=bases.get(neighbour(bases.get(key),d));
      if(n&&isWater(n.type))seen.add(hexKey(n));
    }
    check(seen.size===waters.length,'disconnected Nile');
    check(waters.filter(i=>i.r===-4&&i.type==='lake').length>=3,'missing distributaries');
    check(!valid(map.map(i=>isTile(i)?{...i,altitude:0}:i)),'flat Abu Simbel');
    const strip=[tile(0,0,'egDune',3),tile(1,0,'egDune',1),tile(1,-1,'egDune')];
    const plan=planRoads(strip);
    function edge(i,sign){
      const g=new THREE.Group();nileNature.dunes(g,i,plan);
      const a=g.children[0].geometry.attributes.position,points=new Map();
      for(let k=0;k<a.count;k++)if(Math.abs(a.getX(k)-sign*width/2)<1e-5)
        points.set(Math.round(a.getZ(k)*100),a.getY(k));
      return points;
    }
    const left=edge(strip[0],1),right=edge(strip[1],-1);
    check(left.size===15&&[...left].every(([z,y])=>Math.abs(right.get(z)-y)<1e-5),'dune seam');
    let banks=0;
    for(const i of waters)for(let d=0;d<6;d++){
      const b=bases.get(neighbour(i,d));
      if(!nileNature.colors[b?.type])continue;
      const a=shioCoast.field(i,bases),soil=shioCoast.field(b,bases);
      const dir=directionVector(d);
      for(let j=-13;j<=13;j++){
        const x=halfHex*dir.x-2*j*dir.y/13,z=halfHex*dir.y+2*j*dir.x/13;
        const land=soil?.sample(x-width*dir.x,z-width*dir.y)||new THREE.Color(nileNature.colors[b.type]);
        check(a.sample(x,z).toArray().every((v,k)=>Math.abs(v-land.toArray()[k])<1e-6),'Nile bank seam');
      }
      banks++;
    }
    report.nileBanks=banks;
    report.nileTiles=bases.size;report.nileAssets=nilePack.ids.size;
  }
  function shioChecks(){
    filterPack('gusu');
    check(!buttons.siBamboo.hidden&&!buttons.suBamboo.hidden&&buttons.siBamboo.nextElementSibling===buttons.suBamboo,'shared bamboo');
    filterPack('shio');
    check(buttons.suBamboo.hidden&&[...shioPack.ids].every(id=>!buttons[id].hidden),'Shio palette');
    for(const id of ['siStone','siSteps','siInari'])check(!routeCards.get(id).hidden,'route card '+id);
    filterPack('london');
    const city=shioCity(),forest=shioForest(),port=shioPort();
    const combined=city.concat(districtAt(forest,{q:17,r:0},0),districtAt(port,{q:-16,r:0},0));
    check(valid(JSON.parse(JSON.stringify(combined))),'adjacent districts');
    const keep=city.find(i=>i.type==='siKeep');
    const mountainPlan=planRoads(city),peak=mountainPlan.bases.get(hexKey(keep));
    const natural=planRoads(city.filter(i=>i!==keep));
    check([...mountainPlan.routes.values()].some(p=>p.bridge&&p.i.surface==='siStone'),'canal bridge');
    check(mountainPlan.pads.get(hexKey(keep))===3&&alpineTerrain.sampler(peak,mountainPlan)(0,0)===3&&
      !natural.pads.has(hexKey(keep)),'mountaintop pad');
    const tooHigh=city.map(i=>isTile(i)&&hexKey(i)===neighbour(keep,0)?{...i,altitude:6}:i);
    check(!valid(tooHigh),'uphill keep wall');
    const shrine=forest.find(i=>i.type==='siSanctum');
    const cells=new Set(occupied(shrine).map(hexKey));
    check(!valid(forest.map(i=>isTile(i)&&cells.has(hexKey(i))?{...i,type:'siMoss',altitude:4}:i)),'flat stage');
    const dock=port.find(i=>i.type==='siBoatHouse'),bow=hexKey(occupied(dock)[1]);
    check(!valid(port.map(i=>isTile(i)&&hexKey(i)===bow?tile(i.q,i.r,'siBeach'):i)),'dry boathouse');
    const bases=new Map(combined.filter(isTile).map(i=>[hexKey(i),i]));
    let shores=0;
    for(const i of bases.values()){
      if(!shioNature.colors[i.type]||relief.level(i))continue;
      for(let d=0;d<6;d++){
        const j=bases.get(neighbour(i,d));
        if(j?.type!=='sea')continue;
        const a=shioCoast.field(i,bases),b=shioCoast.field(j,bases);
        const dir=directionVector(d);
        for(let n=-13;n<=13;n++){
          const x=dir.x*halfHex-dir.y*2*n/13,z=dir.y*halfHex+dir.x*2*n/13;
          const from=a?.sample(x,z)||new THREE.Color(shioNature.colors[i.type]);
          const to=b?.sample(x-width*dir.x,z-width*dir.y)||new THREE.Color(0xe9cf98);
          check(from.toArray().every((v,k)=>Math.abs(v-to.toArray()[k])<1e-6),'shore tint '+hexKey(i)+' '+d);
        }
        shores++;
      }
    }
    check(shores>20,'missing coasts');
    report.shoreEdges=shores;report.shioAssets=shioPack.ids.size;
  }
  function regression(){
    function load(data){items=upgradeMap(data);selected=null;tool=null;refresh(false)}
    function screen(q,r,y=0){
     const pt=centre(q,r);pt.y=y;pt.project(camera);
     const rect=canvas.getBoundingClientRect();
     return {clientX:rect.left+(pt.x+1)*rect.width/2,clientY:rect.top+(1-pt.y)*rect.height/2};
    }
    span=43;pitch=1.48;yaw=0;focus.set(0,0,0);
    const map=[];
    for(let q=-2;q<=3;q++)for(let r=-2;r<=2;r++)map.push(tile(q,r,'grass'));
    const both=map.concat([{...tile(0,0,'pine'),variant:4},{...tile(1,0,'pine'),variant:4}]);
    load(both);
    check(runtime.stats.instances>0,'no instancing');
    span=115;draw();
    clickAt(screen(0,0,2));check(selected===map.length,'distant selection');
    clickAt(screen(0,0,2));check(selected===null,'distant toggle');
    span=43;draw();
    clickAt(screen(0,0,2));check(selected===map.length,'instance '+selected);
    clickAt(screen(0,0,2));check(selected===null,'toggle');
    const first=runtime.models[0];
    commit(both.slice(0,-1));
    check(runtime.models.at(-1).children[0].children[0].visible,'unbatch');
    historyStep(past,future);check(items.length===both.length&&runtime.models[0]===first,'undo');
    historyStep(future,past);check(items.length===both.length-1,'redo');
    load(map);choose('path');roadSurface='dirt';
    const p=screen(-2,0);
    drag={x:p.clientX,y:p.clientY,pan:false,positions:new Map(),last:locate(p)};
    for(const [q,r] of [[-1,0],[0,0],[0,1],[1,1],[2,1]])canvas.onpointermove(screen(q,r));
    canvas.onpointerup(screen(2,1));
    check(network.routes.size===6,'stroke '+network.routes.size);
    const old=runtime.models[0];
    load(items.map(i=>isTile(i)&&i.q===0&&i.r===0?{...i,altitude:2}:i));
    check(old===runtime.models[0]&&runtime.stats.rebuilt<items.length,'dirty');
    check(!network.routes.get('-1,0').ports.includes(0),'slope');
    load([tile(0,0,'grass'),tile(500,500,'grass'),tile(500,500,'apiary')]);
    check(runtime.stats.visibleChunks===1&&!runtime.stats.animating,'sleep');
    focus.copy(centre(500,500));draw();check(runtime.stats.animating&&runtime.animate(2),'wake');
    const bee=runtime.models.at(-1),num=bee.children.length;
    load(items.concat(tile(0,0,'pine')));check(runtime.models[2]===bee&&bee.children.length===num,'rebind');
    const sizes=[];
    for(const make of [londonDistrict,treasureDistrict,briarDistrict,gusuDistrict,forgottenDistrict,snowPassDistrict,alpineDistrict,plateauDistrict,pastoralDistrict,shioCity,shioForest,shioPort]){
     load(make());home();runtime.animate(1.11);
     const n=runtime.models.length;
     check(!network.error&&n===items.length,'build '+make.name);
     const roots=runtime.models.slice();
     load(JSON.parse(JSON.stringify(items)));
     check(runtime.stats.rebuilt===0&&roots.every((m,j)=>m===runtime.models[j]),'reuse '+make.name);
     sizes.push(n);
    }
    report.presetSizes=sizes;
    load(shioCity());
    const keepIndex=items.findIndex(i=>i.type==='siKeep'),keep=items[keepIndex];
    const peak=items.findIndex(i=>isTile(i)&&same(i,keep));
    const padRoot=runtime.models[peak];
    commit(items.filter(i=>i!==keep));
    check(runtime.models[peak]!==padRoot&&!network.pads.has(hexKey(keep)),'mountain not restored');
    historyStep(past,future);
    check(items[keepIndex].type==='siKeep'&&network.pads.get(hexKey(keep))===3,'undo mountain');
    load(shioPort());
    const house=items.find(i=>i.type==='siBoatHouse'),test={...house,rot:3};
    const rest=items.filter(i=>i!==house);
    shioPack.align(test,rest,planRoads(rest),null);
    check(valid([...rest,test]),'coastal auto-orientation');
    const stats=assets.stats();
    check(stats.models<=96&&stats.variants<=224&&stats.evictions>0,'unbounded assets');
    report.evictions=stats.evictions;
    check(valid(items),'invalid saved map');
  }
  function stress(){
    span=48;focus.set(0,0,0);
    const data=[];
    for(const n of [200,500,1000,2000]){
      for(let j=data.length;j<n;j++)data.push(tile(j%40-20,Math.floor(j/40)-8,j%7?'grass':'forest'));
      items=data.slice();refresh(false);
      const times=[];
      for(let j=0;j<5;j++){
        const start=performance.now();
        commit([...items,tile(j,-4,'pine')]);
        times.push(Math.round(performance.now()-start));
        check(runtime.stats.networkReused&&runtime.stats.rebuilt===1&&runtime.stats.dirtyChunks===1,'rebuild '+n);
      }
      report['commitMs'+n]=times;
    }
  }
  try{
    protectSave=true;
    report.startupModels=assets.stats().models;
    check(+report.startupModels<Object.keys(library).length,'eager catalogue');
    measure();
    items=upgradeMap([tile(0,0,'siGrove'),tile(1,0,'siMoss'),tile(1,0,'siWillow'),tile(-1,0,'siBamboo'),tile(0,1,'egDune'),tile(1,-1,'egSand')]);
    focus.set(0,2,0);span=20;refresh(false);draw();
    check(reduced.matches||runtime.models.some(m=>m.getObjectByName('sandDrift')),'sand drift');
    let sprays=0;
    for(const root of runtime.models)root.traverse(m=>{if(m.name==='shioPetals')sprays++});
    check(sprays===(reduced.matches?0:2),'shio petal emitters '+sprays);
    if(!reduced.matches){
      runtime.animate(1);draw();const before=pixels();
      runtime.animate(3);draw();
      check(pixels().some((v,n)=>v!==before[n]),'static shio vegetation');
      check(!renderer.info.programs.some(p=>p.diagnostics?.runnable===false),'shio shader');
    }
    renderer.render=()=>{};
    gardenChecks();
    bridgeAlignment();
    for(const id of [...Object.keys(venicePack.bridges),...siamPack.bridges]){
      const type=siamPack.bridges.has(id)?'smRiver':'veGrand';
      const base=type==='smRiver'?'smGrass':'vePave';
      const data=[-1,0,1].map(q=>({...tile(q,0,type),ground:{type:base,rot:0}}));
      data.push(tile(0,0,id));
      for(const r of [-1,1])data.push(tile(0,r,base),makePath(0,r,'stone'),tile(r,r,base),makePath(r,r,'stone'));
      const plan=planRoads(data);
      check(!plan.error&&plan.approaches.get('0,0')?.length===2,'bridge sockets '+id+' '+plan.error);
      for(let turn=0;turn<6;turn++){
        const rotated=districtAt(data,{q:0,r:0},turn),layout=planRoads(rotated);
        const bridge=buildItem(rotated.find(i=>i.type===id),layout);
        const ends=layout.approaches.get('0,0');
        check(ends.length===2&&!bridge.getObjectByName('bridgeApron'),'straight crossing '+id);
        for(const {d,road,back} of ends){
          check(road.ports.includes(back)&&Math.abs(Math.cos(d*step-bridge.rotation.y))<1e-6,'skew bridge '+id+' '+turn);
        }
      }
    }
    for(const id of ['vePine','veCypress','egPalm','egPapyrus','smFan','siPine']){
      const bounds=n=>new THREE.Box3().setFromObject(modelFor({...tile(0,0,id),variant:n}));
      check(!bounds(1).equals(bounds(2))&&bounds(1).equals(bounds(1)),'tree variants '+id);
    }
    const wet=[-1,0,1].map(q=>({...tile(q,0,'smRiver'),ground:{type:'smGrass',rot:0}}));
    wet.push(tile(0,1,'smLotus'));
    const layout=planRoads(wet),river=hydro.surface(wet[1],layout),pool=hydro.surface(wet[3],layout);
    check(river.depth(width/4,3)>0&&Math.abs(river.depth(width/4,3)-pool.depth(-width/4,-3))<.001,'lotus seam');
    for(let n=-12;n<=12;n++){
      const tx=width/4+n*1.73205080757/13,tz=3-n/13;
      check(Math.abs(river.depth(tx,tz)-pool.depth(tx-width/2,tz-6))<.001,'lotus edge '+n);
    }
    rotations();
    shioChecks();
    nileChecks();
    veniceChecks();
    siamChecks();
    regression();
    stress();
    report.result='passed';
  }catch(error){
    report.error=String(error);
    throw error;
  }finally{
    renderer.render=render;
    cancelAnimationFrame(frameId);
  }
})();
