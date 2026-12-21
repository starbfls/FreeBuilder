const landforms=(()=>{
  const names={greenGorge:'青苔峡谷',stoneGorge:'灰岩峡谷',ryeSteps:'金麦梯田',teaSteps:'青翠梯田',riceSteps:'水稻梯田'};
  const canyon=i=>['greenGorge','stoneGorge'].includes(i?.ground?.type||i?.type);
  const field=i=>['ryeSteps','teaSteps','riceSteps'].includes(i?.type);
  const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
  const smooth=THREE.MathUtils.smoothstep;
  function sampler(i,bases){
    const X=width*(i.q+i.r/2),Z=6*i.r;
    const barriers=[];

    for(let d=0;d<6;d++){
      const other=bases?.get(neighbour(i,d));
      if(!field(other))barriers.push(axes[d]);

    }
    const gain=.34+Math.min(3,relief.level(i))*.045;
    return (x,z)=>{
      const u=X+x,v=Z+z;
      let margin=7;
      for(const [a,b] of barriers)margin=Math.min(margin,Math.hypot(x-a*width,z-b*width));
      const phase=2.6+1.94*Math.sin(v*.384+.32*Math.sin(u*.39)+.14*Math.sin(.63*u+.27*v));
      const f=phase*Math.min(1,smooth(margin,4,5.91));
      const band=Math.floor(f),edge=f-band;
      return [(band+smooth(edge,.65,.94)+.078*smooth(edge,.44,.62))*gain,edge,band];
    };
  }
  function terraces(g,i,bases){
    const sample=sampler(i,bases),rice=i.type==='riceSteps',rye=i.type==='ryeSteps';
    const palette=rice?[0x659f91,0x88af99]:rye?[0xd9a748,0xe5bd59]:[0x76a045,0x96af50];
    const geo=waterGrid(axes,(x,z)=>{
      const [y,e,b]=sample(x,z);
      const c=e>.68&&e<.94?0x89704a:e>.49?0x829346:palette[b%2];
      return [y+.035,new THREE.Color(c)];
    },32);
    geo.userData.detailGrid=32;
    const m=new THREE.Mesh(geo,bankMaterial);
    m.userData.bakedSurface=m.userData.slope=m.receiveShadow=m.castShadow=true;g.add(m);
    const seed=randomSource(variantFor(i)),plants=new THREE.Group();
    for(let n=0;n<236;n++){
      const x=seed()*6.4-3.2,z=seed()*6.4-3.2;
      if(Math.abs(x)*.5+Math.abs(z)*.866>3.32)continue;
      const [y,e]=sample(x,z);
      if(e>.44||rice&&e<.34)continue;
      if(rye||rice)round(plants,rice?0x91ae54:0xf6d26a,x,y+.154,z,.045,.268,.021,4);
      else stone(plants,n%2?0x547935:0x708d38,x,y+.094,z,.134).scale.set(1.43,.88,.95);
    }
    batchScenery(plants);plants.traverse(m=>{if(m.isMesh)m.userData.bakedSurface=true});g.add(plants);
  }
  function gorge(g,i,plan){
    const rng=randomSource(variantFor(i)+16),rocks=new THREE.Group();
    const grey=(i.ground?.type||i.type)==='stoneGorge';
    const tones=grey?[0x6c7076,0x8c8a83,0x757984,0x9a9993]:[0x656651,0x878268,0x777861,0x969174];
    const path=plan?.routes.get(hexKey(i));
    const wet=plan?.hydro.get(hexKey(i));
    const open=[];
    for(let d=0;d<6;d++){
      const other=plan?.bases.get(neighbour(i,d));
      if(canyon(other)||isWater(other?.type)||wet?.ports.includes(d)||path?.ports.includes(d)||(!plan&&d%3===0))open.push(d);
    }
    for(let d=0;d<6;d++){
      if(open.includes(d))continue;
      const other=plan?.bases.get(neighbour(i,d));
      const rim=group(rocks);rim.rotation.y=d*step;
      const rise=relief.height(other)-relief.height(i);
      if(rise<=0&&plan&&rng()<.29)continue;
      const h=Math.min(5.5,Math.max(1.18+rng()*1.84,rise));
      const tilt=(rng()-.5)*.51;
      for(let j=0;j<7;j++){
        const z=(j-3)*.527,fall=Math.abs(z)*.24;
        const height=h*(1-fall*.55)*(.58+rng()*.5);
        const x=2.78-rng()*.48+fall*.49;
        const pillar=stone(rim,tones[j%4],x+.24,height*.425,z,.74);
        pillar.scale.set(1.12,height*.89,.84);
        pillar.rotation.x=tilt*.46;
        for(let k=0;k<3;k++){
          const slab=stone(rim,tones[(k+Math.floor(rng()*3))%4],x+.12*k,height*(k+.43)/3,z,.61);
          slab.scale.set(1.24-.11*k,height*.39,.82+rng()*.51);
          slab.rotation.x=tilt;
          slab.rotation.z=-.13+rng()*.24;
        }
        stone(rim,tones[j%4],x-.67,.134,z,.22+rng()*.33);
        if(!grey){
          stone(rim,0x61743c,x+.23,height,z,.48).scale.set(1.18,.41,1);
          if(j%2)stone(rim,0x435f37,x-.42,.23,z,.34);
          if(rng()<.24)tree(rim,x-.54,z,1.18+rng()*1.46,rng);
        }
      }
    }
    if(rocks.children.length){
      batchScenery(rocks);rocks.children[0].userData.bakedSurface=true;g.add(rocks);
    }
  }
  function model(i,plan){
    const g=new THREE.Group();
    round(g,0x605646,0,-.52,0,3.98,.54,4,6);
    round(g,0x746e57,0,-.205,0,4,.15,4,6);
    round(g,i.type==='stoneGorge'?0x89857a:0x748552,0,-.07,0,4,.14,4,6);
    if(field(i))terraces(g,i,plan?.bases);
    else gorge(g,i,plan);
    return g;
  }
  function install(){
    for(const [type,name] of Object.entries(names)){
      catalog[type]=name;terrain.push(type);relief.names[type]=name;
      assets.register(type,()=>model({type,q:0,r:0,x:0,z:0}));
    }
  }
  return {install,names,canyon,field,model,gorge,sampler};
})();

landforms.install();
