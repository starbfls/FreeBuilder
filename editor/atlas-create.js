'use strict';
const chart=$('chart'),ink=chart.getContext('2d'),store=atlasStore(core);
let play,busy=false;
function caption(text){$('status').textContent=text}
function failure(message){caption(message);lock(false)}
function lock(value){
  busy=value;
  $('settings').inert=value;
  $('enter').disabled=$('open').disabled=value;
}
function drawChart(data){
  const g=ink,W=chart.width,H=chart.height;
  chart.classList.toggle('empty',!data);
  g.clearRect(0,0,W,H);
  if(data){
    const map=document.createElement('canvas'),{w,h,elevation,water}=data;
    map.width=w;map.height=h;
    const c=map.getContext('2d'),img=c.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      const z=elevation[i],wet=z<=0||water.kind[i]===2;
      const col=wet?(z<0?[53,159,207]:[85,197,213]):water.kind[i]?[74,180,185]:z>3550?[242,248,249]:z>2000?[185,167,134]:z>750?[105,166,107]:[161,207,118];
      const shade=wet?Math.max(-15,Math.min(20,18+z/95)):Math.min(42,Math.max(-50,(elevation[i-1]||z)*.12-z*.12));
      for(let j=0;j<3;j++)img.data[4*i+j]=col[j]+shade;
      img.data[4*i+3]=255;
    }
    c.putImageData(img,0,0);g.drawImage(map,0,0,W,H);
  }
}
let activeSlot;
async function request(input,slot){
  if(busy)return;
  if(play&&!confirm('生成或读取另一个世界将关闭当前建设页。已保存进度吗？'))return;
  lock(true);caption(input instanceof File?'读取中…':'生成中…');
  try{
    if(input instanceof File){
      if(input.size>store.maxBytes)throw Error('世界文件过大');
      input=await input.arrayBuffer();
    }
    const worker=new Worker(workerURL);
    worker.onerror=e=>{worker.terminate();failure(e.message)};
    worker.onmessage=({data})=>{
      if(data.message)return caption(data.message+'…');
      worker.terminate();
      if(data.error)return failure(data.error);
      play?.remove();play=null;
      activeSlot=slot;world=data.world;
      showSummary();
      $('enter').hidden=false;$('enter').textContent='进入世界';
      caption('');lock(false);$('enter').focus();
    };
    worker.postMessage(input,input instanceof ArrayBuffer?[input]:[]);
  }catch(e){failure(e.message)}
}
function showSummary(){
      for(const key of ['name','seed','type','size',...settings])$(key).value=world.c[key]??defaults[key];
      $('wrap').checked=world.c.wrap;
      $('ratio').value=world.c.ratio||'legacy';
      $('ratio').lastElementChild.hidden=!!world.c.ratio;
      drawChart(world);

}
atlasShelf(request,key=>{
  if(key===activeSlot){
    activeSlot=null;
    play?.contentWindow.postMessage({removed:key},'*');
  }
});
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)request(f)};
$('enter').onclick=()=>{
  if(!world||busy)return;
  if(!play){
    play=document.createElement('iframe');play.title='大世界';
    play.src='atlas-world.html';
    play.onload=()=>{
      play.onload=null;
      const buffers=[world,world.landform,world.ecology,world.features,world.water].flatMap(o=>Object.values(o).filter(ArrayBuffer.isView).map(a=>a.buffer));
      play.contentWindow.postMessage({atlas:world,slot:activeSlot},'*',[...new Set(buffers)]);
    };
    document.body.append(play);
  }else{
    play.hidden=false;
    play.contentWindow.postMessage({resume:true,name:world.c.name},'*');
  }
  $('chartroom').hidden=true;play.focus();
};
window.addEventListener('message',e=>{
  if(!play||e.source!==play.contentWindow||(location.protocol!=='file:'&&e.origin!==location.origin))return;
  if(e.data?.summary){world=e.data.summary;showSummary();caption('');return}
  if(!e.data?.leave)return;
  activeSlot=e.data.slot;
  if(e.data.name){world.c.name=e.data.name;$('name').value=e.data.name}
  play.hidden=true;$('chartroom').hidden=false;$('enter').textContent='继续建设';
});
drawChart();