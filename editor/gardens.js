// Six radial paths share edge midpoints. Furniture occupies the sectors in between.
const gardens=(()=>{
  const styles=new Map(),cache=new assets.Pool('gardens',64);
  const iron=0x30423c,oak=0x95502b;
  function bench(p,c){
    for(const x of [-.54,.54]){
      for(const z of [-.19,.19])box(p,c,x,.21,z,.065,.42,.065);
      box(p,c,x,.56,-.21,.06,.65,.06).rotation.x=-.12;
      box(p,c,x,.39,0,.07,.07,.56);
    }
    for(let j=-1;j<=1;j++)box(p,oak,0,.44,j*.158,1.42,.07,.14);
    for(const y of [.65,.82])box(p,oak,0,y,-.235,1.42,.139,.064);
  }
  function fence(p,c,stoneWall){
    for(const y of [.19,.61])box(p,c,0,y,0,3.54,.063,.071);
    for(let j=-7;j<=7;j++){
      const tall=j%7===0;
      round(p,c,j*.25,.36,0,tall?.068:.023,.71,undefined,6);
      if(tall||!stoneWall)round(p,c,j*.25,.755,0,tall?.093:.057,.135,tall?.042:0,6);
    }
    if(stoneWall)box(p,0xc1ac91,0,.104,0,3.65,.21,.23);
  }
  function fixture(p,post){
    const c=post?0xb82e20:iron;
    round(p,c,0,.46,0,.22,post?.92:.72,.23,12);
    for(const y of [.12,.78])round(p,iron,0,y,0,.244,.065);
    if(post){
      round(p,c,0,.97,0,.27,.15,.15,12);
      box(p,0x331e18,0,.7,.222,.24,.055,.03);
      box(p,0xffefd1,0,.47,.23,.17,.23,.025);
    }else for(let j=0;j<10;j++){
      const f=group(p);f.rotation.y=j*.6283;box(f,0x54605a,0,.45,.221,.044,.57,.03);
    }
  }
  function edges(i,plan){
    return directions.map((_,j)=>{
      const key=neighbour(i,mod6(i.rot+j)),b=plan.bases.get(key);
      if(!b||relief.height(i)!==relief.height(b))return '-';
      const road=plan.routes.get(key);
      if(road)return !road.bridge&&!road.tunnel&&!road.ledge&&!road.lift&&!road.crossing&&!isWater(b.type)
        &&road.i.surface!=='rail'&&!Object.values(road.rises||{}).some(Boolean)?'r':'x';
      if(styles.has(b.type)&&!plan.blocked.has(key))return 'p';
      return marshLinks[b.type]||isWater(b.type)?'w':'-';
    }).join('');
  }
  // Project the entrance onto the closest sampled street edge without changing road topology.
  function access(i,plan,sides){
    let best=null;
    for(let d=0;d<6;d++)if(sides[d]==='r'){
      const dir=mod6(i.rot+d),road=plan.routes.get(neighbour(i,dir));
      const c=Math.cos(dir*step),s=Math.sin(dir*step);
      for(const [x,z,w] of routeModel(road).userData.paths){
        const dx=width/2+c*x-s*z,dz=s*x+c*z;
        const distance=Math.hypot(dx,dz),length=Math.max(0,distance-w+.24);
        if(!best||length<best.length-.01)best={d,length,angle:Math.atan2(dz,dx)};
      }
    }
    return best;
  }
  function build(g,id,rng,sides='------',rare=true,clear=false,road=null){
    const style=styles.get(id);
    round(g,0x725743,0,-.59,0,3.85,.4,4,6);
    round(g,0xb47c55,0,-.3,0,4,.2,4,6);
    round(g,style.grass,0,-.1,0,4,.2,4,6);
    if(clear)return;
    rng(); // decorrelate consecutive seeds
    const p=group(g),layout=Math.floor(rng()*4),start=Math.floor(rng()*6);
    const entrances=new Set();
    if(road)entrances.add(road.d);
    for(let d=0;d<6;d++)if(sides[d]==='p')entrances.add(d);
    const available=Array.from({length:6},(_,j)=>mod6(start+j)).filter(d=>sides[d]==='-');
    if(!entrances.size&&layout!==2&&available.length)entrances.add(available[0]);
    if(entrances.size===1&&layout!==2){
      const opposite=mod6([...entrances][0]+3);
      if(available.includes(opposite))entrances.add(opposite);
    }
    if(entrances.size){
      const size=layout===3?1.28:.91;
      round(p,style.trim,0,.038,0,size,.023,undefined,20);
      round(p,style.path,0,.051,0,size-.087,.022,undefined,20);
    }
    for(let d=0;d<6;d++){
      const f=group(p);f.rotation.y=d*step;
      const chance=rng();
      if(entrances.has(d)){
        if(road?.d===d&&road.length>.04){
          const lead=group(f,width/2);lead.rotation.y=-road.angle;
          box(lead,style.path,road.length/2,.016,0,road.length+.08,.032,.87);
          round(lead,style.path,0,.018,0,.444,.036,undefined,16);
        }
        for(let k=0;k<8;k++){
          const x=(k+.5)*width/16;
          box(f,style.path,x,.013,0,width/16-.004,.026,.87);
          if(k>1)for(const s of [-1,1])box(f,style.trim,x,.028,s*.465,width/16-.008,.048,.074);
        }
      }else if(chance<(sides[d]==='w'?.92:layout===2?.11:.43)){
        const rail=group(f,width/2-.17);rail.rotation.y=Math.PI/2;
        fence(rail,style.fence,sides[d]==='w');
      }
    }
    const slots=Array.from({length:6},(_,j)=>mod6(j+start));
    for(let j=5;j>0;j--){
      const k=Math.floor(rng()*(j+1));[slots[j],slots[k]]=[slots[k],slots[j]];
    }
    const trees=layout===2?4:2+Math.floor(rng()*2);
    const seats=layout===3?2:layout===2?0:1;
    for(const [j,d] of slots.entries()){
      const a=(d+.5)*step,r=2.28+rng()*.33;
      const f=group(p,r*Math.cos(a),0,-r*Math.sin(a));f.rotation.y=a-Math.PI/2;
      if(j<trees)style.tree(f,rng,j);
      else if(j<trees+seats)bench(f,style.fence);
      else if(rng()<.57){hedge(f,0,0,1.34);flowerBox(f,0,.31,.29,1.18)}
      else style.shrub(f,rng);
    }
    const lights=layout===2?0:Math.floor(rng()*3);
    for(let j=0;j<lights;j++){
      const f=group(p);f.rotation.y=slots[j+trees]*step;
      londonStreet.lamp(group(f,2.77,0,.71));
    }
    if(rare){
      const f=group(p);f.rotation.y=([ ...entrances ][0]??start)*step;
      if(rng()<.35)fixture(group(f,1.53,0,-.8),false);
      if(id==='park'&&rng()<.15)fixture(group(f,1.55,0,.82),true);
    }
    if(id==='park')for(let j=0;j<32;j++){
      const a=rng()*6.28,r=rng()*3.26;
      stone(p,j%3?0xc78632:0xab4a2d,r*Math.cos(a),.035,r*Math.sin(a),.062).scale.y=.25;
    }
    batchScenery(p);
  }
  function register(id,style){
    styles.set(id,style);shoreSoils[id]=style.grass;
    const draw=(g,rng)=>build(g,id,rng);
    variedPlots.set(id,draw);assets.build(id,draw);
  }
  function model(i,plan){
    const sides=edges(i,plan),seed=variantFor(i),k=hexKey(i);
    const clear=plan.blocked.has(k)||plan.routes.has(k);
    // Three-colour the lattice so adjacent gardens never both spawn street furniture.
    const rare=(i.q-i.r)%3===0;
    const road=clear?null:access(i,plan,sides);
    const key=[i.type,seed,sides,rare,clear,JSON.stringify(road)].join(':');
    if(!cache.has(key)){
      const g=new THREE.Group();
      build(g,i.type,randomSource(seed),sides,rare,clear,road);cache.set(key,g);
    }
    return cache.get(key);
  }
  register('park',{grass:0x94a95e,path:0xccaa79,trim:0xa38866,fence:0x2d3f36,
    tree:(g,r)=>treeSpecies.get('autumn')(siamCraft.scale(g,.77),r),shrub:g=>hedge(g,0,0,1.56)});
  return {register,model,edges,access,has:id=>styles.has(id)};
})();
