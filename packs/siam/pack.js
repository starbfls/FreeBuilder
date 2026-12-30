const siamPack=(()=>{
  const {scale,ivory,gold,red,jade,sand,wood,hall,stupa,stairs,guardian}=siamCraft;
  const {house,boat,bridge,hub,arm,fruit}=siamVillage;
  const one=[[0,0]],row=[[-1,0],[0,0],[1,0]],ring=[...one,...directions];
  const ids=new Set(),labels={},wind=new Set(['smJungle','smPalms','smBanana','smRice','smLotus','smTree','smFire','smFlower','smFan']);
  const boats=new Set(['smBarge','smFruit','smFerry','smCanoe']);
  const decks=new Set(['smTeak','smHut','smShop','smInn','smSala','smMarket','smWalk']);
  const bridges=new Set(['smNaga','smBamboo']);
  function add(id,name,make,shape=one,vary=false){
    ids.add(id);catalog[id]=name+(shape.length>1?' · '+shape.length+'格':'');
    footprints[id]=shape;
    const build=(g,rng)=>{make(g,rng);batchScenery(g)};
    if(vary)registerProp(id,build);
    assets.build(id,build);
  }
  labels.smRiver='河流与水乡';
  ids.add('smRiver');catalog.smRiver='湄南河';terrain.push('smRiver');waters.push('smRiver');waterTools.push('smRiver');waterRadius.smRiver=2.57;
  assets.build('smRiver',g=>{
    const i={...tile(0,0,'smRiver'),ground:{type:'smGrass',rot:0}},bases=new Map([[hexKey(i),i]]),routes=new Map(),outlets=new Map();
    g.add(hydro.model(i,{bases,routes,outlets,blocked:new Set(),hydro:waterGraph(bases,routes,outlets)}));
  });
  labels.smGrass='雨林与稻田';
  for(const [id,name,c] of [
    ['smGrass','热带草甸',0x8eaa53],['smClay','赭红土',0xb96e47],['smCourt','王城石坪',0xd3bd95],
    ['smJungle','季雨密林',0x4a793d],['smPalms','椰林',0x96a654],['smBanana','芭蕉园',0x719447],
    ['smLotus','莲花湿地',0x8eaa53],['smRice','水稻田',0x93bd84],['smRock','石灰岩峰',0x6c873f]]){
    ids.add(id);catalog[id]=name;terrain.push(id);shoreSoils[id]=c;
    const build=(g,rng)=>{
      round(g,0x77523c,0,-.52,0,3.98,.54,4,6);
      round(g,0x78613e,0,-.205,0,4,.15,4,6);
      round(g,c,0,-.07,0,4,.14,4,6);
      const p=group(g);siamNature.terrain(p,rng,id);
      if(p.children.length)batchScenery(p);
    };
    variedPlots.set(id,build);assets.build(id,build);
  }
  add('smTree','千年榕树',(g,r)=>siamNature.canopy(g,9,r,'banyan'),row);
  add('smFire','凤凰木',(g,r)=>siamNature.canopy(g,4.35,r,'fire'),one,true);
  add('smFlower','鸡蛋花树',(g,r)=>siamNature.canopy(g,3.63,r,'flower'),one,true);
  add('smFan','旅人蕉',g=>{
    for(let j=-6;j<=6;j++){
      const p=group(g);p.rotation.z=j*.194;p.rotation.y=Math.PI/2;
      siamNature.leaf(p,3.37,.35,4.34,siamNature.green[1+Math.abs(j)%4]);
      siamCraft.beam(p,0x779535,[0,0,0],[0,2.52,1.31],.087);
    }
  });
  registerProp('smFan',(g,rng)=>{
    const fan=library.smFan.clone();fan.scale.set(.8+rng()*.33,.78+rng()*.45,1);
    fan.rotation.y=(rng()-.5)*.8;g.add(fan);
  });
  add('smFalls','雨林瀑布',siamNature.falls);
  labels.smPalace='金塔王城';
  add('smPalace','暹罗大王宫',siamCraft.palace,ring);
  add('smTemple','翡翠佛寺',g=>{
    const p=group(g);p.rotation.y=Math.PI/2;
    hall(p,4.92,12.41,jade);stairs(group(p,0,0,6.32),2.27,5,.64,2.4);
    for(const s of [-1,1])guardian(scale(group(p,s*1.95,0,7.63),.78));
  },row);
  add('smDawn','黎明神殿',siamCraft.dawn,ring);
  add('smStupa','金莲佛塔',stupa);
  add('smSummit','云顶山寺',siamVillage.mountain,row);
  add('smRuins','古王城遗迹',siamVillage.ruins,row);
  labels.smTeak='水上市集';
  for(const [id,name] of Object.entries({smTeak:'柚木高脚屋',smHut:'河畔竹屋',smShop:'暹罗商铺',smInn:'水上客栈',smSala:'泰式凉亭'}))
    add(id,name,(g,r)=>house(g,id,r),one,true);
  add('smMarket','水上集市',(g,r)=>{
    for(const j of [-1,0,1]){
      house(group(g,j*width),j?'smStall':'smShop',r);
      if(j)box(g,wood,j*width/2,.757,0,2.03,.155,1.39);
    }
  },row);
  add('smGate','王城门楼',g=>{
    for(const s of [-1,1]){
      box(g,ivory,s*1.57,1.81,0,1.06,3.62,1.53);
      box(g,gold,s*1.57,3.34,0,1.24,.25,1.77);
    }
    siamCraft.gable(group(g,0,3.62),5.24,2.41,1.72,red);
    siamCraft.spire(group(g,0,5.25),.59);
  });
  add('smMonks','僧舍',g=>hall(scale(g,.56),6.16,7.46,red,1));
  add('smWalk','柚木栈桥',hub);
  assets.build('smWalk',g=>{
    hub(g);batchScenery(g);
    for(const s of [0,3]){const p=arm('hub');p.name='smLink';p.rotation.y=s*step;g.add(p)}
  });
  add('smBamboo','竹编小桥',g=>bridge(g,false));
  add('smNaga','纳迦石桥',g=>bridge(g,true));
  for(const [id,name] of Object.entries({smFruit:'水果商船',smFerry:'棚顶客船',smBarge:'皇家金舟',smCanoe:'渔家独木舟'}))add(id,name,g=>boat(g,id));
  labels.smElephant='象群与雨林生灵';
  add('smElephant','亚洲象母子',g=>siamLife.elephant(g,false));
  add('smRoyal','仪仗象',g=>siamLife.elephant(g,true));
  add('smPeacock','绿孔雀',g=>siamLife.bird(g,true));
  add('smEgret','白鹭',g=>siamLife.bird(g,false));
  add('smApe','长臂猿',siamLife.ape);
  add('smHead','树根佛首',siamVillage.statue);
  add('smGuard','夜叉守卫',guardian);
  add('smFruitStand','热带水果摊',fruit);

  let berm;
  function fit(m,i,plan){
    if(i.type==='smLotus'||i.type==='smMangrove')fitWetland(m,i,plan,'smGrass');
    if(i.type==='smFalls')m.rotation.y+=Math.PI/6;
    if(i.type==='smRice'){
      if(!berm){
        berm=new THREE.Group();
        box(berm,0x927039,width/2-.078,.086,0,.174,.19,4);
        box(berm,0x738536,width/2-.078,.203,0,.181,.045,4);
        batchScenery(berm);
      }
      for(const child of m.children.slice())if(child.name==='smBund')m.remove(child);
      for(let d=0;d<6;d++){
        const adjacent=plan.bases.get(neighbour(i,d));
        if(adjacent?.type==='smRice'&&relief.level(adjacent)===relief.level(i))continue;
        const edge=berm.clone();edge.name='smBund';edge.rotation.y=(d-i.rot)*step;m.add(edge);
      }
    }
    const key=hexKey(i),link=plan.hydro.get(key);
    if(bridges.has(i.type)||boats.has(i.type)){
      if(link){
        const d=link.ports[0];
        m.rotation.y=(d+(mod6(i.rot-d+1)>=3?3:0))*step;
        if(bridges.has(i.type))m.scale.z=(waterRadius[plan.bases.get(key).type]+1.17)/3.52;
      }
      return;
    }
    if(!decks.has(i.type))return;
    const walk=i.type==='smWalk',wet=isWater(plan.bases.get(key)?.type);
    for(const child of m.children.slice())if(child.name==='smLink')m.remove(child);
    const cells=occupied(i);
    for(const cell of cells){
      const offset=centre(cell.q-i.q,cell.r-i.r).applyAxisAngle(new THREE.Vector3(0,1,0),-i.rot*step);
      const options=[];
      for(let d=0;d<6;d++){
        const k=neighbour(cell,d),base=plan.bases.get(k),owner=plan.owners?.get(k);
        if(!base||relief.level(base)!==relief.level(plan.bases.get(key))||owner===i||cells.some(t=>hexKey(t)===k))continue;
        if(decks.has(owner?.type))options.push([d,walk?'hub':'join']);
        else if(!owner&&!isWater(base.type)&&!plan.routes.has(k)&&!['smJungle','smRock','smBanana','smPalms'].includes(base.type))
          options.push([d,'shore']);
      }
      const paths=options.filter(([,mode])=>mode!=='shore');
      const coast=options.filter(([,mode])=>mode==='shore').sort(([a],[b])=>mod6(a-i.rot+2)-mod6(b-i.rot+2));
      if(coast.length&&(wet||!paths.length||walk))paths.push(coast[0]);
      if(walk&&!paths.length)paths.push([i.rot,'hub'],[mod6(i.rot+3),'hub']);
      for(const [d,mode] of paths){
        const part=arm(mode==='shore'?(walk?'ramp':'step'):mode);
        part.name='smLink';part.position.copy(offset);part.rotation.y=(d-i.rot)*step;m.add(part);
      }
    }
  }
  return {ids,labels,wind,decks,boats,bridges,fit};
})();
