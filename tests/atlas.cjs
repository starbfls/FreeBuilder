// Run from the project root with node tests/atlas.cjs
const assert=require('node:assert/strict');
const core=require('../editor/atlas-core.js');
const {atlasSurfaceFields,atlasSurfaceGrain}=require('../editor/atlas-surface.js');
const store=require('../editor/atlas-store.js')(core);
const defaults={name:'岬与岛',type:'continents',size:2,seed:'486173',water:62,cores:5,islands:36,rough:55,wrap:true};
for(const [type,[water,cores,islands,rough]] of Object.entries(core.types)){
  const c={...defaults,type,water,cores,islands,rough};
  const world=core.generate(c),again=core.generate(c);
  assert.deepEqual(world.field,again.field);
  assert.deepEqual(world.regions,again.regions);
  checkDrainage(world);
  checkFeatures(world);
  assert.deepEqual(world.features,again.features);
  assert.deepEqual(world.ecology,again.ecology);
  assert.deepEqual(store.unpack(store.pack(world).buffer),world);
  assert.equal(world.chunks.reduce((a,b)=>a+b),world.land);
  assert.equal(world.land,world.w*world.h-Math.round(world.w*world.h*water/100));
}
const base=core.generate(defaults);
assert.notDeepEqual(base.field,core.generate({...defaults,seed:'另一片海'}).field);
assert.deepEqual(base.field,core.generate({...defaults,name:'改名'}).field);
for(const [size,[w,h]] of core.sizes.entries()){
  const start=performance.now();
  const world=core.generate({...defaults,size});
  const elapsed=performance.now()-start;
  checkLandforms(world);
  checkFeatures(world);
  checkDrainage(world);
  const map=core.partition(world);
  const chunks=map.visible(0,0,w,h);
  assert.equal(chunks.length,Math.ceil(w/32)*Math.ceil(h/32));
  assert.equal(chunks.reduce((n,c)=>n+c.width*c.height,0),w*h);
  assert.equal(map.get(-1,0).id,map.cols-1);
  assert.equal(map.cell(0,-1),null);
  assert.deepEqual(map.cell(-1,1),map.cell(w-1,1));
  assert.equal(map.get(0,0).row(0).buffer,world.field.buffer);
  assert.equal(map.visible(-4,1,7,5).length,2);
  assert.deepEqual(store.unpack(store.pack(world).buffer),world);
  console.log(w+' × '+h,elapsed.toFixed(1)+' ms',world.continents+' continents',world.land+' land');
}
// Verify wrapping affects actual component IDs and not just the camera.
const field=new Int16Array(64*48).fill(-1);
field.fill(1,128,128+307-2);field[0]=field[63]=1;
for(const wrap of [true,false]){
  const world=core.describe({...defaults,size:0,water:90,wrap},field,'continents');
  assert.equal(world.regions[0]===world.regions[63],wrap);
  assert.equal(core.partition(world).get(-1,0)!==null,wrap);
}
assert.throws(()=>core.generate({...defaults,size:7}));
assert.throws(()=>store.unpack(store.pack(base).buffer.slice(0,-2)));
assert.throws(()=>store.unpack(new ArrayBuffer(16)));
const settings={...defaults,size:3,ratio:'60',age:'mature',terrain:'normal',rain:'normal',climate:'global'};
const standard=core.generate(settings);
function sum(a){return a.reduce((s,x)=>s+x,0)}
const dry=core.generate({...settings,rain:'dry'});
const wet=core.generate({...settings,rain:'wet'});
assert.deepEqual(dry.elevation,wet.elevation);
assert.deepEqual(dry.temperature,wet.temperature);
assert.ok(sum(dry.rainfall)<sum(standard.rainfall)&&sum(standard.rainfall)<sum(wet.rainfall));
const mountains=core.generate({...settings,terrain:'mountains'});
const gentle=core.generate({...settings,terrain:'gentle'});
assert.deepEqual(mountains.field,gentle.field);
assert.ok(sum(mountains.elevation)>sum(gentle.elevation));
assert.equal(standard.land,Math.round(standard.w*standard.h*.4));
const {temperature:t,w,h}=standard;
assert.ok(sum(t.subarray(w*(h/2-5),w*(h/2+5)))>sum(t.subarray(0,w*10)));
assert.ok(sum(core.generate({...settings,climate:'tropical'}).temperature)>
          sum(core.generate({...settings,climate:'polar'}).temperature));
assert.deepEqual(core.resolve({...settings,ratio:'random'}),core.resolve({...settings,ratio:'random'}));
for(const [i,z] of standard.elevation.entries()){
  assert.equal(z>0,standard.field[i]>0);
  assert.equal(z>0,standard.zone[i]>0);
  assert.ok(standard.zone[i]<=11&&standard.rainfall[i]<=8000);
}
// Old snapshots contain only signed coastline scores. Loading must preserve all cells.
const legacy=Buffer.from(JSON.stringify({version:1,format:'landscape-atlas',mode:base.mode,config:base.c}));
const bytes=Buffer.alloc(4+legacy.length+base.field.byteLength);
bytes.writeUInt32LE(legacy.length);legacy.copy(bytes,4);
base.field.forEach((v,i)=>bytes.writeInt16LE(v,4+legacy.length+i*2));
const restored=store.unpack(bytes.buffer);
assert.deepEqual(restored.field,base.field);
assert.deepEqual(restored.elevation,base.elevation);
assert.deepEqual(store.unpack(store.pack(restored).buffer),restored);
// Version two supplied elevations. A load must not apply volcanic uplift twice.
const v2=Buffer.from(JSON.stringify({version:2,format:'landscape-atlas',mode:base.mode,config:base.c}));
const previous=Buffer.alloc(4+v2.length+base.field.length*9);
previous.writeUInt32LE(v2.length);v2.copy(previous,4);
for(let i=0,p=4+v2.length;i<base.field.length;i++,p+=9){
  previous.writeInt16LE(base.field[i],p);previous.writeInt16LE(base.elevation[i],p+2);
  previous.writeInt16LE(base.temperature[i],p+4);previous.writeUInt16LE(base.rainfall[i],p+6);
  previous[p+8]=base.zone[i];
}
const imported=store.unpack(previous.buffer);
assert.deepEqual(imported.elevation,base.elevation);
assert.deepEqual(imported.water,base.water);
assert.deepEqual(store.unpack(store.pack(imported).buffer),imported);
const cold=core.generate({...settings,climate:'polar'});
const grain=atlasSurfaceGrain(486173);
assert.deepEqual(grain,atlasSurfaceGrain(486173));
assert.notDeepEqual(grain,atlasSurfaceGrain(943));
for(const world of [dry,wet,cold,mountains]){
  const fields=atlasSurfaceFields(world);
  assert.equal(fields.length,world.w*world.h*4);
  for(let i=0;i<world.elevation.length;i++){
    const wet=world.elevation[i]<=0||world.water.kind[i]===2;
    assert.equal(fields[i*4],wet?0:255);
    if(wet)assert.equal(fields[i*4+1]+fields[i*4+2]+fields[i*4+3],0);
    if(world===cold)assert.equal(fields[i*4+1],0);
    if(world.ecology.biome[i]===4)assert.equal(fields[i*4+1],255);
  }
}
assert.ok(dry.ecology.counts[6]>0&&dry.ecology.counts[4]>0);
for(const key of ['meanCover','meanCanopy']){
  assert.ok(dry.ecology[key]<standard.ecology[key]&&standard.ecology[key]<wet.ecology[key]);
}
assert.ok(sum(dry.ecology.snow)<sum(wet.ecology.snow));
assert.ok(new Set(standard.ecology.style.filter(Boolean)).size>1);
for(const [climate,allowed] of Object.entries(core.ecology.allowed)){
  const world=core.generate({...settings,size:2,climate,rain:'dry'});
  const map=core.partition(world),{biome,cover,canopy,counts}=world.ecology;
  assert.equal(sum(counts),world.w*world.h);
  for(let i=0;i<biome.length;i++){
    assert.ok(allowed.includes(biome[i]));
    assert.ok(canopy[i]<=cover[i]&&cover[i]<=100);
    if(!world.landform.form[i])assert.equal(biome[i]+cover[i]+canopy[i],0);
    if(climate==='polar')assert.equal(canopy[i],0);
    if(i%11)continue;
    const site=map.cell(i%world.w,Math.floor(i/world.w));
    const {tiles,plants}=map.materials(site.q,site.r);
    assert.equal(tiles.length>0,!!biome[i]);
    if(climate==='boreal'||climate==='polar'){
      assert.ok(![...tiles,...plants].some(id=>/^(eg|sm|jungle|palm|banyan)/.test(id)));
    }
  }
}
for(const id of [3,7,8])assert.equal(cold.features.counts[id],0);
function checkFeatures(world){
  const {kind,counts,preference}=world.features;
  const {form}=world.landform;
  assert.equal(sum(counts),kind.length);
  assert.ok(counts[0]>.95*kind.length);
  assert.ok(counts[3]<=(world.landform.counts[2]+world.landform.counts[3])*.035);
  if(world.continents>1)assert.ok(new Set([...preference].filter(x=>x&&x!==2)).size>1);
  for(let i=0;i<kind.length;i++){
    const f=kind[i];
    if(!f)continue;
    assert.equal(f<6,world.field[i]>0);
    if(f===3)assert.ok(form[i]>=2&&world.rainfall[i]>=790&&world.temperature[i]>=65);
    if(f===5)assert.ok(world.temperature[i]<=12&&form[i]>=2);
    if(f===6)assert.ok(world.temperature[i]<80);
    if(f>=7)assert.ok(world.elevation[i]>=-60&&world.temperature[i]>=204);
  }
}
function checkLandforms(world){
  const {w,h,c,landform:{form,counts},water:{kind}}=world;
  const map=core.partition(world);
  assert.equal(counts.reduce((a,b)=>a+b),w*h);
  let mixed=0;
  for(let i=0;i<form.length;i++){
    const x=i%w,y=(i/w)|0;
    assert.equal(form[i]===0,world.elevation[i]<0||kind[i]===2);
    if(!form[i])continue;
    const site=map.cell(x,y);
    const dry=kind[i]===0||kind[i]===3;
    assert.equal(site.buildable,dry&&form[i]<3);
    assert.equal(map.canPlace(site.q,site.r),site.buildable);
    if(form[i]===3){
      for(const [dq,dr] of [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]]){
        const r=y+dr;
        const neighbour=map.cell(site.q+dq+Math.floor(r/2),r);
        assert.notEqual(neighbour?.form,1,'missing foothill');
      }
    }
    const east=map.cell(x+1,y);
    if(form[i]===1&&site.buildable&&east?.form===2&&east.buildable){
      assert.ok(map.canPlace(site.q,y,[[0,0],[1,0]]));
      mixed++;
    }
  }
  assert.ok(mixed>0);
  if(!c.wrap)assert.equal(map.canPlace(w,0),false);
}
// A high plateau must stay buildable, including at the east-west seam.
const plateau={w:12,h:9,c:{wrap:true},elevation:new Int16Array(108).fill(3300),
  water:{kind:new Uint8Array(108),surface:new Int16Array(108).fill(3300)}};
const heights=plateau.elevation.slice();
core.classify(plateau);
assert.equal(plateau.landform.counts[1],108);
assert.deepEqual(plateau.elevation,heights);
assert.ok(core.partition(plateau).canPlace(11,0,[[0,0],[1,0]]));
plateau.elevation[48]=7800;
core.classify(plateau);
assert.equal(plateau.landform.form[48],3);
assert.equal(plateau.landform.form[59],2);
assert.ok(!core.partition(plateau).canPlace(9,4,[[0,0],[1,0]]));
assert.ok(gentle.landform.counts[3]<standard.landform.counts[3]);
assert.ok(mountains.landform.counts[3]>standard.landform.counts[3]);
checkLandforms(core.generate({...settings,wrap:false}));
function checkDrainage(world){
  const {w,h,c,water,elevation}=world;
  const {to,surface,kind,basin,flow,threshold,fans}=water;
  const count=new Uint8Array(w*h),sumIn=new Float64Array(w*h);
  const channel=i=>kind[i]===1||kind[i]===4||kind[i]===5;
  for(let i=0;i<to.length;i++){
    const j=to[i];
    if(elevation[i]<0){assert.equal(j,-1);continue}
    assert.ok(j>=0&&j!==i&&basin[i]>0);
    const y=Math.floor(i/w),v=Math.floor(j/w);
    let dx=(j%w)-(i%w)+.5*((v&1)-(y&1));
    if(c.wrap)dx-=Math.round(dx/w)*w;
    assert.equal(dx*dx+.75*(v-y)**2,1,'non-adjacent flow');
    assert.ok(surface[i]>=surface[j]&&surface[i]>=elevation[i]);
    if(elevation[j]>0)assert.equal(basin[i],basin[j]);
    if(kind[i]===2)assert.equal(surface[i],surface[j],'lake spill level');
    if(kind[i]===4)assert.ok(surface[i]>surface[j]);
    if(channel(i)){
      assert.ok(flow[i]>=threshold);
      assert.ok(channel(j)||kind[j]===2||elevation[j]<0,'interrupted channel');
    }
    count[j]++;sumIn[j]+=flow[i];
  }
  const queue=new Int32Array(to.length);
  let length=0;
  for(let i=0;i<to.length;i++){
    if(!count[i])queue[length++]=i;
    assert.ok(flow[i]>=sumIn[i]*.99999,'lost tributary runoff');
  }
  for(let k=0;k<length;k++){
    const j=to[queue[k]];
    if(j>=0&&!--count[j])queue[length++]=j;
  }
  assert.equal(length,to.length,'cycle in catchment');
  for(let k=0;k<fans.length;k+=2){
    assert.equal(kind[fans[k]],5);
    assert.ok(fans[k+1]!==to[fans[k]]&&elevation[fans[k+1]]<0);
  }
}
assert.ok(wet.water.channels.length>dry.water.channels.length);
checkDrainage(core.generate({...settings,wrap:false,ratio:'30',rain:'wet'}));
checkDrainage(core.generate({...settings,wrap:true,ratio:'80',rain:'dry'}));
// A closed bowl drains over a single 80 m saddle into a western sea.
const bowl={w:9,h:7,c:{wrap:false},land:56,elevation:new Int16Array(63).fill(200),
  regions:new Uint32Array(63).fill(1),rainfall:new Uint16Array(63).fill(1500),temperature:new Int16Array(63)};
for(let i=0;i<63;i+=9)bowl.elevation[i]=-30;
bowl.elevation.set([40,80,10,20,30],28);
const lake=core.drain(bowl).water;
for(const i of [30,31,32]){
  assert.equal(lake.kind[i],2);
  assert.equal(lake.surface[i],80);
  assert.equal(lake.basin[i],lake.basin[29]);
}
assert.equal(lake.to[30],29);
checkDrainage(bowl);
console.log('atlas passed');
