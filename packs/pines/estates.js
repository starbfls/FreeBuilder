const railVehicles=new Set(['cityTram','engine','passengerCoach','snowDiesel','blueCoach','freightVan']);
const roadVehicles=new Set(['smTuk','blackCab','reindeerSleigh','frostCar','frostBus','carriage','coveredWagon','cultureBus','rickshaw']);
// Axial offsets are relative to the anchor picked by the user.
const footprints={
  office:[[0,0]],
  lodge:[[0,0],[1,0]],
  hall:[[-1,0],[0,0],[1,0]],
  estate:[[0,0],[1,0],[0,1],[1,1]]
};
function occupied(i){
  return (footprints[i.type]||[[0,0]]).map(([q,r])=>{
    for(let n=0;n<mod6(i.rot);n++) [q,r]=[q+r,-q];
    return {q:i.q+q,r:i.r+r};
  });
}
function lighthouseWater(type){
  return waters.includes(type)||streams.includes(type);
}
function placementError(data,network=planRoads(data)){
  if(network.error)return network.error;
  const land=network.bases;
  const taken=new Set();
  for(const i of data){
    if(isTile(i)||routeItem(i))continue;
    const terrace=shioTown.profiles[i.type];
    if(terrace){
      const error=shioTown.error(i,network);
      if(error)return error;
    }
    const cells=occupied(i);
    for(const [index,c] of cells.entries()){
      const k=hexKey(c), base=land.get(k)?.type;
      if(!base)return '占地不完整，请先铺满地块';
      if(!terrace&&footprints[i.type]&&relief.height(network.bases.get(k))!==relief.height(network.bases.get(hexKey(i))))return '请将建筑占地调整到相同海拔';
      const hillside=terrace&&['greenRange','firHill'].includes(base);
      if(!hillside&&footprints[i.type]&&!railVehicles.has(i.type)&&alpineTerrain.levels[base]&&!alpineTerrain.landmarks.has(i.type))return '山坡可放植被和独立物件，建筑请放在高原或平地';
      const tower=i.type==='lighthouse';
      // Small free-position props may sit on the banks of narrow streams.
      const amphibious=siamPack.decks.has(i.type);
      if(siamPack.bridges.has(i.type)){
        const ports=network.hydro.get(k)?.ports;
        if(!['wide','canal','smRiver'].includes(base)||ports?.length!==2||ports[1]-ports[0]!==3)return '请将桥放在笔直的湄南河、宽河或运河上';
      }
      if(siamPack.boats.has(i.type)&&!['smRiver','wide','lake','sea','openWater','canal'].includes(base))return '请放在湄南河、宽河、运河或开阔水面';
      const water=waters.includes(base)||(!!footprints[i.type]&&streams.includes(base));
      if(tower&&!water&&!i.legacyLand)return '灯塔需要放在水面上';
      const coastal=['pier','reef','wreck','dinghy','seaArch','coral','schooner'].includes(i.type);
      if(coastal&&base!=='sea')return '请放在海水地块上';
      const venice=venicePack.bridges[i.type]||venicePack.boats[i.type]||['vePier','vePosts'].includes(i.type);
      if(venice){
        const ports=network.hydro.get(k)?.ports;
        if(!venicePack.channels[base]&&(!landmarkWater.includes(base)||venicePack.bridges[i.type]))return '请放在威尼斯运河或对应的开阔水面上';
        if(ports&&(ports.length!==2||mod6(ports[0]-ports[1])!==3))return '请选择直水道，避开弯道和汇流处';
      }
      const lakeBuilding=nilePack.water.has(i.type)||shioPack.water.has(i.type)||(i.type==='siBoatHouse'&&index===1)||['veFishHut','veBeacon','pineLakePost','pineLakeHouse','pineIslet','lotusPavilion','lakeShrine','fisherPier'].includes(i.type);
      const floating=['pineBuoy','pineCanoe','pineDucks','barge','tug','wupeng','suKoi','rowboat','swans','lilies','reedBed'].includes(i.type);
      if(lakeBuilding&&!landmarkWater.includes(base))return '请在湖泊、海水或纯水面上铺满建筑占地';
      if(floating&&!landmarkWater.includes(base)&&base!=='wide')return '水面装饰需要湖泊、海水、纯水面或宽河道';
      const millWheel=i.type==='pfSawmill'&&index===0;
      if(millWheel&&(!network.hydro.has(k)||network.hydro.get(k).ports.length!==2))return '请将水轮放在直河或弯河上，岸边留出三格平地';
      const dock=i.type==='thamesDock'&&index===2;
      if(dock&&!landmarkWater.includes(base))return '码头前端需要湖泊、海水或纯水面';
      const naval=i.type==='veGulls'&&water||siamPack.bridges.has(i.type)||siamPack.boats.has(i.type)||amphibious&&water||venice||millWheel||dock||lakeBuilding||floating||(tower&&water)||coastal||i.type==='steamer'||(['moonBridge','towerBridge'].includes(i.type)&&index===1);
      const route=routeFor(network,{...i,q:c.q,r:c.r});
      const vehicle=railVehicles.has(i.type)||roadVehicles.has(i.type);
      if(i.type==='steamer'&&streams.includes(base))return '窄船需要较宽的水面';
      if(naval&&!water)return i.type==='steamer'?'窄船需要水面':'桥梁中间格需要水面';
      if(!naval&&water&&!vehicle)return ['moonBridge','towerBridge'].includes(i.type)?'桥梁两端需要陆地':'请先移走水面上的建筑或物件';
      if(!footprints[i.type])continue;
      if(taken.has(k))return '地标或建筑占地重叠，请换个位置';
      if(vehicle){
        const train=railVehicles.has(i.type);
        if(route){
          if(train&&(route.bridge||route.ports.length!==2||!rails(route.i.surface)))
            return '车头和车厢需要陆地直轨或弯轨';
          if(!train&&(route.i.surface==='rail'||route.i.shape==='circle'))
            return '车辆不能放在专用铁路或环岛中心';
        }else if(i.type==='reindeerSleigh'){
          if(!Object.hasOwn(frost.colors,base))return '雪橇需要雪地或道路';
        }else if(i.type==='rickshaw'){
          if(!['square','suPaving'].includes(base))return '黄包车需要道路、石铺广场或青砖院';
        }else if(i.type==='coveredWagon'){
          if(!['drift','thaw','permafrost','frozenSquare','suPaving','suMoss','suAutumn','grass','meadow','moor','heath','turf','sand','shells','square'].includes(base))return '中世纪马车需要道路或开阔陆地';
        }else if(train||!['square','frozenSquare'].includes(base))return train?'请先铺设铁轨':'请先铺设道路或石铺广场';
      }else if(!naval && !hillside && !shoreSoils[base] && !pastoralPack.woods[base] && !(alpineTerrain.landmarks.has(i.type)&&alpineTerrain.levels[base]) && i.type!=='office' && !(i.type==='elderOak'&&['wheat','vegetables','plough'].includes(base))
        && !['upland','tableland','headland','alpGrass','drift','thaw','permafrost','frozenSquare','suPaving','suMoss','suAutumn','grass','meadow','square','sand','shells','turf','moor','heath'].includes(base)){
        return '地标和建筑需要草地、高地、沙滩、花甸或广场';
      }
      taken.add(k);
    }
  }
  return '';
}

function wing(parent,x,z,w,h,d,color,top){
  const p=group(parent,x,0,z);
  box(p,color,0,h/2,0,w,h,d);
  box(p,0xb7aa90,0,.027,0,w+.62,.07,d+.67);
  box(p,wood,0,.2,0,w+.12,.4,d+.12);
  for(const side of [-1,1]){
    const face=group(p,0,0,side*d/2);
    face.rotation.y=side<0?Math.PI:0;
    for(const s of [-1,1])masonry(face,s*(w/2-.117),.03,.39,h-.45);
    box(face,cream,0,h-.12,.06,w,.13,.18);
    const count=Math.floor(w/1.26);
    for(let n=0;n<count;n++){
      const dx=(n-(count-1)/2)*1.24;
      const door=side===1&&Math.abs(dx)<.1;
      if(!door){
        box(face,cream,dx,h*.53-.66,.119,1.05,.087,.28);
        for(const sign of [-1,1])box(face,teal,dx+sign*.504,h*.53,.068,.14,1.21,.096);
      }
      box(face,wood,dx,door?.93:h*.53,.04,.86,door?1.86:1.26,.14);
      box(face,door?red:glass,dx,door?.84:h*.53,.13,.69,door?1.68:1.08,.06);
      if(door){
        box(face,wood,dx,1.92,.17,1.18,.13,.46);
        box(face,glass,dx,1.35,.17,.45,.32,.045);
        stone(face,gold,dx+.23,.8,.185,.054);
        lantern(face,dx+.53,1.43,.2);
      }else{
        box(face,cream,dx,h*.53-.67,.09,1,.1,.33);
        box(face,cream,dx,h*.53+.67,.08,.97,.105,.23);
        if(side===1&&n%2===0)flowerBox(face,dx,h*.53-.68,.29,.8);
        box(face,wood,dx,h*.53,.18,.06,1.08,.04);
        box(face,wood,dx,h*.53,.18,.69,.07,.04);
      }
    }
    const slope=box(p,top,0,h+.5,side*d*.26,w+.35,.22,Math.hypot(d*.52,1)+.26);
    slope.rotation.x=side*Math.atan2(1,d*.52);
    const dark=new THREE.Color(top).multiplyScalar(.69).getHex();
    roofCourses(p,w+.34,Math.hypot(d*.52,1)+.26,h+.5+.108*Math.cos(slope.rotation.x),
      slope.rotation.x,side*d*.26+.108*Math.sin(slope.rotation.x),dark);
    const end=group(p,side*(w/2+.09),h*.55,0);
    end.rotation.y=side*Math.PI/2;
    for(const dx of [-.68,.68]){
      box(end,wood,dx,0,0,.78,1.12,.1);
      box(end,glass,dx,0,.06,.61,.96,.04);
      box(end,wood,dx,0,.09,.06,.97,.035);
      box(end,wood,dx,.1,.09,.63,.055,.035);
      box(end,cream,dx,-.6,.04,.9,.09,.23);
    }
    const g=new THREE.Shape();
    g.moveTo(-d/2,0);g.lineTo(d/2,0);g.lineTo(0,1);
    mesh(p,new THREE.ExtrudeGeometry(g,{depth:.07,bevelEnabled:false}),color,side*w/2,h,0).rotation.y=side*Math.PI/2;
  }
  box(p,slate,0,h+1.06,0,w+.46,.17,.22);
  box(p,cream,-w*.31,h+1.71,-.48,.69,.14,.69);
  for(const s of [-1,1])round(p,wood,-w*.31+s*.146,h+1.88,-.48,.112,.29);
  box(p,0x985139,-w*.31,h+.99,-.48,.57,1.46,.57);
}
function lodge(p){
  hedge(p,4.8,2.38,4.9);
  hedge(p,-.64,2.53,1.32);
  hedge(p,8.48,.23,3.8,Math.PI/2);
  for(let j=0;j<3;j++)box(p,0xcbbda2,1,.028,2.94+j*.27,1.54,.063,.245);
  wing(p,1,0,4.3,2.7,3.8,cream,teal);
  wing(p,5.86,0,5.34,2,3.1,0xca9566,slate);
  for(let j=0;j<3;j++)box(p,0xc0ad8e,1,.05+j*.09,2.68-j*.29,1.9,.1+j*.18,.32);
}
function hall(p){
  for(const s of [-1,1]){
    hedge(p,s*4.44,2.52,1.65);
    hedge(p,s*7.42,2.52,1.48);
    for(const x of [1.32,2.18]){
      round(p,cream,x*s,1.29,3.02,.15,2.54,.125);
      for(const y of [.22,2.46])box(p,0xc7ab85,x*s,y,3.02,.42,.18,.42);
    }
  }
  for(let i=0;i<3;i++)box(p,0xcab798,0,.052+i*.1,3.52-i*.23,4.94-i*.22,.11+i*.2,.29);
  box(p,cream,0,2.6,2.99,5,.24,1.12);
  box(p,slate,0,2.78,2.99,5.21,.16,1.28);
  round(p,cream,0,4.53,0,.76,1.02);
  for(let n=0;n<8;n++){
    const face=group(p,0,4.61,0);
    face.rotation.y=(n+.5)*Math.PI/4;
    box(face,wood,0,0,.71,.22,.46,.046);
  }
  for(const s of [-1,1])wing(p,s*6,0,6.6,2.4,3.7,0xd09864,0x994933);
  wing(p,0,0,5.5,3.5,5,cream,teal);
  round(p,slate,0,5.52,0,1.22,1.4,.09,4).rotation.y=step*.75;
  stone(p,gold,0,6.26,0,.19);
}
function estate(p){
  box(p,0xbbaa8f,6.21,.034,5.39,2.5,.081,5.06);
  for(const s of [-1,1]){
    hedge(p,6.21+s*1.1,4.02,1.74,Math.PI/2,.55);
    hedge(p,6.21+s*.98,7.48,1.2,Math.PI/2,.5);
    hedge(p,6.21+s*3.13,8.39,3.74);
  }
  wing(p,4.7,.67,10,3.5,4.25,cream,teal);
  for(const x of [3.15,9.25]){
    wing(p,x,5,3.8,2.6,5.4,0xd29d73,slate);
    round(p,cream,x,2.15,3.12,1,4.3);
    for(const h of [.31,3.33,4.17])round(p,wood,x,h,3.12,1.06,.104);
    for(let n=0;n<8;n++){
      const side=group(p,x,3.74,3.12);
      side.rotation.y=(n+.5)*Math.PI/4;
      box(side,wood,0,0,.931,.37,.6,.06);
      box(side,glass,0,0,.976,.23,.48,.047);
    }
    stone(p,gold,x,6.45,3.12,.117);
    round(p,teal,x,5.32,3.12,1.28,2.18,0);
  }
  round(p,0xc9bb99,6.23,.16,5.63,1.02,.32);
  round(p,pineWater,6.23,.33,5.63,.88,.06);
  round(p,cream,6.23,.78,5.63,.17,.91);
  stone(p,gold,6.23,1.28,5.63,.21);
}
