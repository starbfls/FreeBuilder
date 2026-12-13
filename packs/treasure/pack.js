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
  registerProp('reef',islandNature.reef);
  add('reef','海礁',islandNature.reef,one);
  registerProp('coral',islandExtras.coral);
  add('coral','珊瑚礁',islandExtras.coral,one);
  add('schooner','双桅帆船',islandExtras.schooner,one);
  add('camp','篝火',islandExtras.camp);
  add('barrels','木桶组',islandExtras.barrels);
  add('hammock','吊床',islandExtras.hammock,one);
  add('wreck','海盗沉船',islandModels.wreck,one);
  add('dinghy','小艇',islandModels.dinghy,one);
  add('chest','宝箱',islandModels.chest);
  add('flag','海盗旗',islandModels.flag);
  function turtle(p,rng){
    const g=group(p);g.scale.setScalar(.68+rng()*.38);
    stone(g,0xb5ab65,0,.24,0,.79).scale.set(1.24,.47,1);
    stone(g,0x51683b,0,.341,0,.731).scale.set(1.28,.6,1);
    for(let j=0;j<7;j++){
      const r=j?.478:0;
      round(g,j%2?0x687a42:0x7d813d,r*Math.cos(j*1.047),j?.65:.78,r*.78*Math.sin(j*1.047),.238,.057,.206,6);
    }
    stone(g,0x839452,.964,.38,0,.286);
    for(const s of [-1,1]){
      stone(g,0x253527,1.105,.451,s*.189,.051);
      for(const x of [-.54,.49]){
        const fin=stone(g,0x728448,x,.17,s*.693,.39);
        fin.scale.set(.55,.269,1.469);fin.rotation.y=s*.72;
      }
    }
  }
  registerProp('beachTurtle',turtle);
  add('beachTurtle','沙滩海龟',turtle);
  add('fishRack','晒网架',g=>{
    for(const s of [-1,1])round(g,0x89562f,s*1.32,.988,0,.094,1.981);
    for(let j=0;j<=12;j++){
      const x=j*.22-1.32,y=1.44+.207*x*x;
      londonFinish.bar(g,0x9a7848,[x,y,0],[x,y-1.008,.193],.016);
      if(j%2===0)stone(g,0xc8482e,x,y,0,.101);
      if(j<12)for(let k=0;k<=5;k++)londonFinish.bar(g,0xc9a972,[x,y-k*.203,k*.038],[x+.22,1.44+.207*(x+.22)**2-k*.203,k*.038],.017);
    }
    for(const x of [-.72,.18,.63])stone(g,0x578994,x,1.056,.182,.162).scale.set(.64,1.81,.51);
  });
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
    tile(0,4,'coral'),tile(2,5,'camp'),tile(-1,6,'hammock'),tile(3,3,'barrels'),tile(1,4,'beachTurtle'),tile(3,5,'fishRack'));
  return out;
}
