async function surfaceCase(name){
  const next=()=>new Promise(r=>requestAnimationFrame(r));
  const climate=name==='tundra'?'polar':'global';
  if(!world||world.c.climate!==climate){
    if(inRelief)$('relief').click();
    for(const [key,value] of Object.entries({size:'6',seed:'486173',climate,rain:'dry',terrain:'mountains'})){
      $(key).value=value;$(key).dispatchEvent(new Event('input',{bubbles:true}));
    }
    $('generate').click();
    for(let i=0;i<300&&$('save').disabled;i++)await new Promise(r=>setTimeout(r,60));
    if(!world||world.w!==1024||world.c.climate!==climate)throw Error($('status').textContent);
  }
  const {w,h,ecology:eco,landform,water,elevation:z,temperature:t}=world;
  const flat=name==='flat';
  let enterMs;
  if(inRelief===flat){
    const t=performance.now();
    $('relief').click();await next();await next();
    enterMs=Math.round(performance.now()-t);
  }
  let best=-1,site=0;
  for(let y=10;y<h-10;y+=3)for(let x=10;x<w-10;x+=3){
    const c=y*w+x;
    if(name==='coast'&&!(z[c]>0&&z[c]<120&&t[c]>180&&[1,-1,w,-w].some(d=>z[c+d]<0)))continue;
    let score=0;
    for(let a=-4;a<=4;a++)for(let b=-5;b<=5;b++){
      const i=c+a*w+b;
      if(name==='tundra')score+=eco.biome[i]===2?2-Math.abs(eco.snow[i]-43)*.03:0;
      else if(name==='coast')score+=z[i]<0 ? .5:z[i]<120&&!water.kind[i]?1:0;
      else if(name==='rock')score+=landform.blend[i]>165&&t[i]>40&&!eco.snow[i]?2:0;
      else score+=eco.biome[i]===4?1:0;
    }
    if(score>best){best=score;site=c}
  }
  if(best<=0)throw Error('Missing sample '+name);
  fit();
  magnify((flat?38:name==='rock'?46:75)/frame.sx);
  panX=(w*.5-site%w)*frame.sx;
  panY=(h*.5-Math.floor(site/w))*frame.sy+(flat?0:Math.max(0,water.surface[site])/4800*11*frame.sx*.68);
  draw();await next();await next();
  if(inRelief===flat||flatFallback)throw Error('failed terrain rendering '+$('pos').textContent);
  const position=panX;
  let previous=performance.now();
  const samples=[];
  for(let j=0;j<60;j++){
    panX=position+Math.sin(j*.1)*145;draw();await next();
    const now=performance.now();samples.push(now-previous);previous=now;
  }
  panX=position;draw();
  const gl=surface.getContext('webgl2');
  if(gl.getError())throw Error('surface WebGL '+name);
  return {name,site,enterMs,score:best,timing:$('timing').textContent,fps:Math.round(60000/samples.reduce((a,b)=>a+b)),p95:+samples.sort((a,b)=>a-b)[56].toFixed(1)};
}
surfaceCase('coast')
