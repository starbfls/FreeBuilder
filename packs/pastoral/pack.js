const pastoralPack=(()=>{
  const ids=new Set(),labels={pfMeadow:'林场与牧草甸',pfSawmill:'林业与山村',pfFalls:'林谷地标',pfSpruce:'树木与林间动物',pfLogs:'牧场与生活'};
  const one=[[0,0]],pair=[[0,0],[1,0]],trio=[[-1,0],[0,0],[1,0]];
  const add=(id,name,make,cells,random=false,raw=false)=>{
    ids.add(id);catalog[id]=name;
    if(cells)footprints[id]=cells;
    const build=(g,rng)=>{
      if(raw){make(g,rng);return}
      make(group(g),rng);
      batchScenery(g);
    };
    if(random)registerProp(id,build);
    assets.build(id,build,12);
  };
  const woods={pfMeadow:'山地牧草甸',pfSpruces:'云杉密林',pfLarches:'金色落叶松林',pfBeeches:'山毛榉林',pfClearing:'林间空地',pfLogging:'采伐林场',pfFlowers:'高山野花甸',pfPasture:'山地牧场'};
  for(const [id,name] of Object.entries(woods)){
    ids.add(id);catalog[id]=name;terrain.push(id);
    const make=(g,rng)=>pastoralForest.plot(g,rng,id);
    variedPlots.set(id,make);
    assets.build(id,(g,rng)=>{
      make(g,rng);
      if(id==='pfPasture')pastoralForest.perimeter(g,{q:0,r:0},new Map());
    });
  }
  add('pfSawmill','水力锯木厂 · 4格',pastoralWater.mill,[[0,0],[0,-1],[1,-1],[1,-2]],false,true);
  add('pfManor','皇家狩猎庄园 · 3格',(g,rng)=>{
    pastoralHouses.house(g,rng,'lodge');
    for(const s of [-1,1]){
      tree(g,s*7,-.83,5.27,rng);tree(g,s*8.46,1.08,3.8,rng);
      hedge(g,s*5.31,2.4,3.45);
      for(let j=0;j<4;j++)stone(g,0x92886f,s*(5.2+rng()),.22,j*.56,.49);
    }
  },trio);
  add('pfInn','山间旅馆 · 2格',(g,rng)=>{
    const h=group(g,2.37,0,0);h.scale.setScalar(.9);pastoralHouses.house(h,rng,'inn');
    const wing=group(g,6.51,0,0);wing.scale.setScalar(.64);pastoralHouses.shed(wing,'office');
    tree(g,-1.98,-.38,4,rng);
  },pair);
  add('pfOffice','林业管理所 · 2格',(g,rng)=>{
    pastoralHouses.shed(g,'office');
    pastoralHouses.tower(group(g,7,0,-.57));
    pastoralForest.pile(group(g,4,0,.62));
  },pair);
  add('pfDairy','奶酪工坊',g=>pastoralHouses.shed(g,'dairy'),one);
  add('pfFarm','阿尔卑斯农舍',(g,rng)=>pastoralHouses.house(g,rng,'farm'),one,true);
  add('pfBarn','山地牛棚',g=>pastoralHouses.shed(g,'barn'),one);
  add('pfLookout','林间瞭望塔',pastoralHouses.tower,one);
  add('pfChapel','山村小礼拜堂',pastoralHouses.chapel,one);
  add('pfYard','木材堆放场 · 2格',g=>{
    for(let n=0;n<4;n++)pastoralForest.pile(group(g,n*2.52-.26,0,n%2?.54:-.397));
    pastoralLife.prop(group(g,3,0,-1.63),'pfSign');
  },pair);
  add('pfFalls','虹雾大瀑布 · 4格',pastoralWater.falls,[...trio,[1,-1]],false,true);
  add('pfAncient','百年云杉林 · 3格',(g,rng)=>{
    for(let n=-3;n<=3;n++){
      const t=group(g,n*2.68,0,rng()*2.68-1.39);
      t.scale.setScalar(1.34+.42*rng());pastoralForest.sapling(t,'pfSpruce',rng);
    }
  },trio);
  add('pfGlade','鹿鸣林谷 · 3格',(g,rng)=>{
    for(const s of [-1,1])for(let n=0;n<4;n++)tree(g,s*(5.35+rng()*2.52),n-2,3.2+rng()*3,rng);
    for(let j=-1;j<=1;j++)pastoralLife.creature(group(g,j*2.54,0,.61*Math.cos(j*2)),'pfHart',rng);
  },trio);
  add('pfBoulder','青苔巨岩 · 2格',(g,rng)=>{
    for(let k=0;k<19;k++){
      const x=rng()*9.7-1.6,z=rng()*3.49-1.75,h=.69+rng()*1.74;
      stone(g,0x777368,x,h*.39,z,h);
      stone(g,0x6a813e,x,h*1.17,z,h*.76).scale.y=.29;
    }
  },pair);
  add('pfSpring','林间泉潭 · 2格',(g,rng)=>{
    round(g,0x5baea4,3.44,.079,0,2.46,.16,2.42,32).scale.x=1.89;
    for(let n=0;n<28;n++){
      const a=n*6.28/28;
      stone(g,n%2?0x808069:0x9d9584,3.44+Math.cos(a)*4.37,.19,Math.sin(a)*2.29,.43+rng()*.52);
    }
    tree(g,7.88,-1,4.29,rng);tree(g,-.88,.75,3.44,rng);
  },pair);
  for(const [id,name] of Object.entries({pfSpruce:'欧洲云杉',pfLarch:'金色落叶松',pfBeech:'山毛榉'})){
    add(id,name,(g,rng)=>{g.scale.setScalar(.76+rng()*.39);const t=group(g);pastoralForest.sapling(t,id,rng)},null,true,true);
  }
  for(const [id,name] of Object.entries({pfHart:'赤鹿',pfCow:'山地奶牛',pfHorse:'山地马',pfGoat:'山羊',pfBoar:'野猪',pfDog:'山地猎犬',pfSquirrel:'赤松鼠'}))
    add(id,name,(g,rng)=>pastoralLife.animal(g,id,rng),null,true);
  for(const [id,name] of Object.entries({pfLogs:'原木堆',pfCart:'木材运输车',pfSign:'林间路牌',pfStump:'伐木树桩',pfTent:'野外帐篷',pfHay:'晒草架',pfTrough:'木质饮水槽',pfMilk:'牛奶桶',pfFence:'木围栏',pfShrine:'山间小神龛'}))
    add(id,name,(g,rng)=>pastoralLife.prop(g,id,rng));
  const plateauAssets=new Set(['pfMeadow','pfSpruces','pfLarches','pfFlowers','pfFarm','pfLookout',
    'pfSpruce','pfLarch','pfHorse','pfSign','pfShrine','pfBeeches']);
  return {ids,labels,woods,plateauAssets};
})();

// A hanging lake drains into the mill stream. Keep each building on a level shelf.
function pastoralLevel(q,r){
  if(r<=-4)return r===-5&&q!==-2?5:4;
  if(r===-3)return q>=-4&&q<=-3?4:3;
  if(r===-2)return q===-4?4:q>=-2&&q<=0?2:3;
  if(r===-1)return q<=-4?3:2;
  if(r<=1)return q>=4?1:2;
  if(r===2)return 2;
  if(q<=-1)return r===5?4:3;
  return Math.min(4,2+Math.floor((r-2+Math.max(0,q-3))/2));
}
function pastoralDistrict(){
  const data=[],rng=randomSource(631),plots=new Map();
  for(let r=-5;r<=5;r++)for(let q=-6;q<=6;q++){
    const forest=r<=-3||q===-6||q===6;
    const roll=rng();
    const type=r===0?'river':forest?roll<.49?'pfSpruces':roll<.77?'pfLarches':'pfBeeches':
      r>=3&&q<=-1?'pfPasture':r<0&&q<-2?'pfLogging':roll<.38?'pfFlowers':'pfMeadow';
    const base=tile(q,r,type);
    base.altitude=pastoralLevel(q,r);
    if(!r)base.ground={type:'pfMeadow',rot:0};
    plots.set(hexKey(base),base);data.push(base);
  }
  function put(q,r,type,rot=0){
    const obj=tile(q,r,type,rot);data.push(obj);
    if(footprints[type])for(const c of occupied(obj)){
      const b=plots.get(hexKey(c));if(b.type!=='river')b.type=type==='pfFalls'?'pfMeadow':'pfClearing';
    }
  }
  for(const [q,r] of [[-3,-3],[-4,-3],[-4,-2],[-4,-1]]){
    Object.assign(plots.get(q+','+r),{type:r===-1?'river':'lake',ground:{type:'pfMeadow',rot:0}});
  }
  for(const q of [-4,-3,-1,2,3]){
    plots.get(q+',-5').type='greenRange';
  }
  plots.get('-2,-3').type='pfClearing';
  plots.get('1,-3').type='pfFlowers';
  plots.get('2,-3').type='pfMeadow';
  plots.get('0,-3').type='pfClearing';
  for(const [q,r] of [[-5,-5],[-6,-4],[0,-5],[4,-5],[5,-5],[6,-4]]){
    const hill=plots.get(q+','+r);hill.type='firHill';
    put(q,r,'pfSpruce');
  }
  put(-3,-4,'pfFalls');put(2,-4,'pfManor');put(5,-4,'pfLookout');
  put(-2,0,'pfSawmill');put(-6,-1,'pfYard');put(-6,-3,'pfOffice');
  put(3,-2,'pfGlade');put(5,-1,'pfBoulder');
  put(-5,1,'pfSpring');put(-3,2,'pfBarn');put(2,1,'pfDairy');
  put(4,1,'pfFarm');put(2,3,'pfInn');put(5,3,'pfChapel');
  put(-1,2,'pfFarm');put(1,4,'pfFarm');put(3,5,'pfFarm');put(5,5,'pfFarm');
  put(-5,5,'pfAncient');
  for(let r=-3;r<=4;r++)data.push(makePath(0,r,'dirt'));
  for(let q=1;q<=5;q++)data.push(makePath(q,2,'dirt'));
  put(-3,-1,'pfCart');put(-3,-2,'pfLogs');put(0,-4,'pfHart');
  put(1,1,'pfTrough');put(1,3,'pfSign');put(3,1,'pfMilk');put(4,4,'pfShrine');
  put(-2,4,'pfHorse');put(-2,3,'pfCow');put(-4,3,'pfCow');put(-3,4,'pfHay');put(-1,4,'pfGoat');
  put(2,4,'pfDog');put(-5,-2,'pfStump');put(5,-3,'pfBoar');
  put(-2,1,'pfTent');put(-3,1,'pfLarch');put(4,-1,'pfBeech');
  return data;
}