// All presets use axial coordinates and the shared sea brush. Keep an open
// water margin so adjacent districts can share one continuous stretch of sea.
function shioRegion(radius,seed,land){
  const grid=new Map(),objects=[],rng=randomSource(seed);
  function set(q,r,type,level=0){
    const t={...tile(q,r,type),altitude:level};
    if(isWater(type))t.ground={type:type==='sea'?'sand':type==='canal'?'siCourt':'siMoss',rot:0};
    grid.set(hexKey(t),t);return t;
  }
  for(let r=-radius;r<=radius;r++)for(let q=-radius;q<=radius;q++){
    const x=q+r*.5;
    if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))>radius)continue;
    const [type,y]=land(x,r,rng,q)||['sea',0];
    set(q,r,type,y);
  }
  function put(q,r,type,rot=0,x=0,z=0){
    const i={...tile(q,r,type,rot),x,z};
    objects.push(i);return i;
  }
  function build(q,r,type,level,rot=0,base='siCourt'){
    const i=put(q,r,type,rot);
    if(type==='siStall')i.variant=mod6(q+r*2);
    for(const [j,c] of occupied(i).entries())set(c.q,c.r,base,Array.isArray(level)?level[j]:level);
  }
  function path(q,r,level,surface='siStone',rot=0,shape='auto'){
    set(q,r,surface==='siStone'?'siCourt':'siMoss',level);
    objects.push(makePath(q,r,surface,shape,rot));
  }
  function finish(){
    for(const i of grid.values()){
      if(i.type!=='siMoss'||i.altitude)continue;
      if(directions.some((_,d)=>grid.get(neighbour(i,d))?.type==='sea'))i.type=rng()<.5?'siPebble':'siBeach';
    }
    // Keep streets, temple stairs and building footprints clear.
    const taken=new Set(objects.flatMap(o=>occupied(o).map(hexKey)));
    for(const base of grid.values()){
      if(taken.has(hexKey(base)))continue;
      const n=variantFor(base);
      if(base.type==='siMoss'&&n%3===0)
        put(base.q,base.r,radius===7?(n%2?'siFern':'siHydrangea'):n%2?'siMaple':'siGreen',n%6);
      if(radius===6&&['siAsh','siPebble'].includes(base.type)&&n%3===1)
        put(base.q,base.r,n%2?'siGrass':'siDry',n%6);
    }
    return [...grid.values(),...objects];
  }
  return {grid,set,put,build,path,finish};
}
function shioCity(){
  const {set,put,build,path,finish}=shioRegion(9,891,(x,r,rng,q)=>{
    const dist=Math.hypot(x*.95,r*1.03);
    if(dist>7.23+.46*Math.sin(x*1.73+r))return;
    if(r<=-4){
      const h=Math.max(1,Math.min(5,Math.round(5-Math.abs(x+3)*.65)));
      return [rng()<.35?'greenRange':rng()<.62?'siWood':'firHill',h];
    }
    if(x< -4.4)return [rng()<.46?'siCape':'siGrove',Math.max(0,3-Math.abs(r+2))];
    if(r>4&&x<1)return [q%2?'siPaddy':'siTeaField',0];
    return [rng()<.41?'siMoss':rng()<.48?'siGrove':'siCape',dist>6?0:1];
  });
  build(-2,-3,'siKeep',[5,4,4,5,5,3,3]);
  set(-2,-3,'greenRange',3);
  set(-3,-3,'firHill',4);set(-1,-3,'firHill',4);
  put(-3,-2,'siFlag',0,2.52,1.44);
  build(-4,-2,'siTurret',3);
  build(-4,-1,'siWall',2);
  build(-3,-1,'siGate',2);
  for(let r=0;r<=5;r++)path(-3,r,r===0?2:r===1?1:0,r===4?'siStone':'siSteps',5,r===2?'cross':'straight');
  for(let q=-6;q<=4;q++)if(q!==-3)path(q,2,0);
  build(-2,-1,'siVilla',2);build(0,-2,'siStore',2);
  build(-5,0,'siFarm',1,0,'siMoss');build(-4,0,'siTea',1);
  build(-2,0,'siInn',1);build(-1,0,'siSake',1);
  for(const [q,id] of [[-6,'siStore'],[-5,'siShop'],[-4,'siSake'],[-2,'siShop'],[-1,'siTea'],[0,'siShop'],[1,'siInn']]){
    build(q,1,id,0);
    if(id==='siShop')put(q,1,'siLantern',0,2.49,2.27);
  }
  for(const [q,id] of [[-6,'siTea'],[-5,'siShop'],[-4,'siShop'],[-2,'siStall'],[-1,'siStall'],[0,'siSake'],[1,'siShop']])build(q,3,id,0,3);
  set(-2,5,'siMoss');put(-2,5,'siMaple');
  set(-4,5,'siMoss');put(-4,5,'siHydrangea');

  // Temple precinct, with the pagoda offset to preserve the view of the hall.
  build(3,-2,'siHall',1);
  build(5,-1,'siPagoda',1);
  build(2,-1,'siBell',1);
  build(3,-1,'siTreasure',1);
  build(4,-1,'siWell',1);
  path(3,0,1,'siStone',5,'straight');path(3,1,0,'siSteps',5,'straight');
  build(3,3,'siThunder',0);
  for(const q of [2,4])for(const r of [0,1])build(q,r,'siStall',r?0:1,q===2?1:4);
  for(const r of [-1,0,1,2])for(const s of [-1,1])put(3,r,'siLamp',0,2.36*s,.54);
  set(1,-2,'siGrove',2);set(1,-1,'siGrove',1);
  set(0,0,'siMoss',1);put(0,0,'siMaple');
  set(1,0,'siMoss',1);put(1,0,'siPine');
  // A tidal canal separates the shops from the rice terraces.
  for(let q=-7;q<=3;q++)set(q,4,'canal');
  set(-8,4,'sea');set(4,4,'sea');
  set(0,5,'siPebble');put(0,5,'siCat');put(-1,5,'siFence');
  put(-3,5,'siLamp',0,1.76,-1.2);put(-3,5,'siLamp',0,-1.76,-1.2);
  put(-5,2,'siLantern',0,.82,1.69);put(-4,2,'siBarrel',0,-.8,-1.98);
  return finish();
}
function shioForest(){
  const {set,put,build,path,finish}=shioRegion(7,214,(x,r,rng)=>{
    if(Math.hypot(x,r*1.08)>5.92+.48*Math.sin(x*2-r)||r>=3&&x>-.5)return;
    const level=Math.min(5,Math.max(0,Math.round(3-r*.78-Math.abs(x)*.39)));
    return [r< -3&&rng()<.48?'greenRange':rng()<.42?'siWood':rng()<.43?'siBamboo':rng()<.5?'siGrove':'firHill',level];
  });
  build(0,-3,'siShrine',5,0,'siMoss');
  for(const [q,r,h] of [[0,-2,5],[0,-1,4],[-1,0,3],[-1,1,2],[-1,2,1],[0,2,1]])path(q,r,h,'siInari',5);
  for(const [q,r] of [[0,-2],[-1,1]])for(const s of [-1,1])put(q,r,'siLamp',0,2.43*s,-.39);
  build(-2,-1,'siSanctum',[4,2,1],0,'siMoss');
  set(-2,-1,'greenRange',2);
  build(2,-2,'siSacred',4,0,'siMoss');
  build(1,0,'siSpring',2,0,'siMoss');
  set(1,1,'siMoss',1);put(1,1,'siWhite');put(1,1,'siHydrangea',0,1.45,-1);
  set(0,0,'siMoss',2);put(0,0,'siDeer');put(0,0,'siFern',0,-1.3,1.7);
  set(0,1,'siMoss',1);put(0,1,'siEma');put(0,1,'siFox',0,1.48,1);
  for(const s of [-1,1])put(0,2,'siStatue',s===1?3:0,s*2.08,1.83);
  for(let r=-2;r<=4;r++)set(-4,r,'river',Math.max(0,3-r));
  set(-4,5,'sea');set(-4,-3,'lake',5);
  for(const [q,r,h] of [[-5,-3,4],[-5,-2,4],[-4,-4,5],[-3,-4,5],[-3,-3,5],[-5,-1,3]])set(q,r,'greenRange',h);
  for(const [q,r] of [[-6,-3],[-6,-2],[-5,-4],[-4,-5],[-3,-5],[-2,-5],[-6,-1]])set(q,r,'sea');
  path(0,3,0,'siSteps',5);put(0,3,'siTorii',1);
  for(const q of [-1,0,1])for(const r of [4,5,6])set(q,r,'sea');
  put(0,5,'siLakeGate',0);
  set(-2,4,'siAsh');set(-2,5,'siBasalt');set(-3,4,'siCape');
  set(3,3,'sea');put(3,3,'siIslet');
  set(2,0,'siMoss',2);put(2,0,'siWisteria');put(2,0,'siFire');
  return finish();
}
function shioPort(){
  const {set,put,build,path,finish}=shioRegion(6,375,(x,r,rng)=>{
    if(Math.hypot(x,r)>5.1||r>0&&Math.abs(x)<3.35||r>2)return;
    if(r<=-3)return [rng()<.54?'firHill':'siCape',1+Math.floor(rng()*2)];
    return [rng()<.42?'siAsh':'siPebble',0];
  });
  build(-2,-3,'siBalcony',[3,1,1],0,'siMoss');
  for(let q=-4;q<=4;q++)path(q,-1,0,'dirt');
  for(const q of [-2,-1,0]){
    set(q,0,'siPebble');set(q,1,'sea');put(q,0,'siBoatHouse');
  }
  build(1,0,'siMarket',0);build(2,0,'siMarket',0,1);
  for(const q of [-1,0,2,3,4])build(q,-2,q===2?'siStore':'siFisher',q===4?1:0,q===4?5:0);
  set(1,-2,'siCape');set(-3,-1,'siPebble');
  for(const [q,r,id,x,z] of [[-1,-2,'siNet',1.49,2.4],[2,-2,'siBarrel',-1.42,2.41],[3,-2,'siLantern',1.61,2.53],
    [0,-2,'siFence',-.95,2.58],[4,-1,'siPine',0,2.04],[-3,-1,'siRedpine',-.97,-2.16],[-2,-1,'siHydrangea',0,-2.2],
    [1,0,'siBasket',-1.74,2.04],[-4,0,'siGrass',.47,-2.21],[-3,0,'siGrass',-1.82,-.45]]){
    put(q,r,id,0,x,z);
  }
  set(-3,0,'siBeach');put(-3,0,'siNet');put(-3,0,'siBasket',0,1.33,1.54);
  set(-4,0,'siPebble');put(-4,0,'siDry');put(-4,0,'siGull',0,1.76,1);
  set(-4,1,'siBasalt');set(3,1,'siCape');set(3,2,'siBasalt');set(-5,1,'siCape');
  set(3,0,'siBeach');put(3,0,'siEgret');put(3,0,'siGrass',0,1.11,1.62);
  for(const [q,r,id,rot] of [[1,1,'siPier',0],[2,1,'siSkiff',2],[0,2,'siFerry',0],[-2,3,'siSail',0],[1,3,'siTwins',0],[-5,3,'siArch',0],[-4,4,'siPillar',0],[0,5,'siPillar',1]]){
    set(q,r,'sea');put(q,r,id,rot);
  }
  return finish();
}
