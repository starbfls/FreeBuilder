const treasurePack=(()=>{
  const ids=new Set();
  const labels={sea:'海岸地貌',cave:'地标与建筑',palm:'树木与物件'};
  const one=[[0,0]];
  function add(id,name,make,cells){
    ids.add(id);
    catalog[id]=name;
    if(cells)footprints[id]=cells;
    const model=new THREE.Group();
    make(model,randomSource(7));
    library[id]=model;
  }
  waters.push('sea');
  terrain.push('sea');
  add('sea','海水',p=>p.add(islandSea({q:0,r:0},new Map([['1,0',{type:'sand'}]])).clone()));
  registerTree('palm',islandNature.palm);
  registerTree('banyan',islandNature.banyan);
  for(const [id,name] of Object.entries({sand:'细沙滩',shells:'贝壳滩',turf:'海岸草地',palms:'椰林',jungle:'热带密林'})){
    terrain.push(id);
    const build=(p,rng)=>islandNature.plot(id,p,rng);
    variedPlots.set(id,build);
    add(id,name,build);
  }
  add('cave','藏宝洞 · 5格',islandModels.cave,[[0,0],[-1,0],[1,0],[0,-1],[1,-1]]);
  add('seaArch','海蚀拱 · 2格',islandExtras.seaArch,[[0,0],[1,0]]);
  add('lighthouse','海岸灯塔',islandExtras.lighthouse,one);
  add('hut','渔屋',islandModels.hut,one);
  add('lookout','瞭望台',islandModels.lookout,one);
  add('pier','木码头',p=>{
    const deck=group(p);
    deck.rotation.y=Math.PI/2;
    islandModels.pier(deck);
  },one);
  add('palm','椰子树',islandNature.palm);
  add('banyan','热带榕树',islandNature.banyan);
  variedPlots.set('reef',islandNature.reef);
  add('reef','海礁',islandNature.reef,one);
  variedPlots.set('coral',islandExtras.coral);
  add('coral','珊瑚礁',islandExtras.coral,one);
  add('schooner','双桅帆船',islandExtras.schooner,one);
  add('camp','篝火',islandExtras.camp);
  add('barrels','木桶组',islandExtras.barrels);
  add('hammock','吊床',islandExtras.hammock,one);
  add('wreck','海盗沉船',islandModels.wreck,one);
  add('dinghy','小艇',islandModels.dinghy,one);
  add('chest','宝箱',islandModels.chest);
  add('flag','海盗旗',islandModels.flag);
  return {ids,labels};
})();

function treasureDistrict(){
  const types={W:'sea',S:'sand',B:'shells',P:'palms',G:'turf',J:'jungle'};
  const rows=[
    [0,'WWWWWWWWW'],
    [0,'WWWWWGGPS'],
    [-1,'WWWWWGSGJ'],
    [-1,'WWWWSSSGG'],
    [-2,'WWWBSGPJ'],
    [-2,'WSPSSGJ'],
    [-2,'WSGGJP'],
    [-2,'WSPJB']
  ];
  const out=[];
  rows.forEach(([start,row],r)=>[...row].forEach((c,n)=>out.push(tile(start+n,r,types[c]))));
  out.push(tile(5,2,'cave'),tile(7,3,'lookout'),tile(2,3,'pier'),tile(1,3,'dinghy',1),
    tile(1,1,'wreck',0),tile(6,0,'reef'),tile(-1,3,'reef'),tile(-2,6,'reef'),
    tile(1,5,'hut'),tile(0,6,'hut',1),tile(3,4,'palm'),tile(1,6,'banyan'),
    tile(2,0,'seaArch'),tile(8,0,'lighthouse'),tile(2,2,'schooner'),
    tile(0,4,'coral'),tile(2,5,'camp'),tile(-1,6,'hammock'),tile(3,3,'barrels'));
  return out;
}
