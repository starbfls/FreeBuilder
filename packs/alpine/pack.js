const alpinePack=(()=>{
  const ids=new Set(),labels={snowRange:'山地与林间',twinPeaks:'雪线地标',toyLodge:'圣诞村',yuletideFir:'林木与动物'};
  const shared=new Set(['drift','thaw','winterFir','birches','rowanWood','snowPine','snowBirch','redRowan','redFox','passBell','snowRidge','icePool','snowBench']);
  const one=[[0,0]],pair=[[0,0],[1,0]],row=[[-1,0],...pair];
  function add(id,name,make,cells,random=false){
    ids.add(id);catalog[id]=name;
    if(cells)footprints[id]=cells;
    const build=(g,rng)=>{make(g,rng);briarStone.batch(g)};
    if(random)registerProp(id,build);
    assets.build(id,build,12);
  }
  for(const [id,name] of Object.entries({snowRange:'连绵雪山',knifeRidge:'刃脊雪山',windSlope:'风积雪坡',snowLip:'雪檐岩壁',highSnow:'高山雪原',snowHill:'雪麓',pineClearing:'雪松疏林',winterHeath:'冬青雪甸',rimeWood:'雾凇林',iceMeadow:'冰晶原'})){
    ids.add(id);catalog[id]=name;terrain.push(id);frost.colors[id]=frost.snow;
    if(alpineTerrain.levels[id]){
      assets.register(id,()=>alpineTerrain.range({type:id,q:0,r:0}));continue;
    }
    variedPlots.set(id,(p,rng)=>{
      frost.plot('drift',p,rng);
      if(id==='highSnow'){
        const bed=group(p);
        for(let j=0;j<12;j++){
          const a=rng()*6.28,r=rng()*2.58;
          const dune=stone(bed,j%3?0xe1eaf5:0xf9fcff,Math.sin(a)*r,.014,Math.cos(a)*r,.71);
          dune.scale.set(1.09+rng()*.49,.04+rng()*.077,.15+rng()*.28);
          dune.rotation.y=.35+rng()*.13;
        }
        batchScenery(bed);return;
      }
      const forest=id==='pineClearing';
      for(let j=0;j<(forest?2:id==="rimeWood"?4:6);j++){
        const a=j*2.39+rng(),r=1.3+rng()*1.23;
        const bush=new THREE.Group();
        if(id==='rimeWood')winterLands.rime(bush,rng);
        else if(id==='iceMeadow'){
          winterLands.crystals(bush,rng);bush.scale.setScalar(.43+rng()*.38);
        }else if(forest)alpinePeaks.fir(bush,0,0,2.1+2.23*rng(),rng);
        else for(let k=0;k<6;k++){
          const x=.34*Math.cos(k),z=.32*Math.sin(k);
          stone(bush,k%2?0x36584b:0x507055,x,.22,z,.23);
          stone(bush,k%3?0xb22624:frost.snow,x,.405,z,k%3?.105:.21);
        }
        const size=bush.scale.x;
        bush.scale.setScalar(1);briarStone.batch(bush);bush.scale.setScalar(size);
        bush.position.set(r*Math.cos(a),0,r*Math.sin(a));p.add(bush);
      }
    });
    assets.register(id,()=>modelFor({type:id,q:0,r:0,x:0,z:0}));
  }
  add('snowTalus','山麓碎石群',(g,r)=>highPass.rocks(g,r,true),null,true);
  add('twinPeaks','永冬双峰 · 7格',alpinePeaks.summits,[...one,...directions]);
  add('blueCave','蓝晶冰窟 · 4格',alpinePeaks.cave,[...pair,[0,1],[1,1]]);
  add('iceFall','霜帘冰瀑 · 3格',alpinePeaks.fall,row);
  add('glacierRift','冰川裂谷 · 4格',winterLands.fissure,[...pair,[0,1],[1,1]]);
  add('ancientFir','千年冰杉 · 2格',winterLands.ancient,pair);
  add('alpineSpa','雪山温泉 · 3格',winterLands.spring,row);
  add('snowArch','风蚀雪桥 · 2格',winterLands.arch,pair);
  add('toyLodge','胡桃夹子工坊 · 2格',p=>alpineHouses.chalet(p,true),pair);
  add('carillon','平安夜钟楼 · 3格',alpineHouses.tower,row);
  add('hunterCabin','猎人小屋',p=>alpineHouses.chalet(p),one);
  add('christmasStation','圣诞车站 · 2格',alpineHouses.station,pair);
  add('adventStall','圣诞集市摊',alpineHouses.stall,one);
  add('reindeerSleigh','驯鹿雪橇',alpineWild.sleigh,one);
  add('climberCamp','登山营地',winterFestival.camp,one);
  add('carousel','圣诞旋转木马 · 2格',winterFestival.carousel,pair);
  add('snowman','雪人',winterFestival.snowman,null,true);
  add('festiveLamp','圣诞路灯',winterFestival.lamp);
  add('nutcracker','胡桃夹子士兵',winterFestival.guard);
  add('yuletideFir','星灯圣诞树',alpineHouses.tree);
  add('snowDeer','林间鹿群',alpineWild.herd,null,true);
  add('snowHares','雪兔',alpineWild.hare,null,true);
  add('snowRocks','覆雪岩石',winterLands.rocks,null,true);
  add('iceShards','冰晶簇',winterLands.crystals,null,true);
  add('snowLog','雪地枯木',winterLands.timber,null,true);
  add('arcticFox','北极狐',(p,rng)=>winterPass.fox(p,rng,true),null,true);
  add('snowOwl','雪鸮',winterFestival.owl,null,true);
  return {ids,labels,shared};
})();

// Offset rows give the valley an irregular silhouette. Coordinates below are
// axial so the station, railway and river crossings rotate as a single unit.
function alpineDistrict(){
  const data=[],land=new Map(),rng=randomSource(67);
  const rows=[[2,13],[0,14],[0,15],[0,15],[0,15],[0,15],[0,15],[0,15],[0,15],[1,14],[2,13]];
  rows.forEach(([start,end],r)=>{
    for(let x=start;x<end;x++){
      const q=x-Math.floor(r/2);
      const cover=['drift','winterHeath','pineClearing','drift','birches','winterFir'];
      const type=r<2?'snowRange':r===2||x===14&&r<7?'snowHill':cover[Math.floor(rng()*cover.length)];
      const i=tile(q,r,type);land.set(hexKey(i),i);data.push(i);
    }
  });
  const base=(q,r)=>land.get(q+','+r);
  function put(q,r,type,rot=0){
    const i=tile(q,r,type,rot);
    for(const c of occupied(i))base(c.q,c.r).type='drift';
    data.push(i);
  }
  put(2,2,'twinPeaks');put(8,2,'blueCave');put(6,0,'iceFall');
  base(8,1).type='drift';
  for(let q=5;q<=9;q++)data.push(tile(q,-1,'snowRange'));
  put(5,5,'carillon');put(8,5,'toyLodge');put(1,5,'hunterCabin');
  put(9,7,'hunterCabin');put(4,8,'christmasStation');
  put(4,6,'adventStall');put(6,6,'adventStall');put(5,6,'yuletideFir');
  put(2,7,'reindeerSleigh');put(1,9,'snowDeer');put(4,4,'snowDeer');
  put(8,9,'snowHares');put(7,6,'redFox');put(10,4,'passBell');
  for(const [q,r,type] of [[5,1,'river'],[4,2,'river'],[3,3,'river'],[2,4,'river'],
    [2,5,'river'],[1,6,'river'],[0,7,'river'],[0,8,'river'],[0,9,'river'],[-1,10,'river'],
    [-2,6,'lake'],[-1,6,'lake'],[-2,7,'lake'],[-1,7,'lake']]){
    Object.assign(base(q,r),{type,ground:{type:'drift',rot:0}});
  }
  for(let q=-4;q<=10;q++){
    if(q===4||q===5)continue;
    if(q!==0)base(q,8).type='drift';
    data.push(makePath(q,8,'rail'));
  }
  for(let q=1;q<=7;q++){
    base(q,7).type='drift';data.push(makePath(q,7,'snow'));
  }
  put(11,0,'glacierRift');put(8,0,'snowArch');
  put(-1,4,'ancientFir');put(6,3,'alpineSpa');put(0,5,'climberCamp');
  put(8,6,'carousel');put(3,6,'snowman');put(7,5,'nutcracker');
  put(3,5,'festiveLamp');put(7,9,'festiveLamp');put(10,6,'snowRocks');
  put(7,2,'iceShards');put(-2,5,'snowLog');put(5,4,'arcticFox');put(3,4,'snowOwl');
  for(const [q,r] of [[-2,4],[0,3],[2,9],[3,9]])base(q,r).type='rimeWood';
  for(const [q,r] of [[10,2],[11,2],[10,3]])base(q,r).type='iceMeadow';
  put(6,8,'engine',3);put(7,8,'passengerCoach');

  return data;
}
