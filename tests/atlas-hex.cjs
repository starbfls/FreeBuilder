const assert=require('node:assert/strict');
const {atlasGround}=require('../editor/atlas-forest.js');
const {atlasCell}=require('../editor/atlas-grid.js');
const waters=require('../editor/atlas-hydro.js');
const w=64,h=48,n=w*h;
const world={w,h,c:{wrap:true},water:{kind:new Uint8Array(n)},elevation:new Int16Array(n).fill(200)};
const heights=Uint8Array.from({length:n},(_,i)=>30+(i*37%107));
const hydro=waters(world,{index:()=>({cells:new Float32Array(n*2)})});
hydro.setHeights(heights);
const offsets=[[0,-2/3],[.5,-1/3],[.5,1/3],[0,2/3],[-.5,1/3],[-.5,-1/3]];
const altitude=(x,y)=>atlasGround(world,heights,x,y).z;
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);
// Independently sample the GPU's staggered texture coordinates.
function vertex(x,y){
  const row=Math.floor(y-.5),f=y-.5-row;
  function sample(j){
    const u=x-.5-(j&1)*.5,i=Math.floor(u),t=u-i;
    return (heights[j*w+(i+w)%w]*(1-t)+heights[j*w+(i+1+w)%w]*t)*w*.022/255;
  }
  return sample(row)*(1-f)+sample(row+1)*f;
}
for(const row of [1,2,30,31,32,33,46])for(const col of [0,1,30,31,32,33,63]){
  const x=col+.5+(row&1)*.5,y=row+.5;
  for(let i=0;i<6;i++){
    const [a,b]=offsets[i],[c,d]=offsets[(i+1)%6];
    const u=x+.37*a+.49*c,v=y+.37*b+.49*d;
    assert.deepEqual(atlasCell(u,v),[x,y]);
    near(altitude(u,v),vertex(x,y)*.14+vertex(x+a,y+b)*.37+vertex(x+c,y+d)*.49);
    for(const scale of [.99999999,1.00000001]){
      near(altitude(x+scale*(a+c)/2,y+scale*(b+d)/2),(vertex(x+a,y+b)+vertex(x+c,y+d))/2);
    }
    const z=altitude(u,v);
    const ray=(px,py,t=0)=>[px+.26*t,py-.34*t];
    const p=hydro.pick({ray},u-.26*z,v+.34*z);
    near(p.x,u);near(p.y,v);
  }
}
console.log('294 hex sectors, shared seams, wrap and ray picks passed');
