// Sample the terrain on both banks, even when the channel itself was
// painted on grass. The continuous mask is also used at lake mouths.
function winterBank(i,plan,ground){
  if(i.type==='sea')return null;
  const cold=t=>({thaw:.58,permafrost:.36,rowanWood:.58,deadGrove:.58}[t]??Number(Object.hasOwn(frost.colors,t)));
  const samples=[[0,0,cold(ground.type),Number(i.type==='lake')]];
  for(let d=0;d<6;d++){
    const other=plan.bases.get(neighbour(i,d));
    if(!other)continue;
    const t=plan.seats.has(hexKey(other))?'drift':isWater(other.type)?groundAt(other,plan.bases).type:other.type;
    const [q,r]=directions[d];
    samples.push([width*(q+r/2),6*r,cold(t),Number(other.type==='lake')]);
  }
  if(!samples.some(a=>a[2]))return null;
  const X=width*(i.q+i.r/2),Z=6*i.r;
  const smooth=THREE.MathUtils.smoothstep;
  const snow=new THREE.Color(0xd9e4ed),ice=new THREE.Color(0x8dbcca),deep=new THREE.Color(0x295a71);

  function sample(x,z,index){
    let total=0,sum=0;
    for(const point of samples){
      const [a,b]=point;
      const w=Math.max(0,1-((x-a)**2+(z-b)**2)/48);
      total+=w;sum+=point[index]*w;
    }
    return sum/total;
  }
  function strength(x,z){
    const f=sample(x,z,2);
    return .68*smooth(f,.002,.21)+.32*f;
  }

  function shade(x,z,d,color,y){
    const t=strength(x,z),u=X+x,v=Z+z;
    const noise=.087*Math.sin(u*3+v)+.068*Math.sin(4*v-u)+.038*Math.cos(8*u-3*v);
    const edge=.33+.43*sample(x,z,3)+noise;
    const sheet=1-smooth(d,edge-.065,edge+.04);
    const rim=1-smooth(d,-.078+noise*.32,.126+noise*.32);
    const tint=deep.clone().lerp(ice,.59*(1-smooth(d,.13,1.09))+.35*sheet)
      .lerp(snow,rim).multiplyScalar(1+noise*.38);
    if(Math.abs(d-edge)<.044)tint.lerp(snow,.6);
    color.lerp(tint,t);
    return [y+t*(sheet*.046+rim*.059)*(1-smooth(-d,.19,.35)),color];
  }
  return {strength,shade,signature:[i.q,i.r,samples]};
}
