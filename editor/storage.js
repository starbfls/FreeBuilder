function sharedWorld(remote){
  const button=$('worlds'),dialog=$('worldDialog'),note=$('sync');
  const msg=(s,w=false)=>{note.textContent=s;note.classList.toggle('warn',w)};
  const last='landscape-current-v2';
  let database,current,pending,writing,timer,deadline,backupTimer,blocked=false,busy=false;
  function request(r){
    return new Promise((resolve,reject)=>{
      r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
    });
  }
  // One pending HTTP write at a time. IndexedDB already uses structured clone.
  let encoder;
  async function encode(body){
    if(!(body.items?.length>=2000)||!window.Worker)return JSON.stringify(body);
    try{
      encoder??=new Worker('editor/save-worker.js');
      return await new Promise((resolve,reject)=>{
        encoder.onmessage=e=>resolve(e.data);
        encoder.onerror=reject;
        encoder.postMessage(body);
      });
    }catch{encoder?.terminate();encoder=null;return JSON.stringify(body)}
  }
  async function call(op,params={}){
    const body={op,id:current?.id||'first',revision:current?.revision,...params};
    if(remote){
      const response=await fetch('/api/worlds',{method:'POST',headers:{'Content-Type':'application/json'},body:await encode(body)});
      if(!response.ok)throw Object.assign(Error(),{status:response.status});
      return response.json();
    }
    const tx=database.transaction('records','readwrite'),store=tx.objectStore('records');
    const done=new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error)});
    const db={
      get:k=>request(store.get(k)),put:(k,v)=>request(store.put(v,k)),remove:k=>request(store.delete(k)),
      keys:p=>request(store.getAllKeys(IDBKeyRange.bound(p,p+'\uffff')))
    };
    try{
      const data=await worldCommand(db,body);await done;return data;
    }catch(e){try{tx.abort()}catch{}await done.catch(()=>{});throw e}
  }
  function remember(){
    if(loadingWorld||!current||blocked)return;
    try{
      localStorage.setItem(last,current.id);
      localStorage.setItem(last+current.id,JSON.stringify(view()));
    }catch{}
  }
  function view(){return [...focus.toArray(),yaw,pitch,span]}
  function checked(data,prepared={}){
    const result=upgradeMap(data);
    if(!valid(result,prepared))throw Error('地图数据无效，未覆盖原存档');
    return result;
  }
  function update(info){
    current=info;
    button.textContent=info.name+' ▾';
    clearTimeout(backupTimer);
    if(info.dirty&&!blocked)backupTimer=setTimeout(()=>run(async()=>{
      await flush();
      if(current.dirty)update(await call('checkpoint'));
    }),Math.max(1000,info.checkpoint+900000-Date.now()));
  }
  async function enter(row,prepared){
    if(!row||row.trash)throw Error('世界已移入回收站，请刷新切换。');
    const ready=prepared||{},next=prepared?row.items:checked(row.items,ready),plan=ready.plan;
    const {items:data,...info}=row;
    let pose=row.view;
    try{pose=JSON.parse(localStorage.getItem(last+row.id))||pose}catch{}
    const posed=Array.isArray(pose)&&pose.length===6&&pose.every(Number.isFinite)&&pose[5]>0;
    const inert=document.body.inert,oldView=view(),oldItems=items;
    const progress=(count,total,far=false)=>{
      const text='正在打开 '+row.name+' · '+(far?'合并全景':'构建场景')+' '+count+' / '+total;
      msg(text);
      if(dialog.open)$('worldNotice').textContent=text;
    };
    document.body.inert=true;loadingWorld=true;
    try{
      drag=null;pendingMove=null;choose(null);
      if(posed){focus.fromArray(pose);[yaw,pitch,span]=pose.slice(3)}
      else{focus.set(0,0,0);span=30}
      progress(0,next.length);
      if(next.length>100)await new Promise(resolve=>setTimeout(resolve,24));
      items=next;
      await runtime.load(next,plan,progress,posed);

      past.length=future.length=0;
      refresh(false,plan,true);
      loadingWorld=false;draw();
      blocked=false;update(info);remember();
      msg(remote?'已读取共享世界':'已读取本地世界');
      dialog.close();
    }catch(error){
      items=oldItems;focus.fromArray(oldView);[yaw,pitch,span]=oldView.slice(3);
      loadingWorld=false;refresh(false);
      throw error;
    }finally{loadingWorld=false;document.body.inert=inert}
  }
  function failure(e){
    console.error(e);
    if(e.status===422){msg('请至少保留一个世界。',true)}
    else if(e.status===409){
      blocked=true;clearTimeout(backupTimer);
      msg('此世界已在其他窗口更新，请先导出当前地图再刷新。',true);
    }else msg(e.message||'存档操作失败，请检查可用空间或本机服务并先导出。',true);
    if(dialog.open)$('worldNotice').textContent=note.textContent;
  }
  function attempt(){flush().catch(()=>{})}
  function save(data){
    if(!current||protectSave)return;
    pending=data;
    if(blocked)return;
    msg('等待保存…');
    clearTimeout(timer);timer=setTimeout(attempt,2000);
    deadline??=setTimeout(attempt,15000);
  }
  async function flush(){
    if(blocked)throw Object.assign(Error(),{status:409});
    if(writing){await writing;return flush()}
    if(!pending)return;
    clearTimeout(timer);clearTimeout(deadline);deadline=null;
    const data=pending;pending=null;
    msg('正在保存…');
    writing=call('save',{items:data,tiles:data.filter(isTile).length,view:view()}).then(info=>{
      update(info);remember();msg(pending?'等待保存…':'已保存 · '+current.name);
    }).catch(e=>{
      pending??=data;failure(e);
      if(!blocked){clearTimeout(timer);timer=setTimeout(attempt,4000)}
      throw e;
    }).finally(()=>writing=null);
    await writing;
  }
  async function run(fn){
    if(busy||!current)return;
    busy=true;
    const modal=dialog.open;
    if(modal)dialog.inert=true;
    else document.body.inert=true;
    try{await fn()}catch(e){failure(e)}
    finally{busy=false;document.body.inert=false;dialog.inert=false}
  }
  function thumbnail(){
    const c=document.createElement('canvas');c.width=288;c.height=162;
    const ctx=c.getContext('2d'),scale=Math.min(c.width/canvas.width,c.height/canvas.height);
    draw();
    ctx.fillStyle='#eeeedd';ctx.fillRect(0,0,c.width,c.height);
    ctx.drawImage(canvas,(288-canvas.width*scale)/2,(162-canvas.height*scale)/2,canvas.width*scale,canvas.height*scale);
    return c.toDataURL('image/webp',.78);
  }
  async function create(data,name,pose){
    const ready={},next=checked(data,ready);
    await flush();remember();
    const info=await call('create',{id:crypto.randomUUID(),name,items:next,view:pose,tiles:next.filter(isTile).length});
    await enter({...info,items:next},ready);
  }
  function el(tag,text,parent){
    const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;
  }
  function action(parent,label,fn){
    const b=el('button',label,parent);b.onclick=()=>run(fn);return b;
  }
  function panel(title){
    $('worldNotice').textContent='';$('worldTitle').textContent=title;
    const list=$('worldList');list.replaceChildren();return list;
  }
  function ask(value){return prompt('世界名称（最多 60 字）',value)?.trim().slice(0,60)}
  async function history(row){
    const slots=await call('history',{id:row.id,revision:row.revision});
    const list=panel(row.name+' · 历史备份');
    for(const slot of slots){
      const [stamp,kind]=slot.split('_'),card=el('article','',list);
      el('strong',kind==='auto'?'自动备份':'手动快照',card);
      el('div',new Date(+stamp).toLocaleString(),card);
      action(card,'恢复为新世界',async()=>{
        const name=ask(row.name+' · 恢复');
        if(!name)return;
        const copy=await call('read',{id:row.id,revision:row.revision,slot});
        await create(copy.items,name,copy.view);
      });
    }
  }
  async function listWorlds(trash=false){
    const rows=await call('list'),list=panel(trash?'回收站':'我的世界');
    for(const row of rows.filter(r=>r.trash===trash)){
      const here=row.id===current.id,card=el('article','',list);
      if(row.preview){const img=el('img','',card);img.src=row.preview;img.alt=''}
      el('strong',row.name+(here?' · 当前':''),card);
      el('div',row.tiles+' 地块 · '+row.count+' / '+WORLD_LIMIT+' 项',card);
      el('div',new Date(row.updated).toLocaleString(),card);
      const ref={id:row.id,revision:row.revision};
      if(!trash){
        if(!here)action(card,'进入',async()=>{await flush();remember();await enter(await call('get',ref))});
        action(card,'复制',async()=>{
          const name=ask(row.name+' · 副本');if(!name)return;
          const source=await call('get',ref);await create(source.items,name,source.view);
        });
        action(card,'改名',async()=>{
          const name=ask(row.name);if(!name)return;
          const info=await call('rename',{...ref,name});if(here)update(info);
          await listWorlds();
        });
        action(card,'历史',()=>history(row));
      }
      if(!here)action(card,trash?'还原':'移入回收站',async()=>{
        if(!trash&&!confirm('将「'+row.name+'」移入回收站？'))return;
        await call('trash',ref);await listWorlds(trash);
      });
    }
    if(!list.children.length)el('div','暂无世界',list);
  }
  async function open(){
    await flush();remember();
    update(await call('view',{view:view(),preview:thumbnail()}));
    await listWorlds();dialog.showModal();
  }
  async function start(){
    document.body.inert=true;button.disabled=true;
    try{
      if(!remote){
        const open=indexedDB.open('landscape-worlds-v2',1);
        open.onupgradeneeded=()=>open.result.createObjectStore('records');
        database=await request(open);
      }
      let id='first';try{id=localStorage.getItem(last)||id}catch{}
      let row=await call('get',{id});
      if(!row||row.trash){
        const existing=(await call('list')).find(r=>!r.trash);
        if(existing)row=await call('get',{id:existing.id});
        else{
          const legacy=remote?await call('legacy'):JSON.parse(localStorage.getItem(key));
          const data=legacy===null?items:checked(legacy);
          try{await call('create',{id:'first',name:'世界1',items:data,tiles:data.filter(isTile).length})}
          catch(e){if(e.status!==409)throw e}
          row=await call('get',{id:'first'});
        }
      }
      await enter(row);button.disabled=false;
      window.addEventListener('focus',async()=>{
        if(busy||blocked||pending||writing||drag||tool||selected!==null||dialog.open)return;
        const before=current;
        try{
          const fresh=await call('get');
          if(before!==current||busy||pending||writing||drag||tool||selected!==null||dialog.open)return;
          if(fresh.revision!==current.revision)await run(()=>enter(fresh));
        }catch(e){failure(e)}
      });
    }catch(e){blocked=true;refresh(false);home();msg('读取失败，已禁止写入。请检查存档或本机服务后刷新。',true)}
    finally{document.body.inert=false}
  }
  button.onclick=()=>run(open);
  $('worldBack').onclick=()=>run(()=>listWorlds());
  $('worldTrash').onclick=()=>run(()=>listWorlds(true));
  $('worldSnapshot').onclick=()=>run(async()=>{update(await call('snapshot'));await history(current)});
  $('worldClose').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  const presets=[['空白世界',()=>[]],['初始布局',initialWorld],['湖畔',lakeside],['雾都街区',londonDistrict],
    ['金银岛',treasureDistrict],['荆棘誓约',briarDistrict],['墨染姑苏',gusuDistrict],['遗忘之地',forgottenDistrict],
    ['雪松隘口',snowPassDistrict],['雪境颂歌',alpineDistrict],['林间牧歌',pastoralDistrict],['青岚高原',plateauDistrict],['永寂雪脊',snowSpineDistrict],['雪岭至林谷',passChainDistrict],
    ['潮隐之岛',shioCity],['神隐之森',shioForest],['汐见渔港',shioPort],['丰饶之岸',nileCity],['流沙王陵',nileRuins],['完整河谷',nileValley],['潟湖之门',veniceWest],['圣马可之梦',veniceEast],['完整威尼斯',veniceAll],['金塔水都',siamCity],['雨林古境',siamWild],['完整暹罗花境',siamAll]];
  for(const [name] of presets)el('option',name,$('worldPreset'));
  $('worldNew').onclick=()=>run(async()=>{
    const names=(await call('list')).map(r=>r.name);
    let n=1;while(names.includes('世界'+n))n++;
    const name=ask('世界'+n);if(name)await create(presets[$('worldPreset').selectedIndex][1](),name);
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden){remember();attempt()}});
  window.addEventListener('pagehide',()=>{remember();attempt()});
  window.addEventListener('beforeunload',e=>{
    if(pending||writing){attempt();e.preventDefault();e.returnValue=''}
  });
  return {start,save,flush,importWorld:(data,name)=>run(()=>create(data,name.slice(0,60)||'导入世界')),
    manual:()=>run(async()=>{await flush();remember();msg('已保存 · '+current.name)})};
}
