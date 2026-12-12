// The file:// editor remains independent, including its legacy browser saves.
function sharedWorld(){
  const url='/api/world';
  const note=$('sync');
  let revision, pending, saving=false, blocked=false;
  function show(message,warn=false){
    note.textContent=message;
    note.classList.toggle('warn',warn);
  }
  async function load(){
    const response=await fetch(url,{cache:'no-store'});
    if(!response.ok)throw Error('load');
    const data=await response.json();
    if(typeof data.revision!=='string')throw Error('revision');
    if(data.items!==null){
      data.items=upgradeMap(data.items);
      if(!valid(data.items))throw Error('invalid');
    }
    return data;
  }
  async function flush(){
    if(saving||blocked||!pending)return;
    saving=true;
    show('共享存档写入中…');
    try{
      while(pending){
        const snapshot=pending;
        const response=await fetch(url,{method:'PUT',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({revision,items:snapshot})});
        if(response.status===409){
          blocked=true;
          show('其他窗口已更新地图。当前更改未保存，请先导出，再刷新。',true);
          return;
        }
        if(!response.ok)throw Error('save');
        revision=(await response.json()).revision;
        if(pending===snapshot)pending=null;
      }
      show('已保存到共享地图');
    }catch{
      show('共享保存失败，正在重试。关闭前请导出。',true);
      setTimeout(flush,4000);
    }finally{saving=false}
  }
  function save(data){pending=data;flush()}
  async function sync(){
    if(!revision||saving||pending||blocked||drag||tool||selected!==null)return;
    const previous=revision;
    try{
      const data=await load();
      if(previous!==revision||saving||pending||drag||tool||selected!==null)return;
      if(data.revision!==revision&&data.items!==null){
        revision=data.revision;
        items=data.items;
        past.length=future.length=0;
        refresh(false);
        home();
        show('已同步其他窗口的地图');
      }else show('共享地图已连接');
    }catch{show('无法读取共享地图，请检查本地服务',true)}
  }
  async function start(){
    document.body.inert=true;
    show('正在读取共享地图…');
    try{
      const data=await load();
      revision=data.revision;
      if(data.items!==null)items=data.items;
      refresh(data.items===null);
      home();
      if(data.items!==null)show('已读取共享地图');
      window.addEventListener('focus',sync);
      window.addEventListener('beforeunload',e=>{
        if(pending){e.preventDefault();e.returnValue=''}
      });
    }catch{
      blocked=true;
      refresh(false);
      home();
      show('共享地图读取失败，已禁止写入。检查服务和存档后刷新。',true);
    }finally{document.body.inert=false}
  }
  return {start,save};
}
