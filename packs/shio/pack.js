const shioPack=(()=>{
  const ids=new Set(),labels={},one=[[0,0]],pair=[[0,0],[1,0]];
  const {ink,tile:slate,wood,red,oak,white,gilt,beam,roof,torii,footing,tower,gate,rail,lantern}=shioCraft;
  const {prop,animal,boat}=shioLife;
  const {house,deck}=shioTown;
  const {plant,bush,columns,colors}=shioNature;
  const water=new Set(['siLakeGate','siPier','siSail','siSkiff','siFerry','siTwins','siPillar','siArch','siIslet','siKoi']);
  const plots=['苔草坡地','城下砂石庭','灰白卵石岸','黑砂滩','柱状玄武岩','白砂浜','杉木深林','竹林','山樱林','海岬松林','芒草原','水稻田','茶垄'];
  labels.siMoss='山海与田园';
  Object.keys(colors).forEach((id,j)=>{
    ids.add(id);catalog[id]=plots[j];terrain.push(id);
    const make=(g,rng)=>shioNature.plot(g,rng,id);
    variedPlots.set(id,make);assets.build(id,make);
  });
  function add(id,name,make,cells=one,vary=false){
    ids.add(id);catalog[id]=name+(cells?.length>1?' · '+cells.length+'格':'');
    if(cells)footprints[id]=cells;
    const build=(g,rng)=>{make(g,rng);batchScenery(g)};
    if(vary)registerProp(id,build);
    assets.build(id,build);
  }
  labels.siKeep='山城与悬造';
  for(const [id,name] of Object.entries({siKeep:'潮隐天守阁',siSanctum:'悬造神社',siBalcony:'临崖茶寮'})){
    ids.add(id);footprints[id]=shioTown.profiles[id];
    catalog[id]=name+' · '+footprints[id].length+'格';
    assets.build(id,g=>shioTown.build(g,id,id==='siKeep'?[0,-1.5,-1.5,0,0,-3,-3]:[0,-3,-3]));
  }
  add('siTurret','隅橹',g=>{footing(g,5,4.87,1.53);tower(group(g,0,1.53),3.12,2.77,2)});
  add('siGate','大手门',g=>gate(g,false));
  add('siWall','白壁石垣',g=>{
    footing(g,width,2.52,1.36);box(g,white,0,1.96,0,width,1.34,.66);
    roof(g,2.63,width,1.39,.51,slate,.91);
    for(let j=-3;j<=3;j++)box(g,ink,j*.9,2.02,.34,.15,.31,.06);
  });
  add('siVilla','武家屋敷',(g,rng)=>{
    house(group(g,1,0,-.64),'store',rng);house(group(g,6.93,0,0),'tea',rng);
    plant(group(g,-1.83,0,1.3),'pine',rng);
    prop(group(g,3.98,0,1.59),'lamp');
  },pair);
  labels.siHall='寺院与参道';
  add('siHall','观音堂',(g,rng)=>house(group(g,width/2,.01,-.24),'hall',rng),pair);
  add('siThunder','风雷门',g=>gate(g,true));
  add('siTreasure','宝藏楼门',g=>{
    gate(g,true);
    const p=group(g,0,3.06,0);box(p,red,0,.68,0,4.16,1.46,2.16);
    for(let j=-3;j<=3;j++)box(p,wood,j*.55,.71,1.09,.39,.87,.13);
    rail(group(p,0,.11,1.35),4.77);roof(p,1.43,5.93,3.84,1.26);
  });
  add('siPagoda','五重塔',g=>{footing(g,4.79,4.79,.56);tower(group(g,0,.56),2.88,2.88,5,true)});
  add('siShrine','稻荷社',(g,rng)=>house(g,'shrine',rng));
  add('siBell','钟楼',g=>prop(g,'bell'));
  add('siWell','手水舍',g=>prop(g,'well'));
  add('siTorii','朱漆鸟居',g=>torii(g),null);
  add('siLakeGate','湖上大鸟居',g=>torii(g,1.57));
  add('siSacred','千年御神樱',(g,rng)=>{
    const p=group(g,width/2,0,1.47);p.scale.setScalar(2.12);plant(p,'spirit',rng);
    for(const s of [-1,1])prop(group(g,width/2+s*2.42,0,3.33),'lamp');
  },[...pair,[0,1]]);
  add('siSpring','神隐泉',(g,rng)=>{
    round(g,0x46999b,0,.104,0,2.28,.25,2.31,24);
    round(g,0x74c9bc,0,.24,0,1.78,.033,1.78,24);
    for(let j=0;j<20;j++)stone(g,j%3?0x707367:0x8e925d,Math.cos(j*.314)*2.21,.26,Math.sin(j*.314)*2.21,.41+rng()*.37);
    bush(group(g,-1.78,0,-1.58),'fern',rng);prop(g,'fire');
  });
  labels.siShop='城下与山里';
  for(const [id,name,kind] of [['Shop','京町屋','shop'],['Sake','酒藏','sake'],['Tea','抹茶铺','tea'],['Inn','温泉旅笼','inn'],['Store','白壁土藏','store'],['Farm','茅葺民家','farm'],['Fisher','渔师小屋','fisher']]){
    add('si'+id,name,(g,rng)=>house(g,kind,rng),one,true);
  }
  function stall(g,fish,rng){
    const type=fish?0:Math.floor(rng()*3);
    const cloth=fish?0x23475b:[red,0x44634a,0x5e446b][type];
    if(type===1){
      roof(g,2.18,5.31,2.97,1.08,slate,.7);
      for(const x of [-2,2])lantern(g,x,1.78,1.17,.23);
    }
    if(type===2){
      for(const s of [-1,1])box(g,wood,s*2.28,1.43,0,.12,2.86,.13);
      box(g,oak,0,2.82,0,4.78,.086,.084);
      for(let j=-3;j<=3;j++)lantern(g,j*.62,2.41,.03,.203);
    }
    for(let j=-2;j<=2;j++){
      const p=group(g,j*.94,0,0);
      box(p,oak,0,.48,0,.94,.88,1.53);
      if(!type)box(p,j%2?white:cloth,0,2.34,0,.94,.13,2.64).rotation.x=.17;
      if(type!==2)box(p,j%2&&!type?white:cloth,0,1.93,1.27,.94,.41,.07);
      for(let k=0;k<4;k++)box(p,wood,k*.23-.35,.51,.777,.038,.82,.039);
      box(p,wood,0,.88,.79,.94,.07,.07);
      for(const s of [-1,1]){
        if(type!==2)box(p,wood,.418,1.07,s*.73,.084,2.14,.074);
        if(type===2){round(p,j%2?white:0x829499,0,1.14,s*.39,.164,.46,.21);continue}
        if(type===1){box(p,0xcfa467,0,1.01,s*.39,.78,.17,.57);continue}
        for(let k=-1;k<=1;k++){
          const item=stone(p,fish?0x82a8b7:k?0xe19437:0xb74427,k*.263,1.01,s*.36,.132);
          if(fish){item.scale.set(.74,.59,2.43);stone(p,ink,k*.263,1.06,s*.36+.19,.036)}
        }
      }
    }
  }
  add('siStall','仲见世摊铺',(g,rng)=>stall(g,false,rng),one,true);
  labels.siBoatHouse='渔港与离礁';
  add('siBoatHouse','舟屋 · 前端水面',shioTown.boatHouse,[[0,0],[0,1]]);
  add('siMarket','鱼市',(g,rng)=>stall(g,true,rng));
  add('siPier','木栈桥',g=>{deck(group(g,0,0,-3.91),6.74,2.32);prop(group(g,.51,.39,1.54),'basket')});
  for(const [id,name,kind] of [['Sail','弁才帆船','sail'],['Skiff','小早舟','skiff'],['Ferry','屋形渡船','canopy']])add('si'+id,name,g=>boat(g,kind));
  add('siTwins','结缘双岩',g=>{
    for(const s of [-1,1]){
      const h=s>0?1.62:2.81;
      stone(g,0x5d5a58,s*1.83,h*.31,0,1.18).scale.y=h*.61;
      round(g,wood,s*1.83,h,0,.058,1.16);
      beam(g,0xc79954,[s*1.83,h+.36,0],[0,1.79,0],.083);
      for(let j=1;j<=3;j++)box(g,white,j*s*.43,1.62+(h-1.43)*j*.235,0,.12,.32,.045).rotation.z=.22;
    }
  });
  add('siPillar','玄武岩海礁',(g,rng)=>columns(g,rng,14));
  add('siIslet','孤松岛',(g,rng)=>{
    stone(g,0x64645b,0,.11,0,2.43).scale.y=.66;
    plant(group(g,0,1.43,0),'pine',rng);
  });
  add('siArch','海蚀岩门',g=>{
    for(let j=0;j<=10;j++)stone(g,j%2?0x696b68:0x595c5d,2.47*Math.cos(j*.314),3.17*Math.sin(j*.314),0,1.14).scale.set(.91,1.04,1.27);
  });
  labels.siPine='草木';
  function each(spec,make){
    for(const [id,name] of Object.entries(spec))add('si'+id[0].toUpperCase()+id.slice(1),name,(g,rng)=>make(g,id,rng),null,true);
  }
  each({pine:'黑松',redpine:'赤松',cedar:'杉木',cypress:'桧木',cherry:'山樱',willow:'垂枝樱',maple:'红枫',green:'青枫',wisteria:'紫藤',bambooClump:'竹丛'},(g,id,rng)=>plant(g,id==='bambooClump'?'bamboo':id,rng));
  each({grass:'芒草',fern:'蕨丛',hydrangea:'绣球花'},bush);
  labels.siFox='山灵与动物';
  each({fox:'赤狐',white:'白狐',deer:'梅花鹿',cat:'三花猫',tanuki:'狸猫',gull:'海鸥',egret:'白鹭',koi:'锦鲤'},animal);
  labels.siLamp='街巷与供物';
  each({lamp:'石灯笼',lantern:'纸灯笼',ema:'绘马架',net:'渔网架',dry:'晒鱼架',barrel:'酒樽',basket:'鱼篓',flag:'家纹旗',fence:'竹篱',fire:'萤火'},prop);
  add('siStatue','石狐',g=>{box(g,0x787777,0,.26,0,1.62,.52,.86);animal(group(g,.13,.52),'statue')},null);
  function align(i,data,plan,selected){
    const busy=new Set(data.flatMap((o,n)=>n!==selected&&footprints[o.type]?occupied(o).map(hexKey):[]));
    for(let turn=0;turn<6;turn++){
      const rot=mod6(i.rot+turn),test={...i,rot};
      if(occupied(test).some((c,j)=>{
        const k=hexKey(c),b=plan.bases.get(k);
        return !b||busy.has(k)||plan.routes.has(k)||landforms.names[b.type]||
          (alpineTerrain.levels[b.type]&&!(shioTown.profiles[i.type]&&['greenRange','firHill'].includes(b.type)))||
          (i.type==='siBoatHouse'&&j? !landmarkWater.includes(b.type)||relief.height(b)!==relief.height(plan.bases.get(hexKey(i))):isWater(b.type));
      }))continue;
      if(shioTown.profiles[i.type]&&shioTown.error(test,plan))continue;
      i.rot=rot;return;
    }
  }
  return {ids,labels,water,align};
})();
