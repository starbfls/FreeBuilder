(async()=>{
  const check=(v,m)=>{if(!v)throw Error(m)};
  for(let n=0;n<300&&(document.body.inert||!localStorage.getItem('landscape-current-v2'));n++)
    await new Promise(resolve=>setTimeout(resolve,50));
  check(!document.body.inert&&localStorage.getItem('landscape-current-v2'),'startup '+$('sync').textContent);
  const data=Array.from({length:14999},(_,j)=>tile(j%150,Math.floor(j/150),'grass'));
  await shared.importWorld(data,'后台保存');
  check(items.length===14999,'create '+$('sync').textContent);
  const id=localStorage.getItem('landscape-current-v2');
  commit(items.slice(0,-1));
  const first=shared.flush();
  commit(items.concat(tile(200,100,'grass'),tile(201,100,'meadow')));
  const snapshot=JSON.stringify(items);
  await first;
  await shared.importWorld([tile(0,0,'grass')],'下一世界');
  const response=await fetch('/api/worlds',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id,op:'get'})});
  const row=await response.json();
  check(items.length===1&&row.count===15000&&JSON.stringify(row.items)===snapshot,'save during switch');
  check(workerMessages>=3,'missing worker writes');
  return {workerMessages,revision:row.revision,count:row.count};
})()