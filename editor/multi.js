// Keep axial keys across immutable commits and undo, never array indices.
const pickedLand=new Set();
function pickLand(positions,remove){
  for(const p of positions){
    const k=hexKey(p);
    if(!network.bases.has(k))continue;
    if(remove)pickedLand.delete(k);
    else pickedLand.add(k);
  }
  update();
}
function showPicked(){
  let min=6,max=0;
  for(const k of pickedLand){
    const i=network.bases.get(k);
    if(!i){pickedLand.delete(k);continue}
    const loop=new THREE.LineLoop(outline,lines[0]);
    loop.position.copy(centre(i.q,i.r));loop.position.y=relief.height(i)+.11;
    loop.renderOrder=12;footprintOverlay.add(loop);
    min=Math.min(min,relief.level(i));max=Math.max(max,relief.level(i));
  }
  const n=pickedLand.size;
  $('raise').hidden=$('lower').hidden=!n;
  $('raise').disabled=!n||max>=6;$('lower').disabled=!n||min<=0;
  $('raise').textContent='抬升';$('erase').disabled=!n;$('rotate').disabled=true;
  $('hint').textContent='已选 '+n+' 格 · 点击或拖动增选，从已选格拖动取消 · Esc 退出';
}
function removePicked(){
  if(!pickedLand.size)return;
  const keep=items.filter(i=>!(footprints[i.type]?occupied(i):[i]).some(c=>pickedLand.has(hexKey(c))));
  const extra=items.length-keep.length-pickedLand.size;
  if(extra&&!confirm('移除 '+pickedLand.size+' 格将同时移除关联的 '+extra+' 个建筑、物件或路段。继续吗？'))return;
  commit(keep);
}
