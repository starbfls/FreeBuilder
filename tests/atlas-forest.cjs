const assert=require('node:assert/strict');
const core=require('../editor/atlas-core.js');
const {atlasPlantPatch,atlasPlantMesh}=require('../editor/atlas-forest.js');
const seen=new Set();
function inspect(climate,rain){
  const world=core.generate({size:2,type:'continents',ratio:'60',terrain:'normal',wrap:true,name:'forest',seed:'486173',climate,rain});
  const {w,h,water,ecology:{canopy,cover}}=world;
  const heights=Uint8Array.from(world.elevation,z=>Math.min(255,Math.max(0,z*.053125)));
  const seed=core.hash(world.c.seed+'|forest');
  const patch=(x,y)=>atlasPlantPatch(world,heights,core.ecology,seed,x,y);
  let trees=0;
  for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
    const rows=patch(x,y);
    if((x+y)%48===0)assert.deepEqual(rows,patch(x,y));
    for(const row of rows){
      const r=Math.floor(row.v),i=r*w+(Math.floor(row.u-(r&1)*.5)+w)%w;
      if(water.kind[i]===2)assert.ok(['lily','lotus','duckweed'].includes(row.id));
      else assert.ok(cover[i]&&[0,3,5].includes(water.kind[i]));
      assert.ok(Number.isFinite(row.z)&&row.size>0);
      if(row.tree){
        assert.ok(canopy[i]&&core.ecology.materials(world,i)[1].includes(row.id));
        trees++;
      }
      if(['bamboo','cherry','weeping','ginkgo'].includes(row.id)){
        assert.ok(!['polar','boreal'].includes(climate));
        assert.ok([1,4].includes(world.ecology.region[world.regions[i]]));
      }
      if(row.id==='cactus')assert.equal(world.ecology.biome[i],4);
      if(['lotus','lily','duckweed'].includes(row.id))assert.equal(water.kind[i],2);
      if(row.id==='mangrove')assert.ok(world.temperature[i]>190);
      seen.add(row.id);
    }
  }
  if(climate==='polar')assert.equal(trees,0);
  return trees;
}
const totals=['dry','normal','wet'].map(rain=>inspect('global',rain));
assert.ok(totals[0]>0&&totals[0]<totals[1]&&totals[1]<totals[2]);
for(const climate of Object.keys(core.ecology.allowed))inspect(climate,'wet');
for(const id of new Set([...seen,...core.ecology.flora.slice(1)])){
  const {vertices,ends}=atlasPlantMesh(id);
  assert.ok(vertices.every(Number.isFinite),id);
  assert.ok(ends[0]>=10&&ends[1]>ends[0]&&ends[2]>ends[1]);
  assert.equal(ends[2]*13,vertices.length);
}
console.log('forest passed',totals,[...seen]);
if(process.argv.includes('--large')){
  const world=core.generate({size:6,type:'continents',ratio:'60',terrain:'mountains',wrap:true,name:'forest',seed:'486173',climate:'global',rain:'wet'});
  const heights=Uint8Array.from(world.elevation,(z,i)=>{
    const alt=world.water.kind[i]===2?world.water.surface[i]:z;
    return Math.round(255*Math.min(1,Math.max(0,alt)/4800));
  });
  const seed=core.hash(world.c.seed+'|forest');
  let trees=0,plants=0;
  const ids=new Map();
  for(let y=0;y<world.h;y+=8)for(let x=0;x<world.w;x+=8){
    for(const row of atlasPlantPatch(world,heights,core.ecology,seed,x,y)){
      if(row.tree)trees++;else plants++;
      ids.set(row.id,(ids.get(row.id)||0)+1);
    }
  }
  for(const id of ['cherry','weeping','bamboo','lotus','lily','papyrus','fern','mangrove'])assert.ok(ids.has(id),id);
  const arid=core.generate({...world.c,rain:'dry'});
  const more=new Set([...seen,...ids.keys()]);
  const z=Uint8Array.from(arid.elevation,v=>Math.round(255*Math.max(0,Math.min(1,v/4800))));
  for(let y=0;y<arid.h;y+=8)for(let x=0;x<arid.w;x+=8)
    for(const row of atlasPlantPatch(arid,z,core.ecology,seed,x,y))more.add(row.id);
  for(const id of core.ecology.flora.slice(1))assert.ok(more.has(id),id);
  assert.equal(more.size,80);
  console.log({trees,plants,land:world.land,ids});
}
