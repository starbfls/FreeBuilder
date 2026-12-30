// Odd-row coordinates keep the two halves on one continuous river axis.
// r=-1 and r=0 meet on q=0. Both halves remain valid by themselves.
function siamRegion(north){
  const bases=new Map(),props=[],busy=new Set(),rng=randomSource(north?471:221);
  const at=(x,r)=>({q:x-Math.floor(r/2),r});
  const riverQ=r=>r<-12?8:r<-4?-r-4:r<4?0:r<12?4-r:-8;
  function paint(x,r,type,rot=0){
    const c=at(x,r),i=tile(c.q,r,type,rot);
    if(isWater(type))i.ground={type:!north&&r>=4&&r<12?'smCourt':'smGrass',rot:0};
    bases.set(hexKey(c),i);
  }
  for(let r=north?-16:0;r<(north?0:16);r++){
    const radius=11-Math.max(0,Math.abs(r)-11)*.87;
    for(let x=-11;x<=11;x++){
      if(Math.abs(x)>radius+.83*Math.sin(x*3+r*2))continue;
      const dx=x-Math.floor(r/2)-riverQ(r),a=rng(),b=rng();
      let type='smGrass';
      if(north){
        if(r<-11&&Math.abs(dx)>2)type=a<.58?'smRock':'smJungle';
        else if(r<-4&&Math.abs(dx)>2)type=a<.57?'smJungle':a<.71?'smPalms':a<.87?'smClay':'smGrass';
        else if(x<-2&&r>=-4)type='smRice';
        else if(x>4&&r>=-4)type=b<.59?'smBanana':'smPalms';
        else if(Math.abs(dx)===1)type=a<.37?'smLotus':'smGrass';
      }else if(r>=4&&r<=11&&Math.abs(x)<10)type='smCourt';
      else if(Math.abs(dx)>1)type=a<.22?'smPalms':a<.34?'smBanana':a<.46?'smLotus':a<.54?'smClay':'smGrass';
      if(dx===0)type='smRiver';
      paint(x,r,type,r<4||r>=12?5:4);
    }
  }
  function put(x,r,id,rot=0,base){
    const pos=at(x,r),i=tile(pos.q,r,id,rot);
    for(const c of occupied(i)){
      const k=hexKey(c),t=bases.get(k);
      if(busy.has(k)||!t)throw Error('Siam layout '+id+' '+k);
      busy.add(k);
      if(base)paint(c.q+Math.floor(c.r/2),c.r,base);
      else if(!isWater(t.type)&&t.type!=='smCourt')paint(c.q+Math.floor(c.r/2),c.r,'smGrass');
    }
    props.push(i);
  }
  function afloat(r,id){put(riverQ(r)+Math.floor(r/2),r,id)}
  if(north){
    for(let r=-12;r<=-10;r++)for(let x=-7;x<=-3;x++)paint(x,r,Math.abs(x+5)===2?'smPalms':'smClay');
    put(-5,-13,'smSummit');put(0,-16,'smFalls',0,'smRock');
    // The pool at the cliff foot feeds the first two river edges.
    paint(0,-15,'lake');
    for(const x of [-1,1])paint(x,-16,'smRock');
    for(const [x,r] of [[-1,-14],[2,-14],[3,-12],[-1,-9],[-2,-8],[0,-6],[-4,-5],[2,-4]])paint(x,r,'smPalms');
    for(const r of [-12,-11,-10])paint(-5,r,'smGrass');
    put(-6,-11,'smGuard');put(-4,-11,'smGuard');
    put(-6,-10,'smFlower');put(-4,-10,'smFlower');
    put(6,-9,'smTree');put(5,-8,'smHead');
    put(-6,-7,'smRuins',0,'smClay');put(-7,-6,'smStupa',0,'smClay');
    put(-5,-6,'smGuard');put(-8,-5,'smApe');put(-4,-8,'smFan');
    put(3,-5,'smElephant',1);put(5,-6,'smElephant',5);put(6,-5,'smPeacock');
    put(-1,-3,'smEgret');put(-3,-4,'smEgret',2);
    put(3,-2,'smHut');put(4,-2,'smWalk');put(5,-2,'smTeak');put(3,-1,'smFruitStand');
    put(-5,-1,'smSala');put(-10,-3,'smFire');
    afloat(-10,'smBamboo');afloat(-7,'smCanoe');afloat(-2,'smFruit');
    for(const [x,r] of [[-8,-10],[-3,-7],[6,-12],[9,-7],[7,-3],[-1,-11],[-8,-2]])put(x,r,'smFlower');
  }else{
    for(let r=0;r<=4;r++)for(let x=-8;x<0;x++)if(r<4||x<-2)paint(x,r,'lake');
    put(-6,1,'smMarket');put(-4,1,'smWalk');put(-3,1,'smInn');
    put(-5,2,'smWalk');put(-4,2,'smWalk');put(-3,2,'smTeak');
    put(-5,3,'smHut');put(-7,3,'smShop');put(-8,3,'smWalk');put(-9,3,'smTeak');
    put(-1,1,'smFruit',2);put(-2,3,'smFerry');put(-8,2,'smCanoe',1);
    put(-6,0,'smFruit');put(-2,0,'smHut');put(-7,4,'smInn');
    put(5,1,'smShop');put(6,1,'smTeak');put(7,1,'smInn');put(8,1,'smSala');
    put(7,3,'smTemple',0,'smCourt');put(4,3,'smMonks');
    put(7,7,'smPalace');put(7,10,'smGate');
    put(5,9,'smGuard');put(9,9,'smGuard');put(4,7,'smRoyal',5);
    put(3,9,'smStupa');put(3,5,'smStupa');put(9,5,'smStupa');
    put(-5,8,'smDawn');put(-8,7,'smMonks');put(-8,9,'smStupa');
    put(-7,11,'smSala');put(-4,11,'smPeacock');put(6,11,'smPeacock');
    afloat(6,'smNaga');afloat(8,'smBarge');afloat(10,'smFerry');afloat(14,'smFruit');
    for(const [x,r] of [[-9,1],[-6,5],[-3,6],[-8,10],[4,10],[9,11],[4,2],[9,2],[2,12],[-5,13]])put(x,r,'smFire');
    for(const x of [-7,-5,-3,3,5,7]){
      put(x,12,'smFlower');put(x,14,x<0?'smHut':'smTeak');
    }
    for(const [x,r,id] of [[-2,6,'smGate'],[-3,9,'smStupa'],[-7,6,'smStupa'],[-3,10,'smMonks'],[-8,6,'smFlower'],[3,7,'smGate'],[5,5,'smFlower'],[9,7,'smFlower'],[4,8,'smFruitStand'],[5,10,'smFlower'],[9,10,'smFlower'],[5,11,'smMonks'],[8,11,'smSala'],[2,2,'smShop'],[3,2,'smSala'],[-2,2,'smFruit'],[-1,4,'smTeak'],[-2,4,'smWalk'],[-3,4,'smWalk'],[-4,4,'smShop'],[-6,4,'smWalk'],[1,2,'smCanoe']]){
      if(!busy.has(hexKey(at(x,r))))put(x,r,id);
    }
    put(1,11,'smEgret');put(4,13,'smFan');put(-3,13,'smEgret');
  }
  for(const i of bases.values()){
    const x=i.q+Math.floor(i.r/2),r=i.r,k=hexKey(i);
    if(busy.has(k)||Math.abs(i.q-riverQ(r))<2)continue;
    const seed=variantFor(i);
    if(i.type==='smCourt'){
      if(x===7||r===8||r===6)continue;
      if(seed%4===0)i.type='smPalms';
      else if(seed%3===0)put(x,r,'smFlower');
      else if(seed%5===1)put(x,r,x<0?'smFruitStand':'smFan');
    }else if(i.type==='smGrass'&&seed%3===0){
      i.type=north?'smJungle':seed%2?'smPalms':'smBanana';
    }else if(i.type==='smClay'&&seed%4===1)put(x,r,'smFan');
  }
  return [...bases.values(),...props];
}
function siamCity(){return siamRegion(false)}
function siamWild(){return siamRegion(true)}
function siamAll(){return [...siamWild(),...siamCity()]}
