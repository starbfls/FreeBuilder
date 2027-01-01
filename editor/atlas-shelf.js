// Each slot contains an ordinary .atlas snapshot. List metadata separately.
function atlasShelf(openSlot,onDelete){
  let db;
  function connect(){
    return db??=new Promise((resolve,reject)=>{
      const r=indexedDB.open('landscape-atlas',1);
      r.onupgradeneeded=()=>{for(const key of ['index','files'])r.result.createObjectStore(key)};
      r.onsuccess=()=>resolve(r.result);
      r.onerror=()=>reject(r.error);
    });
  }
  async function access(fn,write=false){
    const t=(await connect()).transaction(['index','files'],write?'readwrite':'readonly');
    const req=fn(t.objectStore('index'),t.objectStore('files'));
    return new Promise((ok,fail)=>{
      t.oncomplete=()=>ok(req?.result);
      t.onabort=()=>fail(t.error);
    });
  }
  const dialog=document.createElement('dialog');
  dialog.innerHTML='<div class="modalTitle">我的世界<button aria-label="关闭">×</button></div><div class="slots"></div><footer><button>导入 .atlas</button></footer>';
  document.body.append(dialog);
  const list=dialog.querySelector('.slots');
  dialog.querySelector('button').onclick=()=>dialog.close();
  dialog.querySelector('footer button').onclick=()=>{dialog.close();$('file').click()};
  function action(label,fn){
    const b=document.createElement('button');b.textContent=label;
    b.onclick=async()=>{b.disabled=true;try{await fn()}catch{list.textContent='无法读取本地存档，请检查浏览器存储权限。'}finally{b.disabled=false}};
    return b;
  }
  async function show(){
    if(!dialog.open)dialog.showModal();
    list.textContent='读取中…';
    try{
      const data=await access(i=>i.getAll());
      list.textContent=data.length?'':'还没有本地存档';
      for(const row of data.sort((a,b)=>b.time-a.time)){
        const line=document.createElement('section'),info=document.createElement('div'),detail=document.createElement('small');
        info.textContent=row.name;
        detail.textContent=new Date(row.time).toLocaleString()+' · '+row.count+' 项建设';
        info.append(detail);
        const file=async()=>new File([await access((i,f)=>f.get(row.id))],row.name+'.atlas');
        line.append(info,action('进入',async()=>{
          const data=await file();dialog.close();openSlot(data,row.id);
        }),action('导出',async()=>{
          const a=document.createElement('a'),data=await file();a.download=data.name;
          a.href=URL.createObjectURL(data);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        }),action('删除',async()=>{
          if(!confirm('删除本机存档「'+row.name+'」？'))return;
          await access((i,f)=>{i.delete(row.id);f.delete(row.id)},true);onDelete?.(row.id);await show();
        }));
        list.append(line);
      }
    }catch{list.textContent='本地存储不可用，仍可使用 .atlas 文件。'}
  }
  $('open').onclick=show;
  return {dialog,show,write:(row,bytes)=>access((i,f)=>{i.put(row,row.id);return f.put(bytes,row.id)},true)};
}

function atlasAutosave(){
  const newId=()=>Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
  let id,timer,dirty=false,revision=0,pending=Promise.resolve(true);
  const status=$('saveState');
  const shelf=atlasShelf((file,key)=>request(file,key),key=>{
    if(id===key){id=newId();status.textContent='本机未保存'}
  });
  function save(){
    clearTimeout(timer);
    if(!world)return Promise.resolve(false);
    const version=++revision;
    status.textContent='保存中…';
    dirty=true;
    pending=(async()=>{
      try{
        const state=construction.snapshot();
        const row={id,name:world.c.name||'未命名地图',time:Date.now(),count:state.items.length};
        await shelf.write(row,store.pack(world,state));
        if(version===revision){dirty=false;status.textContent='已保存 · '+new Date().toTimeString().slice(0,5)}
        return true;
      }catch{
        if(version===revision)status.textContent='保存失败，请导出文件';
        return false;
      }
    })();
    return pending;
  }
  function change(){
    clearTimeout(timer);revision++;dirty=true;status.textContent='待保存';
    timer=setTimeout(save,850);
  }
  const flush=()=>dirty?save():pending;
  $('save').onclick=save;
  $('open').onclick=async()=>{
    if(await flush()||confirm('本地保存失败，继续打开存档列表？请先导出备份。'))shelf.show();
  };
  shelf.dialog.querySelector('footer').append(actionCopy());
  function actionCopy(){
    const b=document.createElement('button');b.textContent='另存副本';
    b.onclick=async()=>{const old=id;id=newId();if(!await save())id=old;await shelf.show()};
    return b;
  }
  $('title').onclick=()=>{
    if(!world||job)return;
    const name=prompt('世界名称',world.c.name)?.trim();
    if(name){world.c.name=name.slice(0,64);restore();change()}
  };
  document.addEventListener('keydown',e=>{
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(!$('save').disabled)save()}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty)save()});
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});
  return {flush,change,get slot(){return id},attach(key){
    clearTimeout(timer);revision++;dirty=false;pending=Promise.resolve(true);
    id=key||newId();status.textContent=key?'已保存':'本机未保存';
    construction.onEdit(change);
  }};
}
