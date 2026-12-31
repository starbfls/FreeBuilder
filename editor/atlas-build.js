// Anchor coordinates use the same grid as atlasWaters. History and indexes stay local.
function atlasBuild(core,world){
  const {w,h}=world,cols=Math.ceil(w/core.side);
  const items=new Map(),chunks=new Map(),undo=[],redo=[];
  let listener;
  let next=world.construction?.next??1;
  const validId=id=>Number.isSafeInteger(id)&&id>0;
  function record(id,kind,x,y,turn){
    if(!validId(id)||typeof kind!=='string'||!/^[a-z][a-z0-9-]{0,47}$/.test(kind)||
      !(x>=0&&x<w&&Number.isFinite(x)&&y>=0&&y<h&&Number.isFinite(y))||
      !Number.isInteger(turn)||turn<0||turn>5)throw Error('建设记录无效');
    return Object.freeze({id,kind,x,y,turn});
  }
  const chunk=p=>Math.floor(p.y/core.side)*cols+Math.floor(p.x/core.side);
  function apply(before,after){
    const dirty=new Set();
    if(before){
      const key=chunk(before),bucket=chunks.get(key);
      bucket.delete(before.id);
      if(!bucket.size)chunks.delete(key);
      items.delete(before.id);
      dirty.add(key);
    }
    if(after){
      const key=chunk(after);
      if(!chunks.has(key))chunks.set(key,new Set());
      chunks.get(key).add(after.id);
      items.set(after.id,after);
      dirty.add(key);
    }
    listener?.(before,after);
    return {before,after,dirty:[...dirty]};
  }
  if(!validId(next))throw Error('建设编号无效');
  for(const p of world.construction?.items??[]){
    if(p.id>=next||items.has(p.id))throw Error('建设编号冲突');
    apply(null,record(p.id,p.kind,p.x,p.y,p.turn));
  }
  function normalize(x){
    if(!world.c.wrap||!Number.isFinite(x)||x>=0&&x<w)return x;
    const remainder=x%w;
    return remainder<0?(remainder+w)%w:remainder;
  }
  function edit(before,after){
    if(before&&after&&before.x===after.x&&before.y===after.y&&before.turn===after.turn)return null;
    undo.push([before,after]);
    redo.length=0;
    return apply(before,after);
  }
  function replay(source,target){
    if(!source.length)return null;
    const [a,b]=source.pop();
    target.push([b,a]);
    return apply(b,a);
  }
  function get(id){
    if(!items.has(id))throw Error('找不到建设对象');
    return items.get(id);
  }
  return {
    watch(fn){listener=fn},
    get canUndo(){return !!undo.length},get canRedo(){return !!redo.length},
    values:()=>items.values(),
    get, inChunk:key=>Array.from(chunks.get(key)??[],get),
    snapshot:()=>({next,items:Array.from(items.values()).sort((a,b)=>a.id-b.id)}),
    add(kind,x,y,turn=0){
      if(!validId(next+1))throw Error('建设编号已用尽');
      const p=record(next,kind,normalize(x),y,turn);
      next++;
      return edit(null,p);
    },
    move(id,x,y,turn){
      const p=get(id);
      return edit(p,record(id,p.kind,normalize(x),y,turn??p.turn));
    },
    rotate(id,steps=1){
      const p=get(id);
      if(!Number.isSafeInteger(steps))throw Error('旋转步数无效');
      return edit(p,record(id,p.kind,p.x,p.y,(p.turn+steps%6+6)%6));
    },
    remove:id=>edit(get(id),null),
    undo:()=>replay(undo,redo),redo:()=>replay(redo,undo)
  };
}
if(typeof module!=='undefined')module.exports=atlasBuild;