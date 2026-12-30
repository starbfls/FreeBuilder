const assert=require('node:assert/strict');
const core=require('../editor/atlas-core.js');
const {atlasLifePatch,atlasLifeMesh}=require('../editor/atlas-life.js');
const wild=require('../editor/atlas-wildlife.js');
const seen=new Set(),bounds=new Map();
// Max horizontal displacement in the shader. Both LOD anchors and mesh
// endpoints participate. The projection of a turned joint reaches its
// extremum at an endpoint or when the arm is horizontal.
function radius(id){
  if(bounds.has(id))return bounds.get(id);
  const {vertices:v,ends}=atlasLifeMesh(id),mode=wild.motion(id);
  assert.ok(v.every(Number.isFinite));
  assert.equal(ends[2]*13,v.length);
  assert.ok(ends[0]>0&&ends[0]<ends[1]&&ends[1]<ends[2]);
  let extent=0;
  for(let i=0;i<v.length;i+=13)for(const j of [i,i+3]){
    const part=Math.floor(v[i+12]/4);
    let x=v[j],z=Math.abs(v[j+2]);
    if(part===1){
      const dy=v[j+1]-(mode===4? .085:mode===3? .044:mode===8? .205:.16),dx=x-(mode===8? .065:.068);
      const arc=mode===2?1.18:mode===4? .54:mode===8?1.66:.35;
      const angle=Math.atan2(dy,dx);
      for(const a of [arc,angle,angle+Math.PI,angle-Math.PI])if(a>=0&&a<=arc)
        x=Math.max(Math.abs(x),Math.abs((mode===8? .065:.068)+dx*Math.cos(a)+dy*Math.sin(a)));
    }
    if(part===2)z+=.17*Math.max(0,-x-.07);
    if(part===3)z*=1.11;
    if(part===4&&mode!==3&&mode!==6)z*=1.055;
    extent=Math.max(extent,Math.hypot(x,z));
  }
  bounds.set(id,extent);
  return extent;
}
for(const rain of ['wet','dry']){
  const world=core.generate({size:6,name:'wildlife',seed:'486173',type:'continents',terrain:'mountains',rain,climate:'global',ratio:'60',wrap:true});
  const {w,h,water,elevation}=world;
  const heights=Uint8Array.from(elevation,(z,i)=>Math.round(255*Math.max(0,Math.min(1,(water.kind[i]===2?water.surface[i]:z)/4800))));
  const seed=core.hash(world.c.seed+'|wildlife');
  const counts={};
  let animals=0,ocean=0,beds=0,river=0;
  const species=new Set();
  for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
    const patch=()=>atlasLifePatch(world,heights,seed,x,y,[]);
    const rows=patch();
    if((x+y)%64===0)assert.deepEqual(rows,patch());
    for(const row of rows){
      const {id,i,u,v,size}=row;
      assert.ok([0,7,8].includes(world.features.kind[i]));
      assert.ok(!core.ecology.flora.includes(id));
      if(row.benthic){assert.ok(elevation[i]<=0);beds++}
      if(row.animal){
        animals++;species.add(id);
        if(elevation[i]<=0)ocean++;
        const r=Math.floor(i/w),dx=Math.abs(u-(i%w+.5+(r&1)*.5));
        const offset=Math.hypot(Math.min(dx,w-dx),v-r-.5);
        const limit=offset+radius(id)*size*row.width+(row.river? .025:wild.swimming.has(id)? .045:wild.flying.has(id)? .088:0);
        assert.ok(limit<.4999,id+' '+limit+' at '+i);
        if(['whale','dolphin','seal','fish','gull','turtle'].includes(id))assert.ok(elevation[i]<=0);
        if(id==='whale')assert.ok(elevation[i]<-900);
        if(id==='polarBear')assert.ok(r<h/2);
        if(id==='penguin')assert.ok(r>=h/2);
        if(id==='panda')assert.equal(core.ecology.flora[world.ecology.stand[i]],'bamboo');
        if(row.river){
          river++;
          const hit=require('../editor/atlas-hydro.js')(world).channel(u,v);
          assert.ok(!hit.falls&&-hit.edge>radius(id)*size+.025+.029,id);
          assert.equal(water.kind[i],1);
        }
        if(wild.swimming.has(id))assert.ok(row.aquatic);
      }
      counts[id]=(counts[id]||0)+1;
      seen.add(id);
    }
  }
  assert.ok(river>0);
  console.log(rain,{animals,river,ocean,beds,species:species.size});
}
for(const id of seen)radius(id);
assert.equal(Object.keys(wild.names).length,40);
assert.deepEqual(seen,new Set(['snowFox','hare','ibex','oryx','heron','elephant','gazelle','stag','fox','swan',
  'iceFangs','windArch','graniteTor','elderTree','giantFig',...Object.keys(wild.names),...wild.seabed,...wild.sites]));
console.log('life passed');

