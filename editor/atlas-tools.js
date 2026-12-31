let cultureVersion=0;
const requestedPacks=new Set();
function loadCulture(group){
  if(requestedPacks.has(group))return;
  requestedPacks.add(group);
  const script=document.createElement('script');
  script.src='cultures/'+group+'.js';
  script.onload=()=>{cultureVersion++;if(world)draw()};
  script.onerror=()=>{$('status').textContent='素材加载失败 · '+group};
  document.head.append(script);
}
function atlasTools(){
  const panel=$('builder'),tool=$('tool'),overlay=$('outline'),brush=overlay.getContext('2d');
  const buttons=new Map(),culture=$('culture'),search=$('search');
  const cultures={common:'常用建筑',routes:'道路与桥梁',transit:'车站与地标桥',gusu:'墨染姑苏',shio:'潮隐之境',london:'雾都旧影',venice:'水镜之城',nile:'尼罗余晖',siam:'暹罗花境',pastoral:'林间牧歌',briar:'荆棘誓约',pines:'松风原野',treasure:'金银岛',forgotten:'遗忘之地',alpine:'雪境颂歌'};
  for(const [id,title] of Object.entries(cultures))culture.add(new Option(title,id));
  const options=new Map(atlasCatalogue);
  for(const [k,item] of atlasPaths)if(item.form==='auto'&&item.style==='auto')options.set(k,item);
  for(const [k,[name]] of Object.entries(atlasForms))$('shape').add(new Option(name,k));
  for(const [k,name] of Object.entries(atlasStyles))$('bridge').add(new Option(name,k));
  function filter(){
    const query=search.value.trim().toLowerCase();
    for(const [kind,button] of buttons){
      const item=options.get(kind);
      button.hidden=query?!item.name.toLowerCase().includes(query):
        (item.surface?'routes':item.group|| (item.row?'london':'common'))!==culture.value;
    }
  }
  for(const [kind,item] of options){
    tool.add(new Option(item.name,kind));
    const button=document.createElement('button');
    button.title=item.name;
    button.setAttribute('aria-label',item.name);
    const icon=document.createElement('i');
    button.append(icon,item.name.split(' ·')[0]);
    for(const [sheet,ids] of Object.entries(iconSheets)){
      const n=ids.indexOf(item.icon);
      if(n<0)continue;
      icon.style.backgroundSize='544px '+(Math.ceil(ids.length/8)*50)+'px';
      icon.style.backgroundImage='url("icons/'+sheet+'.webp")';
      icon.style.backgroundPosition=-(n%8)*68+'px '+(-Math.floor(n/8)*50)+'px';
      break;
    }
    button.onclick=()=>{tool.value=kind;tool.onchange()};
    buttons.set(kind,button);
    $('catalogue').append(button);
  }
  let moving,turn=0,start,cursor,lastFrame,painting,lastCell,selected;
  culture.onchange=()=>{cancel();search.value='';filter();loadSelected()};
  function loadSelected(){
    if(Object.values(atlasImports).some(m=>m.group===culture.value))loadCulture(culture.value);
  }
  search.oninput=filter;filter();
  $('shelf').onclick=()=>{
    if(!inRelief||$('layer').value!=='terrain'){
      inRelief=true;$('layer').value='terrain';rasterize();draw();
      panel.style.display='';
    }else panel.style.display=panel.style.display==='none'?'':'none';
    cancel();
  };
  function pathKind(){
    return atlasPaths.has(tool.value)?tool.value.split('-').slice(0,2).concat($('shape').value,$('bridge').value).join('-'):null;
  }
  const active=()=>!panel.hidden&&!panel.inert&&tool.value;
  function clear(){
    if(cursor)$('pos').textContent='';
    overlay.hidden=true;
    cursor=null;
  }
  function reset(){
    moving=null;turn=0;start=null;painting=false;clear();
  }
  function cancel(){
    reset();tool.value='';sync();
  }
  function layout(){
    panel.hidden=!inRelief||$('layer').value!=='terrain';
    if(panel.hidden&&tool.value){reset();tool.value=''}
  }
  function sync(){
    layout();
    $('frame').classList.toggle('building',!!active());
    if(!frame||panel.hidden)return;
    $('roadOptions').hidden=!pathKind();
    if(selected!==tool.value)for(const [kind,button] of buttons){
      const on=String(kind===tool.value);
      if(button.getAttribute('aria-pressed')!==on)button.setAttribute('aria-pressed',on);
    }
    selected=tool.value;
    $('undoBuild').disabled=!construction.canUndo;
    $('redoBuild').disabled=!construction.canRedo;
    $('turn').disabled=!tool.value||tool.value==='remove'||tool.value==='move'&&!moving;
    $('cancelBuild').disabled=!tool.value;
    if(lastFrame&&['sx','x','y','W','H'].some(k=>frame[k]!==lastFrame[k]))clear();
    lastFrame=frame;
    const hint=!tool.value?'':frame.sx<=9?'请放大地图':tool.value==='remove'?'点击移除':pathKind()?'拖动铺路 · R 转向 · 沿岸横跨河道':
      tool.value==='move'&&!moving?'选择要移动的建筑':atlasCatalogue.get(moving?.kind||tool.value)?.row?'同款同向靠近自动连排 · R 旋转':'点击落位 · R 旋转 · Esc 取消';
    if($('buildHint').textContent!==hint)$('buildHint').textContent=hint;
  }
  function hit(x,y){
    let best=null,depth=Infinity;
    for(const entry of reliefStats.hits||[]){
      const {p,cx,cy}=entry,dx=(x-cx)/frame.sx,dy=(y-cy)/frame.sx;
      const half=Math.abs(p.a*p.u)+Math.abs(p.b*p.v),side=(Math.abs(p.a*p.v)+Math.abs(p.b*p.u))*.635;
      if(Math.abs(dx)>half+.025||dy>side+.025||dy< -side-p.height*.68)continue;
      const z=.85-1.6*p.y/world.h-p.z*.01;
      if(z<depth){best=entry;depth=z}
    }
    return best;
  }
  function preview(x,y){
    clear();
    if(!active()||frame.sx<=9)return;
    cursor=[x,y];
    const selecting=tool.value==='remove'||tool.value==='move'&&!moving;
    let p,cx,cy,error='';
    if(selecting){
      const entry=hit(x,y);
      if(!entry)return;
      ({p,cx,cy}=entry);
    }else{
      const q=waterways.hydro.pick(frame,x,y);
      if(!q)return;
      p=lots.snap(lots.shape({kind:moving?.kind||pathKind()||tool.value,id:moving?.id,x:q.x,y:q.y,turn}));
      cx=x+(p.x-q.x)*frame.sx;
      cy=y+(p.y-q.y)*frame.sy-((p.ground??p.z)-q.z)*frame.sx*.68;
      error=lots.check(p);
    }
    if(overlay.width!==canvas.width||overlay.height!==canvas.height){
      overlay.width=canvas.width;overlay.height=canvas.height;
    }
    overlay.hidden=false;
    const {W,H,sx,sy}=frame;
    brush.setTransform(overlay.width/W,0,0,overlay.height/H,0,0);
    brush.clearRect(0,0,W,H);
    const color=error||tool.value==='remove'?'#ff634e':'#8dffbb';
    brush.lineWidth=2;brush.strokeStyle=color;brush.fillStyle=color+'55';
    brush.beginPath();
    for(const [u,v] of p.corners)brush.lineTo(cx+(u-p.x)*sx,cy+(v-p.y)*sy);
    brush.closePath();brush.fill();brush.stroke();
    if(p.road&&!error){
      brush.lineWidth=Math.max(2,p.road.b*sx);
      const pieces=p.tunnel?p.fixed.map(d=>({angle:Math.atan2(Math.sin(d*Math.PI/3)*2/Math.sqrt(3),Math.cos(d*Math.PI/3)),length:.5,rise:0})):lots.roads.segments(p);
      for(const seg of pieces){
        const x=cx+(seg.ox||0)*sx,y=cy+(seg.oy||0)*sy;
        brush.beginPath();brush.moveTo(x,y);
        brush.lineTo(x+Math.cos(seg.angle)*seg.length*sx,y+Math.sin(seg.angle)*seg.length*sy-seg.rise*sx*.68);
        brush.stroke();
      }
    }else{
      brush.beginPath();brush.moveTo(cx,cy);brush.lineTo(cx-p.v*p.b*sx,cy+p.u*p.b*sy);brush.stroke();
    }
    const hint=p.tunnel==='bore'?(p.ice?'雪山隧道':'穿山隧道'):p.tunnel?'铁路路堑':
      p.viaduct?'跨谷高架桥':p.deck?'直线桥面':p.road?.surface==='ledge'?'悬崖栈道 · 仅限两端连接':'';
    $('pos').textContent=error||hint;
    return error?null:p;
  }
  let paintFrame;
  function schedulePaint(){
    if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;draw()});
  }
  function click(x,y){
    const p=preview(x,y);
    if(!p)return;
    if(tool.value==='remove')construction.remove(p.id);
    else if(moving){construction.move(moving.id,p.x,p.y,turn);reset()}
    else if(tool.value==='move'){moving=p;turn=p.turn;sync();return}
    else if((p.deck||p.tunnel)&&p.road.form==='auto'){
      construction.add(p.kind.replace('-auto-','-straight-'),p.x,p.y,p.fixed[0]);
    }else construction.add(p.kind,p.x,p.y,turn);
    clear();if(!painting)draw();else schedulePaint();
  }
  tool.onchange=()=>{
    reset();sync();
    const item=options.get(tool.value);
    if(item?.group)loadCulture(item.group);
    if(item&&frame.sx<=9)home();
    if(item?.surface){culture.value='routes';search.value='';filter()}
  };
  $('cancelBuild').onclick=cancel;
  $('turn').onclick=()=>{
    turn=(turn+1)%6;
    if(cursor)preview(...cursor);
  };
  for(const name of ['undo','redo'])$(name+'Build').onclick=()=>{
    reset();construction[name]();draw();
  };
  document.addEventListener('keydown',e=>{
    if(panel.hidden||panel.inert||e.target.matches('input,textarea')||e.repeat)return;
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&['z','y'].includes(key)){
      e.preventDefault();$(key==='y'||e.shiftKey?'redoBuild':'undoBuild').click();
    }else if(active()&&!e.ctrlKey&&!e.metaKey){
      if(key==='r'){e.preventDefault();$('turn').click()}
      if(key==='escape')cancel();
    }
  });
  let lastPoint;
  function paint(x,y){
    const q=waterways.hydro.pick(frame,x,y);
    if(!q)return;
    const k=Math.floor(q.y)+':'+Math.floor(q.x-(Math.floor(q.y)&1)*.5);
    if(lastCell===k)return;
    lastCell=k;click(x,y);
  }
  canvas.addEventListener('pointerdown',e=>{
    if(active()&&pathKind()&&e.button===0&&frame.sx>9){
      painting=true;lastCell=null;start=null;lastPoint=[e.offsetX,e.offsetY];paint(...lastPoint);return;
    }
    start=active()&&e.button===0?[e.offsetX,e.offsetY]:null;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!active())return;
    if(painting){
      const [x,y]=lastPoint,dx=e.offsetX-x,dy=e.offsetY-y;
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(.44*frame.sy)));
      for(let j=1;j<=n;j++)paint(x+dx*j/n,y+dy*j/n);
      lastPoint=[e.offsetX,e.offsetY];return;
    }
    if(start&&Math.hypot(e.offsetX-start[0],e.offsetY-start[1])>4)start=null;
    if(!e.buttons)preview(e.offsetX,e.offsetY);
  });
  canvas.addEventListener('pointerup',e=>{
    if(paintFrame){cancelAnimationFrame(paintFrame);paintFrame=0;draw()}
    painting=false;
    if(start&&active()&&Math.hypot(e.offsetX-start[0],e.offsetY-start[1])<=4)click(e.offsetX,e.offsetY);
    start=null;
  });
  canvas.addEventListener('pointercancel',()=>{painting=false;start=null;clear()});
  canvas.addEventListener('pointerleave',clear);
  return {sync,cancel,layout,active,tapping:e=>painting||start&&Math.hypot(e.offsetX-start[0],e.offsetY-start[1])<=4};
}