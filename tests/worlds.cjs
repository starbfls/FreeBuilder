const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const createServer=require('../server.cjs');
const command=require('../editor/world-command.js');
async function test(){
  const dir=fs.mkdtempSync(path.resolve('.local','world-api-'));
  const items=[{type:'grass',q:0,r:0,x:0,z:0,rot:0}];
  const old=path.join(dir,'world.json');
  fs.writeFileSync(old,JSON.stringify(items));
  const port=45000+Math.floor(Math.random()*10000),origin='http://127.0.0.1:'+port;
  const server=createServer(dir,origin);
  await new Promise((ok,fail)=>server.on('error',fail).listen(port,'127.0.0.1',ok));
  try{
    async function call(op,body={},status=200){
      const res=await fetch(origin+'/api/worlds',{method:'POST',headers:{origin,'Content-Type':'application/json'},
        body:JSON.stringify({id:'first',op,...body})});
      assert.equal(res.status,status,op);
      if(status===200)return res.json();
    }
    assert.deepEqual(await call('legacy'),items);
    const first=await call('create',{name:'世界1',items});
    await call('create',{id:'other',name:'世界2',items:[]});
    await call('save',{revision:first.revision,items:[]});
    await call('save',{revision:first.revision,items},409);
    assert.deepEqual((await call('get')).items,[]);
    assert.equal((await call('list')).length,2);
    await call('trash',{id:'other',revision:1});
    await call('trash',{revision:2},422);
    await call('trash',{id:'other',revision:2});
    const full=Array.from({length:15000},(_,n)=>({...items[0],q:n%150,r:Math.floor(n/150)}));
    const big=await call('create',{id:'big',name:'容量测试',items:full});
    await call('save',{id:'big',revision:big.revision,items:full.concat(items)},400);
    assert.deepEqual((await call('get',{id:'big'})).items,full);
    assert.equal(fs.readFileSync(old,'utf8'),JSON.stringify(items));
  }finally{server.close()}
  const data=new Map(),db={get:k=>data.get(k),keys:p=>[...data.keys()].filter(k=>k.startsWith(p)),
    put:(k,v)=>data.set(k,v),remove:k=>data.delete(k)};
  let now=Date.now(),revision=0;
  async function step(op){
    const row=await command(db,{op,revision,id:'first',name:'世界1',items},now);
    revision=row.revision;return row;
  }
  await step('create');await step('snapshot');
  for(let n=0;n<12;n++){now+=900000;await step('save')}
  const slots=await step('history');
  assert.equal(slots.length,11);assert.equal(slots.filter(s=>s.includes('manual')).length,1);
  console.log('World isolation, conflicts, legacy file and backup retention passed');
}
test().catch(e=>{console.error(e);process.exitCode=1});
