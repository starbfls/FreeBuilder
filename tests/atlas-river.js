async function riverCase(type){
  if(!world){
    for(const [key,value] of Object.entries({size:'6',seed:'486173',climate:'global',rain:'wet',terrain:'mountains',ratio:'60'}))$(key).value=value;
    $('generate').click();
    for(let n=0;n<400&&$('save').disabled;n++)await new Promise(r=>setTimeout(r,60));
    $('relief').click();
  }
  const {w,h,water:{channels,kind,to,flow,threshold},elevation}=world;
  const incoming=new Uint8Array(w*h);
  for(const i of channels)incoming[to[i]]++;
  let best=-1,site;
  for(const i of channels){
    const x=i%w,y=Math.floor(i/w);
    if(x<12||x>w-12||y<12||y>h-12)continue;
    if(type==='meadow'?world.ecology.biome[i]!==6||kind[i]!==1:type==='trunk'?kind[i]!==1||flow[i]<threshold*40:type==='lake'?kind[to[i]]!==2:type==='delta'?elevation[to[i]]>0:type==='falls'?kind[i]!==4:type==='fork'?incoming[i]<2:incoming[i]!==1||flow[i]>threshold*2)continue;
    if(world.features.kind[i])continue;
    let score=0;
    for(let b=-3;b<=3;b++)for(let a=-4;a<=4;a++){
      const k=i+b*w+a;
      score+=(type==='meadow'?Number(world.ecology.biome[k]===6)*2+Number(world.ecology.canopy[k]>15)*.85:Number(kind[k]===1)*2)-world.ecology.canopy[k]*.021-Math.abs(elevation[k]-elevation[i])*.001;
    }
    if(type==='trunk')score+=flow[i]/threshold;
    if(score>best){best=score;site=i}
  }
  if(!site)throw Error(type);
  const x=site%w+.5+((site/w|0)&1)*.5,y=(site/w|0)+.5;
  function focus(s){
    zoom=s*Math.max(w/canvas.clientWidth,h*.866*Math.sin(frame.pitch)/canvas.clientHeight);
    holdPivot({x,y,z:waterways.hydro.height(x,y)},frame.pitch);
    draw();
  }
  const next=()=>new Promise(r=>requestAnimationFrame(r));
  const result={type,site};
  for(const s of [5,10,26,80,158]){
    focus(s);await next();
    if(!inRelief||surface.getContext('webgl2').getError())throw Error($('pos').textContent||'river '+s);
  }
  const origin=panX,times=[];let last=performance.now();
  for(let i=0;i<60;i++){
    panX=origin+153*Math.sin(.11*i);draw();await next();
    const t=performance.now();times.push(t-last);last=t;
  }
  focus(158);
  result.fps=Math.round(60000/times.reduce((a,b)=>a+b));
  result.p95=+times.sort((a,b)=>a-b)[56].toFixed(1);
  result.bytes=reliefStats.riverBytes;
  const stamp=frame.seconds;
  await new Promise(resolve=>setTimeout(resolve,240));
  if(!reliefStats.flowing||!result.bytes)throw Error('missing detailed channel');
  if(!still.matches&&(frame.seconds===stamp||!reliefStats.reusedInstances))throw Error('idle river tick');
  for(const s of [4,5.1,13.99,14,24,158]){
    focus(s);
    if(!inRelief||surface.getContext('webgl2').getError())throw Error('river LOD '+s);
  }
  if(!reliefStats.hex)throw Error('missing hex mesh');
  if(type==='meadow'){
    focus(113);
    const species=reliefStats.species;
    result.flowers=(species.fieldStars||0)+(species.pinkClover||0)+(species.buttercups||0);
    if(!result.flowers)throw Error('no meadow flowers');
  }
  return result;
}
riverCase('bend')
