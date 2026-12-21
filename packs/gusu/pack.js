const gusuPack=(()=>{
  const ids=new Set(),labels={suAutumn:'水巷与秋林',rainGarden:'园林与街坊',oldMaple:'山石与古木',rickshaw:'车马与市井',silkWheel:'丝作与庭院',wupeng:'水上风物'};
  const one=[[0,0]],pair=[[0,0],[1,0]],row=[[-1,0],[0,0],[1,0]];
  const {tree,terrainModel,bamboo,rock}=suNature;
  const {garden,tower,bridge,tea}=suLandmarks;
  const {wheel,silk,atelier,inn,temple,boat,koi}=suStreet;
  function add(id,name,make,cells){
    ids.add(id);catalog[id]=name;
    if(cells)footprints[id]=cells;
    assets.build(id,(g,rng)=>{
      make(g,rng);
      briarStone.batch(g);
      // Canvas lettering needs its own material after the static mesh is batched.
      if(id==='jiangnanStation'){
        const board=group(g,0,0,-1.47);
        board.scale.y=1.46;
        londonArchitecture.signboard(board,'江 南 車 站',2.21,1.79,.156,0x214038);
      }
      if(id==='suTheatre')londonArchitecture.signboard(g,'江 南 戲 園',2.24,3.32,1.67,0x244137);
      if(id==='suBookHall')londonArchitecture.signboard(g,'姑 蘇 書 場',1.84,2.18,1.86,0x572e20);
    });
  }
  for(const [id,name] of Object.entries({suAutumn:'秋草地',suMoss:'苔庭',suPaving:'青砖院',mapleGrove:'丹枫林',goldGrove:'银杏林',suBamboo:'翠竹林',silkGrove:'桑林',osmanthusGrove:'桂花林',bananaGrove:'芭蕉林'})){
    ids.add(id);catalog[id]=name;terrain.push(id);
    variedPlots.set(id,(p,rng)=>terrainModel(p,id,rng));
    assets.register(id,()=>modelFor({type:id,q:0,r:0,x:0,z:0}));
  }
  add('rainGarden','听雨园 · 6格',garden,[...row,[-1,1],[0,1],[1,1]]);
  add('yunyan','云岩古塔',tower,one);
  add('moonBridge','月桥 · 3格',bridge,row);
  add('mapleTemple','枫桥古寺',temple,[[0,0],[1,0],[0,1]]);
  add('silkHall','织造坊 · 2格',atelier,pair);
  add('jiangnanStation','江南车站 · 2格',jiangnanStation,pair);
  add('suTheatre','江南戏园 · 2格',suCulture.theatre,pair);
  add('suBookHall','姑苏书场',suCulture.bookHall,one);
  add('suInn','茶楼 · 2格',inn,pair);
  add('suHouse','水巷人家',p=>suCraft.hall(p,4.27,3.04),one);
  add('suTea','竹影茶亭',(p,rng)=>{tea(p);bamboo(group(p,1.51,0,-1.62),rng)},one);
  add('lotusPavilion','荷风亭',suLandmarks.pavilion,one);
  add('oldMaple','丹枫古树',(p,rng)=>{
    const g=group(p);g.scale.set(1.48,1.32,1.48);
    tree(g,'suMaple',rng);
    rock(group(p,-1.68,0,.81));
    for(let i=0;i<53;i++)box(p,0xb54123,rng()*4-2,.06,rng()*4-2,.17,.025,.11).rotation.y=i;
  },one);
  add('lionGarden','狮林叠石 · 3格',suGardens.lion,[[0,0],[1,0],[0,1]]);
  add('oldOsmanthus','百年桂树',suGardens.oldTree,one);
  add('wineStream','曲水流觞 · 2格',suGardens.stream,pair);
  add('plumHill','梅林小丘 · 2格',suGardens.hill,pair);
  add('suCliff','玲珑假山',(p,rng)=>{
    for(let i=-1;i<=1;i++)rock(group(p,i*1.26,0,i*.53));
    tree(group(p,0,1.5,0),'suPine',rng);
  },one);
  for(const [id,name] of Object.entries({suMaple:'红枫',suGinkgo:'银杏',suPine:'庭松',suMulberry:'桑树'})){
    const make=(p,rng)=>tree(p,id,rng);
    registerTree(id,(p,rng)=>{
      const model=new THREE.Group();
      make(model,rng);briarStone.batch(model);p.add(model);
    });add(id,name,make);
  }
  add('rickshaw','黄包车',suStreet.rickshaw,one);
  add('silkWheel','缫丝车',wheel);
  add('silkRack','晾绸架',silk);
  // Keep old placements loadable without listing these components.
  for(const [id,name,w] of [['moonGate','月洞门',4.12],['suWall','漏窗墙',3.46]]){
    assets.build(id,g=>suCraft.wall(g,w,id==='moonGate'));
    Object.defineProperty(catalog,id,{value:name,enumerable:false});
  }
  add('suGo','围棋石桌',suCulture.go);
  add('suQin','古琴台',suCulture.qin);
  add('suParasol','油纸伞摊',suCulture.parasols);
  add('suFrame','苏绣绷架',suCulture.frame);
  add('suJar','青花荷缸',suCulture.jar);
  add('suTeaSet','茶席',suCulture.teaSet);
  add('suStep','汀步石',p=>stone(p,suCraft.ash,0,.042,0,.62).scale.set(1.21,.14,.8));
  add('taihu','太湖石',rock);
  add('suLantern','灯笼架',p=>{
    box(p,suCraft.wood,0,1.23,0,.14,2.46,.14);
    box(p,suCraft.wood,0,2.26,0,1.63,.13,.14);
    for(const s of [-1,1])suCraft.lantern(p,s*.61,1.98,0);
  });
  add('wupeng','乌篷船',boat);
  registerProp('suKoi',koi);
  add('suKoi','锦鲤群',koi);
  return {ids,labels};
})();

function gusuDistrict(){
  const rows=[
    'mmmmlmggb',
    'mmmmllmgb',
    'bmmallmaa',
    'appplpppa',
    'mmmallmmb',
    'apppwpppa',
    'ssaalamfm'
  ];
  const types={m:'suMoss',a:'suAutumn',p:'suPaving',g:'goldGrove',f:'mapleGrove',l:'lake',w:'wide',s:'silkGrove',b:'suBamboo'};
  const out=[];
  rows.forEach((row,j)=>[...row].forEach((key,i)=>{
    const q=i-4,r=j-3;
    if((r===-3&&q<-3)||(r===3&&q>2))return;
    out.push(tile(q,r,types[key],key==='w'?1:0));
  }));
  for(const [q,r,id] of [
    [-2,-3,'rainGarden'],[2,-2,'yunyan'],[0,0,'moonBridge'],
    [-4,1,'mapleTemple'],[3,0,'suHouse'],[2,1,'suTea'],
    [-2,2,'silkHall'],[1,2,'suInn'],[-1,-1,'oldMaple'],
    [1,3,'suCliff'],[0,-2,'wupeng'],[0,1,'suKoi'],[-3,-1,'suLantern'],
    [3,-1,'suMaple'],[-2,1,'silkRack'],[-3,2,'silkWheel']
  ])out.push(tile(q,r,id));
  out.find(i=>i.type==='suLantern').x=-1.52;
  for(const q of [-4,-3,-2,2])out.push(makePath(q,0,'stone'));
  for(let i=0;i<9;i++){
    const x=-25.12+.55*i,z=-10.16+.86*i;
    const {q,r}=cell(new THREE.Vector3(x,0,z));
    const origin=centre(q,r);
    out.push({...tile(q,r,'suStep'),x:x-origin.x,z:z-origin.z});
  }
  return out;
}
