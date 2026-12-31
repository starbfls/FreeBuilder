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
  const plan=[['victorian',-1.6],['victorian',-.6],['edward',.53],['arcade',2.14]];
  let street;
  for(let i=40*w;i<(h-30)*w;i+=11){
    const u=i%w,v=Math.floor(i/w);
    if(u<10||u>w-10||world.ecology.cover[i]>35||world.landform.form[i]!==1)continue;
    const buildings=plan.map(([kind,dx])=>lots.shape({kind,x:u+dx,y:v,turn:0}));
    if(buildings.every(p=>!lots.check(p))&&Math.abs(buildings[0].z-buildings[1].z)<.004){
      street=buildings;break;
    }
  }
  assert(street,'row site');
  const origin=street[1];
  panX=(w*.5-origin.x-1)*frame.sx;
  panY=(h*.5-origin.y)*frame.sy+(origin.z+.53)*frame.sx*.68;draw();
  for(const [index,p] of street.entries()){
    const n=Array.from(atlasCatalogue.keys()).indexOf(p.kind);
    $('catalogue').children[n].click();
    const u=p.x+(index===1?.08:0);
    point(frame.x+u*frame.sx,frame.y+p.y*frame.sy-waterways.hydro.height(u,p.y)*frame.sx*.68);
    assert(reliefStats.buildings===index+1,'street '+index);
  }
  choose('');draw();
  const house=reliefStats.hits.find(hit=>hit.p.kind==='victorian');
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