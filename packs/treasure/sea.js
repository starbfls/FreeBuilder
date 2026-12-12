// The shore is sampled in world space. A neighbouring land hex contributes
// its distance field on both sides of each shared sea edge.
function islandSea(i,map){
  const adj=directions.map(([q,r],n)=>{
    const t=map.get((i.q+q)+','+(i.r+r));
    if(!t||t.type==='sea')return -1;
    // Wide basins expose a full edge where they meet open water.
    if(t.type==='wide')return 2;
    return mouth(t,mod6(n+3));
  });
  const seed=variantFor({...i,x:0,z:0});
  const key='sea:'+adj.join(',')+':'+seed;
  if(waterModels.has(key))return waterModels.get(key);
  const p=new THREE.Group(),rng=randomSource(seed);
  const half=width/2, smooth=THREE.MathUtils.smoothstep;
  const vectors=directions.map(([q,r])=>[q+r/2,r*6/width]);
  const coast=adj.flatMap((port,n)=>port<0?[]:[{port,u:vectors[n][0],v:vectors[n][1]}]);
  round(p,0x645648,0,-.59,0,3.85,.4,4,6);
  round(p,0x568b83,0,-.3,0,4,.2,4,6);
  round(p,0x318986,0,-.1,0,4,.2,4,6);
  for(const base of p.children)base.castShadow=false;
  function sample(x,z){
    let d=4,blend=0,river=0;
    for(const {u,v,port} of coast){
      const a=half-x*u-z*v, b=Math.abs(x*v-z*u);
      if(port>=2&&port!==4){
        blend=Math.max(blend,1-smooth(a,0,2.4));
      }else if(port){
        const edge=(port===4?1.47:1.02)-b;
        river=Math.max(river,1-smooth(a,0,1.9));
        d=Math.min(d,edge+a*1.35);
      }else{
        // Rounded coves instead of tracing the six straight tile edges.
        const side=Math.hypot(a+half,b)-4.62;
        const h=Math.max(0,1-Math.abs(side-d)/1.2);
        d=Math.min(d,side)-.3*h*h;
      }
    }
    const noise=.15*Math.sin(2*x+z+seed)+.08*Math.sin(4*z-x);
    const fade=half-Math.max(Math.abs(x),Math.abs(x)*.5+Math.abs(z)*Math.sqrt(.75));
    d+=noise*smooth(fade,0,.68);
    return [d,Math.max(blend,river)];
  }
  const stops=[[-.61,0xe9cf98],[-.2,0xd4b17b],[-.06,0xf6ebc6],[.035,0xe2f3d9],
    [.19,0x88d5bf],[.85,0x52b9aa],[2.5,0x288e8a],[3.28,0x227e80]].map(([d,c])=>[d,new THREE.Color(c)]);
  const geo=waterGrid(vectors,(x,z)=>{
    const [d,mix]=sample(x,z);
    const tone=stops[0][1].clone();
    for(let n=1;n<stops.length;n++)tone.lerp(stops[n][1],smooth(d,stops[n-1][0],stops[n][0]));
    if(mix)tone.lerp(shoreColor(d),mix);
    return [shoreHeight(d),tone];
  });
  const surface=new THREE.Mesh(geo,bankMaterial);
  surface.receiveShadow=true;
  p.add(surface);
  const waves=group(p);
  waves.name='lakeRipples';
  for(let n=0;n<22;n++){
    const a=6.28*rng(),r=3.24*Math.sqrt(rng()),x=r*Math.cos(a),z=r*Math.sin(a);
    if(sample(x,z)[0]<.16)continue;
    const line=new THREE.Mesh(rippleGeometry,rippleMaterial);
    line.position.set(x,.054,z);
    line.scale.set(.05+rng()*.22,1,.014);
    waves.add(line);
  }
  waterModels.set(key,p);
  return p;
}

// Fade the inland side of each beach, including on rotated forest plots.
const beachEdges=new Map();
function blendBeach(model,i,map){
  if(!['jungle','turf'].includes(i.type))return;
  const sides=directions.map((_,n)=>{
    const [q,r]=directions[mod6(n+i.rot)];
    return ['sea','sand','shells','palms'].includes(map.get((i.q+q)+','+(i.r+r))?.type);
  });
  const key=sides.map(Number).join('');
  if(!sides.some(Boolean))return;
  if(!beachEdges.has(key)){
    const vectors=directions.map(([q,r])=>[q+r/2,r*6/width]);
    const edges=vectors.filter((_,n)=>sides[n]);
    const grass=new THREE.Color(0x9faa55),sand=new THREE.Color(0xe9cf98);
    const geo=waterGrid(vectors,(x,z)=>{
      let distance=5;
      for(const [u,v] of edges){
        distance=Math.min(distance,Math.hypot(x-u*width,z-v*width)-4);
      }
      const noise=(Math.sin(4*x-2*z)+Math.cos(6*z+x))*.13;
      const t=THREE.MathUtils.smoothstep(distance+noise,-.02,1.35);
      return [.012,sand.clone().lerp(grass,t)];
    });
    beachEdges.set(key,geo);
  }
  const cover=new THREE.Mesh(beachEdges.get(key),bankMaterial);
  cover.receiveShadow=true;
  model.add(cover);
}
