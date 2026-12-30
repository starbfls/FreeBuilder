async function sculptCase(type){
  const next=()=>new Promise(r=>requestAnimationFrame(r));
  if(!world||type===9&&world.c.rain!=='dry'){
    if(inRelief)$('relief').click();
    for(const [key,value] of Object.entries({size:'6',seed:'486173',climate:'global',rain:type===9?'dry':'wet',terrain:'mountains'})){
      $(key).value=value;$(key).dispatchEvent(new Event('input',{bubbles:true}));
    }
    $('generate').click();
    for(let i=0;i<320&&$('save').disabled;i++)await new Promise(r=>setTimeout(r,60));
    if(!world||world.w!==1024)throw Error($('status').textContent);
  }
  if(!inRelief)$('relief').click();
  const {w,h,features:{kind},ecology,elevation}=world;
  const scale=[0,55,59,68,76,81,48,107,55,92][type];
  const sample=i=>type===9?ecology.biome[i]===4:kind[i]===type;
  let site=-1,best=-1e9;
  for(let i=10*w;i<w*(h-10);i++){
    if(i%w<12||i%w>w-12||!sample(i))continue;
    if(type===4&&!world.water.kind[i])continue;
    let score=0;
    for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++){
      const j=i+y*w+x;
      if(sample(j))score++;
      if(type===6&&elevation[j]>0)score+=1.2;
    }
    if(type<=2)score+=elevation[i]*.12;
    if(score>best){best=score;site=i}
    if(type===9&&score===121)break;
  }
  if(type===8){
    // Frame the lagoon from the mean of the neighbouring reef coordinates.
    const center=site%w,row=Math.floor(site/w);
    let sumX=0,sumY=0,total=0;
    for(let b=-13;b<=13;b++)for(let a=-13;a<=13;a++){
      const i=(row+b)*w+(center+a+w)%w;
      if(kind[i]===8){sumX+=a;sumY+=b;total++}
    }
    if(total)site+=Math.round(sumX/total)+w*Math.round(sumY/total);
  }
  if(site<0)throw Error('missing '+type);
  const x=site%w+.5+((site/w|0)&1)*.5,y=(site/w|0)+.5;
  fit();
  const start=performance.now();
  function focus(s){
    zoom=s*Math.max(w/canvas.clientWidth,h*.635/canvas.clientHeight);
    panX=(w*.5-x)*s;panY=(h*.5-y)*s*.635+(.5+Math.min(11,Math.max(0,elevation[site])/4800*11))*.68*s;
    draw();
  }
  focus(scale);
  await next();await next();
  if(!inRelief||!reliefStats.extraTriangles)throw Error('missing mesh '+type+' '+$('pos').textContent);
  const load=Math.round(performance.now()-start);
  let prev=performance.now();
  const samples=[],position=panX;
  for(let i=0;i<60;i++){
    panX=position+Math.sin(i*.14)*169;draw();await next();
    const t=performance.now();samples.push(t-prev);prev=t;
  }
  for(const s of [6.1,8.99,9.01,14.99,15.01,30.99,31.01,73.99,74.01,100]){
    focus(s);await next();
    if(!inRelief||reliefStats.sculptBytes>24*1024*1024)throw Error('LOD '+s);
  }
  focus(scale);
  const gl=surface.getContext('webgl2');
  if(gl.getError())throw Error('GL '+type);
  return {type,site,load,tris:reliefStats.extraTriangles,fps:Math.round(60000/samples.reduce((a,b)=>a+b)),p95:+samples.sort((a,b)=>a-b)[56].toFixed(1),worst:+samples[59].toFixed(1)};
}
sculptCase(1)
