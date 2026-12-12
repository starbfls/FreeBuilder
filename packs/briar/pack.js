const briarPack=(()=>{
  const ids=new Set(),one=[[0,0]];
  const labels={moor:'高地与田野',hillfort:'地标与村庄',oakTree:'树木与物件'};
  const {tree,pasture,cottage,mill,abbey,cross}=briarVillage;
  function add(id,name,make,cells){
    ids.add(id);catalog[id]=name;
    if(cells)footprints[id]=cells;
    const model=new THREE.Group();
    make(model,randomSource(7));
    briarStone.batch(model);
    library[id]=model;
  }
  for(const [id,name] of Object.entries({moor:'高地草原',heath:'石楠花原',oakwood:'古橡树林',deadwood:'枯木林'})){
    ids.add(id);catalog[id]=name;terrain.push(id);
    const build=(p,rng)=>pasture(id,p,rng);
    variedPlots.set(id,build);
    library[id]=modelFor({type:id,q:0,r:0,x:0,z:0});
  }
  for(const [id,name] of Object.entries({wheat:'金色麦田',vegetables:'菜田',plough:'耕地'})){
    ids.add(id);catalog[id]=name;terrain.push(id);
    library[id]=briarFields.field({type:id,q:0,r:0});
  }
  add('hillfort','山城 · 6格',briarStone.castle,[[0,0],[-1,0],[1,0],[-1,1],[0,1],[1,1]]);
  add('abbey','修道院 · 4格',abbey,[[0,0],[1,0],[0,1],[1,1]]);
  add('elderOak','千年橡树',p=>tree(p,randomSource(14)),one);
  library.elderOak.children[0].geometry.scale(1.37,1.39,1.37);
  add('darkManor','绯月庄园',p=>cottage(p,'manor'),one);
  add('crofter','茅草农舍',p=>cottage(p,'farm'),one);
  add('windmill','风车',mill,one);
  add('smithy','铁匠铺',p=>cottage(p,'smithy'),one);
  add('well','石井',p=>{
    for(let n=0;n<12;n++){
      const side=group(p);side.rotation.y=n*Math.PI/6;
      box(side,n%2?0xa29378:0x817766,0,.49,.93,.49,.98,.31);
    }
    round(p,0x457279,0,.56,0,.85,.07);
    for(const s of [-1,1]){
      box(p,0x6a4830,s*.97,1.39,0,.16,2.78,.16);
      box(p,0x794e38,0,2.76,s*.53,2.74,.19,1.37).rotation.x=.56*s;
    }
    round(p,0x694933,0,1.87,0,.12,2.45).rotation.z=Math.PI/2;
    round(p,0xb39363,0,1.47,0,.033,.81);
    round(p,0x805034,0,1.12,0,.23,.36,.28);
  },one);
  for(const [id,name] of [['oakTree','橡树'],['bareOak','枯橡树']]){
    const make=(p,rng)=>tree(p,rng,id==='bareOak');
    registerTree(id,make);add(id,name,make);
  }
  add('ringCross','石十字',cross);
  add('sheep','绵羊',p=>{
    for(const s of [-1,1])for(const k of [-1,1])round(p,0x453731,s*.33,.23,k*.18,.065,.46);
    stone(p,0xeee1c8,0,.63,0,.48).scale.set(1.4,.91,.92);
    stone(p,0x423832,.55,.72,0,.29);
    for(const s of [-1,1])stone(p,0x564738,.49,.88,s*.26,.12);
  });
  add('hayrick','干草垛',p=>{
    round(p,0xbc8c44,0,.67,0,1.22,1.34,.96,12);
    round(p,0xd5a64d,0,1.68,0,1.17,.92,.19,12);
    round(p,0x775333,0,1.36,0,.075,2.42);
    for(const y of [.36,.89])round(p,0x986633,0,y,0,1.26-y*.19,.055,undefined,12);
  });
  add('oathFlag','骑士旗',p=>{
    round(p,0x654325,0,1.71,0,.07,3.42);
    briarStone.banner(p,0,2.46,.13);
    stone(p,0xd2a449,0,3.48,0,.13);
  });
  return {ids,labels};
})();

function briarDistrict(){
  const codes={G:'moor',H:'heath',O:'oakwood',D:'deadwood',W:'wheat',V:'vegetables',P:'plough',R:'river'};
  const rows=[
    [0,'OHGHHGDO'],[0,'GGGHHGGD'],[-1,'HGGGGGGGD'],
    [-1,'OGGHGHGH'],[-2,'RRRRRRRRR'],[-2,'GGGHHWWW'],
    [-3,'HGGGGWWW'],[-3,'GGVVWWWW'],[-3,'OGVVPPH']
  ];
  const out=[];
  rows.forEach(([start,row],n)=>[...row].forEach((code,k)=>out.push(tile(start+k,n-1,codes[code]))));
  out.push(tile(1,0,'hillfort'),tile(5,0,'abbey'),tile(4,-1,'darkManor'),
    tile(0,4,'windmill'),tile(-2,4,'crofter'),tile(-2,5,'crofter',1),
    tile(-1,5,'well'),tile(-3,6,'smithy'),tile(3,5,'elderOak'),
    tile(-1,4,'hayrick'),tile(2,2,'oathFlag'),tile(6,2,'ringCross'),tile(5,2,'bareOak'));
  for(const [x,z] of [[-1.42,.84],[.54,-1],[1.14,1.32]])out.push({...tile(-2,6,'sheep'),x,z});
  out.push(makePath(3,1,'dirt','bend',3));
  for(const [q,r] of [[3,2],[2,3],[1,4],[0,5]])out.push(makePath(q,r,'dirt'));
  return out;
}
