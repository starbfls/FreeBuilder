(async()=>{
  const assert=(ok,message)=>{if(!ok)throw Error(message+' '+$('status').textContent+' '+$('pos').textContent)};
  $('size').value='6';$('seed').value='486173';$('rain').value='wet';$('generate').click();
  while(job)await new Promise(r=>setTimeout(r,80));
  assert(world,'world');
  $('relief').click();
  for(const name of new Set(Object.values(atlasImports).map(a=>a.group)))loadCulture(name);
  for(let i=0;i<100&&Object.keys(atlasModels).length<Object.keys(atlasImports).length;i++)await new Promise(r=>setTimeout(r,50));
  for(const kind of Object.keys(atlasImports)){
    const mesh=atlasArchitecture(kind,0);
    assert(mesh.ends[2]&&mesh.vertices.every(Number.isFinite),kind);
    assert(mesh.finish.length===mesh.vertices.length/13*2,kind+' material stride');
    assert(mesh.finish.every((n,i)=>i%2?n<=7:n>=160),kind+' AO and material');
  }
  const {w,h}=world,hydro=waterways.hydro;
  let site;
  const kind='path-stone-auto-auto';
  for(let i=w*100;i<w*(h-70);i++){
    const y=Math.floor(i/w)+.5,x=i%w+.5;
    if(Math.floor(y)%2||x<10||x>w-10||world.water.kind[i]!==1)continue;
    const river=hydro.query(x,y);
    if(river.type!=='river'||river.width<.28||Math.abs(Math.sin(river.axis.angle))<.8)continue;
    const road=lots.shape({kind,x,y,turn:0});
    if(lots.check(road)||road.fixed[0]!==0)continue;
    const plan=[-3,-2,-1,0,1,2,3].map(d=>lots.shape({kind,x:x+d,y,turn:0}));
    const buildings=[['suhouse',-1.6,-1.05],['sutea',1.45,-1.2],['sulantern',1.35,.8],['suinn',-2,1.35],['yunyan',2.45,1.3]];
    if(plan.some(p=>lots.check(p))||buildings.some(([k,a,b])=>lots.check(lots.shape({kind:k,x:x+a,y:y+b,turn:0}))))continue;
    site={x,y,buildings};break;
  }
  assert(site,'bridge site');
  const {x,y}=site;
  const focus=()=>{
    fit();magnify(132/frame.sx);
    panX=(w*.5-x+1)*frame.sx;
    panY=(h*.5-y)*frame.sy+hydro.height(x,y)*frame.sx*.68;draw();
  };
  focus();
  $('culture').value='routes';$('culture').onchange();
  $('tool').value=kind;$('tool').onchange();
  const rect=canvas.getBoundingClientRect();
  canvas.setPointerCapture=()=>{};
  for(let d=-3;d<=3;d++){
    const [px,py]=frame.project(x+d,y,hydro.height(x+d,y));
    const clientX=rect.left+px,clientY=rect.top+py;
    canvas.dispatchEvent(new PointerEvent(d===-3?'pointerdown':'pointermove',{clientX,clientY,buttons:1}));
  }
  canvas.dispatchEvent(new PointerEvent('pointerup'));delete canvas.setPointerCapture;
  assert(construction.snapshot().items.length===7,'drag');
  $('culture').value='gusu';$('culture').onchange();
  for(const [k,a,b] of site.buildings){
    const p=lots.shape({kind:k,x:x+a,y:y+b,turn:0});
    assert(!lots.check(p),k+' '+lots.check(p));construction.add(k,p.x,p.y);
  }
  draw();
  const bridge=reliefStats.hits.find(hit=>hit.p.deck);
  assert(bridge&&lots.roads.segments(bridge.p).every(s=>s.style==='stone'),'deck');
  assert(inRelief&&reliefStats.buildings===5&&!surface.getContext('webgl2').getError(),'render');
  const snapshot=construction.snapshot(),bytes=store.pack(world,snapshot);
  await request(new File([bytes],'migration.atlas'));
  while(job)await new Promise(r=>setTimeout(r,80));
  focus();
  assert(JSON.stringify(construction.snapshot())===JSON.stringify(snapshot),'restore');
  assert(reliefStats.hits.some(hit=>hit.p.deck),'restored bridge');
  return {x,y,assets:Object.keys(atlasModels).length,paths:7};
})()