(async()=>{
  const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
  const raf=()=>new Promise(r=>requestAnimationFrame(r));
  const ready=async()=>{while(job)await new Promise(r=>setTimeout(r,30));await raf();await raf()};
  const now=()=>performance.now();
  const stats={};
  $('size').value='6';$('seed').value='486173';$('rain').value='wet';
  let start=now();$('generate').click();await ready();
  stats.generateMs=Math.round(now()-start);
  assert(world.w===1024,'maximum map');
  start=now();$('relief').click();await ready();stats.switchMs=Math.round(now()-start);
  for(const name of ['vehicles','vessels','transit','london'])loadCulture(name);
  for(let n=0;n<100&&(!atlasModels.engine||!atlasModels.rowboat||!atlasModels.northstation||!atlasModels.pub);n++)await raf();
  const {w,h}=world;
  const rail='path-rail-auto-auto',road='path-stone-auto-auto';
  const at=(kind,x,y,turn=0)=>lots.shape({kind,x,y,turn});
  function put(...args){
    const p=at(...args);
    assert(!lots.check(p),p.kind+' '+lots.check(p));
    return construction.add(p.kind,p.x,p.y,p.turn).after;
  }
  let x,y;
  search:for(y=42;y<h-5;y+=2)for(x=10;x<w-10;x+=3){
    if(world.landform.form[y*w+x]!==1||world.ecology.cover[y*w+x]>30)continue;
    const test=[];
    for(const dy of [-2,0,2])for(const [dx,j] of [[-2.5,0],[-1.5,0],[-.5,0],[0,1],[1,1],[2,1]])
      test.push(at(dy===2?road:rail,x+dx,y+dy+j+.5));
    const station=at('northstation',x-1.5,y-1.5);
    const group=atlasGroupPreview(lots,{kind:'cluster-bakery',x:x+2,y:y-1.5,turn:0});
    if(!group.error&&!lots.check(station)&&test.every(p=>!lots.check(p)&&!p.deck&&!p.tunnel&&Math.abs(p.z-station.z)<.03))break search;
  }
  assert(y<h-5,'flat track');
  for(const dx of [-3.5,-2.5,-1.5,-.5,.5])put(rail,x+dx,y-1.5);
  const station=put('northstation',x-1.5,y-1.5);
  assert(construction.snapshot().items.length===3,'station replaces three');
  construction.undo();assert(construction.snapshot().items.length===5,'undo replacement');construction.redo();
  for(const dy of [0,2])for(const [dx,j] of [[-2.5,0],[-1.5,0],[-.5,0],[0,1],[1,1],[2,1]])
    put(dy?road:rail,x+dx,y+dy+j+.5);
  put('engine',x+1,y+1.5);
  put('passengercoach',x,y+1.5);
  put('bluecoach',x-.5,y+.5);
  put('freightvan',x-1.5,y+.5);
  put('carriage',x-.5,y+2.5);put('culturebus',x+1,y+3.5);
  const cluster=atlasGroupPreview(lots,{kind:'cluster-bakery',x:x+2,y:y-1.5,turn:0});
  assert(!cluster.error,cluster.error);construction.addGroup(cluster.members);
  const id=construction.snapshot().items.at(-1).id;
  construction.undo();construction.redo();construction.rename(id,'湖畔镇');
  function focus(){
    fit();magnify(128/frame.sx);
    const rise=waterways.hydro.height(x,y)*frame.lens[3]*frame.sx;
    panX=(w*.5-x+.7)*frame.sx+frame.lens[1]*rise/frame.lens[2];
    panY=(h*.5-y)*frame.sy+frame.lens[0]*rise;draw();
  }
  focus();await ready();
  const car=reliefStats.hits.find(t=>t.p.kind==='passengercoach');
  assert(car?.p.bars?.length===2,'curve');
  const box=canvas.getBoundingClientRect();canvas.setPointerCapture=()=>{};
  const tap=()=>{for(const type of ['pointerdown','pointerup'])canvas.dispatchEvent(new PointerEvent(type,{clientX:box.left+car.cx,clientY:box.top+car.cy-10,pointerId:1}))};
  tap();assert(!$('selection').hidden,'select');tap();assert($('selection').hidden,'deselect');
  delete canvas.setPointerCapture;
  let boats=0;
  for(let i=8*w;i<w*(h-5)&&boats<3;i+=19){
    const u=i%w+.5,v=Math.floor(i/w)+.5;
    if(u<4||u>w-4||waterways.hydro.query(u,v)?.type!=='sea')continue;
    const p=at('rowboat',u,v);
    if(!lots.check(p)){put('rowboat',u,v);boats++}
  }
  assert(boats===3,'boats');
  for(const type of ['river','lake']){
    let found=false;
    const hydro=waterways.hydro;
    const candidates=type==='river'?world.water.channels:world.water.kind.keys();
    for(const i of candidates){
      if(type==='lake'&&world.water.kind[i]!==2)continue;
      const u=hydro.axis.x(i),v=hydro.axis.y(i);
      if(hydro.query(u,v)?.type!==type)continue;
      const p=at('rowboat',u,v);
      if(lots.check(p))continue;
      put('rowboat',u,v);found=true;break;
    }
    assert(found,type+' boat');
  }
  // Fill a real neighbourhood and surrounding regions without bypassing
  // terrain checks, replacing vegetation or editing the generated world.
  const denseStart=now();
  const baseCount=construction.snapshot().items.length;
  let added=0;
  outer:for(let radius=5;radius<115;radius++)for(let j=-radius;j<=radius;j++){
    const coords=[[j,-radius],[j,radius]];
    if(Math.abs(j)<radius)coords.push([-radius,j],[radius,j]);
    for(const [dx,dy] of coords){
      const u=x+dx+.5+.5*((y+dy)&1),v=y+dy+.5;
      if(u<3||v<4||u>=w-3||v>=h-4)continue;
      const street=dy%5===0;
      const kind=street?road:['bakery','pub','bookshop','victorian','edward'][Math.abs(dx+dy*3)%5];
      const p=at(kind,u,v);
      if(p.deck||lots.check(p))continue;
      construction.add(p.kind,p.x,p.y);
      added++;
      if(added>=2000)break outer;
    }
  }
  stats.populateMs=Math.round(now()-denseStart);
  stats.dense=added+baseCount;
  assert(added===2000,'not enough terrain');
  const snapshot=construction.snapshot(),data=store.pack(world,snapshot);
  start=now();await request(new File([data],'transport.atlas'));await ready();stats.reloadMs=Math.round(now()-start);
  assert(JSON.stringify(construction.snapshot())===JSON.stringify(snapshot),'reload');
  focus();await ready();
  assert($('placeNames').textContent.includes('湖畔镇'),'settlement');
  magnify(46/frame.sx);draw();await ready();
  stats.visible=reliefStats.buildings;
  const base=panX,times=[];let last=now();
  for(let n=0;n<80;n++){
    panX=base+Math.sin(n*.13)*110;draw();await raf();
    const t=now();if(n>5)times.push(t-last);last=t;
  }
  panX=base;draw();await ready();focus();await ready();
  stats.fps=Math.round(times.length*1000/times.reduce((a,b)=>a+b));
  stats.p95=+times.sort((a,b)=>a-b)[Math.floor(times.length*.95)].toFixed(1);
  // Exercise the real hover path with a dense viewport and active shadows.
  $('tool').value='hunter-hut';$('tool').onchange();
  const hoverTimes=[];
  let tick=now();
  for(let n=0;n<55;n++){
    canvas.dispatchEvent(new PointerEvent('pointermove',{clientX:box.left+315+6*n,clientY:box.top+285,pointerId:1}));
    await raf();
    const t=now();if(n>4)hoverTimes.push(t-tick);tick=t;
  }
  assert(reliefStats.previewParts&&reliefStats.reusedInstances,'live ghost');
  stats.previewFps=Math.round(50000/hoverTimes.reduce((a,b)=>a+b));
  stats.previewP95=+hoverTimes.sort((a,b)=>a-b)[47].toFixed(1);
  builder.cancel();draw();await ready();
  stats.objects=snapshot.items.length;
  assert(!surface.getContext('webgl2').getError(),'WebGL');
  const pivot=waterways.hydro.pick(frame,frame.W/2,frame.H/2);
  stats.glass=reliefStats.glass;
  assert(stats.glass>0,'glass');draw();
  assert(!reliefStats.sunPass&&reliefStats.reusedInstances,'cached shadow');
  for(let i=0;i<6;i++){
    $('yawRight').click();while(orbit)await raf();
    if(i%2){$('pitch').click();while(orbit)await raf()}
    assert(Math.abs(Math.cos(.32+(i+1)*Math.PI/3)-frame.lens[0])<1e-6,'heading');
    assert(frame.pitch===pitches[Math.floor((i+1)/2)%3],'pitch');
    const [px,py]=frame.project(pivot.x,pivot.y,pivot.z);
    assert(Math.hypot(px-frame.W/2,py-frame.H/2)<.1,'pivot');
    const z=waterways.hydro.height(x-.5,y+.5);
    const pos=frame.project(x-.5,y+.5,z),q=waterways.hydro.pick(frame,...pos);
    assert(q&&Math.hypot(q.x-x+.5,q.y-y-.5)<1e-4,'pick');
    assert(reliefStats.glass>0&&!surface.getContext('webgl2').getError(),'rotation');
  }
  stats.angles=6;
  function mouse(button,dx,dy,shiftKey=false){
    for(const type of ['pointerdown','pointermove','pointerup']){
      const down=type==='pointerdown';
      canvas.dispatchEvent(new PointerEvent(type,{button,buttons:type==='pointerup'?0:button?2:1,shiftKey,
        clientX:box.left+420+(down?0:dx),clientY:box.top+325+(down?0:dy),pointerId:2}));
    }
  }
  canvas.setPointerCapture=()=>{};
  mouse(0,115,41);
  assert(Math.abs(frame.angle+.485)<1e-5&&frame.pitch>1,'free orbit');
  const [a,b]=frame.project(pivot.x,pivot.y,pivot.z);
  assert(Math.hypot(a-frame.W/2,b-frame.H/2)<.1,'mouse pivot');
  mouse(2,74,-32);
  const [c,d]=frame.project(pivot.x,pivot.y,pivot.z);
  assert(Math.hypot(c-a-74,d-b+32)<.1,'pan');
  mouse(0,-74,32,true);mouse(0,-115,-41);
  assert(Math.abs(frame.angle-.32)<1e-5&&reliefStats.hex,'restore');
  delete canvas.setPointerCapture;
  stats.mouse=true;
  assert(JSON.stringify(construction.snapshot())===JSON.stringify(snapshot),'orbit edits');
  return stats;
})()
