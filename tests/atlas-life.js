let siteCache;
async function focusLife(id){
  const rain=['windArch','camel','hoodoo','saguaro','euphrates'].includes(id)?'dry':'wet';
  if(!world||world.c.rain!==rain){
    if(inRelief)$('relief').click();
    for(const [key,value] of Object.entries({size:'6',seed:'486173',climate:'global',rain,terrain:'mountains'})){
      $(key).value=value;$(key).dispatchEvent(new Event('input',{bubbles:true}));
    }
    $('generate').click();
    for(let n=0;n<200&&$('save').disabled;n++)await new Promise(r=>setTimeout(r,60));
    $('relief').click();
  }
  const {w,h,water,elevation}=world;
  if(!siteCache||siteCache.world!==world){
    const heights=Uint8Array.from(elevation,(z,i)=>Math.round(255*Math.max(0,Math.min(1,(water.kind[i]===2?water.surface[i]:z)/4800))));
    const seed=core.hash(world.c.seed+'|wildlife');
    const best=new Map();
    for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
      const rows=atlasLifePatch(world,heights,seed,x,y,[]);
      for(const row of rows){
        if(row.u<6||row.u>w-6||row.v<6||row.v>h-6)continue;
        let score=rows.filter(p=>p.id===row.id).length*.17+Math.cos(row.angle*2)-world.ecology.canopy[row.i]*.015;
        if(row.landmark)for(const d of [w,w+1,w-1,w*2])score-=world.ecology.canopy[row.i+d]*.04;
        if(!best.has(row.id)||score>best.get(row.id).score)best.set(row.id,{...row,score});
      }
    }
    siteCache={world,heights,best};
  }
  let site=siteCache.best.get(id);
  const code=core.ecology.flora.indexOf(id);
  if(code>0){
    const {floor,stand}=world.ecology,seed=core.hash(world.c.seed+'|forest');
    let best=-1;
    for(let i=12*w;i<w*(h-12);i++){
      if(floor[i]!==code&&stand[i]!==code)continue;
      const x=i%w,y=Math.floor(i/w);
      if(x<8||x>w-8)continue;
      let score=0;
      for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++){
        const a=i+j*w+k;if(stand[a]===code||floor[a]===code)score++;
      }
      if(score<=best)continue;
      const rows=atlasPlantPatch(world,siteCache.heights,core.ecology,seed,x&~7,y&~7);
      const found=rows.find(p=>p.id===id&&Math.abs(p.u-x-.5)<1&&Math.abs(p.v-y-.5)<.51);
      if(found){site={...found,i};best=score}
    }
  }
  if(!site)throw Error('Missing '+id);
  fit();magnify(158/frame.sx);
  panX=(w*.5-site.u)*frame.sx;
  panY=(h*.5-site.v)*frame.sy+(site.z+.23)*frame.sx*.68;
  draw();
  const elapsed=frame.seconds;
  await new Promise(r=>setTimeout(r,240));
  if(!inRelief||!reliefStats.species[id]||surface.getContext('webgl2').getError())throw Error('render '+id);
  if(!still.matches&&reliefStats.animals&&(frame.seconds===elapsed||!reliefStats.reusedInstances))throw Error('idle animation');
  const stats={id,site:site.i,count:reliefStats.species[id],animals:reliefStats.animals};
  if(['zebra','whale','fish','fanCoral','penguin','peach','treeFern','mushroom','basalt'].includes(id)){
    const start=panX,times=[];
    let prev=performance.now();
    for(let n=0;n<60;n++){
      panX=start+Math.sin(n*.13)*142;
      draw();await new Promise(r=>requestAnimationFrame(r));
      const now=performance.now();times.push(now-prev);prev=now;
    }
    panX=start;draw();
    stats.fps=Math.round(60000/times.reduce((a,b)=>a+b));
    stats.p95=+times.sort((a,b)=>a-b)[56].toFixed(1);
    stats.worst=+times[59].toFixed(1);
  }
  return stats;
}
focusLife('stag')
