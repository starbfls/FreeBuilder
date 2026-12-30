'use strict';
const core=createAtlasCore(),store=atlasStore(core);
const $=id=>document.getElementById(id);
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
const paper=document.createElement('canvas'),ink=paper.getContext('2d');
const defaults={terrain:'normal',rain:'normal',climate:'global'};
const settings=Object.keys(defaults);
const label=['微型','小型','标准','大型','巨型','超大型','史诗'];
core.sizes.forEach(([w,h],i)=>$('size').add(new Option(label[i]+'　'+w+' × '+h,i)));
$('size').value='4';
function newSeed(){
  $('seed').value=String(crypto.getRandomValues(new Uint32Array(1))[0]);
}
function config(){
  const c={name:$('name').value.trim(),seed:$('seed').value.trim(),wrap:$('wrap').checked,
    size:+$('size').value,type:$('type').value,ratio:$('ratio').value};
  for(const key of settings)c[key]=$(key).value;
  if(c.ratio==='legacy')for(const key of ['water','cores','islands','rough'])c[key]=world.c[key];
  return core.resolve(c);
}
// The worker is self-contained so opening the project directly does not require CORS.
function runWorker(){
  const core=createAtlasCore();
  self.onmessage=({data})=>{
    try{
      const progress=message=>self.postMessage({message});
      const world=data instanceof ArrayBuffer?atlasStore(core).unpack(data):core.generate(data,progress);
      const transfers=[world,world.landform,world.ecology,world.features,world.water]
        .flatMap(layer=>Object.values(layer).filter(ArrayBuffer.isView).map(a=>a.buffer));
      self.postMessage({world},transfers);
    }catch(error){self.postMessage({error:error.message})}
  };
}
const workerURL=URL.createObjectURL(new Blob([atlasEcology.toString(),'\n',atlasFeatures.toString(),'\n',atlasDrainage.toString(),'\n',createAtlasCore.toString(),'\n',atlasStore.toString(),'\n(',runWorker.toString(),')()'],{type:'text/javascript'}));
let world,partition,job,waterways,serial=0;
let idleWorker,workerTimeout;
function busy(message){
  $('status').textContent=message;
  $('save').disabled=$('png').disabled=!!message||!world;
  $('settings').inert=!!message;
  $('open').disabled=!!message;
  $('relief').disabled=!!message||!world;
}
function failure(message){
  busy('');
  $('status').textContent=message;
}
async function request(input){
  const token=++serial;
  job?.terminate();job=null;
  busy('准备地图…');
  const started=performance.now(),loading=input instanceof File;
  try{
    if(loading){
      if(input.size>6600000)throw Error('世界文件过大');
      input=await input.arrayBuffer();
      if(token!==serial)return;
    }else core.validate(input);
    // Reuse compiled geography and drainage code for consecutive worlds.
    // The snapshot buffers are transferred out of the worker after every job.
    clearTimeout(workerTimeout);
    const worker=job=idleWorker||new Worker(workerURL);
    idleWorker=null;
    function stop(error){
      worker.onmessage=worker.onerror=null;
      if(token!==serial){worker.terminate();return}
      if(error)worker.terminate();
      else{
        idleWorker=worker;
        workerTimeout=setTimeout(()=>{worker.terminate();idleWorker=null},60000);
      }
      job=null;
      if(error)failure(error);
    }
    worker.onerror=e=>stop(e.message||'生成线程启动失败');
    worker.onmessage=({data})=>{
      if(token!==serial)return;
      if(data.message)return busy(data.message+'…');
      stop(data.error);
      if(data.error)return;
      try{
        reliefView?.reset();
        world=data.world;partition=core.partition(world);
        waterways=riverDrawing(world);
        restore();report();rasterize();fit();
        $('timing').textContent=(loading?'读取 ':'生成 ')+Math.round(performance.now()-started)+' ms';
        busy('');
      }catch(error){failure(error.message)}
    };
    worker.postMessage(input,loading?[input]:[]);
  }catch(error){
    if(token===serial)failure(error.message);
  }
}
function restore(){
  const c=world.c;
  for(const key of ['name','seed','type','size',...settings]){
    $(key).value=c[key]??defaults[key];
  }
  $('wrap').checked=c.wrap;
  $('ratio').value=c.ratio||'legacy';
  $('ratio').lastElementChild.hidden=$('ratio').value!=='legacy';
  $('title').textContent=c.name||'未命名地图';
  $('empty').hidden=true;
}
function report(){
  const {w,h,c,mode,land,bodies,continents,chunks}=world;
  const style=[...$('type').options].find(o=>o.value===mode).text;
  $('meta').textContent=style+'　'+w+' × '+h+'　种子 '+c.seed;
  $('stats').dataset.base=(w*h).toLocaleString('zh-CN')+' 格　海洋 '+((1-land/(w*h))*100).toFixed(1)+'%　大陆 '+continents+'　岛屿 '+(bodies-continents)+'　分区 '+chunks.length;
}
const climates=['海洋','冰原','苔原','高山','沙漠','半干旱','寒温带','温带','地中海','亚热带','稀树草原','热带雨林'];
const zoneColors=['27596d','eef5f7','adb6a1','908985','dfb577','c3ac66','557b79','7fa761','b2be72','4e966c','a9a64e','24654a'];
const forms=['水域','平原','丘陵','山地'];
const formations=['','火山','火山岛','喀斯特峰林','红岩峡谷','冰川','峡湾','珊瑚礁','环礁'];
const accents=[0,0xc33625,0xf58a32,0x188252,0x98412a,0xe3fbff,0x285ac0,0x25d1bc,0xffdb77];
const chartKey=(palette,names)=>palette.slice(1).map((v,i)=>[v.toString(16).padStart(6,'0'),names[i+1]]);
const ecoNames=core.ecology.names;
const ecoColors=[0x416f84,0xebf4f6,0xa7a696,0x93b3a1,0xe2b071,0xcac37c,0x89bb63,0x999944,0xd39844,
  0x315e61,0x50876d,0x518747,0xb49967,0x258752,0x64932c,0x10573c,0x5ca7a9];
const keys={
  biome:chartKey(ecoColors,ecoNames),
  cover:[['e9ddbb','0%'],['c8c883','25%'],['92b45e','50%'],['468654','75%'],['144b41','100%']],
  features:chartKey(accents,formations),
  landform:[['98b879','平原'],['d4b568','丘陵'],['956d56','山地'],['467e91','水域']],
  terrain:[['27596d','深海'],['71afa7','浅海'],['d1b078','干旱区'],['83a464','草地'],['386d51','林地'],['8e8070','山地'],['ecf4f7','雪线以上'],['439eb7','河湖']],
  water:[['267daa','河流'],['50adba','湖泊'],['6ba585','湿地'],['fafcff','瀑布'],['d2bd75','三角洲']],
  basins:[['89a785','分色显示流域'],['267daa','干支流'],['50adba','湖泊']],
  zone:zoneColors.map((v,i)=>[v,climates[i]]),
  coast:[['24546a','海洋'],['b2bf84','陆地']],
  elevation:[['163650','−5,000 m'],['78b9be','0 m'],['99b86d','200 m'],['d6bd7f','1,000 m'],['a27c5c','2,500 m'],['65535a','4,500 m'],['faf8ef','7,000 m']],
  rainfall:[['c49456','0 mm'],['e8d591','300'],['acc484','600'],['519978','1,200'],['327995','2,000'],['39457b','3,500+']],
  temperature:[['534a77','−30 °C'],['547ab1','−15'],['b5dfe6','0'],['b4cc7f','10'],['f3d37e','20'],['c05936','30+']]
};
function ramp(key,values,min,max){
  const colors=keys[key].map(([hex])=>parseInt(hex,16));
  const table=new Uint32Array(max-min+1);
  let k=1;
  for(let n=min;n<=max;n++){
    if(n>values[k])k++;
    const t=(n-values[k-1])/(values[k]-values[k-1]);
    let rgb=0;
    for(const shift of [16,8,0]){
      const a=colors[k-1]>>shift&255,b=colors[k]>>shift&255;
      rgb|=Math.round(a+(b-a)*t)<<shift;
    }
    table[n-min]=rgb;
  }
  return n=>table[Math.min(max-min,Math.max(0,n-min))];
}
const elevationColor=ramp('elevation',[-5000,0,200,1000,2500,4500,7000],-5000,7000);
const coverColor=ramp('cover',[0,25,50,75,100],0,100);
const heatColor=ramp('temperature',[-300,-150,0,100,200,300],-300,300);
const rainColor=ramp('rainfall',[0,300,600,1200,2000,3500],0,3500);
const biome=zoneColors.map(v=>parseInt(v,16));
const ocean=ramp('terrain',[-4500,0],-4500,0);
// Interpolate within each class, keeping the class legible at its borders.
const reliefColors=new Uint32Array(256);
for(let v=0;v<256;v++){
  const [a,b,t]=v<77?[0x83b787,0xb7c771,v/76]:
    v<155?[0xdacd76,0xc99454,(v-77)/77]:[0xad7851,0x684d50,(v-155)/100];
  for(const shift of [16,8,0]){
    const x=(a>>shift)&255,y=(b>>shift)&255;
    reliefColors[v]|=Math.round(x+(y-x)*t)<<shift;
  }
}
function rasterize(){
  const eco=world.ecology;
  const {w,h,c,elevation:z,temperature,rainfall,zone}=world,layer=$('layer').value;
  $('legend').replaceChildren(...keys[layer].map(([hex,name])=>{
    const span=document.createElement('span'),chip=document.createElement('i');
    if(layer==='biome'){
      const cells=eco.counts[ecoNames.indexOf(name)];
      if(!cells)return null;
      span.title=cells.toLocaleString('zh-CN')+' 格';
    }
    if(layer==='features')span.title=world.features.counts[formations.indexOf(name)].toLocaleString('zh-CN')+' 格';
    chip.style.background='#'+hex;span.append(chip,name);return span;
  }).filter(Boolean));
  const {lakes,falls,deltas}=world.water;
  $('stats').textContent=layer==='water'?lakes+' 个湖泊　'+falls+' 处瀑布　'+deltas+' 处三角洲':$('stats').dataset.base;
  const {form,blend,counts}=world.landform;
  if(layer==='landform'){
    $('stats').textContent=forms.slice(1).map((name,k)=>name+' '+counts[k+1].toLocaleString('zh-CN')+' 格').join('　');
  }
  const {kind:feature,counts:cover}=world.features;
  // The generator reserves a shallow floor inside each atoll. Only tint
  // connected neighbourhoods of the rim, leaving other open seas alone.
  const lagoon=layer==='terrain'&&cover[8]?new Uint8Array(w*h):null;
  if(lagoon)for(let i=0;i<feature.length;i++)if(feature[i]===8){
    const x=i%w,y=Math.floor(i/w),radius=Math.max(3,Math.ceil(w/150));
    for(let b=Math.max(0,y-radius);b<=Math.min(h-1,y+radius);b++){
      for(let a=x-radius;a<=x+radius;a++){
        if(!c.wrap&&(a<0||a>=w))continue;
        const j=b*w+(a+w)%w;
        if(!feature[j]&&z[j]<=-11&&z[j]>=-34)lagoon[j]=1;
      }
    }
  }
  if(layer==='features'){
    const total=w*h-cover[0];
    $('stats').textContent='特殊地貌 '+total.toLocaleString('zh-CN')+' 格　占全图 '+(100*total/(w*h)).toFixed(2)+'%';
  }
  if(layer==='cover'||layer==='biome'){
    $('stats').textContent='陆地植被覆盖 '+eco.meanCover.toFixed(1)+'%　树冠覆盖 '+eco.meanCanopy.toFixed(1)+'%';
  }
  paper.width=2*w;paper.height=h;
  const image=ink.createImageData(2*w,h),pixels=image.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=y*w+x,value=z[i],land=value>0;
    const west=x?i-1:c.wrap?i+w-1:i,east=x<w-1?i+1:c.wrap?i-w+1:i;
    const north=y?i-w:i,south=y<h-1?i+w:i;
    let color,light=0;
    if(layer==='biome')color=ecoColors[eco.biome[i]];
    else if(layer==='cover')color=form[i]?coverColor(eco.cover[i]):0x416f84;
    else if(layer==='features'){
      color=feature[i]?accents[feature[i]]:form[i]?[0,0xdedbc0,0xc6c4a8,0xa7a696][form[i]]:0x507987;
    }else if(layer==='landform'){
      color=form[i]?reliefColors[blend[i]]:land?0x51a6ba:0x416f84;
      if(form[i]){
        const diff=blend[west]-blend[east]+blend[north]-blend[south];
        light=24*diff/(Math.abs(diff)+27);
      }
    }
    else if(layer==='temperature')color=heatColor(temperature[i]);
    else if(layer==='rainfall')color=rainColor(rainfall[i]);
    else if(layer==='zone')color=biome[core.ecology.climateZone(c.climate,zone[i])];
    else if(layer==='coast')color=land?0xb2bf84:0x24546a;
    else if(layer==='elevation')color=elevationColor(value);
    else if(lagoon?.[i]){
      const depth=-value-11;
      color=((77-depth)<<16)|((204-depth*2)<<8)|(191-depth);
    }
    else if(!land)color=ocean(value);
    else{
      const snow=eco.snow[i]/100;
      const rock=Math.min(1,Math.max(0,(blend[i]-110)/88));
      const forest=eco.canopy[i]/100;
      const green=eco.cover[i]/100;
      const cold=Math.min(1,Math.max(0,(90-temperature[i])/90));
      const meadow=1-rock;
      const r=(206-78*green-91*forest-33*cold)*meadow+145*rock;
      const g=(174+3*green-100*forest-25*cold)*meadow+130*rock;
      const b=(107-26*green-15*forest+24*cold)*meadow+112*rock;
      color=((r+(234-r)*snow)<<16)|((g+(242-g)*snow)<<8)|(b+(248-b)*snow);
    }
    const rim=land&&(z[west]<0||z[east]<0||z[north]<0||z[south]<0);
    if((layer==='terrain'||layer==='elevation'||layer==='features')&&land){
      const slope=Math.max(0,z[west])-Math.max(0,z[east])+Math.max(0,z[north])-Math.max(0,z[south]);
      light=61*slope/(Math.abs(slope)+165000/w);
      if(layer==='features')light*=.42;
      if(layer==='terrain'&&eco.biome[i]===4)color=0xe1b576;
      if(layer==='terrain'&&eco.biome[i]===2&&eco.snow[i]<42)color=0xa7ab90;
    }else if(rim&&layer!=='landform'&&layer!=='biome'&&layer!=='cover')light=layer==='zone'?11:32;
    if(layer==='water'||layer==='basins'||layer==='terrain'){
      const {kind,basin}=world.water;
      if(layer==='water'){
        color=land?(value>1800?0xb7af98:0xdddcc0):0x416e81;
        light=land?light*.56:0;
      }
      if(layer==='basins'){
        const id=basin[i],tint=Math.imul(id^(id>>>11),0x9e3779b1);
        color=land?(0x838775+(tint&0x686858)):0x365466;
        light*=.25;
      }
      if(kind[i]===2){color=0x50adba;light=0}
      if(layer!=='basins'&&kind[i]===3){color=0x6ba585;light*=.4}
      if(layer!=='basins'&&kind[i]===5){color=0xd2bd75;light=0}
    }
    if(layer==='terrain'&&feature[i]){
      const f=feature[i];
      if(f<=2)color=temperature[i]<-30?0xe5eff4:value>2000?0x80544a:0x665c56;
      else if(f===3)color=0x638365;
      else if(f===4)color=0xb6623c;
      else if(f===5)color=0xb6e5f3;
      else if(f===6)color=0x255075;
      else color=f===7?0x4bd0b8:0x9be2ca;
    }
    const red=(color>>16)+light,green=(color>>8&255)+light,blue=(color&255)+light;
    const start=4*(i*2+(y&1));
    for(let j=start;j<=start+4;j+=4){
      const offset=x===w-1&&(y&1)&&j===start+4?8*y*w:j;
      pixels[offset]=red;pixels[offset+1]=green;pixels[offset+2]=blue;pixels[offset+3]=255;
    }
    if(!c.wrap&&x===w-1&&(y&1))pixels.copyWithin(8*y*w,8*y*w+4,8*y*w+8);
  }
  ink.putImageData(image,0,0);
  colors=pixels;
}
let colors;
function drawHexes(W,H,repeat){
  const {w,h,c}=world,{sx,sy,x,y,width,height}=frame;
  const path=new Path2D();
  path.moveTo(0,-2/3);path.lineTo(.5,-1/3);path.lineTo(.5,1/3);
  path.lineTo(0,2/3);path.lineTo(-.5,1/3);path.lineTo(-.5,-1/3);path.closePath();
  ctx.save();ctx.beginPath();ctx.rect(repeat?0:x,y,repeat?W:width,height);ctx.clip();
  ctx.translate(x,y);ctx.scale(sx,sy);
  ctx.strokeStyle=sx<15?'#123e3912':'#123e3938';ctx.lineWidth=.8/sx;
  const first=Math.floor(-x/sx)-1,last=Math.ceil((W-x)/sx);
  for(let r=Math.max(0,Math.floor(-y/sy)-1);r<Math.min(h,Math.ceil((H-y)/sy)+1);r++){
    const offset=.5+.5*(r&1);
    ctx.save();ctx.translate(first+offset,r+.5);
    for(let i=first;i<=last;i++){
      const col=c.wrap?(i%w+w)%w:Math.min(w-1,Math.max(0,i));
      const p=4*(2*(r*w+col)+(r&1));
      ctx.fillStyle='rgb('+colors[p]+','+colors[p+1]+','+colors[p+2]+')';
      ctx.fill(path);ctx.stroke(path);ctx.translate(1,0);
    }
    ctx.restore();
  }
  ctx.restore();
}
let reliefView,reliefStats,inRelief=false,flatFallback=false;
const surface=$('surface');
$('relief').onclick=()=>{
  if(inRelief&&zoom>48)magnify(48/zoom);
  inRelief=!inRelief;
  $('pos').textContent='';
  draw();
};
surface.onwebglcontextlost=e=>{
  e.preventDefault();reliefView=null;inRelief=false;flatFallback=true;draw();
};
surface.onwebglcontextrestored=()=>{flatFallback=false;draw()};
let zoom=1,panX=0,panY=0,drag,frame;
function fit(){
  zoom=1;panX=panY=0;$('pos').textContent='';draw();
}
// Redraw idle close-ups at most 24 times per second. A user-driven draw
// supersedes the pending tick so panning never starts a second render loop.
const still=matchMedia('(prefers-reduced-motion: reduce)');
let natureTimer;
function draw(){
  clearTimeout(natureTimer);
  if(!world)return;
  const {w,h,c}=world,W=canvas.clientWidth,H=canvas.clientHeight;
  const ratio=Math.min(2,window.devicePixelRatio||1);
  if(!W||!H)return;
  const aspect=inRelief ? .635 : .866;
  const sx=zoom*Math.min(W/w,H/(h*aspect)),sy=sx*aspect;
  const width=sx*w,height=sy*h;
  const limit=(v,d)=>Math.min(Math.max(0,d),Math.max(-Math.max(0,d),v));
  panY=limit(panY,(height-H)/2);
  if(c.wrap&&zoom>1)panX%=width;
  else panX=limit(panX,(width-W)/2);
  const x=(W-width)/2+panX,y=(H-height)/2+panY;
  frame={sx,sy,x,y,width,height,W,H,repeat:c.wrap&&zoom>1};
  const rw=Math.round(W*ratio),rh=Math.round(H*ratio);
  if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh}
  ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);
  surface.hidden=!inRelief;
  $('relief').setAttribute('aria-pressed',String(inRelief));
  const detailed=!flatFallback&&$('layer').value==='terrain'&&sx>=2;
  if(inRelief||detailed){
    try{
      if(surface.width!==rw||surface.height!==rh){surface.width=rw;surface.height=rh}
      reliefView??=atlasRelief(surface);
      reliefView.upload(world,paper,waterways,$('layer').value);
      frame.seconds=still.matches?0:performance.now()/1000;
      reliefStats=reliefView.draw(world,frame,$('grid').checked,!inRelief);
      if(inRelief&&sx>24&&!still.matches&&!document.hidden&&
          (reliefStats.flowing||reliefStats.animals||reliefStats.seabed||reliefStats.trees||reliefStats.plants)){
        natureTimer=setTimeout(draw,42);
      }
      if(!inRelief){
        ctx.drawImage(surface,0,0,W,H);
        waterways(ctx,'terrain',x,y,sx,sy,W,H,frame.repeat);
      }
    }catch(error){
      const requested=inRelief;
      inRelief=false;flatFallback=true;draw();
      if(requested)$('pos').textContent=error.message;
    }
    return;
  }
  ctx.imageSmoothingEnabled=true;
  const repeat=c.wrap&&zoom>1;
  for(let i=repeat?Math.floor(-x/width):0;i<=(repeat?Math.floor((W-x)/width):0);i++)
    ctx.drawImage(paper,x+i*width,y,width,height);
  if(sx>=10&&$('layer').value!=='terrain')drawHexes(W,H,repeat);
  waterways(ctx,$('layer').value,x,y,sx,sy,W,H,repeat);
  if($('grid').checked){
    ctx.strokeStyle='#fffeed88';ctx.lineWidth=1;
    const start=Math.floor(-x/sx);
    for(const chunk of partition.visible(start,-y/sy,W/sx+1,H/sy)){
      const left=x+chunk.x*sx,top=y+chunk.y*sy;
      const a=repeat?Math.floor(-left/width):0,b=repeat?Math.floor((W-left)/width):0;
      for(let j=a;j<=b;j++)ctx.strokeRect(left+j*width,top,chunk.width*sx,chunk.height*sy);
    }
  }
}
function magnify(scale,x=canvas.clientWidth/2,y=canvas.clientHeight/2){
  if(!world)return;
  const limit=inRelief?Math.max(48,160*zoom/frame.sx):48;
  const next=Math.min(limit,Math.max(1,zoom*scale)),k=next/zoom;
  panX=k*panX+(1-k)*(x-canvas.clientWidth/2);
  panY=k*panY+(1-k)*(y-canvas.clientHeight/2);
  zoom=next;
  if(zoom===1)fit();else draw();
}
canvas.onwheel=e=>{
  e.preventDefault();magnify(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY);
};
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);drag=[e.offsetX,e.offsetY];
};
canvas.onlostpointercapture=()=>drag=null;
canvas.onpointerleave=()=>$('pos').textContent='';
canvas.onpointermove=e=>{
  if(!world||!frame)return;
  if(drag){
    panX+=e.offsetX-drag[0];panY+=e.offsetY-drag[1];
    drag=[e.offsetX,e.offsetY];draw();
  }
  if(inRelief){
    const q=frame.sx>9&&$('layer').value==='terrain'&&waterways.hydro.pick(frame,e.offsetX,e.offsetY);
    const names={sea:'海洋',lake:'湖泊',falls:'跌水'};
    $('pos').textContent=q?.type==='river'?
      ['','溪流','小河','河流','大河','宽阔干流'][q.level]+'　约 '+q.width.toFixed(2)+' 格宽':names[q?.type]||'';
    return;
  }
  const {sx,sy,x,y,width}=frame;
  const row=(e.offsetY-y)/sy,col=(e.offsetX-x)/sx;
  let r=Math.floor(row),u=Math.floor(col-.5*(r&1));
  if(sx>=10){
    // The top and bottom triangles belong to the neighbouring hex row.
    const delta=row-r-.5;
    if(Math.abs(delta)>2/3-Math.abs(col-u-.5-.5*(r&1))*2/3){
      r=Math.max(0,Math.min(world.h-1,r+Math.sign(delta)));
      u=Math.floor(col-.5*(r&1));
    }
  }
  if(!world.c.wrap)u=Math.max(0,Math.min(world.w-1,u));
  const outside=row<0||row>=world.h||(!world.c.wrap||zoom===1)&&(e.offsetX<x||e.offsetX>=x+width);
  const cell=outside?null:partition.cell(u,r);
  if(!cell){$('pos').textContent='';return}
  const i=cell.id;
  const {kind,basin,surface,to,flow}=world.water;
  const feature=['','河流','湖泊','湿地','瀑布','河口三角洲'][kind[i]];
  if(['biome','cover'].includes($('layer').value)){
    const eco=world.ecology;
    const {realms,labels,flora}=core.ecology;
    const floraNames=[eco.stand[i],eco.floor[i]].filter(Boolean).map(id=>labels[flora[id]]);
    $('pos').textContent=cell.biome?[ecoNames[cell.biome],'植被 '+cell.cover+'%','树冠 '+cell.canopy+'%',
      '年降水 '+world.rainfall[i]+' mm',realms[eco.region[cell.region]],core.ecology.styles[eco.style[cell.region]],...floraNames].join('　'):
      [feature||'海洋',...floraNames].join('　');
    return;
  }
  if($('layer').value==='landform'){
    const use=cell.buildable?'可放置建筑和物件':cell.form===3?'山地限制普通建筑':'';
    $('pos').textContent=[forms[cell.form],feature,use,
      (kind[i]===2?'湖底 ':'')+world.elevation[i]+' m',cell.q+', '+cell.r].filter(Boolean).join('　');
    return;
  }
  const {kind:special,preference}=world.features;
  if($('layer').value==='features'){
    const id=preference[cell.region];
    $('pos').textContent=[formations[special[i]],forms[cell.form],id&&id!==2?'大陆偏好 · '+formations[id]:'',
      world.elevation[i]+' m',cell.q+', '+cell.r].filter(Boolean).join('　');
    return;
  }
  const info=[formations[special[i]],cell.biome?ecoNames[cell.biome]:'',cell.form?forms[cell.form]:'',$('layer').value==='basins'&&basin[i]?'流域 '+basin[i]:'',
    feature,kind[i]===4?'落差 '+(surface[i]-surface[to[i]])+' m':'',
    kind[i]===1||kind[i]>=4?'相对流量 '+Math.round(flow[i]):'',
    kind[i]===2?'水面 '+surface[i]+' m':climates[core.ecology.climateZone(world.c.climate,world.zone[i])],(kind[i]===2?'湖底 ':'')+world.elevation[i]+' m',
    (world.temperature[i]/10).toFixed(1)+' °C',world.rainfall[i]+' mm',cell.q+', '+cell.r];
  $('pos').textContent=info.filter(Boolean).join('　');
};
new ResizeObserver(draw).observe(canvas);
$('grid').onchange=draw;
$('fit').onclick=fit;$('in').onclick=()=>magnify(1.6);$('out').onclick=()=>magnify(1/1.6);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)clearTimeout(natureTimer);
  else if(inRelief)draw();
});
still.addEventListener('change',()=>{if(inRelief)draw()});
$('layer').onchange=()=>{if(world){rasterize();draw()}};
$('settings').oninput=e=>{
  if(e.target.id==='name'){
    if(world){
      world.c.name=$('name').value.trim();
      $('title').textContent=world.c.name||'未命名地图';
    }
    return;
  }
  if(e.target.id==='type'&&$('ratio').value==='legacy'){
    $('ratio').value='60';$('ratio').lastElementChild.hidden=true;
  }
  if(world)$('status').textContent='参数已更改，生成后生效';
};
$('settings').onsubmit=e=>{
  e.preventDefault();
  try{request(config())}catch(error){failure(error.message)}
};
$('roll').onclick=()=>{
  newSeed();$('seed').dispatchEvent(new Event('input',{bubbles:true}));
};
$('open').onclick=()=>$('file').click();
$('file').onchange=e=>{
  const file=e.target.files[0];e.target.value='';
  if(file)request(file);
};
function download(blob,name){
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download=name;
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000);
}
$('save').onclick=()=>download(new Blob([store.pack(world)]),$('title').textContent+'.atlas');
$('png').onclick=()=>{
  const output=document.createElement('canvas'),name=$('title').textContent+'-'+$('layer').selectedOptions[0].text;
  output.width=Math.max(1536,world.w*3);output.height=Math.round(output.width*.866*world.h/world.w);
  const brush=output.getContext('2d');brush.imageSmoothingEnabled=true;
  brush.drawImage(paper,0,0,output.width,output.height);
  waterways(brush,$('layer').value,0,0,output.width/world.w,output.height/world.h,output.width,output.height,false);
  output.toBlob(blob=>download(blob,name+'.png'));
};
newSeed();

