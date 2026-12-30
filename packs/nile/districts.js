// Both halves share the same offset grid. The seam lies between rows 5 and 6.
function nileRegion(upper){
  const grid=new Map(),props=[],rng=randomSource(upper?4689:714);
  const axial=(x,r)=>x-Math.floor(r/2);
  function set(x,r,type,altitude=0){
    const t={...tile(axial(x,r),r,type),altitude};
    if(isWater(type))t.ground={type:type==='sea'?'sand':'egBank',rot:0};
    grid.set(hexKey(t),t);
  }
  for(let r=upper?6:-8;r<=(upper?18:5);r++)for(let x=-8;x<=8;x++){
    const u=x+(r&1)*.5;
    const axis=r<0?0:1.04*Math.sin(r*.58-2.85);
    let d=Math.abs(u-axis);
    if(r<0){
      const spread=-r*.77;
      d=Math.min(Math.abs(u-spread),Math.abs(u+spread),Math.abs(u-.38*Math.sin(r))+.23);
    }
    const coast=-5.91+.91*Math.cos(u*1.12)+.58*Math.sin(u*.71);
    const v=rng();
    let t=r<coast?'sea':d<(r<0?.84:1.49)?'lake':
      d<2.31?v<.32?'egRush':'egBank':
      d<3.32||r<0&&Math.abs(u)<-r*.82+1?v<.24?'egPalms':v<.55&&!upper?'egFarm':'egBank':
      Math.abs(u)>5.74&&Math.cos(r*.69+u*.36)>-.3?'egDune':
      v<.07?'egMesa':v<.27?'egGravel':v<.32?'egSalt':'egSand';
    if(!isWater(t)&&d<3.6&&v>.68&&v<.87)t='egPalms';
    if(r<0&&!isWater(t)&&Math.abs(u)<5)t=v<.3?'egFarm':v<.67?'egPalms':v<.81?'egRush':'egBank';
    set(x,r,t);
  }
  function put(x,r,type,rot=0,base='egSand'){
    const p=tile(axial(x,r),r,type,rot);
    for(const [j,c] of occupied(p).entries()){
      const a=c.q+Math.floor(c.r/2);
      if(type==='egAbu')set(a,c.r,'egGravel',j?0:2);
      else if(nilePack.water.has(type)){
        if(!isWater(grid.get(hexKey(c)).type))throw Error('Dry berth '+type);
      }else set(a,c.r,base);
    }
    props.push(p);
  }
  if(upper){
    for(const [x,r] of [[-5,11],[-4,11],[-6,11],[-4,12],[-3,12],[5,15],[4,15]])set(x,r,'egSand');
    for(const [x,r] of [[-2,7],[3,12],[2,14],[-3,15],[3,17]])set(x,r,'egPalms');
    put(-5,10,'egPyramid');put(-7,12,'egQueen');put(-6,13,'egQueen');
    put(-5,12,'egSphinx');put(-3,9,'egTomb');put(-4,7,'egFallen',1);
    put(5,13,'egAbu');put(5,8,'egHall');put(4,9,'egHead');
    put(6,10,'egColossus',1);put(-5,16,'egHall',1);
    put(-3,14,'egCamel');put(-4,15,'egCamel');put(3,10,'egCamel',3);
    put(0,11,'egCroc');put(-1,14,'egLotus');put(1,8,'egReedBoat',1);
    for(const [x,r,h] of [[4,13,1],[6,13,1],[5,12,2],[6,12,1],[4,12,1],[7,13,1]])set(x,r,'egMesa',h);
    for(let r=15;r<=18;r++)for(let x=r===15?6:5;x<=8;x++)set(x,r,'egDune');
  }else{
    const city=(x,r,type,rot=0)=>put(x,r,type,rot,'egPlaza');
    for(let r=-1;r<=4;r++)for(let x=-7;x<=-4;x++)set(x,r,'egPlaza');
    for(let r=-1;r<=4;r++)for(let x=3;x<=5;x++)set(x,r,'egPlaza');
    city(-5,3,'egWay');city(-6,-1,'egWall');city(-5,-1,'egWall');city(-7,-1,'egWall');
    city(-7,1,'egColossus');city(-7,2,'egPalm');city(-6,4,'egPalm');city(-7,4,'egPalm');
    city(3,-1,'egPotter');city(4,-1,'egHome');city(5,1,'egHome');city(3,4,'egPalm');
    city(4,4,'egLoom');city(6,3,'egMarket');city(4,2,'egAcacia');
    put(0,2,'egQuay');put(-3,-4,'egQuay',3);
    for(const [x,r] of [[-2,-4],[-3,-2],[2,-4],[1,-3],[-3,1],[2,0],[2,4],[-7,0]])set(x,r,'egPalms');
    city(-5,1,'egKarnak');city(-6,3,'egNeedle');city(-4,3,'egNeedle');
    city(-5,4,'egGate');city(-4,-2,'egShrine');
    city(3,0,'egManor');city(5,2,'egSilo');city(3,1,'egMarket');city(4,1,'egHome');
    city(5,-1,'egHome');city(6,0,'egLoft');city(5,-2,'egWell');
    city(3,3,'egHome');city(4,3,'egMarket');city(5,4,'egManor');
    for(let j=0;j<4;j++)set(6+j%2,1+Math.floor(j/2),'egFarm');
    put(-3,3,'egPalm',0,'egBank');put(2,2,'egPapyrus',0,'egBank');
    put(-1,3,'egBarge',1);put(0,-3,'egReedBoat',2);put(-3,-8,'egBarge',4);
    put(0,0,'egLotus');put(3,-4,'egLotus');
  }
  return [...grid.values(),...props];
}
function nileCity(){return nileRegion(false)}
function nileRuins(){return nileRegion(true)}
function nileValley(){return [...nileCity(),...nileRuins()]}
