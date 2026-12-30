const marshLinks={
  smLotus:['smRiver','smLotus','smMangrove','lake'],
  smMangrove:['smRiver','smMangrove','lake','sea'],
  veShoal:['veShoal','sea','lake']
};
function wetlandPair(a,b){
  return marshLinks[a]?.includes(b)||marshLinks[b]?.includes(a)||false;
}
function fitWetland(m,i,plan,type){
  const old=m.getObjectByName('wetland');
  if(old)m.remove(old);
  if(plan.blocked.has(hexKey(i))||plan.routes.has(hexKey(i)))return;
  const surface=hydro.surface({...i,ground:{type,rot:0}},plan);
  const pool=surface.p.children[0].clone();
  pool.name='wetland';pool.rotation.y=-i.rot*step;m.add(pool);
}

// Extensions share the same catalog, selection, variant and save paths as existing packs.
function collection(pack){
  const one=[[0,0]],pair=[[0,0],[1,0]],row=[[-1,0],...pair];
  function asset(id,name,make,shape=one,vary=false){
    pack.ids.add(id);
    catalog[id]=name+(shape?.length>1?' · '+shape.length+'格':'');
    if(shape)footprints[id]=shape;
    const build=(g,rng)=>{make(g,rng);batchScenery(g)};
    if(vary)registerProp(id,build);
    assets.build(id,build);
  }
  function plot(id,name,color,draw){
    pack.ids.add(id);catalog[id]=name;terrain.push(id);shoreSoils[id]=color;
    if(!draw)return;
    const build=(g,rng)=>{
      round(g,0x76513b,0,-.55,0,3.94,.5,4,6);
      round(g,0xa38963,0,-.25,0,4,.1,4,6);
      round(g,color,0,-.1,0,4,.2,4,6);
      const p=group(g);draw(p,rng);batchScenery(p);
    };
    variedPlots.set(id,build);assets.build(id,build);
  }
  return {asset,plot,one,pair,row};
}

function fruitTree(p,rng,tropical){
  const {beam}=nileCraft;
  const h=1.45+rng()*.75,c=tropical?0xe38a22:rng()<.5?0xffab29:0xf9df45;
  round(p,0x704126,0,h*.38,0,.136,h*.76,.078);
  for(let j=0;j<6;j++){
    const f=group(p);f.rotation.y=j*2.4;
    const y=h+.28*Math.sin(j*4);
    beam(f,0x704126,[0,h*.55,0],[.62,y,0],.085);
    stone(f,[0x437538,0x69923d,0x537a33][j%3],.53,y,0,.676).scale.y=.87;
    for(let n=0;n<3;n++)stone(f,c,.99,y-.22+rng()*.3,(n-1)*.243,.112).scale.y=tropical?1.39:1;
  }
}

function formalGarden(g,rng,siam){
  const p=group(g,width/2),cream=0xe6d2aa;
  for(const x of [-width/2,width/2])round(p,0x809750,x,.031,0,3.94,.062,undefined,6);
  box(p,cream,0,.072,0,11.86,.035,1.32);
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      const f=group(p,s*3.48,.06,k*1.76);
      hedge(f,0,k*.69,3.16,0,.47);
      for(const x of [-1.4,1.4])hedge(f,x,0,1.39,Math.PI/2,.47);
      for(const x of [-.69,0,.69])flowerBox(f,x,.12,0,.62);
      const tree=group(f,s*2.04,0,-k*.3);
      if(siam)siamNature.canopy(tree,2.4+rng(),rng,'flower');
      else venicePack.cypress(tree,rng);
    }
    for(let j=-2;j<=2;j++)box(p,0xbca384,s*(2.45+j*.45),.098,0,.28,.024,.28).rotation.y=.785;
  }
  if(!siam)return;
  for(const r of [1.73,1.49])round(p,r>1.5?cream:0x468f82,0,.15,0,r,r>1.5?.22:.24,undefined,24);
  for(let j=0;j<14;j++){
    const f=group(p);f.rotation.y=j*2.4;
    round(f,0x829e44,1.24,.281,0,.19,.021);
    if(j%3===0)stone(f,0xf78eac,1.24,.341,0,.118);
  }
  siamVillage.house(siamCraft.scale(group(p,0,.23),.34),'smSala',rng);
}
