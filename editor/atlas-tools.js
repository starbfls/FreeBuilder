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
  const cultures={common:'常用建筑',groups:'文化组合',routes:'道路与桥梁',transit:'车站与地标桥',vehicles:'陆路交通',vessels:'船只',gusu:'墨染姑苏',shio:'潮隐之境',london:'雾都旧影',venice:'水镜之城',nile:'尼罗余晖',siam:'暹罗花境',pastoral:'林间牧歌',briar:'荆棘誓约',pines:'松风原野',treasure:'金银岛',forgotten:'遗忘之地',alpine:'雪境颂歌'};
  for(const [id,title] of Object.entries(cultures))culture.add(new Option(title,id));
  const options=new Map(atlasCatalogue);
  for(const [k,item] of atlasPaths)if(item.form==='auto'&&item.style==='auto')options.set(k,item);
  const colors={common:'#157db6',groups:'#5865bf',routes:'#526b88',transit:'#277786',vehicles:'#c1553d',vessels:'#217eac',gusu:'#217c76',shio:'#a94771',london:'#23695a',venice:'#166897',nile:'#986222',siam:'#82479e',pastoral:'#4f7b36',briar:'#844459',pines:'#39805d',treasure:'#137e91',forgotten:'#566586',alpine:'#446cca'};
  function filter(){
    panel.style.setProperty('--accent',colors[culture.value]);
    $('catalogue').scrollTop=0;
    const query=search.value.trim().toLowerCase();
    for(const [kind,button] of buttons){
      const item=options.get(kind);
      button.hidden=query?!item.name.toLowerCase().includes(query):
        (item.surface?'routes':item.group|| (item.row?'london':'common'))!==culture.value;
    }
  }
  for(const [kind,item] of atlasGroups)options.set(kind,item);
  for(const [kind,item] of options){
    tool.add(new Option(item.name,kind));
    const button=document.createElement('button');
    button.title=item.name;
    button.setAttribute('aria-label',item.name);
    const icon=document.createElement('i');
    button.append(icon,item.name.split(' ·')[0]);
    const n=worldIcons.indexOf(kind);
    if(n>=0){
      icon.style.backgroundSize='800px '+(Math.ceil(worldIcons.length/10)*64)+'px';
      icon.style.backgroundPosition=-(n%10)*80+'px '+(-Math.floor(n/10)*64)+'px';
    }
    button.onclick=()=>{if(tool.value===kind){cancel();return}tool.value=kind;tool.onchange()};
    buttons.set(kind,button);
    $('catalogue').append(button);
  }
  const batch=new Map();
  let ghost,anchor,subtract;
  let chosen, moving,turn=0,start,cursor,lastFrame,painting,lastCell,selected;
  culture.onchange=()=>{
    cancel();search.value='';filter();loadSelected();
    if(!still.matches)$('catalogue').animate([{opacity:.35,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:170});
  };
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
  $('fold').onclick=()=>$('shelf').click();
  $('compass').onclick=()=>{if(orbit)cancelAnimationFrame(orbit);orbit=0;heading=.32;freePitch=null;tilt=0;changingPitch=null;draw()};
  $('erase').onclick=()=>{
    if(batch.size)return $('batchDelete').click();
    if(chosen)return $('deleteChosen').click();
    tool.value=tool.value==='remove'?'':'remove';tool.onchange();
  };
  function pathKind(){
    return atlasPaths.has(tool.value)?tool.value:null;
  }
  const active=()=>!panel.hidden&&!panel.inert&&tool.value;
  const quickMove=()=>chosen&&!chosen.road&&!tool.value;
  let hoverFrame;
  function clear(){
    if(hoverFrame){cancelAnimationFrame(hoverFrame);hoverFrame=0}
    if(cursor)$('pos').textContent='';
    overlay.hidden=true;
    cursor=null;
    if(ghost){ghost=null;schedulePaint()}
  }
  function reset(){
    batch.clear();anchor=null;subtract=null;
    chosen=null;$('selection').hidden=true;
    moving=null;turn=0;start=null;painting=false;clear();
  }
  function cancel(){
    reset();tool.value='';sync();
  }
  function layout(){
    $('dock').hidden=panel.hidden=!inRelief||$('layer').value!=='terrain';
    if(panel.hidden&&(tool.value||chosen)){reset();tool.value=''}
  }
  function sync(){
    layout();
    $('frame').classList.toggle('building',!!active());
    if(panel.hidden)updateNames();
    if(!frame||panel.hidden)return;
    if(selected!==tool.value)for(const [kind,button] of buttons){
      const on=String(kind===tool.value);
      if(button.getAttribute('aria-pressed')!==on)button.setAttribute('aria-pressed',on);
    }
    const multi=tool.value==='multi',inspect=tool.value==='inspect';
    for(const button of $('editModes').children)if(selected!==tool.value)button.setAttribute('aria-pressed',String(button.dataset.mode===tool.value));
    $('batch').hidden=!multi||!!anchor;
    if(multi&&selected!==tool.value)refreshBatch();
    $('erase').setAttribute('aria-pressed',String(tool.value==='remove'));
    selected=tool.value;
    $('undoBuild').disabled=!construction.canUndo;
    $('redoBuild').disabled=!construction.canRedo;
    $('turn').disabled=!chosen&&(inspect||multi||!tool.value||tool.value==='remove'||tool.value==='move'&&!moving);
    $('cancelBuild').disabled=!chosen&&!tool.value;
    if(lastFrame&&['sx','x','y','W','H','angle','pitch'].some(k=>frame[k]!==lastFrame[k]))clear();
    lastFrame=frame;
    const hint=quickMove()?'点空地移动 · 再点取消 · R 旋转':!tool.value?'':frame.sx<=9?'请放大地图':multi?(anchor?'点击整体落位 · Esc 取消':'拖动增选 · 从已选处拖动减选'):inspect?'点击路面或铁轨所在格':tool.value==='remove'?'点击移除':pathKind()?'拖动铺路 · R 转向 · 沿岸横跨河道':
      tool.value==='move'&&!moving?'选择要移动的建筑':atlasCatalogue.get(moving?.kind||tool.value)?.row?'同款同向靠近自动连排 · R 旋转':'点击落位 · R 旋转 · Esc 取消';
    if($('buildHint').textContent!==hint)$('buildHint').textContent=hint;
  }
  function hit(x,y,roadsOnly=false){
    const q=waterways.hydro.pick(frame,x,y);
    const entry=reliefStats?.pick?.(x,y,roadsOnly,q);
    if(!roadsOnly||entry)return entry;
    if(!q)return;
    const [u,v]=atlasCell(q.x,q.y);
    return reliefStats.hits?.find(e=>e.p.road&&lots.owns(e.p,u,v));
  }
  function mark(entries){
    if(overlay.width!==canvas.width||overlay.height!==canvas.height){
      overlay.width=canvas.width;overlay.height=canvas.height;
    }
    overlay.hidden=false;
    brush.setTransform(overlay.width/frame.W,0,0,overlay.height/frame.H,0,0);
    brush.clearRect(0,0,frame.W,frame.H);
    brush.strokeStyle='#ffcf73';brush.fillStyle='#ffcf7328';brush.lineWidth=2;
    for(const {p,cx,cy} of entries){
      brush.beginPath();turnBrush(cx,cy);
      if(p.cells){
        for(const [dx,dy] of p.cells){traceHex(cx+dx*frame.sx,cy+dy*frame.sy,p,dx,dy);brush.closePath()}
      }else{
        brush.translate(cx+(p.dx||0)*frame.sx,cy+(p.dy||0)*frame.sy);
        brush.scale(frame.sx,frame.sy);brush.rotate(p.angle||0);
        brush.ellipse(0,0,p.a,p.b,0,0,Math.PI*2);
      }
      brush.restore();brush.fill();brush.stroke();
    }
  }
  $('scope').onchange=()=>{batch.clear();refreshBatch()};
  function refreshBatch(){
    $('batchCount').textContent=batch.size+' 项';
    $('batchDelete').disabled=!batch.size;
    const fixed=Array.from(batch.values()).some(p=>p.road||p.vehicle||p.span);
    $('batchMove').disabled=!batch.size||fixed;
    $('batchMove').title=fixed?'道路、桥梁、车站和交通工具需单独移动':'';
    mark((reliefStats.hits||[]).filter(e=>batch.has(e.p.id)));
  }
  function sweep(q){
    const [x,y]=atlasCell(q.x,q.y),scope=$('scope').value;
    const rows=lots.inCell(x,y).filter(p=>scope==='all'||(scope==='roads'?p.road:!p.road&&!p.vehicle));
    if(!rows.length)return;
    subtract??=rows.every(p=>batch.has(p.id));
    for(const p of rows)if(subtract)batch.delete(p.id);else batch.set(p.id,p);
    refreshBatch();
  }
  function shifted(q){
    const [x,y]=atlasCell(q.x,q.y),[a,b]=anchor;
    const list=Array.from(batch.keys(),id=>{
      const p=construction.get(id);
      let u=p.x+lots.delta(x-a);
      if(world.c.wrap)u-=world.w*Math.floor(u/world.w);
      return lots.shape({...p,x:u,y:p.y+y-b});
    });
    const error=lots.batchError(list);
    ghost={x:q.x,list,invalid:!!error};
    $('pos').textContent=error||'点击整体落位';
    schedulePaint();
    return error?null:list;
  }
  $('batchMove').onclick=()=>{
    const p=batch.values().next().value;
    const [dx,dy]=p.cells?.[0]||[0,0];
    anchor=atlasCell(p.x+dx,p.y+dy);clear();sync();
  };
  $('batchDelete').onclick=()=>attempt(()=>{
    construction.removeMany(batch.keys());cancel();draw();
  });
  for(const button of $('editModes').children)button.onclick=()=>{
    tool.value=button.dataset.mode===tool.value?'':button.dataset.mode;tool.onchange();
  };
  function turnBrush(x,y){
    const [c,s]=frame.lens;
    brush.save();brush.translate(x,y);
    brush.transform(c,s*frame.lens[2],-s/frame.lens[2],c,0,0);
    brush.translate(-x,-y);
  }
  // The brush is already rotated. Transform corner elevation back into
  // its local coordinates so a sloping outline follows all six mesh edges.
  function traceHex(x,y,p,dx,dy){
    const {sx,sy,lens:[c,s,sin,cos]}=frame;
    const base=p.ground??p.viaduct?.z??p.z;
    let first=true;
    for(const [u,v] of [[0,-2/3],[.5,-1/3],[.5,1/3],[0,2/3],[-.5,1/3],[-.5,-1/3]]){
      const z=waterways.hydro.height(p.x+dx+u,p.y+dy+v);
      const lift=(z-base)*sx*cos;
      const a=x+u*sx-s*lift/sin,b=y+v*sy-c*lift;
      if(first)brush.moveTo(a,b);else brush.lineTo(a,b);
      first=false;
    }
  }
  function preview(x,y){
    if(tool.value==='inspect'||tool.value==='multi'&&!anchor)return;
    clear();
    const source=moving||(quickMove()?chosen:null);
    if((!active()&&!source)||frame.sx<=9)return;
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
      if(anchor)return shifted(q);
      const item={kind:source?.kind||tool.value,id:source?.id,x:q.x,y:q.y,turn};
      p=atlasGroups.has(item.kind)?atlasGroupPreview(lots,item):lots.propose(item);
      [cx,cy]=frame.project(q.x+lots.delta(p.x-q.x),p.y,p.ground??p.viaduct?.z??p.z);
      error=p.members?p.error:lots.check(p);
      if(quickMove()&&Math.abs(lots.delta(p.x-chosen.x))<.001&&Math.abs(p.y-chosen.y)<.001){
        mark(reliefStats.hits.filter(e=>e.p.id===chosen.id));return;
      }
      if(!painting){
        const list=(p.members||[p]).map((part,i)=>({...part,id:part.id??construction.nextId+i}));
        ghost={x:q.x,list,invalid:!!error};
        schedulePaint();
      }
    }
    if(overlay.width!==canvas.width||overlay.height!==canvas.height){
      overlay.width=canvas.width;overlay.height=canvas.height;
    }
    overlay.hidden=false;
    const {W,H,sx,sy}=frame;
    brush.setTransform(overlay.width/W,0,0,overlay.height/H,0,0);
    brush.clearRect(0,0,W,H);
    const color=error||tool.value==='remove'?'#ff634e':'#8dffbb';
    brush.lineWidth=2;brush.strokeStyle=color;brush.fillStyle=color+(ghost?'21':'55');
    brush.beginPath();
    turnBrush(cx,cy);
    for(const [dx,dy] of p.cells||[]){
      const x=cx+dx*sx,y=cy+dy*sy;
      traceHex(x,y,p,dx,dy);
      brush.closePath();
    }
    if(!p.cells){
      brush.save();brush.translate(cx,cy);brush.scale(sx,sy);brush.rotate(p.angle);
      brush.ellipse(0,0,p.a,p.b,0,0,Math.PI*2);brush.restore();
    }
    brush.fill();brush.stroke();
    if(p.vehicle&&!error){
      const size=Math.max(4,Math.min(p.a,.25)*sx);
      brush.save();brush.translate(cx+(p.dx||0)*sx,cy+(p.dy||0)*sy);
      brush.scale(1,sy/sx);brush.rotate(p.angle);
      brush.beginPath();brush.moveTo(size,0);brush.lineTo(-size*.55,-size*.42);
      brush.lineTo(-size*.55,size*.42);brush.closePath();
      brush.fillStyle=color;brush.fill();brush.restore();
    }
    brush.restore();
    const hint=p.tunnel==='bore'?(p.ice?'雪山隧道':'穿山隧道'):p.tunnel?'铁路路堑':
      p.viaduct?'跨谷高架桥':p.deck?'直线桥面':p.road?.surface==='ledge'?'悬崖栈道 · 仅限两端连接':'';
    $('pos').textContent=error||hint;
    return error?null:p;
  }
  let paintFrame;
  function schedulePaint(){
    if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;draw()});
  }
  let lastLabels;
  function updateNames(){
    const labels=$('placeNames'),hits=panel.hidden?null:reliefStats?.hits;
    if(lastLabels===hits)return;
    lastLabels=hits;labels.replaceChildren();
    if(hits&&!anchor){
      if(tool.value==='multi')refreshBatch();
      else if(chosen&&!ghost)mark(hits.filter(e=>e.p.id===chosen.id));
    }
    for(const {p,cx,cy} of hits||[])if(p.name){
      const label=document.createElement('span');
      label.textContent=p.name;label.style.left=cx+'px';
      label.style.top=(cy-frame.sx*p.height*frame.lens[3]-7)+'px';labels.append(label);
    }
  }
  function otherRoad(p){
    return p?.road&&reliefStats.hits.find(e=>e.p.road&&e.p.id!==p.id&&lots.owns(e.p,p.x,p.y));
  }
  $('otherRoad').onclick=()=>{const other=otherRoad(chosen);if(other)show(other)};
  function show(entry){
    clear();
    $('otherRoad').hidden=!otherRoad(entry.p);
    const p=entry.p;
    chosen=p;turn=p.turn;
    $('selection').hidden=false;
    const town=lots.settlement(p);
    $('chosen').textContent=town?.anchor.name||options.get(p.kind)?.name||p.road?.name||'道路';
    $('chosen').title=town?'相邻建筑 '+town.count+' 栋':'';
    $('nameChosen').hidden=!!(p.road||p.vehicle||!p.cells);
    sync();
    mark([entry]);
  }
  function attempt(fn){
    try{fn()}catch(error){$('pos').textContent=error.message}
  }
  function pickEntry(x,y){
    const entry=hit(x,y,tool.value==='inspect');
    if(quickMove()&&(!entry||entry.p.road)){
      const p=preview(x,y);
      if(p){construction.move(chosen.id,p.x,p.y,turn);cancel();draw()}
      return;
    }
    if(!entry||chosen?.id===entry.p.id){cancel();return}
    show(entry);
  }
  $('moveChosen').onclick=()=>{
    if(!chosen)return;
    const p=chosen;reset();moving=p;turn=p.turn;tool.value='move';sync();
  };
  $('deleteChosen').onclick=()=>attempt(()=>{
    if(!chosen)return;
    construction.remove(chosen.id);cancel();draw();
  });
  $('nameChosen').onclick=()=>attempt(()=>{
    if(!chosen)return;
    const {anchor,count}=lots.settlement(chosen);
    const name=prompt('聚落名称 · '+count+' 栋建筑（留空取消命名）',anchor.name||'');
    if(name===null)return;
    construction.rename(anchor.id,name);cancel();draw();
  });
  function rotateChosen(){
    const id=chosen.id;
    const p=lots.shape({...construction.get(id),turn:(chosen.turn+(chosen.routeId?3:1))%6});
    const error=lots.check(p);
    if(error)throw Error(error);
    construction.move(id,p.x,p.y,p.turn);draw();
    const entry=reliefStats.hits.find(t=>t.p.id===id);
    if(entry)show(entry);else cancel();
  }
  function click(x,y){
    if(tool.value==='inspect')return pickEntry(x,y);
    const p=preview(x,y);
    if(anchor){
      if(p){construction.moveMany(p);cancel();draw()}
      return;
    }
    if(!p)return;
    if(p.members)construction.addGroup(p.members);
    else if(tool.value==='remove')construction.remove(p.id);
    else if(moving){construction.move(moving.id,p.x,p.y,turn);reset();sync()}
    else if(tool.value==='move'){moving=p;turn=p.turn;sync();return}
    else if((p.deck||p.tunnel)&&p.road.form==='auto'){
      construction.add(p.kind.replace('-auto-','-straight-'),p.x,p.y,p.fixed[0]);
    }else construction.add(p.kind,p.x,p.y,turn);
    clear();if(!painting)draw();else schedulePaint();
  }
  tool.onchange=()=>{
    reset();selected=null;sync();
    const item=options.get(tool.value);
    if(item?.kinds){
      for(const kind of item.kinds)loadCulture(atlasCatalogue.get(kind).group);
    }else if(item?.group)loadCulture(item.group);
    if(item&&frame.sx<=9)home();
    if(item?.surface){culture.value='routes';search.value='';filter()}
  };
  $('cancelBuild').onclick=cancel;
  $('turn').onclick=()=>{
    if(chosen)return attempt(rotateChosen);
    turn=(turn+1)%6;
    if(cursor)preview(...cursor);
  };
  for(const name of ['undo','redo'])$(name+'Build').onclick=()=>{
    reset();selected=null;construction[name]();draw();
  };
  document.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||panel.hidden||panel.inert||e.target.matches('input,textarea')||e.repeat)return;
    const key=e.key.toLowerCase();
    if((e.ctrlKey||e.metaKey)&&['z','y'].includes(key)){
      e.preventDefault();$(key==='y'||e.shiftKey?'redoBuild':'undoBuild').click();
    }else if((active()||chosen)&&!e.ctrlKey&&!e.metaKey){
      if(key==='delete'&&batch.size&&!anchor){e.preventDefault();$('batchDelete').click()}
      if(key==='delete'&&chosen){e.preventDefault();$('deleteChosen').click()}
      if(key==='r'){e.preventDefault();$('turn').click()}
      if(key==='escape')cancel();
    }
  });
  let lastPoint;
  function paint(x,y){
    const q=waterways.hydro.pick(frame,x,y);
    if(!q)return;
    const k=atlasCell(q.x,q.y).join(':');
    if(lastCell===k)return;
    lastCell=k;
    if(tool.value==='multi'){sweep(q);return}
    attempt(()=>click(x,y));
  }
  canvas.addEventListener('pointerdown',e=>{
    if(hoverFrame){cancelAnimationFrame(hoverFrame);hoverFrame=0}
    if(!e.shiftKey&&active()&&(pathKind()||tool.value==='multi'&&!anchor)&&e.button===0&&frame.sx>9){
      clear();subtract=null;painting=true;lastCell=null;start=null;lastPoint=[e.offsetX,e.offsetY];paint(...lastPoint);return;
    }
    start=!e.shiftKey&&!panel.hidden&&!panel.inert&&frame?.sx>9&&e.button===0?[e.offsetX,e.offsetY]:null;
  });
  canvas.addEventListener('pointermove',e=>{
    if(!active()&&!quickMove()){
      if(start&&Math.hypot(e.offsetX-start[0],e.offsetY-start[1])>4)start=null;
      return;
    }
    if(painting){
      const [x,y]=lastPoint,dx=e.offsetX-x,dy=e.offsetY-y;
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dy)/(.44*frame.sy)));
      for(let j=1;j<=n;j++)paint(x+dx*j/n,y+dy*j/n);
      lastPoint=[e.offsetX,e.offsetY];return;
    }
    if(start&&Math.hypot(e.offsetX-start[0],e.offsetY-start[1])>4)start=null;
    if(!e.buttons){
      const x=e.offsetX,y=e.offsetY;
      if(hoverFrame)cancelAnimationFrame(hoverFrame);
      hoverFrame=requestAnimationFrame(()=>{
        hoverFrame=0;
        preview(x,y);
        flushPaint();
      });
    }
  });
  function flushPaint(){
    if(paintFrame){cancelAnimationFrame(paintFrame);paintFrame=0;draw()}
  }
  canvas.addEventListener('pointerup',e=>{
    flushPaint();
    painting=false;
    if(start&&Math.hypot(e.offsetX-start[0],e.offsetY-start[1])<=4)
      attempt(()=>(active()?click:pickEntry)(e.offsetX,e.offsetY));
    start=null;
  });
  canvas.addEventListener('pointercancel',()=>{painting=false;start=null;clear()});
  canvas.addEventListener('pointerleave',()=>{if(!batch.size||anchor)clear();if(chosen)mark(reliefStats.hits.filter(e=>e.p.id===chosen.id))});
  return {get ghost(){return ghost},sync,cancel,layout,active,updateNames,tapping:e=>painting||start&&Math.hypot(e.offsetX-start[0],e.offsetY-start[1])<=4};
}