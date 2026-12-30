const assert=require('node:assert/strict');
const core=require('../editor/atlas-core.js');
const sculpt=require('../editor/atlas-sculpt.js');
const config={size:6,type:'continents',ratio:'60',terrain:'mountains',wrap:true,name:'test',seed:'486173',climate:'global'};
const kinds=new Set();
for(const rain of ['wet','dry']){
  const world=core.generate({...config,rain});
  const {w,h,elevation,water}=world;
  const heights=Uint8Array.from(elevation,(z,i)=>Math.round(255*Math.max(0,Math.min(1,(water.kind[i]===2?water.surface[i]:z)/4800))));
  const {patches,build,base}=sculpt(world,heights,core.hash(config.seed+'|sculpt'));
  let seams=0;
  for(const [key,p] of patches){
    const sample=build(p,8);
    if(!sample.rise.some(v=>v>0))continue;
    assert.ok(sample.rise.every(Number.isFinite));
    const fine=build(p,16);
    for(let y=0;y<=8;y++)for(let x=0;x<=8;x++){
      const i=y*9+x,j=2*y*17+x*2;
      assert.equal(sample.rise[i],fine.rise[j]);
      if(sample.rise[i])assert.ok(Number.isFinite(base(p.x+x/2,p.y+y/2)));
    }
    const right=patches.get(p.y*w+(p.x+4)%w),below=patches.get(key+4*w);
    const east=right&&build(right,8),south=below&&build(below,8);
    for(let i=0;i<9;i++){
      assert.ok(Math.abs(sample.rise[i*9+8]-(east?.rise[i*9]||0))<.0001,'east seam '+key);
      if(p.y+4<h)assert.ok(Math.abs(sample.rise[72+i]-(south?.rise[i]||0))<.0001,'south seam '+key);
    }
    if(p.desert)kinds.add(9);
    for(const f of p.forms)kinds.add(f.type);
    seams++;
  }
  console.log(rain,seams,'patches');
}
assert.equal(kinds.size,9);
console.log('sculpt passed');
