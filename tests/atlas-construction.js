(async()=>{
  const assert=(ok,msg)=>{if(!ok)throw Error(msg+' '+$('pos').textContent)};
  $('size').value='6';$('seed').value='486173';$('rain').value='wet';
  $('generate').click();
  while($('save').disabled){
    await new Promise(resolve=>setTimeout(resolve,80));
    if(!job&&$('status').textContent)throw Error($('status').textContent);
  }
  $('relief').click();
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const {w,h}=world;
  assert(!$('grid').checked,'default grid');
  for(const kind of ['hunter-hut','arcade'])for(let turn=0;turn<6;turn++){
    const item={kind,turn,x:21.34,y:20.61};
    const lot=lots.propose(item);
    const cells=lot.cells.map(([a,b])=>[lot.x+a,lot.y+b]);
    assert(cells.length===(kind==='arcade'?2:1),'footprint');
    assert(cells.every(([x,y])=>atlasCell(x,y).every((v,i)=>v===[x,y][i])),'hex alignment');
    $('grid').checked=true;
    const visible=lots.propose(item);
    assert(visible.x===lot.x&&visible.y===lot.y,'grid changed placement');
    $('grid').checked=false;
  }
  const choose=value=>{$('tool').value=value;$('tool').onchange()};
  const point=(x,y)=>{
    const {left,top}=canvas.getBoundingClientRect();
    for(const type of ['pointerdown','pointerup'])canvas.dispatchEvent(new PointerEvent(type,{clientX:left+x,clientY:top+y,pointerId:1}));
  };
  canvas.setPointerCapture=()=>{};
  let site;
  for(let i=20*w;i<(h-20)*w;i++){
    const x=i%w+.5,y=Math.floor(i/w)+.5;
    if(x<10||x>w-10||world.ecology.canopy[i]<65)continue;
    const p=lots.shape({kind:'hunter-hut',x,y,turn:0});
    if(lots.check(p)||lots.check(lots.shape({kind:p.kind,x,y,turn:1})))continue;
    const heights=Uint8Array.from(world.elevation,z=>Math.round(255*Math.max(0,Math.min(1,z/4800))));
    const patch=atlasPlantPatch(world,heights,core.ecology,core.hash(world.c.seed+'|forest'),Math.floor(x/8)*8,Math.floor(y/8)*8);
    if(patch.some(t=>t.tree&&lots.contains(p,t.u,t.v))){site=p;break}
  }
  assert(site,'forest site');
  const ground=waterways.hydro.height(site.x,site.y);
  fit();magnify(160/frame.sx);
  panX=(w*.5-site.x)*frame.sx;
  panY=(h*.5-site.y)*frame.sy+ground*frame.sx*.68;draw();
  const x=frame.W/2,y=frame.H/2,trees=reliefStats.trees;
  choose('hunter-hut');point(x,y);
  assert(reliefStats.buildings===1&&reliefStats.trees<trees,'placement '+JSON.stringify(site));
  const hidden=reliefStats.hiddenPlants;
  point(x,y);assert(reliefStats.buildings===1,'overlap');
  choose('remove');point(x,y-15);
  assert(reliefStats.trees===trees&&!reliefStats.hiddenPlants,'restore');
  $('undoBuild').click();assert(reliefStats.hiddenPlants===hidden,'undo');
  $('redoBuild').click();assert(reliefStats.trees===trees,'redo');
  $('undoBuild').click();
  choose('move');point(x,y-10);$('turn').click();point(x,y);
  assert(construction.get(1).turn===1,'rotate');
  for(const [kind,dx,dy] of [['bench',.9,.55],['lamp',1.25,.55],['hunter-hut',-1.3,0],['hunter-hut',1.45,-.65]]){
    const p=lots.shape({kind,x:site.x+dx,y:site.y+dy,turn:0});
    if(!lots.check(p))construction.add(kind,p.x,p.y);
  }
  choose('');draw();draw();
  assert(reliefStats.reusedInstances&&!surface.getContext('webgl2').getError(),'WebGL');
  const expected=reliefStats.buildings,masked=reliefStats.hiddenPlants;
  magnify(6/frame.sx);
  assert(reliefStats.buildings>=expected&&reliefStats.trees===0,'distant buildings');
  const data=store.pack(world,construction.snapshot());
  await request(new File([data],'forest.atlas'));
  while(job)await new Promise(resolve=>setTimeout(resolve,80));
  assert(!$('status').textContent,'reload');
  fit();magnify(160/frame.sx);
  panX=(w*.5-site.x)*frame.sx;
  panY=(h*.5-site.y)*frame.sy+ground*frame.sx*.68;draw();
  assert(reliefStats.buildings===expected&&reliefStats.hiddenPlants===masked,'reload mask');
  assert(!construction.canUndo,'history reset');
  // Find buildable land without changing the generated world.
  const plan=[['victorian',-1],['victorian',0],['edward',1],['arcade',2]];
  let street;
  for(let i=40*w;i<(h-30)*w;i+=11){
    const u=i%w,v=Math.floor(i/w);
    if(u<10||u>w-10||world.ecology.cover[i]>35||world.landform.form[i]!==1)continue;
    const buildings=plan.map(([kind,dx])=>lots.propose({kind,x:u+dx+.5+.5*(v&1),y:v+.5,turn:0}));
    if(buildings.every(p=>!lots.check(p))&&Math.abs(buildings[0].z-buildings[1].z)<.004){
      street=buildings;break;
    }
  }
  assert(street,'row site');
  const origin=street[1];
  panX=(w*.5-origin.x-1)*frame.sx;
  panY=(h*.5-origin.y)*frame.sy+(origin.z+.53)*frame.sx*.68;draw();
  // A road drag takes priority over camera rotation. Shift-drag never paints.
  const path='path-stone-auto-auto',beforeStroke=construction.snapshot().items.length;
  const {left,top}=canvas.getBoundingClientRect();
  const strokeAngle=frame.angle;
  choose(path);
  async function hover(u,v){
    const [a,b]=frame.project(u,v,waterways.hydro.height(u,v));
    canvas.dispatchEvent(new PointerEvent('pointermove',{clientX:left+a,clientY:top+b,pointerId:1}));
    await new Promise(requestAnimationFrame);draw();
    assert(reliefStats.previewParts&&reliefStats.reusedInstances,'preview');
    assert(!surface.getContext('webgl2').getError(),'preview GL');
    return builder.ghost.list[0];
  }
  for(const dx of [-.24,.23]){
    const p=await hover(origin.x+dx,origin.y+.08);
    assert(p.x===origin.x&&p.y===origin.y,'road drift');
  }
  const stroke=(shiftKey,dx)=>{
    for(const [j,type] of ['pointerdown','pointermove','pointerup'].entries()){
      const x=origin.x+(j?dx:0),y=origin.y;
      const [a,b]=frame.project(x,y,waterways.hydro.height(x,y));
      canvas.dispatchEvent(new PointerEvent(type,{clientX:left+a,clientY:top+b,pointerId:1,buttons:j===2?0:1,shiftKey}));
    }
  };
  const oldX=panX,oldY=panY;
  stroke(true,1);
  assert(construction.snapshot().items.length===beforeStroke&&Math.abs(oldX-panX)>1,'shift pan');
  panX=oldX;panY=oldY;draw();
  stroke(false,1);
  const placed=construction.snapshot().items.length-beforeStroke;
  assert(frame.angle===strokeAngle&&placed===2,'drag road '+placed);
  choose('inspect');
  const edge=[origin.x+.08,origin.y+.31];
  point(...frame.project(...edge,waterways.hydro.height(...edge)));
  assert(!$('selection').hidden,'inspect road near edge');
  const track=construction.add('path-rail-auto-auto',origin.x,origin.y,1).after;
  draw();choose('inspect');
  point(...frame.project(origin.x,origin.y,waterways.hydro.height(origin.x,origin.y)));
  const label=$('chosen').textContent;
  assert(!$('otherRoad').hidden,'crossing controls');
  $('otherRoad').click();
  assert($('chosen').textContent!==label,'switch track');
  construction.undo();draw();
  assert(!lots.roads.get(track.x,track.y,true),'undo track');
  choose('multi');stroke(false,1);
  assert($('batchCount').textContent==='2 项'&&frame.angle===strokeAngle,'multi stroke');
  stroke(false,1);
  assert($('batchCount').textContent==='0 项','subtract stroke');
  stroke(false,1);$('batchDelete').click();
  assert(construction.snapshot().items.length===beforeStroke,'batch remove');
  $('undoBuild').click();
  assert(construction.snapshot().items.length===beforeStroke+2,'undo batch');
  for(let i=0;i<placed;i++)construction.undo();
  choose('');draw();
  for(const [index,p] of street.entries()){
    const n=Array.from(atlasCatalogue.keys()).indexOf(p.kind);
    if($('tool').value!==p.kind)$('catalogue').children[n].click();
    const u=p.x+(index===1?.08:0)-(p.kind==='arcade'?.5:0);
    point(...frame.project(u,p.y,waterways.hydro.height(u,p.y)));
    assert(reliefStats.buildings===index+1,'street '+index);
    const placed=construction.snapshot().items.at(-1);
    assert(placed.x===p.x&&placed.y===p.y,'hex centre '+index);
  }
  choose('');draw();
  const house=reliefStats.hits.find(hit=>hit.p.kind==='victorian');
  choose('multi');
  stroke(false,-1);
  assert($('batchCount').textContent==='2 项'&&!$('batchMove').disabled,'two buildings');
  const beforeMove=JSON.stringify(construction.snapshot());
  $('batchMove').click();
  const aim=(u,v)=>point(...frame.project(u,v,waterways.hydro.height(u,v)));
  aim(origin.x+1,origin.y);
  assert(JSON.stringify(construction.snapshot())===beforeMove&&$('pos').textContent,'reject partial move');
  let moved=false;
  for(const dy of [-2,2,-4,4]){
    aim(origin.x,origin.y+dy);
    if(JSON.stringify(construction.snapshot())!==beforeMove){moved=true;break}
  }
  assert(moved,'batch move');
  $('undoBuild').click();
  assert(JSON.stringify(construction.snapshot())===beforeMove,'undo move');
  $('redoBuild').click();$('undoBuild').click();
  assert(JSON.stringify(construction.snapshot())===beforeMove,'redo move');
  point(house.cx,house.cy-15);
  assert(!$('selection').hidden,'precise house pick');
  const movedHouse=await hover(origin.x+1,origin.y+2);
  assert(movedHouse.id===house.p.id,'preview identity');
  aim(origin.x+1,origin.y+2);
  assert(construction.get(house.p.id).y===origin.y+2,'click empty to move');
  $('undoBuild').click();
  window.focusGhost=async()=>{
    choose('hunter-hut');
    const p=await hover(origin.x+1,origin.y+2);
    return {invalid:builder.ghost.invalid,parts:reliefStats.previewParts,x:p.x,y:p.y};
  };
  assert(lots.joins(house.p)>0,'end wall mask');
  assert(!surface.getContext('webgl2').getError(),'street rendering');
  const before=construction.snapshot(),saved=store.pack(world,before);
  await request(new File([saved],'street.atlas'));
  while(job)await new Promise(resolve=>setTimeout(resolve,80));
  assert(JSON.stringify(construction.snapshot())===JSON.stringify(before),'street reload');
  fit();magnify(160/frame.sx);
  panX=(w*.5-origin.x-1)*frame.sx;
  panY=(h*.5-origin.y)*frame.sy+(origin.z+.53)*frame.sx*.68;draw();
  assert(reliefStats.buildings===4&&reliefStats.hits.some(hit=>lots.joins(hit.p)),'street restore');
  window.focusSky=()=>{
    builder.cancel();
    for(const kind of ['hunter-hut','bench','lamp','arcade']){
      const mesh=atlasArchitecture(kind,0);
      assert(mesh.finish.length===mesh.vertices.length/13*2,'finish stride');
      assert(mesh.finish.some((x,i)=>!(i%2)&&x<240),'occlusion '+kind);
      assert(mesh.ends[2]===mesh.vertices.length/13,'LOD '+kind);
    }
    const plan=[['victorian',-2,0],['edward',-1,0],['arcade',.5,0],['hunter-hut',2,0],
      ['bench',-.5,1],['lamp',.1,.84],['lamp',1.45,.84],['bench',1,1]];
    for(let i=135*w;i<500*w;i++){
      const y=Math.floor(i/w)+.5,x=i%w+.5+.5*(Math.floor(y)&1);
      if(x<12||x>w-12||world.ecology.biome[i]!==6||world.landform.form[i]!==1)continue;
      const list=plan.map(([kind,dx,dy])=>lots.shape({kind,x:x+dx,y:y+dy,turn:0}));
      if(list.some(p=>lots.check(p)||Math.abs(p.z-list[0].z)>.014||p.depth>.04))continue;
      if(list.some((p,j)=>list.slice(j+1).some(q=>lots.overlap(p,q))))continue;
      construction.addGroup(list);
      heading=.17;freePitch=.67;fit();magnify(160/frame.sx);
      panX=(w*.5-x)*frame.sx;
      panY=(h*.5-y)*frame.sy+list[0].z*frame.sx*Math.cos(freePitch);draw();
      $('culture').value='london';$('culture').onchange();
      $('builder').style.display='';
      assert(!surface.getContext('webgl2').getError(),'sky GL');
      return {x,y};
    }
    throw Error('missing meadow');
  };
  window.focusHillside=()=>{
    for(let i=100*w;i<(h-30)*w;i+=7){
      const x=i%w,y=Math.floor(i/w);
      if(x<8||x>w-8||world.landform.form[i]!==2||world.ecology.canopy[i]>15)continue;
      const p=lots.shape({kind:'arcade',x,y,turn:5});
      if(p.depth<.17||p.depth>.32||lots.check(p))continue;
      const item=construction.add(p.kind,x,y,p.turn).after;
      fit();magnify(160/frame.sx);
      panX=(w*.5-x)*frame.sx;panY=(h*.5-y)*frame.sy+(p.z+.4)*frame.sx*.68;draw();
      assert(reliefStats.hits.some(hit=>hit.p.id===item.id),'slope');
      return {depth:p.depth,x,y};
    }
    throw Error('missing slope');
  };
  delete canvas.setPointerCapture;
  return {trees,hidden,buildings:reliefStats.buildings,patches:reliefStats.cachedPatches};
})()