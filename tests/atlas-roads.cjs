const assert=require('node:assert/strict');
const {atlasPaths,atlasRoads}=require('../editor/atlas-roads.js');
const build=require('../editor/atlas-build.js'),core=require('../editor/atlas-core.js');
const makeLots=require('../editor/atlas-lots.js');
const vm=require('node:vm'),fs=require('node:fs');
const sandbox={atlasRoads,atlasPaths,module:{}};
for(const name of ['cultures/index','cultures/transit-index','atlas-lots']){
  vm.runInNewContext(fs.readFileSync('editor/'+name+'.js','utf8'),sandbox);
}
const w=64,h=48,world={w,h,c:{wrap:true},landform:{form:new Uint8Array(w*h).fill(1)}};
const dry=(x,y)=>'land',flat=(x,y)=>0;
function network(height=flat,medium=dry){
  const hydro={height,channel:()=>null,query:(x,y)=>({type:medium(x,y),x,y,z:height(x,y),axis:{angle:Math.PI/2}}),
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
assert.equal(atlasPaths.size,13*9*4);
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
console.log('atlas roads passed');