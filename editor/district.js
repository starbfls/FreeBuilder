// Presets are rigid groups until the placement click. Store regular map
// items afterwards so individual terrain and buildings stay editable.
let district=null;
function districtAt(region,target,turn){
  const c=Math.cos(turn*step),s=Math.sin(turn*step);
  return region.map(i=>{
    let {q,r}=i;
    for(let n=0;n<turn;n++)[q,r]=[q+r,-q];
    const ground=i.ground?{ground:{...i.ground,rot:mod6(i.ground.rot+turn)}}:{};
    return {...i,...ground,q:q+target.q,r:r+target.r,rot:mod6(i.rot+turn),
      x:i.x*c+i.z*s,z:i.z*c-i.x*s};
  });
}
function startDistrict(region,button,name){
  const cancel=tool==='district'&&district.button===button;
  choose(null);
  if(cancel)return;
  const data=upgradeMap(region);
  const bounds=new THREE.Box3();
  for(const i of data)if(isTile(i))bounds.expandByPoint(centre(i.q,i.r));
  const anchor=cell(bounds.getCenter(new THREE.Vector3()));
  for(const i of data)if(treeSpecies.has(i.type)||variedPlots.has(i.type)||i.type==='forest')i.variant=variantFor(i);
  const local=districtAt(data,{q:-anchor.q,r:-anchor.r},0);
  district={local,button,name,model:null};
  button.classList.add('active');
  tool='district';
  span=Math.max(span,bounds.max.z-bounds.min.z+18,(bounds.max.x-bounds.min.x+18)*canvas.clientHeight/canvas.clientWidth);
  update();
}
function districtHint(error=''){
  return error||district.name+' · '+angle*60+'° · 移动预览，点击放置 · R 旋转 · Esc 取消';
}
function districtModel(){
  const root=new THREE.Group(),plan=planRoads(district.local);
  for(const i of district.local){
    const model=buildItem(i,plan);
    model.traverse(m=>{
      if(!m.isMesh)return;
      m.castShadow=false;
      m.material=ghost(m.material);
    });
    root.add(model);
  }
  return root;
}
function previewDistrict(pos,accept=false){
  const key=hexKey(pos)+':'+angle;
  if(!accept&&preview&&district.last===key)return;
  const region=districtAt(district.local,pos,angle);
  const tiles=region.filter(isTile);
  const overlap=tiles.some(i=>network.bases.has(hexKey(i)));
  const next=items.concat(region);
  const error=overlap?'红格已有地块，请移到空白处':
    next.length>WORLD_LIMIT?'当前布局最多保存 '+WORLD_LIMIT+' 项':
    region.some(i=>Math.max(Math.abs(i.q),Math.abs(i.r))>=10000)?'超出地图范围':accept?placementError(next):placementError(region);
  if(accept&&!error){
    choose(null);
    commit(next);
    return;
  }
  clearPreview();
  district.last=key;
  preview=district.model??=districtModel();
  preview.position.copy(centre(pos.q,pos.r));preview.position.y=.2;
  preview.rotation.y=angle*step;
  scene.add(preview);
  for(const i of tiles){
    const blocked=overlap?network.bases.has(hexKey(i)):!!error;
    const loop=new THREE.LineLoop(outline,lines[blocked?1:0]);
    loop.position.copy(centre(i.q,i.r));
    loop.renderOrder=11;
    footprintOverlay.add(loop);
  }
  $('hint').textContent=districtHint(error);
  draw();
}
