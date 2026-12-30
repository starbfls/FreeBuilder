const assert=require('node:assert/strict');
const core=require('../editor/atlas-core.js');
const hydro=require('../editor/atlas-hydro.js');
const store=require('../editor/atlas-store.js')(core);
for(const rain of ['wet','dry']){
  const world=core.generate({size:6,name:'water',seed:'486173',type:'continents',ratio:'60',terrain:'mountains',rain,climate:'global',wrap:true});
  const snapshot=store.pack(world);
  const {w,h,water:{kind,channels,to},elevation}=world;
  const water=hydro(world),{axis}=water;
  const counts={sea:0,lake:0,falls:0,wide:0,boats:0,bridges:0,piers:0};
  let widest=0;
  for(const i of channels){
    const j=to[i],x=axis.x(i),y=axis.y(i);
    const q=water.query(x,y);
    assert.ok(q&&q.type!=='land',i);
    const target=water.query(axis.x(j),axis.y(j));
    assert.ok(target&&target.type!=='land','edge '+i);
    if(elevation[j]<=0)counts.sea++;
    if(kind[j]===2)counts.lake++;
    if(q.type==='falls'){
      counts.falls++;
      assert.equal(water.boat(x,y),null);
      assert.equal(water.bridge(x,y),null);
    }
    if(q.type!=='river')continue;
    widest=Math.max(widest,q.width);
    if(q.width>=1)counts.wide++;
    if(q.width<.32||counts.bridges>6&&counts.piers>2&&counts.boats>10)continue;
    const boat=water.boat(x,y);
    if(boat){
      counts.boats++;
      assert.equal(water.boat(x,y,{blocked:()=>true}),null);
      assert.ok(Math.abs(water.boat(x,y,{reverse:true}).angle-boat.angle-Math.PI)<1e-6);
    }
    const bridge=water.bridge(x,y);
    if(!bridge)continue;
    counts.bridges++;
    assert.equal(water.bridge(x,y,{angle:q.axis.angle}),null);
    assert.equal(water.bridge(x,y,{blocked:()=>true}),null);
    for(const end of bridge.banks)assert.equal(end.type,'land');
    const start=bridge.banks[0];
    const pier=water.waterfront(start.x,start.y,{angle:bridge.angle});
    if(pier){
      counts.piers++;
      assert.equal(pier.base.type,'land');assert.notEqual(pier.tip.type,'land');
      assert.equal(water.waterfront(start.x,start.y,{blocked:()=>true}),null);
    }
  }
  for(let n=0;n<channels.length;n+=61){
    const i=channels[n],x=axis.x(i),y=axis.y(i),p=water.query(x,y);
    const frame={x:0,y:0,sx:120,sy:76.2};
    const q=water.pick(frame,x*120,y*76.2-p.z*120*.68);
    assert.ok(q&&Math.abs(q.y*76.2-q.z*120*.68-(y*76.2-p.z*120*.68))<.001);
  }
  for(const k of Object.keys(counts))if(k!=='wide'||rain==='wet')assert.ok(counts[k],k);
  assert.ok(widest<3);
  for(const type of ['sea','lake']){
    let ok=false;
    for(let i=0;i<w*h;i++){
      if(type==='sea'?elevation[i]>0:kind[i]!==2)continue;
      const x=i%w+.5+((i/w|0)&1)*.5,y=(i/w|0)+.5;
      const q=water.boat(x,y,{angle:1.3});
      if(q?.type!==type)continue;
      assert.equal(q.angle,1.3);ok=true;break;
    }
    assert.ok(ok,type);
  }
  for(let y=.5;y<h;y+=2)assert.equal(water.query(-.125,y).type,water.query(w-.125,y).type);
  assert.deepEqual(store.pack(world),snapshot);
  console.log(rain,counts,widest);
}

