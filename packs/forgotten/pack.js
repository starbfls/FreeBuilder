const forgottenPack=(()=>{
  const ids=new Set(),labels={drift:'雪原与冻土',lostChapel:'墓园与旧城',winterStation:'交通与工业',lostTree:'林木与街景'};
  const one=[[0,0]],pair=[[0,0],[1,0]],row=[[-1,0],[0,0],[1,0]];
  const {tree,plot,slab,stoneGrey,iron,snow,powder}=frost;
  const {chapel,grave,angel, cemetery,fence}=winterMemory;
  const {apartment,palace,house,works}=winterTown;
  const {bench,stop,plaza,station,motor,crows}=winterStreet;
  function add(id,name,make,cells,random=false){
    ids.add(id);catalog[id]=name;
    if(cells)footprints[id]=cells;
    const build=(g,rng)=>{
      make(g,rng);
      briarStone.batch(g);
      if(railVehicles.has(id))for(const sign of [-1,1]){
        const bar=group(g,sign*3.04,.87,0);bar.name='drawbar'+sign;
        box(bar,iron,sign*(width-6.08)/4,0,0,(width-6.08)/2,.137,.21);
      }
      if(cells)for(const m of g.children)if(m.material===bankMaterial)m.material=winterDetails.aged;
    };
    if(random)registerProp(id,build);
    library[id]=new THREE.Group();
    build(library[id],randomSource(7));
  }
  for(const [id,name] of Object.entries({drift:'深雪原',thaw:'残雪荒地',permafrost:'冻土',frozenSquare:'雪覆广场',birches:'白桦林',winterFir:'雪松林',rowanWood:'花楸林',deadGrove:'枯树林'})){
    ids.add(id);catalog[id]=name;terrain.push(id);
    variedPlots.set(id,(p,rng)=>plot(id,p,rng));
    library[id]=modelFor({type:id,q:0,r:0,x:0,z:0});
  }
  add('lostChapel','永眠教堂 · 5格',chapel,[...row,[-1,1],[0,1]]);
  add('silentYard','寂静墓园 · 4格',cemetery,[...pair,[0,1],[1,1]]);
  add('keeper','守墓人小屋',p=>house(p,'keeper'),one);
  add('cultureHall','文化宫 · 2格',palace,pair);
  add('memorial','纪念广场 · 2格',plaza,pair);
  add('snowFlat','工人公寓',apartment,one,true);
  add('logHome','雪原木屋',p=>house(p,'logHome'),one);
  add('snowLibrary','图书馆 · 2格',p=>{
    const g=group(p,width/2,0,-.55);
    slab(g,0xb6aa94,0,0,0,9.94,3.96,3.48);
    for(let i=-3;i<=3;i++)frost.windowAt(g,i*1.31,2.1,1.79,1.02,2.88,i%2===0);
    box(g,iron,0,1.61,1.94,1.84,2.23,.16);
    for(const s of [-1,1])for(const x of [1.32,2.36]){
      round(g,frost.pale,x*s,2.1,2.39,.181,3.38,.158,10);
      slab(g,stoneGrey,x*s,.21,2.39,.49,.39,.5);
    }
    slab(g,stoneGrey,0,3.72,2.32,5.63,.43,1.53);
    frost.stairs(g,0,2.17,5.36);
    winterDetails.rail(group(g,0,4.08,1.48),9.54);
    for(const s of [-1,1]){
      winterDetails.gutter(g,s*4.86,1.82,3.98);
      winterDetails.fixture(group(g,s*.81,2.53,2.04));
      for(const x of [1.32,2.36])box(g,frost.pale,x*s,3.55,2.39,.58,.23,.54);
    }
    for(let i=-6;i<=6;i++)box(g,frost.pale,i*.4,3.94,3.112,.162,.29,.098);
  },pair);
  add('school','镇立学校 · 2格',p=>house(p,'school'),pair);
  add('department','百货商店',p=>house(p,'department'),one);
  add('kiosk','冬日报刊亭',p=>house(p,'kiosk'),one);
  add('winterStation','北境站 · 3格',station,row);
  add('heating','供暖厂 · 3格',p=>works(p,false),row);
  add('pithead','矿井塔 · 2格',p=>works(p,true),pair);
  add('warehouse','旧仓库 · 2格',p=>house(p,'warehouse'),pair);
  add('busStop','候车亭',stop,one);
  for(const [id,name] of Object.entries({snowDiesel:'蓝绿色柴油机车',blueCoach:'蓝色客车厢',freightVan:'货运车厢',frostBus:'苏式巴士',frostCar:'覆雪轿车'})){
    add(id,name,p=>motor(p,id),one);
  }
  add('lostTree','遗忘之树',(p,rng)=>{
    const g=group(p);g.scale.set(1.71,1.64,1.71);tree(g,rng,'deadGrove');
    fence(group(p,0,0,-1.62),4.47);
    for(let i=0;i<5;i++)powder(p,i-2,.07,1.51,1.04);
    grave(group(p,1.42,0,.49),rng);
  },one);
  add('birchHill','白桦雪丘 · 2格',(p,rng)=>{
    for(let j=0;j<5;j++){
      const g=group(p,j*2.13-.73,0,j%2?.62:-.51);
      const h=.71+Math.sin(j*.77)*1.23;
      round(g,stoneGrey,0,h/2,0,2.13,h,1.82,9);
      round(g,snow,0,h,0,1.89,.32,1.69,9);
      tree(group(g,0,h,0),rng,'birches');
    }
  },pair);
  add('snowRidge','覆雪岩脊 · 2格',winterPass.ridge,pair);
  add('passBell','引路钟亭',winterPass.bell,one);
  add('redFox','赤狐',winterPass.fox,null,true);
  add('icePool','冰封池塘',p=>{
    round(p,0x7694aa,0,.046,0,2.77,.091,2.77,14);
    for(let j=0;j<21;j++){
      const a=j*6.283/21;powder(p,2.62*Math.cos(a),.11,2.62*Math.sin(a),.69);
      if(j%4===0)frost.rod(p,0xb6ccd5,[.57*Math.cos(a+1),.101,.55*Math.sin(a+1)],[2.43*Math.cos(a),.101,2.43*Math.sin(a)],.016);
    }
  },one);
  for(const [id,name,species] of [['snowPine','雪松','winterFir'],['snowBirch','白桦','birches'],['redRowan','红果花楸','rowanWood']]){
    const make=(g,rng)=>tree(g,rng,species);
    registerTree(id,make);add(id,name,make);
  }
  add('mourningAngel','守望天使',angel);
  add('headstone','旧墓碑',grave,null,true);
  add('snowBench','积雪长椅',bench);
  add('ironFence','铁艺围栏',p=>fence(p,3.55));
  add('crows','乌鸦群',crows);
  add('winterLamp','旧街灯',p=>{
    round(p,iron,0,1.69,0,.098,3.38,.053);
    frost.rod(p,iron,[0,3.33,0],[.58,3.33,0]);
    round(p,frost.amber,.58,3.19,0,.18,.26);
    round(p,iron,.58,3.31,0,.33,.23,.09);
  });
  return {ids,labels};
})();

function forgottenDistrict(){
  const rows=[
    'fftttbbdddd',
    'fttttttdddf',
    'bttttttdddb',
    'rtkttrrdddb',
    'ddddddddddd',
    'bddppppppdr',
    'bffpppppddf'
  ];
  const types={f:'winterFir',t:'thaw',d:'drift',b:'birches',p:'frozenSquare',k:'permafrost',r:'rowanWood'};
  const data=[];
  rows.forEach((row,r)=>[...row].forEach((ch,q)=>data.push(tile(q,r,types[ch]))));
  for(const [q,r,id] of [[3,0,'lostChapel'],[4,1,'silentYard'],[1,2,'lostTree'],[2,2,'keeper'],
    [3,2,'crows'],[8,0,'heating'],[7,1,'pithead'],[9,1,'kiosk'],
    [7,2,'snowFlat'],[8,2,'snowFlat'],[9,2,'snowFlat'],[7,3,'snowFlat'],[8,3,'snowFlat'],[9,3,'snowFlat'],
    [4,4,'winterStation'],[2,4,'snowDiesel'],[1,4,'blueCoach'],[0,4,'blueCoach'],
    [1,5,'icePool'],[3,5,'busStop'],[5,5,'memorial'],[7,5,'cultureHall'],
    [4,6,'frostBus'],[6,3,'winterLamp'],[9,6,'logHome']])data.push(tile(q,r,id));
  for(let q=0;q<11;q++)if(q<3||q>5)data.push(makePath(q,4,'rail'));
  for(let q=3;q<=8;q++)data.push(makePath(q,6,'asphalt'));
  for(let q=2;q<=4;q++)data.push(makePath(q,3,'snow'));
  return data;
}
