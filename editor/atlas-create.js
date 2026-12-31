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
  g.fillStyle='#153743';g.fillRect(0,0,W,H);
  if(data){
    const map=document.createElement('canvas'),{w,h,elevation,water}=data;
    map.width=w;map.height=h;
    const c=map.getContext('2d'),img=c.createImageData(w,h);
    for(let i=0;i<w*h;i++){
      const z=elevation[i],wet=z<=0||water.kind[i]===2;
      const col=wet?[24,62,75]:water.kind[i]===3?[82,126,133]:z>2600?[162,127,83]:[217,190,135];
      const shade=wet?Math.max(-15,Math.min(20,18+z/95)):Math.min(42,Math.max(-50,(elevation[i-1]||z)*.12-z*.12));
      for(let j=0;j<3;j++)img.data[4*i+j]=col[j]+shade;
      img.data[4*i+3]=255;
    }
    c.putImageData(img,0,0);g.drawImage(map,0,0,W,H);
  }
  g.save();g.strokeStyle='#dfc38138';g.lineWidth=1;
  for(let i=-8;i<=8;i++){
    g.beginPath();g.moveTo(W/2+i*57,0);g.quadraticCurveTo(W/2+i*93,H/2,W/2+i*57,H);g.stroke();
    g.beginPath();g.moveTo(0,H/2+i*68);g.lineTo(W,H/2+i*68);g.stroke();
  }
  g.translate(data?901:500,data?520:314);
  if(data)g.scale(.34,.34);
  g.strokeStyle='#d5b87a';g.fillStyle='#143540';
  const circle=r=>{g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()};
  if(!data)for(let i=0;i<32;i++){
    g.rotate(Math.PI/16);g.beginPath();g.moveTo(0,0);g.lineTo(0,620);
    g.strokeStyle='#d5b87a44';g.stroke();
  }
  g.strokeStyle='#dfbf81';
  for(const r of [69,134,141,202,209,232,237])circle(r);
  for(let i=0;i<120;i++){
    g.rotate(Math.PI/60);g.beginPath();g.moveTo(0,231);g.lineTo(0,i%5?224:211);g.stroke();
  }
  for(let i=0;i<16;i++){
    const length=i%2?124:i%4?182:216;
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(0,0);g.lineTo(s*(i%2?16:26),-50);g.lineTo(0,-length);g.closePath();
      g.fillStyle=s===1?'#e4c990':'#765237';g.fill();g.stroke();
    }
    g.rotate(Math.PI/8);
  }
  circle(24);g.fillStyle='#933e2d';g.fill();circle(17);
  g.textAlign='center';g.fillStyle='#e7d09c';g.font='28px SimSun,serif';
  for(const [letter,x,y] of [['北',0,-259],['南',0,278],['东',272,10],['西',-272,10]])g.fillText(letter,x,y);
  g.restore();
}
async function request(input){
  if(busy)return;
  if(play&&!confirm('生成或读取另一个世界将关闭当前建设页。已保存进度吗？'))return;
  lock(true);caption('正在绘制舆图…');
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
      world=data.world;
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
      $('summary').textContent=world.w+' × '+world.h+'　◆　大陆 '+world.continents+'　◆　岛屿 '+(world.bodies-world.continents);
}
$('open').onclick=()=>$('file').click();
$('file').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)request(f)};
$('enter').onclick=()=>{
  if(!world||busy)return;
  if(!play){
    play=document.createElement('iframe');play.title='大世界';
    play.src='atlas-world.html';
    play.onload=()=>{
      play.onload=null;
      const buffers=[world,world.landform,world.ecology,world.features,world.water].flatMap(o=>Object.values(o).filter(ArrayBuffer.isView).map(a=>a.buffer));
      play.contentWindow.postMessage({atlas:world},'*',[...new Set(buffers)]);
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
  play.hidden=true;$('chartroom').hidden=false;$('enter').textContent='继续建设';
});
drawChart();