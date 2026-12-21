// Mix only the centres that can influence a point on this hex. At a shared
// edge both samples see the same two or three centres, even after rotation.
const shioCoast=(()=>{
  const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
  const cache=new assets.Pool('shioBanks',96);
  function field(i,bases){
    const tones=shoreSoils;
    if(!tones[i.type]&&i.type!=='sea'&&i.type!=='lake')return;
    const ring=[i,...directions.map((_,d)=>bases.get(neighbour(i,d)))];
    if(!ring.some(t=>tones[t?.type]))return;
    const nile=ring.some(t=>nileNature.colors[t?.type]);
    if(i.type==='lake'&&!nile)return;
    const colors=ring.map(t=>t&&relief.level(t)===relief.level(i)?
      (t.type==='sea'?0xe9cf98:nile&&t.type==='lake'?0xb8a568:tones[t.type]||0):0);
    if(colors.every(c=>!c||c===colors[0]))return;
    const samples=[];
    colors.forEach((c,n)=>{
      if(!c)return;
      const [u,v]=n?axes[n-1]:[0,0];
      samples.push([width*u,width*v,new THREE.Color(c)]);
    });
    function sample(x,z){
      const value=new THREE.Color(0,0,0);
      let weight=0;
      for(const [a,b,c] of samples){
        const r2=(a-x)**2+(b-z)**2;
        if(r2>=26)continue;
        const w=(26-r2)**2;
        value.r+=c.r*w;value.g+=c.g*w;value.b+=c.b*w;
        weight+=w;
      }
      return value.multiplyScalar(1/weight);
    }
    return {key:colors.join(','),sample};
  }
  function apply(model,i,bases){
    if(!shoreSoils[i.type])return;
    const tint=field(i,bases);
    if(!tint)return;
    if(!cache.has(tint.key)){
      const geo=waterGrid(axes,(x,z)=>[.006,tint.sample(x,z)],13);
      geo.userData.detailGrid=13;
      const m=new THREE.Mesh(geo,bankMaterial);m.receiveShadow=true;
      cache.set(tint.key,m);
    }
    const cap=cache.get(tint.key).clone();cap.rotation.y=-i.rot*step;model.add(cap);
  }
  return {field,apply};
})();
