(async()=>{
  $('size').value='6';$('seed').value='486173';$('rain').value='wet';$('generate').click();
  while(job)await new Promise(r=>setTimeout(r,80));
  $('relief').click();
  const {w,h}=world,hydro=waterways.hydro;
  const rail='path-rail-straight-auto',ledge='path-ledge-straight-auto';
  for(let i=w*65;i<w*(h-70);i++){
    if(world.landform.form[i]!==3||world.landform.form[i-1]===3)continue;
    const y=Math.floor(i/w)+.5,x=i%w+.5;
    if(Math.floor(y)%2||x<10||x>w-10)continue;
    const row=(kind,y)=>Array.from({length:7},(_,n)=>lots.shape({kind,x:x+n-2,y,turn:0}));
    const tracks=row(rail,y),walk=row(ledge,y+2),all=tracks.concat(walk);
    if(!tracks[2].tunnel||tracks[5].tunnel||!tracks.some(t=>t.tunnel==='bore')||
       all.some(p=>p.deck||lots.check(p))||!walk.some(p=>lots.roads.segments(p).some(s=>s.oy>.08)))continue;
    if([tracks,walk].some(list=>list.some((p,i)=>i&&Math.abs(list[i-1].z-p.z)>.28)))continue;
    for(const p of all)construction.add(p.kind,p.x,p.y,p.turn);
    const saved=construction.snapshot();
    await request(new File([store.pack(world,saved)],'alpine.atlas'));
    while(job)await new Promise(r=>setTimeout(r,80));
    fit();magnify(125/frame.sx);
    panX=(w*.5-x-1.6)*frame.sx;
    panY=(h*.5-y-1)*frame.sy+hydro.height(x,y)*frame.sx*.68;draw();
    const parts=reliefStats.hits.flatMap(t=>lots.roads.segments(t.p));
    if(!parts.some(s=>s.style.startsWith('ridge'))||!parts.some(s=>/portal/i.test(s.style))||!parts.some(s=>s.style==='trestle')||
       surface.getContext('webgl2').getError()||JSON.stringify(saved)!==JSON.stringify(construction.snapshot()))throw Error('mountain restore');
    return {x,y,styles:parts.map(s=>s.style)};
  }
  throw Error('no mountain');
})()