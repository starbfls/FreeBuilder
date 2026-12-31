function focusForest(target,kind=0){
  const {w,h,ecology:{canopy,biome}}=world;
  const id=core.ecology.flora.indexOf(kind);
  const {stand,floor}=world.ecology;
  const radius=id>0?4:8;
  let best=-1,bx,by;
  for(let y=16;y<h-16;y+=radius)for(let x=16;x<w-16;x+=radius){
    let score=0;
    for(let v=y-radius;v<y+radius;v++)for(let u=x-radius;u<x+radius;u++){
      const i=v*w+u;
      if(id>0)score+=stand[i]===id?canopy[i]:floor[i]===id?100:0;
      else if(!kind||biome[i]===kind)score+=canopy[i];
    }
    if(score>best){best=score;bx=x;by=y}
  }
  fit();magnify(target/frame.sx);
  panX=(w*.5-bx)*frame.sx;
  panY=(h*.5-by)*frame.sy+Math.max(0,world.water.surface[by*w+bx])/4800*11*frame.sx*.68;
  draw();
  return [bx,by];
}
(async()=>{
  const ready=async()=>{
    for(let i=0;i<180;i++){
      if(!$('save').disabled&&!$('status').textContent)return;
      await new Promise(resolve=>setTimeout(resolve,80));
    }
    throw Error('Atlas timeout: '+$('status').textContent);
  };
  const before=localStorage.getItem('landscape-v1');
  const input=(key,value)=>{
    $(key).value=value;$(key).dispatchEvent(new Event('input',{bubbles:true}));
  };
  input('size','6');input('seed','486173');input('terrain','mountains');input('rain','wet');
  await new Promise(resolve=>setTimeout(resolve,400));
  if(world||job||serial)throw Error('automatic generation');
  $('generate').click();await ready();
  if(world.w!==1024||world.c.seed!=='486173')throw Error('stale preview');
  if(!world.water.channels.length||!world.water.lakes||!world.water.deltas||!world.water.falls)throw Error('missing drainage features');
  const timing=$('timing').textContent;
  if(world.features.counts.slice(1).some(n=>!n))throw Error('missing features for benchmark seed');
  const cover=Array.from(world.features.counts);
  const layers=world.landform,eco=world.ecology;
  if(layers.counts.some(n=>!n))throw Error('missing landform');
  for(const key of ['biome','cover','features','landform','water','basins','zone','temperature','rainfall','elevation','coast','terrain']){
    $('layer').value=key;$('layer').onchange();
    if(world.landform!==layers||serial!==1)throw Error('layer regenerated');
    if(key==='landform'&&!$('stats').textContent.includes('丘陵'))throw Error('landform totals');
    if(!$('legend').children.length)throw Error('missing legend');
  }
  $('grid').click();magnify(36);$('in').click();$('fit').click();$('grid').click();
  construction.add('bench',31.5,12,4);
  const data=store.pack(world,construction.snapshot());
  input('type','islands');input('size','0');input('ratio','80');
  if(serial!==1||world.w!==1024)throw Error('premature generation');
  $('generate').click();await ready();
  if(construction.inChunk(0).length)throw Error('construction leaked');
  if(world.w!==64||world.c.water!==80)throw Error('preset');
  request(new File([data],'saved.atlas'));await ready();
  const read=$('timing').textContent;
  if(world.w!==1024||config().seed!=='486173'||world.land!==262144)throw Error('snapshot');
  if(!world.landform.form.every((v,i)=>v===layers.form[i]))throw Error('landform changed');
  for(const key of ['biome','cover','canopy','snow','style','region','stand','floor']){
    if(!world.ecology[key].every((v,i)=>v===eco[key][i]))throw Error('ecology changed '+key);
  }
  if(construction.get(1).turn!==4||construction.undo())throw Error('construction reload');
  const saved=store.pack(world,construction.snapshot());
  if(saved.length!==data.length||!saved.every((v,i)=>v===data[i]))throw Error('snapshot mismatch');
  if(before!==localStorage.getItem('landscape-v1'))throw Error('legacy save');
  const frameReady=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const start=performance.now();
  $('relief').click();await frameReady();
  if(!inRelief)throw Error('3D: '+$('pos').textContent);
  const relief={ms:Math.round(performance.now()-start),...reliefStats};
  const gl=surface.getContext('webgl2');
  if(relief.visible!==640||relief.triangles>350000)throw Error('overview budget');
  magnify(15);
  if(reliefStats.visible>=50)throw Error('offscreen chunks');
  relief.near=reliefStats.visible;
  const pixel=new Uint8Array(4);
  gl.readPixels(surface.width>>1,surface.height>>1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
  if(!pixel[3]||gl.getError())throw Error('blank 3D terrain');
  const forest=[];
  for(const scale of [20,42,110]){
    const begin=performance.now();
    const site=focusForest(scale);
    await frameReady();
    const first=Math.round(performance.now()-begin);
    if(!inRelief||!reliefStats.trees||gl.getError())throw Error('forest '+$('pos').textContent);
    const samples=[],cpu=[],initial=panX;
    let previous=performance.now();
    for(let j=0;j<40;j++){
      const t=performance.now();
      panX=initial+Math.sin(j*.16)*180;
      draw();cpu.push(performance.now()-t);
      await new Promise(r=>requestAnimationFrame(r));
      const now=performance.now();samples.push(now-previous);previous=now;
    }
    panX=initial;draw();
    samples.sort((a,b)=>a-b);cpu.sort((a,b)=>a-b);
    forest.push({scale,site,first,...reliefStats,median:+samples[20].toFixed(1),p95:+samples[37].toFixed(1),cpu:+cpu[20].toFixed(2),fps:Math.round(40000/samples.reduce((a,b)=>a+b))});
  }
  relief.forest=forest;
  // Traverse fresh patches, including enough new ground to evict the start.
  focusForest(22);
  const xStart=panX,treeCount=reliefStats.trees;
  await frameReady();
  const travel=[];
  let tick=performance.now();
  for(let n=1;n<=240;n++){
    panX=xStart-n*42;draw();
    await new Promise(r=>requestAnimationFrame(r));
    const t=performance.now();travel.push(t-tick);tick=t;
  }
  travel.sort((a,b)=>a-b);
  relief.travel={fps:Math.round(240000/travel.reduce((a,b)=>a+b)),p95:+travel[227].toFixed(1),worst:+travel[239].toFixed(1),cached:reliefStats.cachedPatches};
  panX=xStart;draw();
  if(reliefStats.trees!==treeCount||reliefStats.cachedPatches!==512)throw Error('patch cache');
  relief.special={};
  for(const name of ['cherry','bamboo','lotus']){
    const site=focusForest(128,name);
    await frameReady();
    if(!inRelief||gl.getError()||!reliefStats.species?.[name])throw Error('missing '+name+' '+$('pos').textContent);
    const times=[];
    let then=performance.now();
    const origin=panX;
    for(let i=0;i<36;i++){
      panX=origin+Math.sin(i*.22)*138;draw();
      await new Promise(resolve=>requestAnimationFrame(resolve));
      const now=performance.now();times.push(now-then);then=now;
    }
    panX=origin;draw();
    relief.special[name]={site,count:reliefStats.species[name],
      fps:Math.round(36000/times.reduce((a,b)=>a+b)),p95:+times.sort((a,b)=>a-b)[34].toFixed(1)};
  }
  focusForest(22);
  const beforeTrees=reliefStats.trees;
  $('layer').value='biome';$('layer').onchange();
  if(reliefStats.trees||reliefStats.plants)throw Error('obscured data layer');
  $('layer').value='terrain';$('layer').onchange();
  if(reliefStats.trees!==beforeTrees)throw Error('changed placement '+[beforeTrees,reliefStats.trees,frame.W,frame.sx,$('pos').textContent]);
  for(const s of [9,10,28.99,29.01,57.99,58.01,90,160]){
    magnify(s/frame.sx);
    if(!inRelief||gl.getError()||reliefStats.cachedPatches>512)throw Error('forest zoom '+s);
  }
  fit();$('relief').click();
  if(inRelief||!surface.hidden)throw Error('2D restore');
  $('relief').click();
  const loadStart=performance.now();
  request(new File([data],'reload.atlas'));await ready();await frameReady();
  relief.reloadMs=Math.round(performance.now()-loadStart);
  if(!inRelief||reliefStats.visible!==640)throw Error('3D reload');
  $('relief').click();
  return {timing,read,cover,relief,land:world.land,stats:$('stats').textContent};
})()
