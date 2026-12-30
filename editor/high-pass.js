// Late-spring material set. Keep the snow palette in Alpine and the foothills in Relief.
const highPass=(()=>{
  function rocks(g,rng,snow=false){
    const count=6+Math.floor(rng()*6),angle=rng()*6.28;
    for(let n=0;n<count;n++){
      const a=angle+n*2.4,r=Math.sqrt(n)*.55;
      const p=group(g,Math.cos(a)*r,0,Math.sin(a)*r);
      const size=(.78+rng()*.46)/(1+n*.36);
      p.rotation.y=angle+.52*rng();p.scale.set(size,.55*size+rng()*.33,size*.79);
      const col=[0x747372,0x948e83,0x636471,0x8c8276][n%4];
      nileCraft.loft(p,col,[[-.31,.86,.61],[.23,.94,.71,.036],[.62,.66,.56,.11,.14],[.83,.41,.38,.16,.28]],6);
      if(snow&&rng()>.19)nileCraft.loft(p,0xeaf0f6,[[.54,.74,.58,.11,.13],[.78,.59,.53,.14,.21],[.91,.384,.38,.18,.27]],7);
      if(!snow&&n%2)pastoralForest.flora(group(p,0,0,.81),rng,true);
    }
  }
  function shrubs(g,rng){
    for(let j=0;j<6;j++){
      const a=j*2.4,r=.51*Math.sqrt(j),p=group(g,r*Math.sin(a),0,r*Math.cos(a));
      const h=.29+rng()*.39;
      for(let n=0;n<5;n++){
        const f=group(p);f.rotation.y=n*2.4;
        nileCraft.beam(f,0x67452b,[0,0,0],[.31,h,0],.053);
        stone(f,[0x597131,0x788437,0x405e35,0x969348][(j+n)%4],.31,h,0,.324).scale.set(1.14,.74,.94);
        if(n===1)for(let k=0;k<4;k++)stone(f,0xb94557,.47,h+.17,k*.083-.12,.067);
      }
    }
  }
  function shelter(g){
    const oak=0x613a28,beam=nileCraft.beam;
    for(const s of [-1,1]){
      for(const z of [-1.34,0,1.34]){
        stone(g,0x877b72,s*1.66,.14,z,.27);
        box(g,oak,s*1.66,1.18,z,.168,2.18,.18);
      }
      for(let j=0;j<10;j++)box(g,j%3?0x945836:0x814026,s*1.67,.36+j*.19,0,.14,.173,2.82);
      beam(g,oak,[s*1.67,.37,1.39],[s*.96,1.97,1.39],.128);
      box(g,oak,s*1.36,1.11,1.33,.79,1.89,.12);
      for(let n=0;n<4;n++)box(g,0xa76c40,s*(1.07+n*.19),1.11,1.416,.165,1.88,.059);
    }
    for(const z of [-1.4,1.4]){
      if(z<0)box(g,oak,0,1.17,z,3.35,2.06,.12);
      for(let j=0;j<6;j++)box(g,j%2?0x905637:oak,0,2.16+j*.166,z,3.38-j*.54,.167,.155);
    }
    pastoralHouses.roof(g,3.58,3.31,2.15,1.16,0x60534b,true);
    for(let n=0;n<5;n++){
      const x=n<3?(n-1)*.62:(n-3.5)*.62;
      const p=group(g,x,n<3?.399:1.04,1.16);
      box(p,0xd7ac4e,0,0,0,.608,.609,1.22);
      for(const z of [-.42,.42])box(p,0x966928,0,0,z,.62,.621,.041);
      for(let k=0;k<6;k++)box(p,0xe7be68,k*.101-.25,0,.616,.039,.558,.029);
    }
  }
  // Rotate the cover back into world coordinates. Objects keep their own yaw.
  const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
  function contour(g,i,plan){
    const fn=alpineTerrain.sampler(i,plan),snow=[];
    const resolution=16;
    const neutral=new THREE.Color();
    const geo=waterGrid(axes,(x,z)=>{
      const y=fn(x,z);
      snow.push(fn.cover);
      return [y+.007,neutral];
    },resolution);
    geo.deleteAttribute('color');
    geo.setAttribute('snowLine',new THREE.Float32BufferAttribute(snow,1));
    geo.userData.detailGrid=resolution;
    const skin=new THREE.Mesh(geo,alpineTerrain.transition);
    skin.userData.bakedSurface=skin.userData.slope=true;
    skin.castShadow=skin.receiveShadow=true;
    skin.rotation.y=-g.rotation.y;
    const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y);
    for(const p of g.children.slice(3)){
      const {x,z}=p.position,u=x*c+z*s,v=z*c-x*s;
      const h=fn(u,v);
      p.position.y+=h;
      if(h>.06&&p.isGroup&&p.children.length===1&&p.children[0].isMesh){
        const child=p.children[0],source=child.geometry;
        if(!source.boundingBox)source.computeBoundingBox();
        if(source.boundingBox.max.y>1.3)continue;
        // Tip grass and scree clusters onto the local tangent, keep trunks upright.
        const dx=(fn(u+.19,v)-fn(u-.19,v))/.38,dz=(fn(u,v+.19)-fn(u,v-.19))/.38;
        const normal=new THREE.Vector3(-dx*c+dz*s,1,-dx*s-dz*c).normalize();
        p.quaternion.premultiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),normal));
      }
    }
    g.add(skin);
  }
  catalog.passMeadow=relief.names.passMeadow;terrain.push('passMeadow');
  shoreSoils.passMeadow=0x8caa4e;
  const meadow=(g,rng)=>{
    round(g,0x64584a,0,-.52,0,3.98,.54,4,6);
    round(g,0x706143,0,-.205,0,4,.15,4,6);
    round(g,0x8caa4e,0,-.07,0,4,.14,4,6);
    const angle=rng()*6.28;
    for(let n=0;n<11;n++){
      const a=angle+n*2.4,r=Math.sqrt(rng())*2.96;
      const p=new THREE.Group(),flower=rng()<.45;
      for(let j=0;j<3;j++){
        const f=group(p,rng()*.49-.21,-.05,rng()*.41-.2);
        f.scale.setScalar(.51+.47*rng());pastoralForest.flora(f,rng,flower);
      }
      if(n%4===0)stone(p,0x728a39,0,.03,0,.29).scale.set(1.26,.39,.87);
      batchScenery(p);p.position.set(r*Math.cos(a),0,r*Math.sin(a));g.add(p);
    }
  };
  assets.build('passMeadow',meadow);variedPlots.set('passMeadow',meadow);
  for(const id of ['thawRidge','passTalus','passShrub','hayShelter']){
    catalog[id]=relief.names[id];
    if(id==='thawRidge'||id==='passTalus')terrain.push(id);
    if(id==='thawRidge'){
      assets.register(id,()=>alpineTerrain.range({type:id,q:0,r:0}));continue;
    }
    if(id==='hayShelter')footprints[id]=[[0,0]];
    const make=(g,rng)=>{
      if(id==='passTalus'){
        round(g,0x685748,0,-.55,0,3.9,.51,4,6);
        round(g,0x847867,0,-.207,0,4,.183,4,6);
        round(g,0x8e9f55,0,-.063,0,4,.126,4,6);
        for(let j=0;j<3;j++){
          const p=new THREE.Group(),a=j*2.094+rng()*.48;
          rocks(p,rng);batchScenery(p);
          p.scale.setScalar(.54+rng()*.37);p.position.set(1.68*Math.cos(a),0,1.68*Math.sin(a));g.add(p);
        }
      }else{
        if(id==='passShrub')shrubs(g,rng);else shelter(g);
        batchScenery(g);
      }
    };
    if(id==='passTalus'){shoreSoils[id]=0x8e9f55;variedPlots.set(id,make)}
    if(id==='passShrub')registerProp(id,make);
    assets.build(id,make);
  }
  return {rocks,contour};
})();

// Oblique spurs radiate from a few separate massifs. The low saddles between
// them carry the open snowfield all the way to the southern pass.
function snowSpineDistrict(){
  const data=[],rng=randomSource(486);
  // local summit x, row, bearing, half length, half breadth, relief
  const spurs=[
    [-7,-2.35,-.84,5.71,2.13,1.05],[-6.43,-2.41,.2,3.54,1.3,.74],
    [-1.46,-3.69,-.47,5.1,2.22,1.18],[-.21,-3.94,1.19,3.25,1.44,.81],
    [4.67,-2.14,-.96,5.19,2.31,1.14],[6.58,-2.4,.064,3.7,1.58,.81],
    [8.14,1.24,1.25,3.97,1.78,.74],[-5.58,3.19,.25,5.06,1.94,.89],
    [-3.61,4.07,1.23,2.63,1.44,.71],[4.58,4.41,-.64,4.53,1.98,.88],
    [-.56,-.88,1.06,3.33,1.41,.79],[2.7,-4.76,.11,3.84,1.43,.56],
    [-8.7,1.88,-1.23,2.56,1.26,.53],[.36,5.21,.38,3.89,1.18,.5]
  ];
  for(let r=-6;r<=6;r++)for(let q=-14;q<=14;q++){
    const x=q+.5*r;
    const edge=10.4-1.07*Math.max(0,Math.abs(r)-4)+.47*Math.sin(r*2);
    if(Math.abs(x)>edge)continue;
    let mass=0;
    for(const [a,b,t,length,breadth,h] of spurs){
      const u=(x-a)*Math.cos(t)+(r-b)*Math.sin(t);
      const v=(r-b)*Math.cos(t)-(x-a)*Math.sin(t)+.18*Math.sin(u*1.41);
      mass=Math.max(mass,h*(1-Math.hypot(u/length,v/breadth)));
    }
    const valley=Math.abs(r-1.04-.62*Math.cos(.72*x)-.48*Math.sin(.42*x));
    if(valley<1.17)mass*=valley*.43;
    const type=mass>.67?'knifeRidge':mass>.342?'snowLip':mass>.018||valley>1.41&&rng()<.54?'windSlope':'highSnow';
    const level=mass>.71?6:5;
    data.push({...tile(q,r,type),altitude:level,variant:Math.floor(rng()*24)});
    if((type==='windSlope'&&rng()<.29)||(type==='highSnow'&&rng()<.048))
      data.push({...tile(q,r,'snowTalus',Math.floor(rng()*6)),x:rng()*1.7-.85,z:rng()*1.7-.85});
  }
  return data;
}

function plateauDistrict(){
  const cells=new Map(),props=[],rng=randomSource(581);
  const pick=(...types)=>types[Math.floor(rng()*types.length)];
  function set(q,r,type,altitude){
    const i={...tile(q,r,type),altitude,variant:Math.floor(rng()*24)};
    if(isWater(type))i.ground={type:r< -4?'drift':'alpGrass',rot:0};
    cells.set(hexKey(i),i);
  }
  const add=(q,r,id,rot=0)=>props.push(tile(q,r,id,rot));
  // The sparse snow line gives way to scree, open meadow and then mixed forest.
  for(let r=-7;r<=7;r++)for(let q=-12;q<=14;q++){
    const x=q+r*.5;
    if(x>9.89-.6*Math.max(0,Math.abs(r)-4)||x< -10.35+Math.max(0,-r-3)*.59&&r<0)continue;
    const slope=Math.abs(x+.73*Math.sin(r))+.38*rng();
    let h=r<=-5?5:4,type='alpGrass';
    if(r<=-5){
      const peak=Math.max(0,1-Math.hypot((x+5.9)/3.2,(r+5.8)/2.19),
        1-Math.hypot((x-5.31)/3.88,(r+5.5)/2.66));
      h=r===-7?5:peak>.51?6:5;
      type=peak>.67?'knifeRidge':peak>.38?'snowLip':peak>.11?'thawRidge':
        slope<1.88?pick('highSnow','windSlope'):pick('windSlope','thawRidge');
    }else if(r<0){
      const arm=Math.max(0,1-Math.abs(x+5.11+.53*(r+3))/3.43,1-Math.abs(x-6.63-.48*(r+3))/2.95);
      h=arm>.45?5:4;
      type=arm>.78?(r<=-3?'thawRidge':'greenRange'):arm>.49?pick('greenRange','firHill'):
        arm>.14?pick('passTalus','firHill','pfFlowers'):'pfFlowers';
    }else if(r<=2){
      h=x< -4.5&&r<2?5:4;
      type=slope>6.36?pick('firHill','pfSpruces','pfLarches'):pick('alpGrass','pfFlowers','pfMeadow');
    }else{
      const dist=Math.abs(x-.35);
      h=Math.min(4,Math.max(0,Math.floor(dist-.38+.49*Math.sin(x+r))));
      if(dist>5.4&&r>4)h=3;
      type=dist<2?'alpGrass':r>4?pick('pfSpruces','pfMeadow','pfLarches','pfSpruces'):pick('firHill','pfFlowers','pfMeadow');
    }
    if(q<=-9&&r>=0){
      const edge=pastoralLevel(6,r-4);
      h=Math.min(4,edge+Math.floor((q+12)/2));
      type=pick('pfLarches','pfMeadow','pfSpruces');
    }
    set(q,r,type,h);
  }
  // One undivided tarn, fed by a snowmelt gully and drained under the viaduct.
  for(const [r,lo,hi] of [[-4,2,4],[-3,0,5],[-2,-1,4],[-1,-1,3],[0,0,1]])
    for(let q=lo;q<=hi;q++)set(q,r,'lake',4);
  for(const [q,r,h] of [[4,-7,5],[4,-6,5],[3,-5,5],[0,1,3],[-1,2,2],[-1,3,0],[-2,4,0],[-2,5,0],[-3,6,0],[-3,7,0]])
    set(q,r,'river',h);
  // Two level curves on the approach, a straight two-cell bore, and equal
  // abutments on either side of the five spans. No slope inside the tunnel.
  function rail(q,r,h,type='pfMeadow'){
    set(q,r,type,h);props.push(makePath(q,r,'rail'));
  }
  rail(-12,5,1);rail(-11,5,1);rail(-10,4,2);rail(-9,3,3);rail(-8,3,4);
  for(let q=-7;q<=5;q++){
    if(q>=-3&&q<=1){
      if(q!==-1)set(q,3,q===-2||q===0?'stoneGorge':'greenGorge',0);
      props.push(makePath(q,3,'rail'));
    }else rail(q,3,4,q===-6||q===-5?'greenRange':'pfMeadow');
  }
  set(6,3,'alpGrass',4);add(6,3,'summitTerminus');
  for(const [q,r] of [[7,2],[7,1],[7,0],[6,0],[5,0],[4,0],[3,0]]){
    set(q,r,'pfMeadow',4);props.push(makePath(q,r,'dirt'));
  }
  add(0,3,'engine');add(-1,3,'passengerCoach');
  for(const [q,r,type,h] of [[-9,6,'hayShelter',3],[-8,6,'pfHay',3],[-7,6,'pfGoat',3],[-7,5,'pfGoat',3],
    [5,2,'pfSign',4],[3,1,'pfHart',4],[2,4,'pfSpruce',3],[4,4,'pfLarch',4],[2,-7,'snowTalus',5]]){
    set(q,r,r<0?'highSnow':'pfMeadow',h);add(q,r,type);
  }
  set(-12,4,'lake',1);
  // Irregular rocky shoulders around the lake, with space for the waterside path.
  for(const [q,r,h] of [[-2,-1,4],[1,-4,4],[5,-2,4],[-1,0,4]]){
    set(q,r,'passTalus',h);
  }
  // Give the bore a long, planted rock spur on both sides of the track.
  for(const [q,r,h] of [[-6,2,4],[-5,2,4],[-5,1,4],[-4,1,4],[-4,0,4],[-4,-1,4],[-7,4,4],[-6,4,4],[-8,4,4]]){
    set(q,r,r===2||r===0?'greenRange':'firHill',r<2?5:h);
  }
  for(const [q,r] of [[-7,4],[-6,4],[-5,2],[-4,0]])add(q,r,'pfSpruce');
  for(const [q,r] of [[-8,0],[-7,-1],[-6,0],[-6,1],[7,-2],[6,-3],[8,-1],[-4,4],[3,4]]){
    set(q,r,'firHill',r===4?3:4);
  }
  // Two knolls frame the open meadows, leaving the station and its path level.
  for(const [q,r,h,type] of [[-3,1,4,'firHill'],[-4,2,4,'firHill'],[-2,1,4,'passTalus'],
    [5,-1,4,'firHill'],[6,-1,5,'greenRange'],[7,-1,5,'firHill'],[8,0,5,'firHill'],
    [2,2,3,'passMeadow'],[3,2,4,'firHill'],[4,2,4,'passMeadow'],[-3,2,3,'passMeadow'],
    [-5,6,2,'firHill'],[-6,6,3,'passMeadow'],[3,5,4,'firHill'],[5,5,4,'greenRange']])set(q,r,type,h);
  for(const [q,r] of [[-8,3],[-7,3],[2,3],[3,3],[4,3],[5,3]]){
    props.push({...tile(q,r,'passShrub'),z:-2.61});
  }
  const busy=new Set(props.map(hexKey));
  for(const i of cells.values()){
    if(busy.has(hexKey(i)))continue;
    const {q,r,type}=i;
    if(type==='firHill'||type==='alpGrass'&&r>=0&&rng()<.42){
      const n=type==='firHill'?2:1;
      for(let j=0;j<n;j++){
        const a=3.14*j+rng()*.78;
        props.push({...tile(q,r,pick('pfSpruce','pfSpruce','pfLarch')),x:1.29*Math.cos(a),z:1.24*Math.sin(a)});
      }
    }else if((type==='pfMeadow'||type==='pfFlowers')&&rng()<.32)add(q,r,'passShrub');
    else if(type==='highSnow'&&rng()<.39)add(q,r,'snowTalus');
  }
  for(const i of cells.values()){
    if(['pfFlowers','pfMeadow','alpGrass'].includes(i.type))i.type='passMeadow';
    if(i.ground?.type==='alpGrass')i.ground.type='passMeadow';
  }
  return [...cells.values(),...props];
}

// The three modules can be placed separately or as a pre-aligned chain.
// The feeder through the eastern pasture is only added to the joined preset.
function passChainDistrict(){
  const forest=pastoralDistrict();
  // Face the existing terminal east into the feeder. Its rear stair shares
  // level two with the village lane. Keep the farmhouse on the opposite bank.
  const farm=forest.find(i=>i.type==='pfFarm'&&i.q===4&&i.r===1);
  Object.assign(farm,{q:2,r:-1});
  forest.find(i=>isTile(i)&&i.q===2&&i.r===-1).type='pfClearing';
  forest.find(i=>isTile(i)&&i.q===4&&i.r===1).altitude=2;
  forest.push(tile(4,1,'summitTerminus',3));
  for(const q of [5,6]){
    const cell=forest.find(i=>isTile(i)&&i.q===q&&i.r===1);
    cell.type='pfMeadow';if(q===5)cell.altitude=2;
    forest.push(makePath(q,1,'rail'));
  }
  return [...districtAt(snowSpineDistrict(),{q:7,r:-14},0),...plateauDistrict(),
    ...districtAt(forest,{q:-19,r:4},0)];
}
