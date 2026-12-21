const WORLD_LIMIT=15000;
// Shared by the IndexedDB transaction and the local HTTP service.
async function worldCommand(db,request,now=Date.now()){
  const {op,id,revision,name,items,view,preview,slot}=request;
  function fail(status){throw Object.assign(Error(String(status)),{status})}
  if(!/^[a-z0-9-]{1,48}$/.test(id||'')||typeof id!=='string')fail(400);
  const key='world-'+id,prefix='history-'+id+'_';
  const meta=({items,...info})=>info;
  const title=()=>{
    if(typeof name!=='string'||!name.trim()||name.length>60)fail(400);
    return name.trim();
  };
  if(op==='list'){
    const result=[];
    for(const k of await db.keys('world-'))result.push(meta(await db.get(k)));
    return result.sort((a,b)=>b.updated-a.updated);
  }
  const old=await db.get(key);
  if(op==='get')return old||null;
  if(op==='create'?old:!old||old.revision!==revision)fail(409);
  if(op==='history')return (await db.keys(prefix)).sort().reverse().map(k=>k.slice(prefix.length));
  if(op==='read'){
    if(typeof slot!=='string'||!/^\d+_(auto|manual)_\d+$/.test(slot))fail(400);
    const copy=await db.get(prefix+slot);
    if(!copy)fail(404);
    return copy;
  }
  if(view!==undefined&&(!Array.isArray(view)||view.length!==6||!view.every(Number.isFinite)||view[5]<=0))fail(400);
  if(preview!==undefined&&(typeof preview!=='string'||!/^data:image\/(webp|png);base64,/.test(preview)||preview.length>300000))fail(400);
  const row=old?{...old}:{id,name:title(),created:now,revision:0,trash:false};
  if(op==='create'||op==='save'){
    if(!Array.isArray(items)||items.length>WORLD_LIMIT||!items.every(i=>i&&typeof i.type==='string'&&
      [i.q,i.r,i.rot].every(Number.isSafeInteger)&&[i.x,i.z].every(Number.isFinite)))fail(400);
    row.items=items;row.updated=now;
    row.count=items.length;
    row.tiles=Number.isInteger(request.tiles)?request.tiles:new Set(items.map(i=>i.q+','+i.r)).size;
    row.dirty=true;
  }else if(op==='rename')row.name=title();
  else if(op==='trash'){
    if(!row.trash){
      let another=false;
      for(const k of await db.keys('world-')){
        if(k!==key&&!(await db.get(k)).trash){another=true;break}
      }
      if(!another)fail(422);
    }
    row.trash=!row.trash;
  }
  else if(!['snapshot','checkpoint','view'].includes(op))fail(400);
  if(view)row.view=view;
  if(preview)row.preview=preview;
  if(!['view','checkpoint','snapshot'].includes(op))row.revision++;
  const manual=op==='snapshot';
  if(manual)row.serial=(row.serial||0)+1;
  if(manual||row.dirty&&(!row.checkpoint||now-row.checkpoint>=900000)){
    await db.put(prefix+now+'_'+(manual?'manual':'auto')+'_'+(manual?row.serial:row.revision),{items:row.items,view:row.view});
    if(!manual){
      row.checkpoint=now;row.dirty=false;
      const auto=(await db.keys(prefix)).filter(k=>k.includes('_auto_')).sort().reverse();
      for(const k of auto.slice(10))await db.remove(k);
    }
  }
  await db.put(key,row);
  return meta(row);
}
if(typeof module!=='undefined')module.exports=worldCommand;
