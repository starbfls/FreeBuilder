const $=id=>document.getElementById(id);
const scene=new THREE.Scene();
const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
const canvas=renderer.domElement;
$('view').append(canvas);
const camera=new THREE.OrthographicCamera(-1,1,1,-1,.1,500);
const sun=new THREE.DirectionalLight(0xffedcd,2.4);
scene.add(new THREE.HemisphereLight(0xfffaff,0xffddbc,1.8),sun,sun.target);
const focus=new THREE.Vector3();
let yaw=.38, pitch=.71, span=30;
function draw(){
  const {clientWidth:w,clientHeight:h}=canvas;
  const half=span/2;
  Object.assign(camera,{top:half,bottom:-half,left:-half*w/h,right:half*w/h});
  camera.updateProjectionMatrix();
  camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(180).add(focus);
  camera.lookAt(focus);
  sun.target.position.copy(focus);
  sun.position.set(-20,36,20).add(focus);
  renderer.render(scene,camera);
}

const alignedVehicles=[...railVehicles,...roadVehicles,'steamer'];
let nextPropVariant=Math.floor(Math.random()*24);
let tool=null, angle=0, selected=null, preview=null;
const buttons={};
library.path=new THREE.Group();
catalog.path='道路';
let network;
renderer.setSize(150,110);
span=7;
for(const [type,name] of waterPalette()){
  if(type==='path'||Object.hasOwn(oldRoutes,type))continue;
  const pack=pastoralPack.ids.has(type)?'pastoral':type==='summitTerminus'||relief.names[type]?'relief':isWater(type)?'shared':alpinePack.ids.has(type)?'alpine':forgottenPack.ids.has(type)?'forgotten':gusuPack.ids.has(type)?'gusu':briarPack.ids.has(type)?'briar':treasurePack.ids.has(type)?'treasure':londonPack.ids.has(type)?'london':'pines';
  const heading=pastoralPack.labels[type]|| (type==='summitTerminus'?'山地建筑':type==='alpGrass'?'山地与高原':isWater(type)?(type==='river'?'连片水域':null):alpinePack.labels[type]||forgottenPack.labels[type]||gusuPack.labels[type]||briarPack.labels[type]||treasurePack.labels[type]||londonPack.labels[type]||{grass:'自然地块',office:'建筑',bench:'独立物件'}[type]);
  if(heading){
    const h=document.createElement('h2');
    h.dataset.source=pack;
    h.textContent=(pack==='pastoral'?'牧歌 · ':pack==='relief'?'自然 · ':pack==='alpine'?'雪境 · ':pack==='forgotten'?'遗忘 · ':pack==='gusu'?'姑苏 · ':pack==='briar'?'荆棘 · ':pack==='shared'?'共用 · ':pack==='treasure'?'金银岛 · ':pack==='london'?'雾都 · ':'松风 · ')+heading;
    $('list').append(h);
  }
  const model=library[type];
  if(terrain.includes(type))snowSurface.apply(model,{type,q:0,r:0,rot:0},new Map());
  scene.add(model);
  const bounds=new THREE.Box3().setFromObject(model);
  bounds.getCenter(focus);
  span=Math.max(...bounds.getSize(new THREE.Vector3()).toArray())*1.08;
  draw();
  const button=document.createElement('button');
  button.innerHTML='<img alt="" src="'+canvas.toDataURL()+'">'+name;
  button.dataset.source=pack;
  button.dataset.type=type;
  button.onclick=()=>choose(tool===type ? null : type);
  buttons[type]=button;
  $('list').append(button);
  scene.remove(model);
}
renderRouteCards();
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias=.025;
Object.assign(sun.shadow.camera,{left:-25,right:25,top:25,bottom:-25});
const world=group(scene);
const edges=group(scene);
const outline=new THREE.BufferGeometry().setFromPoints(Array.from({length:6},(_,i)=>
  new THREE.Vector3(4*Math.sin(i*step),.17,4*Math.cos(i*step))));
const edgeMaterial=new THREE.LineBasicMaterial({color:0xafa98b,transparent:true,opacity:.65});
const highlight=new THREE.LineLoop(outline,new THREE.LineBasicMaterial({color:0xd98628,depthTest:false}));
highlight.renderOrder=10;
scene.add(highlight);

function centre(q,r){
  return new THREE.Vector3(width*(q+r/2),0,6*r);
}
function cell(point){
  const r=point.z/6,q=point.x/width-r/2;
  let a=Math.round(q),b=Math.round(r);
  const c=Math.round(-q-r);
  const da=Math.abs(q-a),db=Math.abs(r-b),dc=Math.abs(-q-r-c);
  if(da>db&&da>dc) a=-b-c;
  else if(db>dc) b=-a-c;
  return {q:a,r:b};
}
function tile(q,r,type,rot=0){return {q,r,type,rot,x:0,z:0}}
function sample(){
  return [tile(0,0,'grass'),tile(-1,0,'forest'),tile(1,0,'meadow'),
    tile(0,-1,'forest',2),tile(1,-1,'grass'),tile(2,-1,'forest',3),
    tile(-1,1,'river'),tile(0,1,'bridge'),tile(1,1,'river'),
    tile(-2,1,'bend',4),tile(0,2,'road',2),tile(-1,2,'grass'),
    tile(0,0,'office'),{...tile(0,0,'lamp'),x:-1.6,z:2},
    {...tile(0,0,'post'),x:1,z:2.1},{...tile(1,0,'bench'),z:2}];
}
const isTile=item=>terrain.includes(item.type)&&!Object.hasOwn(oldRoutes,item.type);
const same=(a,b)=>a.q===b.q&&a.r===b.r;
function upgradeMap(data){
  if(!Array.isArray(data))return data;
  const upgraded=separateRoutes(data.map(i=>i?.type==='theatre'?{...i,type:'bigBen'}:i));
  // Existing land towers stay put until moved. New placements never inherit this flag.
  const land=new Set(upgraded.filter(t=>t&&isTile(t)&&!lighthouseWater(t.type)).map(hexKey));
  return upgraded.map(i=>i?.type==='lighthouse'&&land.has(hexKey(i))?{...i,legacyLand:true}:i);
}
function valid(data){
  return Array.isArray(data)&&data.length<=3000&&data.every(i=>i&&Object.hasOwn(library,i.type)
    &&(i.altitude===undefined||isTile(i)&&Number.isInteger(i.altitude)&&i.altitude>=0&&i.altitude<=6)
    &&(i.variant===undefined||(Number.isInteger(i.variant)&&i.variant>=0&&i.variant<24))
    &&typeof i.type==='string'&&[i.q,i.r,i.rot].every(Number.isSafeInteger)
    &&Math.abs(i.q)<10000&&Math.abs(i.r)<10000&&[i.x,i.z].every(Number.isFinite)
    &&(i.ground===undefined||(isWater(i.type)&&i.ground&&isTile(i.ground)&&!isWater(i.ground.type)
      &&Number.isSafeInteger(i.ground.rot)&&(i.ground.variant===undefined||Number.isInteger(i.ground.variant)&&i.ground.variant>=0&&i.ground.variant<24)))
    &&Math.hypot(i.x,i.z)<=4&&(isTile(i)?!i.x&&!i.z:true)
    &&data.filter(t=>isTile(t)&&same(t,i)).length===1) && !placementError(data);
}
const demoMode=location.hash==='#lake';
let items=upgradeMap(demoMode?lakeside():initialWorld());
const key=demoMode?'landscape-lake-v1':'landscape-v1';
const shared=!demoMode&&location.origin==='http://127.0.0.1:43127'?sharedWorld():null;
let protectSave=false;
if(!shared)try{
  const raw=localStorage.getItem(key);
  const saved=upgradeMap(JSON.parse(raw));
  if(raw&&raw!==JSON.stringify(saved)&&!localStorage.getItem(key+'-before-paths'))localStorage.setItem(key+'-before-paths',raw);
  if(Array.isArray(saved)&&valid(saved))items=saved;
  else if(raw)protectSave=true;
}catch{protectSave=true}
const past=[],future=[];
// Only a station edit may consume existing rail tiles. Keep the underlying
// terrain and let normal validation reject conflicts with vehicles and roads.
const railStations=new Set(['summitTerminus','christmasStation','winterStation','northStation','highlandStation','jiangnanStation']);
function stationLayout(data,station){
  if(!railStations.has(station.type))return data;
  const cells=new Set(occupied(station).map(hexKey));
  return data.filter(t=>!(routeItem(t)&&rails(t.surface)&&cells.has(hexKey(t))));
}
function commitPlacement(data,placed,keepSelected=false){
  const next=stationLayout(data,placed);
  commit(next,keepSelected?next.indexOf(placed):null);
}
function commit(next,index=null){
  const plan=planRoads(next);
  if(plan.error){$('hint').textContent=plan.error;return}
  next=next.map(i=>{
    if(i.type==='lighthouse'&&i.legacyLand&&lighthouseWater(plan.bases.get(hexKey(i))?.type)){
      const tower={...i};
      delete tower.legacyLand;
      return tower;
    }
    if(!alignedVehicles.includes(i.type))return i;
    const vehicle={...i};
    alignVehicle(vehicle,next,plan);
    return vehicle;
  });
  const error=next.length>3000?'当前布局最多保存 3000 项':placementError(next);
  if(error){$('hint').textContent=error;return}
  past.push(items);
  if(past.length>60) past.shift();
  future.length=0;
  items=next;
  selected=index;
  refresh();
}
function historyStep(from,to){
  if(!from.length)return;
  to.push(items);
  items=from.pop();
  selected=null;
  refresh();
}
function place(model,i,plan=network){
  model.position.copy(centre(i.q,i.r)).add(new THREE.Vector3(i.x,0,i.z));
  model.rotation.y=routeItem(i)||isWater(i.type)||alpineTerrain.levels[i.type]||briarFields.types.has(i.type)?0:i.rot*step;
  if(i.type==='lighthouse'){
    const base=plan.bases.get(hexKey(i));
    const narrow=streams.includes(base?.type);
    const scale=narrow ? .41 : base?.type==='canal' ? .55 : base?.type==='wide' ? .7 : 1;
    model.scale.setScalar(scale);
    if(narrow){
      const line=hydro.surface(base,plan).lines[0];
      if(plan.hydro.get(hexKey(i)).ports.length===2){
        model.position.x+=line[12].x;
        model.position.z+=line[12].z;
      }
    }
  }
  if(railVehicles.has(i.type))poseTrain(model,i,routeFor(plan,i));
  if(roadVehicles.has(i.type)){
    const route=routeFor(plan,i);
    if(route)poseCarriage(model,i,route);
  }
  if(railVehicles.has(i.type)||roadVehicles.has(i.type)){
    const path=routeFor(plan,i);
    const mid=path?.rises&&routeModel(path).userData.midpoint;
    model.rotation.z=mid?mid.grade*Math.sign(Math.cos(model.rotation.y-mid.angle)):0;
  }
  if(i.type==='pfSawmill')pastoralWater.fit(model,i,plan);
  if(i.type==='pfPasture'&&isTile(i)&&model.userData.source===undefined){model.rotation.y=0;pastoralForest.perimeter(model,i,plan.bases,plan.routes.get(hexKey(i)))}
  model.position.y+=relief.surface(i,plan);
}
// Orient each connected chain consistently even when pieces were rotated independently.
let currents=[];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let timer;
function syncStreams(){
  clearInterval(timer);
  currents=[];
  items.forEach((i,n)=>{
    if(!network.hydro.has(hexKey(i))||!isTile(i))return;
    const glints=world.children[n].getObjectByName('lakeRipples');
    currents.push({glints,sign:network.hydro.get(hexKey(i)).sign,lines:hydro.surface(i,network).lines});
  });
  const waves=world.children.map(m=>m.getObjectByName('lakeRipples')).filter(g=>g&&!g.userData.stream);
  const wheat=items.some(i=>i.type==='wheat'||i.ground?.type==='wheat');
  if(reduced.matches){sceneryMotion.reset();return}
  const animated=sceneryMotion.sync();
  if(!currents.length&&!waves.length&&!wheat&&!animated)return;
  timer=setInterval(()=>{
    if(document.hidden)return;
    const seconds=performance.now()/1000;
    if(animated)sceneryMotion.tick(seconds);
    if(wheat)briarFields.time.value=seconds;
    const phase=(performance.now()/9600)%1;
    for(const c of currents)animateFlow(c,phase);
    waves.forEach((g,n)=>{
      if(g.userData.flow){
        g.position.x=(phase-.5)*.54;
        g.scale.z=1;
      }else g.position.x=.09*Math.sin(phase*Math.PI*2+n);
      g.children.forEach((m,j)=>m.scale.z=g.userData.flow?.028*Math.sin(phase*Math.PI):.014+.01*Math.sin(phase*Math.PI*4+j));
    });
    renderer.shadowMap.autoUpdate=false;
    renderer.render(scene,camera);
    renderer.shadowMap.autoUpdate=true;
  },50);
}
reduced.onchange=()=>refresh(false);


// Bake connected surfaces into the same coordinate system so identical
// edge samples reach the GPU as exactly the same floating-point positions.
// Keep the original child hierarchy for picking and per-tile selection.
function alignSurface(root){
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(m.material!==bankMaterial)return;
    const geo=m.geometry.clone();
    geo.applyMatrix4(m.matrixWorld);
    const pos=geo.attributes.position;
    for(let n=0;n<pos.count;n++){
      pos.setX(n,Math.round(pos.getX(n)*10000)/10000);
      pos.setZ(n,Math.round(pos.getZ(n)*10000)/10000);
    }
    m.geometry=geo;
    m.userData.bakedSurface=true;
    m.matrixAutoUpdate=false;
    m.matrix.copy(m.parent.matrixWorld).invert();
    m.matrixWorld.identity();
    m.matrixWorldAutoUpdate=false;
  });
}

function buildItem(i,plan){
  const route=routeFor(plan,i);
  if(isWater(i.type)){
    const model=hydro.model(i,plan);
    place(model,i,plan);
    relief.cliffs(model,i,plan.bases);
    cascade(model,i,plan);
    if(landforms.canyon(i))landforms.gorge(model,i,plan);
    return model;
  }
  const mountain=isTile(i)&&(alpineTerrain.levels[i.type]||plan.seats.has(hexKey(i)));
  const source=landforms.names[i.type]?landforms.model(i,plan):mountain?alpineTerrain.range(i,plan):briarFields.types.has(i.type)?briarFields.field(i,plan):routeItem(i)?crossingModel(route):modelFor(i);
  const model=source.clone();
  buildingRows.join(model,i,plan.rows);
  if(route&&isTile(i)){
    clearCorridor(model,i,route);
    if(route.crossing)clearCorridor(model,i,route.crossing);
  }
  if(isTile(i)&&plan.stationAxes.has(hexKey(i))){
    const a=(i.rot-plan.stationAxes.get(hexKey(i)))*step;
    for(const child of model.children.slice(3)){
      const {x,z}=child.position;
      if(z*Math.cos(a)-x*Math.sin(a)<1.43)model.remove(child);
    }
  }
  if(isTile(i)&&!relief.names[i.type])snowSurface.apply(model,mountain?{...i,type:'drift',rot:0}:i,plan.bases);
  blendBeach(model,i,plan.bases);
  place(model,i,plan);
  if(mountain||landforms.names[i.type])model.rotation.y=0;
  if(isTile(i))relief.cliffs(model,i,plan.bases);
  return model;
}
function refresh(persist=true){
  world.traverse(m=>{
    if(m.userData.bakedSurface)m.geometry.dispose();
  });
  world.clear();
  edges.clear();
  const empty=new Map();
  network=planRoads(items);
  network.slopes=[];network.slopeMap=new Map();
  if(!items.length) empty.set('0,0',centre(0,0));
  items.forEach((i,index)=>{
    const model=buildItem(i,network);
    model.traverse(m=>m.userData.index=index);
    if(waters.includes(i.type)||streams.includes(i.type))alignSurface(model);
    world.add(model);
    for(const m of model.children)if(m.userData.slope){
      model.updateMatrixWorld(true);network.slopes.push(m);network.slopeMap.set(hexKey(i),m);
    }
    if(isTile(i)){
      for(const [a,b] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]){
        const q=i.q+a,r=i.r+b;
        empty.set(q+','+r,centre(q,r));
      }
    }
  });
  syncStreams();
  for(const i of items) empty.delete(i.q+','+i.r);
  for(const p of empty.values()){
    const line=new THREE.LineLoop(outline,edgeMaterial);
    line.position.copy(p);
    edges.add(line);
  }
  $('undo').disabled=!past.length;
  $('redo').disabled=!future.length;
  const count=items.filter(isTile).length;
  $('status').textContent=count+' 地块 · '+items.filter(routeItem).length+' 路段 · '+(items.length-count-items.filter(routeItem).length)+' 摆设';
  if(!persist){update();return}
  if(shared){
    shared.save(items);
  }else if(protectSave)$('status').textContent+=' · 旧存档未覆盖，请导出新布局';
  else try{localStorage.setItem(key,JSON.stringify(items));$('status').textContent+=' · 已本地保存'}
  catch{$('status').textContent+=' · 请导出保存'}
  update();
}
function choose(type){
  if(district){
    district.model?.traverse(m=>{if(m.userData.bakedSurface)m.geometry.dispose()});
    district.button.classList.remove('active');
    district=null;
  }
  pickedLand.clear();
  tool=type;
  selected=null;
  angle=0;
  update();
}
const footprintOverlay=group(scene);
const lines=[0x087450,0xc04429].map(color=>new THREE.LineBasicMaterial({color,depthTest:false}));
function markCells(i,error){
  footprintOverlay.clear();
  if(!i||!footprints[i.type])return;
  for(const c of occupied(i)){
    const loop=new THREE.LineLoop(outline,lines[error?1:0]);
    loop.position.copy(centre(c.q,c.r));
    loop.renderOrder=11;
    footprintOverlay.add(loop);
  }
}
function clearPreview(){
  if(tool!=='multi')footprintOverlay.clear();
  if(preview?.userData.mountain)preview.traverse(m=>{if(m.isMesh)m.geometry.dispose()});
  if(preview) scene.remove(preview);
  preview=null;
}
const selection=new THREE.BoxHelper(world,0xd78e33);
scene.add(selection);
function update(){
  clearPreview();
  const i=items[selected];
  updateRoadCards(i);
  $('raise').hidden=$('lower').hidden=!i||!isTile(i);
  $('raise').disabled=relief.level(i)>=6;
  $('lower').disabled=relief.level(i)<=0;
  $('raise').textContent='抬升 · '+relief.level(i)+' 级';
  $('ground').classList.toggle('active',tool==='ground');
  $('inspect').classList.toggle('active',tool==='inspect');

  for(const [type,b] of Object.entries(buttons)) b.classList.toggle('active',tool===type);
  $('pick').classList.toggle('active',!tool);
  $('erase').disabled=!i;
  $('rotate').disabled=(!i&&!tool)||tool==='path'||routeItem(i)||!!(alpineTerrain.levels[tool]||landforms.names[tool])||!!(alpineTerrain.levels[i?.type]||landforms.names[i?.type])||isWater(tool)||isWater(i?.type);
  highlight.visible=!!i&&isTile(i);
  if(i){highlight.position.copy(centre(i.q,i.r));highlight.position.y+=relief.height(i)}
  selection.visible=!!i&&!isTile(i);
  markCells(i);
  if(selection.visible) selection.setFromObject(world.children[selected]);
  $('hint').textContent=tool?catalog[tool]+' · '+angle*60+'° · '+(terrain.includes(tool)?'点击铺设或替换':'点击地面放置'):
    i?(catalog[i.type]||'旧北岸站 · 2格')+' · '+i.rot*60+'° · '+(isTile(i)?'可旋转或移除':'点击地面移动'):'选择素材开始布置，或点击场景进行编辑';
  if((alpineTerrain.levels[tool]||landforms.names[tool]))$('hint').textContent=catalog[tool]+' · 拖动连铺，自动衔接';
  if(alpineTerrain.levels[i?.type])$('hint').textContent=catalog[i.type]+' · 随相邻山地自动调整高度';
  if(landforms.names[i?.type])$('hint').textContent=catalog[i.type]+' · 相邻地块自动衔接';
  if(buildingRows.has(tool))$('hint').textContent=catalog[tool]+' · 同款同向左右相邻自动连排 · R 旋转';
  if(tool==='thamesDock')$('hint').textContent='码头 · 并排两格陆地，前方一格开阔水面';
  if(tool==='iceFall')$('hint').textContent='冰瀑正面两格可接河流和湖泊 · R 旋转';
  if(isWater(tool))$('hint').textContent=catalog[tool]+' · 点击或拖动铺设，自动连接';
  if(isWater(i?.type))$('hint').textContent=catalog[i.type]+' · 移除恢复'+catalog[shoreBase(i,network.bases).type];
  if(tool==='district')$('hint').textContent=districtHint();
  if(tool==='path')$('hint').textContent=surfaces[roadSurface]+' · 点击或拖动铺设，自动连接';
  if(tool==='ground')$('hint').textContent='点击选择地形或水系，移除水系恢复原地形';
  $('multi').classList.toggle('active',tool==='multi');
  if(tool==='multi')showPicked();
  if(tool==='inspect')$('hint').textContent='点击格内任意位置选择道路';
  if(routeItem(i))$('hint').textContent=describeRoute(routeFor(network,i))+' · 点图标修改，移除可拆路';
  draw();
}
function rotate(){
  if(tool==='multi')return;
  if((alpineTerrain.levels[tool]||landforms.names[tool])||alpineTerrain.levels[items[selected]?.type]||isWater(tool)||isWater(items[selected]?.type)||tool==='inspect'||tool==='ground'||tool==='path'||routeItem(items[selected]))return;
  if(tool){
    angle=(angle+1)%6;
    update();
    if(lastPointer) hover(lastPointer);
  }else if(selected!==null){
    const current=items[selected];
    const base=items.find(i=>isTile(i)&&same(i,current));
    const fixed=alignedVehicles.includes(current.type)
      && (network.routes.has(hexKey(current))||['canal','wide'].includes(base?.type));
    const rotated={...current,rot:mod6(current.rot+(fixed?3:1))};
    commitPlacement(items.map((i,n)=>n===selected?rotated:i),rotated,true);
  }
}
function erase(){
  if(tool==='multi')return removePicked();
  const i=items[selected];
  if(!i)return;
  if(isWater(i.type)){
    const land={...groundAt(i,network.bases),altitude:relief.level(i)};
    commit(items.map(t=>t===i?land:t));
    return;
  }
  if(isTile(i)&&network.routes.has(hexKey(i))){
    if(i.type==='grass'){$('hint').textContent='请先拆路，再删除底层草地';return}
    commit(items.map(t=>t===i?tile(i.q,i.r,'grass'):t),selected);
    return;
  }
  if(isTile(i)&&items.some(t=>!isTile(t)&&same(t,i))){
    $('hint').textContent='请先移动或移除这块地上的摆设';
    return;
  }
  commit(items.filter(t=>t!==i));
}
const ray=new THREE.Raycaster();
const floor=new THREE.Plane(new THREE.Vector3(0,1,0),0);
for(const [id,delta] of [['raise',1],['lower',-1]]){
  $(id).onclick=()=>commit(items.map((i,n)=>(tool==='multi'?isTile(i)&&pickedLand.has(hexKey(i)):n===selected)?{...i,altitude:relief.level(i)+delta}:i),selected);
}
function locate(e){
  const b=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
  const point=ray.ray.intersectPlane(floor,new THREE.Vector3());
  // Intersect raised planes from the top down, ignoring tree crowns.
  for(let n=6;n>0;n--){
    const hit=ray.ray.at((n*1.5-ray.ray.origin.y)/ray.ray.direction.y,new THREE.Vector3());
    if(relief.level(network.bases.get(hexKey(cell(hit))))===n){point.copy(hit);break}
  }
  const slope=ray.intersectObjects(network.slopes,false)[0];
  if(slope&&slope.point.y>point.y)point.copy(slope.point);
  const {q,r}=cell(point);
  const offset=point.sub(centre(q,r));
  return {...tile(q,r,tool,angle),x:offset.x,z:offset.z};
}
// The stored direction stays on the hex grid. Only the rendered model follows the bend.
// The body is rigid. Centre it between the wheel sets, then aim each
// drawbar at the shared boundary so adjacent cars meet on a bend.
function poseTrain(model,i,route){
  model.scale.set(1,1,1);
  const mid=route&&rails(route.i.surface)&&routeModel(route).userData.midpoint;
  const facing=mid&&i.rot===route.ports[0];
  const turn=mid?Math.abs(mod6(route.ports[0]-route.ports[1])-3):0;
  if(mid&&route.rises)model.position.y+=mid.y-.045;
  if(turn){
    model.rotation.y=mid.angle+(facing?Math.PI:0);
    model.position.x+=mid.axleX;
    model.position.z+=mid.axleZ;
    const length=turn===1?.79:.4;
    model.scale.set(length,1,turn===1?1:.86);
  }
  for(const s of [-1,1]){
    const bar=model.getObjectByName('drawbar'+s);
    if(!bar)continue;
    bar.rotation.y=0;
    bar.scale.x=1;
    if(!turn)continue;
    const port=route.ports[(s===1)===facing?0:1];
    const end=directionVector(port).multiplyScalar(width/2);
    const v=new THREE.Vector3(end.x-mid.axleX,0,end.y-mid.axleZ)
      .applyAxisAngle(new THREE.Vector3(0,1,0),-model.rotation.y).divide(model.scale);
    v.x-=bar.position.x;
    bar.rotation.y=Math.atan2(-s*v.z,s*v.x);
    bar.scale.x=v.length()/(width/2-Math.abs(bar.position.x));
  }
}
function poseCarriage(model,i,route){
  const mid=routeModel(route).userData.midpoint;
  const facing=i.rot===route.ports[0];
  const raised=['suPath','stone','cobble','board'].includes(route.i.surface);
  const height=route.bridge&&bridgeKind(route.i)==='wood'?.1:raised?.055:route.i.surface==='tram'?.092:0;
  let scale=1;
  if(mid){
    const turn=Math.abs(mod6(route.ports[0]-route.ports[1])-3);
    scale=Math.min(1,mid.width*.98,turn===2?.41:turn===1?.79:1);
    model.position.x+=mid.x;
    model.position.z+=mid.z;
    model.rotation.y=mid.angle+(facing?Math.PI:0);
  }else scale=.8;
  model.scale.setScalar(scale);
  model.position.y=(mid?.y??.081)+height-.054*scale;
}
function alignVehicle(i,data=items,plan=network){
  if(i.type==='pfSawmill'){
    const anchor=hexKey(i);
    if(!plan.hydro.has(anchor))return;
    const busy=new Set(data.flatMap((obj,n)=>n!==selected&&footprints[obj.type]?occupied(obj).map(hexKey):[]));
    const start=i.rot;
    for(let n=0;n<6;n++){
      const rot=mod6(start+n);
      if(occupied({...i,rot}).slice(1).every(c=>{
        const b=plan.bases.get(hexKey(c));
        return b&&!busy.has(hexKey(c))&&!isWater(b.type)&&!plan.routes.has(hexKey(c))&&!alpineTerrain.levels[b.type]&&!landforms.names[b.type]&&relief.height(b)===relief.height(plan.bases.get(anchor));
      })){i.rot=rot;return}
    }
    return;
  }
  if(!alignedVehicles.includes(i.type))return;
  const base=data.find(t=>isTile(t)&&same(t,i));
  const path=routeFor(plan,i);
  if(path&&i.type!=='steamer'){
    const d=path.ports[0];
    i.rot=mod6(d+(mod6(i.rot-d+1)>=3?3:0));
    return;
  }
  if(i.type==='steamer'&&plan.hydro.has(hexKey(i))){
    const d=plan.hydro.get(hexKey(i)).ports[0];
    i.rot=mod6(d+(mod6(i.rot-d+1)>=3?3:0));
    return;
  }
  if(base&&['tracks','tram','avenue','canal','wide'].includes(base.type))
    i.rot=mod6(base.rot+(mod6(i.rot-base.rot+1)>=3?3:0));
}
function hover(e){
  if(tool==='district')return previewDistrict(locate(e));
  if((alpineTerrain.levels[tool]||landforms.names[tool])){
    const pos=locate(e),key=hexKey(pos);
    if(preview?.userData.cell===key)return;
    previewMountain(new Map([[key,pos]]));
    preview.userData.cell=key;return;
  }
  if(isWater(tool)){
    const pos=locate(e);
    if(preview?.userData.waterCell===hexKey(pos))return;
    waterPreview(new Map([[hexKey(pos),pos]]));
    preview.userData.waterCell=hexKey(pos);
    return;
  }
  if(tool==='multi'||tool==='inspect'||tool==='ground')return;
  if(tool==='path'){
    const pos=locate(e);
    const next=layPath(pos);
    const error=placementError(next);
    clearPreview();
    if(!error){
      const route=planRoads(next).routes.get(hexKey(pos));
      preview=routePreview(route);
      preview.traverse(m=>{if(m.isMesh){m.material=ghost(m.material);m.castShadow=false}});
      scene.add(preview);
      preview.position.copy(centre(pos.q,pos.r));preview.position.y=.2+(route.lift||0)+relief.height(network.bases.get(hexKey(pos)));
      $('hint').textContent=describeRoute(route)+' · 点击铺设';
    }else $('hint').textContent=error;
    const loop=new THREE.LineLoop(outline,lines[error?1:0]);
    loop.position.copy(centre(pos.q,pos.r));
    loop.renderOrder=11;footprintOverlay.add(loop);
    draw();return;
  }
  const moving=!tool&&footprints[items[selected]?.type];
  if(!tool&&!moving)return;
  const i=locate(e);
  if(moving){i.type=items[selected].type;i.rot=items[selected].rot}
  if(variedProps.has(i.type))i.variant=moving?variantFor(items[selected]):nextPropVariant;
  if(isTile(i)||footprints[i.type]) i.x=i.z=0;
  alignVehicle(i);
  const source=briarFields.types.has(i.type)?briarFields.field(i,network):
    modelFor(i);
  const sourceKey=buildingRows.has(i.type)?source.uuid+':'+hexKey(i)+':'+i.rot:source.uuid;
  if(preview?.userData.source!==sourceKey){
    clearPreview();
    preview=source.clone();
    preview.userData.source=sourceKey;
    buildingRows.join(preview,i,network.rows,items[selected]);
    preview.traverse(m=>{
      if(!m.isMesh)return;
      m.castShadow=false;
      m.material=ghost(m.material);
    });
    scene.add(preview);
  }
  if(footprints[i.type]){
    const error=placementError(stationLayout([...items.filter((t,n)=>n!==selected),i],i));
    markCells(i,error);
    if(!error&&i.type==='iceFall'){
      const names=alpineTerrain.connections(i,network.bases).map(o=>catalog[o.type]);
      $('hint').textContent=(names.length?'接入'+names.join('、'):'瀑下水潭 · 正面可接河流或湖泊')+' · R 旋转 · 点击确认';
      place(preview,i);preview.position.y+=.2;draw();return;
    }
    const joinHint=i.type==='pfSawmill'?' · 水轮对准河道，R 切换岸边':i.type==='summitTerminus'?' · 站台长轨端接入铁路，R 转向':buildingRows.has(i.type)?' · 同款同向左右相邻自动连排':'';
    $('hint').textContent=error||(catalog[i.type]||'旧北岸站 · 2格')+' · '+i.rot*60+'°'+joinHint+' · 点击确认';
  }
  place(preview,i);
  preview.position.y+=.2;
  draw();
}
const ghosts=new Map();
function ghost(mat){
  if(!ghosts.has(mat)){
    const copy=mat.clone();
    Object.assign(copy,{transparent:true,opacity:.56,depthWrite:false});
    ghosts.set(mat,copy);
  }
  return ghosts.get(mat);
}
function clickAt(e){
  if(tool==='district')return previewDistrict(locate(e),true);
  const pos=locate(e);
  const index=items.findIndex(i=>isTile(i)&&same(i,pos));
  if(tool==='multi')return pickLand([pos],pickedLand.has(hexKey(pos)));
  if(tool==='ground'){
    if(index<0){$('hint').textContent='此处没有地形';return}
    tool=null;selected=index;update();return;
  }
  if((alpineTerrain.levels[tool]||landforms.names[tool])){commit(mountainStroke(new Map([[hexKey(pos),pos]])));return}
  if(isWater(tool)){commit(layWater(pos,items,tool));return}
  if(tool==='path'){commit(layPath(pos));return}
  if(tool==='inspect'){
    const n=items.findIndex(i=>routeItem(i)&&same(i,pos));
    if(n<0){$('hint').textContent='这里还没有道路';return}
    tool=null;selected=n;roadSurface=items[n].surface;update();return;
  }
  const moving=items[selected]&&!isTile(items[selected])&&!routeItem(items[selected]);
  if(!tool){
    const hit=ray.intersectObjects(world.children,true)[0]?.object.userData.index;
    if(!moving||(hit!==undefined&&!isTile(items[hit])&&!routeItem(items[hit]))){
      selected=hit===selected ? null : (hit??null);
      if(routeItem(items[selected]))roadSurface=items[selected].surface;
      update();
      return;
    }
  }
  if(tool&&isTile(pos)){
    if(tool==='park')pos.variant=Math.floor(Math.random()*24);
    pos.x=pos.z=0;
    if(index>=0&&isWater(items[index].type)){
      const ground={type:pos.type,rot:pos.rot};
      commit(items.map((i,n)=>n===index?{...i,ground}:i));
    }else if(index>=0){
      if(!relief.names[pos.type]&&relief.level(items[index]))pos.altitude=relief.level(items[index]);
      commit(items.map((i,n)=>n===index?pos:i));
    }
    else commit([...items,pos]);
    return;
  }
  if(index<0){
    $('hint').textContent='这里还没有地块，请先铺设地形';
    return;
  }
  if(moving){
    pos.type=items[selected].type;
    pos.rot=items[selected].rot;
    if(treeSpecies.has(pos.type)||variedPlots.has(pos.type))pos.variant=variantFor(items[selected]);
  }
  if(footprints[pos.type]){
    pos.x=pos.z=0;
    if(pos.type==='office'&&items.some((i,n)=>n!==selected&&same(i,pos)&&i.type==='office')){
      $('hint').textContent='这块地上已经有邮局';
      return;
    }
  }
  alignVehicle(pos);
  if(moving)commitPlacement(items.map((i,n)=>n===selected?pos:i),pos);
  else if(variedProps.has(pos.type)){
    pos.variant=nextPropVariant;
    const previous=items;
    commit([...items,pos]);
    if(items!==previous)nextPropVariant=(nextPropVariant+1+Math.floor(Math.random()*23))%24;
  }else commitPlacement([...items,pos],pos);
}
// Interpolate between pointer samples so a fast stroke cannot skip a hex.
function extendStroke(e){
  const to=locate(e), from=drag.last;
  const dq=to.q-from.q,dr=to.r-from.r;
  const count=Math.max(Math.abs(dq),Math.abs(dr),Math.abs(dq+dr));
  if(!count&&drag.positions.size)return;
  for(let n=0;n<=count;n++){
    const t=n/(count||1);
    const pos=cell(centre(from.q+t*dq,from.r+t*dr));
    drag.positions.set(hexKey(pos),pos);
  }
  drag.last=to;
  if(tool==='multi')return pickLand(drag.positions.values(),drag.remove);
  if((alpineTerrain.levels[tool]||landforms.names[tool])){drag.next=previewMountain(drag.positions);return}
  if(isWater(tool)){drag.next=waterPreview(drag.positions);return}
  let next=items;
  for(const pos of drag.positions.values())next=layPath(pos,next);
  const error=placementError(next);
  drag.next=error?null:next;
  clearPreview();
  const routes=error?null:planRoads(next).routes;
  preview=group(scene);
  for(const [key,pos] of drag.positions){
    const line=new THREE.LineLoop(outline,lines[error?1:0]);
    line.position.copy(centre(pos.q,pos.r));line.renderOrder=11;
    footprintOverlay.add(line);
    if(routes){
      const road=routePreview(routes.get(key));
      road.traverse(m=>{if(m.isMesh){m.material=ghost(m.material);m.castShadow=false}});
      road.position.copy(line.position);road.position.y=.17+(routes.get(key).lift||0)+relief.height(network.bases.get(key));
      preview.add(road);
    }
  }
  $('hint').textContent=error||'松开铺设 '+drag.positions.size+' 格 · Esc 取消';
  draw();
}


let drag=null,lastPointer=null;
canvas.oncontextmenu=e=>e.preventDefault();
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  drag={x:e.clientX,y:e.clientY,yaw,pitch,focus:focus.clone(),pan:e.button!==0||e.shiftKey};
  if((tool==='multi'||tool==='path'||isWater(tool)||(alpineTerrain.levels[tool]||landforms.names[tool]))&&!drag.pan){
    drag.positions=new Map();
    drag.last=locate(e);
    drag.remove=pickedLand.has(hexKey(drag.last));
  }
};
canvas.onpointermove=e=>{
  lastPointer=e;
  if(!drag)return hover(e);
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.moved&&Math.hypot(x,y)<5)return;
  drag.moved=true;
  if(drag.positions)return extendStroke(e);
  clearPreview();
  if(drag.pan){
    const s=span/canvas.clientHeight;
    focus.set(-x*s,0,-y*s/Math.sin(pitch)).applyAxisAngle(new THREE.Vector3(0,1,0),yaw).add(drag.focus);
  }else{
    yaw=drag.yaw-x*.007;
    pitch=THREE.MathUtils.clamp(drag.pitch+y*.007,.3,1.52);
  }
  draw();
};
canvas.onpointerup=e=>{
  if(drag?.positions&&drag.moved){
    extendStroke(e);
    if(tool==='multi')update();
    else if(drag.next)commit(drag.next);
    else {clearPreview();draw()}
  }else if(drag&&!drag.moved&&!drag.pan)clickAt(e);
  drag=null;
};
canvas.onpointercancel=()=>{drag=null;update()};
canvas.onpointerleave=()=>{lastPointer=null;update()};
function zoom(factor){
  span=THREE.MathUtils.clamp(span*factor,5,120);
  clearPreview();
  draw();
}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(.001*e.deltaY))};
function home(start=0){
  yaw=.29;
  pitch=.81;
  const bounds=new THREE.Box3();
  for(const m of world.children.slice(start))bounds.expandByObject(m);
  bounds.getCenter(focus);
  const size=bounds.getSize(new THREE.Vector3());
  span=Math.max(12,(size.z+.3*size.x)*.86+size.y*.76,(size.x+.3*size.z)*canvas.clientHeight/canvas.clientWidth)*.97;
  draw();
}
$('pick').onclick=()=>choose(null);
$('rotate').onclick=rotate;
$('erase').onclick=erase;
$('undo').onclick=()=>historyStep(past,future);
$('redo').onclick=()=>historyStep(future,past);
$('home').onclick=()=>home();
$('minus').onclick=()=>zoom(1.2);
$('plus').onclick=()=>zoom(.83);
window.onkeydown=e=>{
  if(document.body.inert)return;
  if(e.key==='Escape'){drag=null;choose(null);return}

  if(e.key==='Delete')erase();
  if(e.ctrlKey||e.metaKey){
    if(['z','y'].includes(e.key.toLowerCase())){
      e.preventDefault();
      $(e.shiftKey||e.key==='y'?'redo':'undo').click();
    }
  }else if(e.key.toLowerCase()==='r')rotate();
};
$('save').onclick=()=>{
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([JSON.stringify(items,null,2)],{type:'application/json'}));
  link.download='landscape.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
};
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  try{
    const data=upgradeMap(JSON.parse(await file.text()));
    if(!valid(data))throw Error();
    choose(null);
    commit(data);
    home();
  }catch{$('hint').textContent='文件无法读取，请选择编辑器导出的 JSON'}
};
function resize(){
  renderer.setPixelRatio(Math.min(2,devicePixelRatio));
  renderer.setSize($('view').clientWidth,$('view').clientHeight);
  draw();
}
window.onresize=resize;
resize();
if(shared)shared.start();
else {refresh();home()}



function lakeside(){
  const result=[];
  const rows=[
    [0,['forest','grass','grass','forest','grass','grass']],
    [-1,['forest','lake','lake','meadow','grass','grass','grass']],
    [-2,['wide','lake','openWater','lake','lake','forest']],
    [-2,['meadow','lake','lake','forest','grass','meadow']],
    [-3,['forest','grass','grass','grass','grass','forest']]
  ];
  rows.forEach(([q,row],r)=>row.forEach((type,n)=>result.push(tile(q+n,r,type))));
  result.push(tile(1,0,'lodge'),tile(4,0,'estate'),tile(-1,4,'hall'));
  return result;
}

// Only the palette is filtered. The camera, history and world stay shared.
function filterPack(pack){
  const combinations=pack==='districts';
  if(combinations||(!routeItem(items[selected])&&tool!=='path'))choose(null);
  $('district').hidden=!combinations;
  $('list').hidden=combinations;
  let mountainSection=false;
  for(const node of $('list').children){
    const source=node.dataset.source;
    const road=node.dataset.group==='routes';
    const borrowed=pack==='alpine'&&alpinePack.shared.has(node.dataset.type);
    if(source==='alpine'&&node.tagName==='H2')mountainSection=node.textContent.endsWith(alpinePack.labels.snowRange);
    const alpineTerrain=pack==='alpine'&&((source==='alpine'&&mountainSection)||(borrowed&&terrain.includes(node.dataset.type)));
    node.style.order=alpineTerrain?(borrowed?-3:-4):source===pack?-2:borrowed?-1:0;
    node.hidden=borrowed?false:node.dataset.surface==='suPath'?pack!=='gusu':pack==='routes'?!road:pack!=='all'&&source!=='shared'&&source!==pack;
  }
  for(const b of document.querySelectorAll('[data-pack]')){
    const active=b.dataset.pack===pack;
    b.classList.toggle('active',active);
    b.setAttribute('aria-pressed',active);
  }
  $('list').parentElement.scrollTop=0;
}
for(const button of document.querySelectorAll('[data-pack]')){
  button.onclick=()=>filterPack(button.dataset.pack);
}
filterPack('london');

function joinDistrict(base,region){
  if(!base.length)return region;
  const land=base.filter(isTile);
  const mid=Math.round(land.reduce((sum,t)=>sum+t.r,0)/land.length);
  const dr=mid-2;
  let dq=Math.max(...land.map(t=>t.q))+5;
  const keys=new Set(land.map(hexKey));
  const plots=region.filter(isTile);
  // Slide west from clear space until the first contact, without overwriting.
  const overlaps=shift=>plots.some(t=>keys.has((t.q+shift)+','+(t.r+dr)));
  const limit=Math.min(...land.map(t=>t.q))-10;
  while(dq>limit&&!overlaps(dq-1))dq--;
  if(dq===limit){
    const east=land.reduce((a,b)=>a.q>b.q?a:b);
    const west=plots.reduce((a,b)=>a.q<b.q?a:b);
    return base.concat(region.map(t=>({...t,q:t.q+east.q-west.q+1,r:t.r+east.r-west.r})));
  }
  return base.concat(region.map(t=>({...t,q:t.q+dq,r:t.r+dr})));
}
$('bridges').onclick=()=>{
  const area=[];
  for(let q=-2;q<=2;q++)for(let r=-1;r<=1;r++){
    area.push(tile(q,r,r===0?'river':q%2?'forest':'grass'));
    if(q%2===0)area.push(makePath(q,r,q===-2?'dirt':q===0?'asphalt':'rail','straight',2));
  }
  startDistrict(area,$('bridges'),'三桥示例');
};
$('pastoral').onclick=()=>startDistrict(pastoralDistrict(),$('pastoral'),'林间牧歌');
$('plateau').onclick=()=>startDistrict(plateauDistrict(),$('plateau'),'青岚高原');
$('alpine').onclick=()=>startDistrict(alpineDistrict(),$('alpine'),'雪境颂歌');
$('snowPass').onclick=()=>startDistrict(snowPassDistrict(),$('snowPass'),'雪松隘口');
$('forgotten').onclick=()=>startDistrict(forgottenDistrict(),$('forgotten'),'遗忘之地');
$('gusu').onclick=()=>startDistrict(gusuDistrict(),$('gusu'),'墨染姑苏');
$('briar').onclick=()=>startDistrict(briarDistrict(),$('briar'),'荆棘誓约');
$('island').onclick=()=>startDistrict(treasureDistrict(),$('island'),'金银岛');
$('append').onclick=()=>startDistrict(londonDistrict(),$('append'),'雾都街区');
$('demo').textContent=demoMode?'返回原布局':'＋ 湖畔';
$('demo').onclick=()=>{
  if(demoMode)location.hash='';
  else startDistrict(lakeside(),$('demo'),'湖畔');
};
window.onhashchange=()=>location.reload();

function initialWorld(){
  const joined=joinDistrict(sample(),starterLondon());
  // Join the original forest stream to the quay without modifying saved layouts.
  const westBank=joined.find(i=>i.q===3&&i.r===2&&isTile(i));
  if(westBank)westBank.type='lake';
  return joined.concat(tile(2,0,'grass'),tile(2,1,'lake'),tile(2,2,'lake'),tile(1,2,'meadow'));
}

function layPath(pos,data=items){
  const next=data.slice();
  if(!network.bases.has(hexKey(pos)))next.push(tile(pos.q,pos.r,'grass'));
  const line=makePath(pos.q,pos.r,roadSurface);
  const old=next.findIndex(t=>routeItem(t)&&same(t,pos)&&rails(t.surface)===rails(roadSurface));
  if(old===-1)next.push(line);
  else next[old]=line;
  return next;
}
function describeRoute(route){
  const i=route.i;
  return surfaces[i.surface]+' · '+pathNames[i.shape]+(route.crossing||route.isCrossing?' · 铁路道口':'')+(route.lift?' · 高架桥':route.tunnel==='bore'?' · 山体隧道':route.tunnel?' · 路堑':route.rises?' · 坡道':'')+(route.bridge?' · '+styles[bridgeKind(i)]:'');
}

$('multi').onclick=()=>choose(tool==='multi'?null:'multi');
$('ground').onclick=()=>choose(tool==='ground'?null:'ground');
$('inspect').onclick=()=>choose(tool==='inspect'?null:'inspect');
