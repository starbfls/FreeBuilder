const assert=require('node:assert/strict');
const {atlasPaths,atlasRoads,atlasRoadMesh}=require('../editor/atlas-roads.js');
const build=require('../editor/atlas-build.js'),core=require('../editor/atlas-core.js');
const vm=require('node:vm'),fs=require('node:fs');
const sandbox={atlasRoads,atlasPaths,module:{}};
for(const name of ['atlas-grid','cultures/index','cultures/transit-index','cultures/vehicle-index','transport-rules','atlas-transport','atlas-lots','atlas-groups']){
  vm.runInNewContext(fs.readFileSync('editor/'+name+'.js','utf8'),sandbox);
}
const w=64,h=48,world={w,h,c:{wrap:true},landform:{form:new Uint8Array(w*h).fill(1)}};
const dry=(x,y)=>'land',flat=(x,y)=>0;
function network(height=flat,medium=dry){
  const hydro={height,channel:()=>null,query:(x,y)=>({type:medium(x,y),x,y,z:height(x,y),axis:{angle:Math.PI/2}}),
    boat:(x,y,{angle})=>['lake','sea'].includes(medium(x,y))?{x,y,z:0,type:medium(x,y),angle}:null,
    bridge:(x,y,{angle})=>medium(x,y)==='river'&&Math.abs(Math.cos(angle))>.8?{banks:[{z:0},{z:0}]}:null};
  const b=build(core,world),l=sandbox.module.exports(world,b,hydro);
  const at=(kind,x,y=12.5,turn=0)=>l.shape({kind,x,y,turn});
  function put(...args){
    const p=at(...args);
    assert.equal(l.check(p),'',args.join(','));
    const record=b.add(p.kind,p.x,p.y,p.turn).after;
    return l.visible(Math.floor(p.y/8)*8*w+Math.floor(p.x/8)*8).find(q=>q.id===record.id);
  }
  return {b,l,at,put,r:l.roads};
}
const road='path-dirt-auto-auto',rail='path-rail-auto-auto';
const {atlasCell}=require('../editor/atlas-grid.js');
assert.deepEqual(atlasCell(12.98,12.96),[13,13.5]); // corner, not rectangular rounding
assert.deepEqual(atlasCell(12.52,13.04),[12.5,12.5]);
for(let turn=0;turn<6;turn++){
  const {b,l,at}=network();
  const p=l.propose({kind:'lostchapel',turn,x:32.47,y:12.44});
  assert.equal(p.cells.length,5);
  assert.equal(l.check(p),'');
  const item=b.add(p.kind,p.x,p.y,turn).after;
  assert.equal(item.x,p.x);assert.equal(item.y,p.y);
  for(const [u,v] of p.cells){
    const x=p.x+u,y=p.y+v;
    const [cx,cy]=atlasCell(x,y);
    assert.ok(Math.hypot(x-cx,y-cy)<1e-8);
    for(const kind of ['hunter-hut','bench',rail])assert.ok(l.check(at(kind,x,y)),kind);
  }
  const adjacent=l.propose({kind:'hunter-hut',x:32.5,y:12.5,turn:0});
  assert.ok(l.check(adjacent));
  b.remove(item.id);
  assert.equal(l.check(adjacent),'');
  b.undo();assert.ok(l.check(adjacent));
}
{
  const {l,at,put}=network();
  const a=put('hunter-hut',12.23,12.41);
  assert.equal(a.x,12.5);assert.equal(a.y,12.5);
  assert.equal(l.check(at('hunter-hut',13,13.5)),'');
  const prop=at('sulantern',14.15,12.27);
  assert.equal(prop.x,14.15);assert.equal(prop.y,12.27);
  const two=put('arcade',0,12.5);
  assert.equal(two.x,0);assert.ok(l.check(at(rail,63.5)));assert.ok(l.check(at(rail,.5)));
  assert.equal(l.check(at(rail,1.5)),'');
}
assert.equal(atlasPaths.size,13*9*4);
// Paving is derived from occupancy, never persisted or left under a moved house.
{
  const {put,l,b}=network();
  const house=put('arcade',0);
  const count=()=>l.paving.pixels.filter(x=>x===255).length;
  assert.equal(count(),2);
  b.remove(house.id);assert.equal(count(),0);
  b.undo();assert.equal(count(),2);
  b.redo();assert.equal(count(),0);
  put('bench',12.23);assert.equal(count(),0);
}
for(const road of atlasPaths.values()){
  if(road.form!=='auto'||road.style!=='auto')continue;
  for(const style of ['land','wood','steel','stone','crossing']){
    for(const bend of [false,{control:.34},{control:.57}]){
      const {vertices,ends}=atlasRoadMesh(road,style,bend);
      assert.ok(vertices.every(Number.isFinite),road.surface+' '+style);
      assert.equal(ends[2]*13,vertices.length);
      assert.ok(ends[0]>0&&ends.every(n=>n%3===0));
    }
  }
}
{
  const {put,r}=network(flat,x=>Math.abs(x-11)<.06?'river':'land');
  const a=put(rail,10.5),b=put(rail,11.5);
  for(const p of [a,b]){
    const approach=r.segments(p).find(s=>s.style==='steel');
    assert.ok(approach&&approach.rise>.05);
  }
}
// Both tracks and streets must meet at one point for every rotated curve.
for(const surface of ['rail','stone','asphalt','tram','dirt']){
  for(const form of ['bend','tight'])for(let turn=0;turn<6;turn++){
    const {at,r}=network();
    const [a,b]=r.segments(at('path-'+surface+'-'+form+'-auto',10.5,12.5,turn));
    const joint=s=>{
      assert.equal(s.bend.control,form==='tight'?.57:.34);
      const [x,y]=s.line.at(-1),u=Math.cos(s.angle),v=Math.sin(s.angle);
      return [u*x-v*y,v*x+u*y];
    };
    const [x,y]=joint(a),[u,v]=joint(b);
    assert.ok(Math.hypot(x-u,y-v)<1e-8);
  }
}
{
  const {put,b,r}=network();
  const p=put(rail,10.5);put(rail,9.5);put(rail,11,13.5);
  assert.ok(r.segments(p).every(s=>s.bend?.control===.34));
  b.undo();assert.ok(r.segments(p).every(s=>!s.bend));
  b.redo();assert.ok(r.segments(p).every(s=>s.bend));
}
for(const [kind,item] of atlasPaths){
  if(item.surface==='ledge'&&['fork','tee','cross','circle'].includes(item.form)){
    const {at,l}=network();assert.match(l.check(at(kind,10.5)),/栈道/);continue;
  }
  const {put,r}=network(),p=put(kind,10.5);
  assert.ok(r.segments(p).length,kind);
}
for(const [a,b] of [[road,rail],[rail,road]]){
  const {put,r,l,at}=network();
  put(a,10.5);put(a,11.5);put(a,12.5);
  const cross=put(b,11.5);
  for(const rail of [true,false])assert.ok(r.segments(r.get(11.5,12.5,rail)).every(s=>s.style==='crossing'));
  assert.ok(!r.segments(cross).some(t=>Math.abs(Math.sin(t.angle))<.01));
  assert.ok(l.check(at(b,11.5)));
  assert.ok(l.check(at(a,12,13.5)));
}
{
  const {put,r,b}=network();
  const a=put(road,63.5),q=put(road,.5);
  put(road,0,13.5);
  assert.equal(r.ports(a).length,2);
  assert.ok(r.ports(a).includes(0)&&r.ports(q).includes(3));
  assert.equal(r.segments(a).some(s=>s.length===.5),true);
  b.remove(q.id);b.undo();assert.ok(r.ports(a).includes(0));
}
{
  const {put,r,b}=network(x=>x<9||x>14?.6:0);
  put(road,8.5);
  const middle=put(road,11.5);
  for(const x of [9.5,10.5,12.5,13.5,14.5])put(road,x);
  assert.ok(r.segments(middle).every(s=>s.style==='stone'&&s.z===.6));
  assert.ok(r.segments(middle).every(s=>s.pier>.3));
  b.undo();assert.ok(r.segments(middle).every(s=>s.style==='land'));
}
for(const style of ['stone','wood','steel']){
  const {at,l,put,r}=network(flat,x=>Math.abs(x-10.5)<.2?'river':'land');
  const deck=put('path-stone-auto-'+style,10.5);
  assert.ok(r.segments(deck).every(s=>s.style===style));
  assert.ok(l.check(at(rail,10.5)));
  assert.ok(l.check(at('path-stone-fork-auto',10.5)));
}
for(let turn=0;turn<6;turn++){
  const {put,r,at,l}=network();
  const station=put('summitterminus',20.5,12.5,turn);
  const [entry,closed]=station.ends;
  const track=put(rail,entry.x,entry.y);
  assert.ok(r.ports(track).includes(turn));
  assert.ok(l.check(at('path-rail-straight-auto',closed.x,closed.y,turn)));
}
{
  const {put,l,at}=network(flat,x=>Math.abs(x-12.5)<.25?'river':'land');
  const arch=put('moonbridge',12.5);
  for(const end of arch.ends)put(road,end.x,end.y);
  assert.ok(l.check(at('towerbridge',17.5)));
}
{
  const {at,put,l,r,b}=network(x=>x>=10&&x<13?.7:0);
  world.landform.form.fill(3,w*12+10,w*12+13);
  assert.match(l.check(at('path-rail-bend-auto',11.5)),/直线/);
  const a=put(rail,10.5),mid=put(rail,11.5),c=put(rail,12.5);
  assert.equal(mid.tunnel,'bore');assert.deepEqual(r.segments(mid).map(s=>s.style.slice(0,5)),['ridge']);
  for(const p of [a,c]){
    assert.equal(r.segments(p)[0].style,'portal');
    assert.match(r.segments(p)[1].style,/^ridgeRock/);
  }
  b.remove(mid.id);assert.equal(r.segments(a).length,3);
  b.undo();assert.equal(r.segments(a).length,2);
  assert.equal(network().at(rail,11.5).tunnel,'cut');
  world.landform.form.fill(1);
}
{
  const {put,r,at,l}=network((x,y)=>Math.max(0,13-y)*.5);
  const k='path-ledge-auto-auto',a=put(k,10.5),b=put(k,11.5);
  const s=r.segments(a)[0];
  assert.ok(s.oy>0&&s.style==='trestle');
  assert.equal(s.oy,r.segments(b)[0].oy);
  put(k,9.5);assert.match(l.check(at(k,11,13.5)),/分岔/);
}
for(const icon of require('../editor/transport-rules.js').railVehicles){
  const {at,put,l,b}=network();
  const kind=icon.toLowerCase();
  assert.ok(l.check(at(kind,10.5)));
  const railItem=put(rail,10.5);put(rail,9.5);put(rail,11,13.5);
  const car=put(kind,10.5);
  assert.equal(car.bars.length,2);
  assert.ok(l.check(at('passengercoach',10.5)));
  assert.ok(l.check(at('northstation',10.5)));
  assert.throws(()=>b.remove(railItem.id),/车辆/);
  const state=b.snapshot();
  assert.throws(()=>b.removeMany([railItem.id]),/车辆/);
  assert.deepEqual(b.snapshot(),state);
  b.removeMany([railItem.id,car.id]);
  assert.equal(l.inCell(10.5,12.5).length,0);
  b.undo();assert.deepEqual(b.snapshot(),state);
  assert.throws(()=>b.remove(railItem.id),/车辆/);
  assert.ok(l.check(at(rail,11.5)),'no branch under train');
  b.remove(car.id);assert.equal(l.check(at(rail,11.5)),'');
}
for(const type of ['stone','asphalt','board','cobble','dirt','tram','snow','suPath']){
  const {put,l,at}=network();
  put('path-'+type.toLowerCase()+'-auto-auto',10.5);
  assert.equal(l.check(at('carriage',10.5)),'');
}
for(const icon of require('../editor/transport-rules.js').vesselIds){
  const {put,l,at}=network(flat,()=> 'sea');
  put(icon.toLowerCase(),10.5);
  assert.ok(l.check(at('rowboat',10.5)));
}
for(const station of require('../editor/transport-rules.js').railStations){
  for(let turn=0;turn<6;turn++){
    const {at,l,b,put}=network();
    const p=at(station.toLowerCase(),10.5,12.5,turn);
    for(const [u,v] of p.cells)put(rail,p.x+u,p.y+v,turn);
    const old=b.snapshot().items;
    put(p.kind,p.x,p.y,p.turn);
    assert.equal(b.snapshot().items.length,1);
    b.undo();assert.deepEqual(b.snapshot().items,old);
    b.redo();assert.equal(b.snapshot().items.length,1);
  }
}
for(const kind of vm.runInNewContext('Array.from(atlasGroups.keys())',sandbox)){
  for(let turn=0;turn<6;turn++){
    const {l,b}=network();
    const preview=vm.runInNewContext('atlasGroupPreview',sandbox)(l,{kind,x:30.5,y:12.5,turn});
    assert.equal(preview.error,'',kind);
    b.addGroup(preview.members);
    assert.equal(b.snapshot().items.length,3);
    const first=b.snapshot().items[0];
    b.rename(first.id,'城镇');
    const town=l.settlement(l.shape(b.snapshot().items[1]));
    assert.equal(town.count,3);assert.equal(town.anchor.name,'城镇');
    b.undo();b.undo();assert.equal(b.snapshot().items.length,0);
  }
}
console.log('atlas roads, vehicles, vessels, stations and groups passed');