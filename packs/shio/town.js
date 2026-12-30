const shioTown=(()=>{
  const {ink,tile,red,wood,white,oak,gilt,stoneGrey,beam,roof,rail,lantern,torii,footing,tower,gate}=shioCraft;
  function house(g,kind,rng){
    if(Object.hasOwn(shioShops,kind))return shioShops[kind](g,rng);
    const temple=['hall','shrine'].includes(kind),farm=kind==='farm',fish=kind==='fisher';
    const tall=kind==='shop';
    const w=kind==='hall'?7.8:farm?4.6:fish?3.7:4.22,d=temple?3.58:3.26;
    const c=temple?red:wood,h=temple?2.84:tall?3.47:fish?1.98+rng()*.49:2.14;
    const cloth=tall?[0x29495b,0x854039,0x496353,0x65486b][Math.floor(rng()*4)]:0;
    const variation=rng(),roofTone=temple?tile:variation<.38?0x48555c:variation<.72?tile:0x494647;
    const plaster=temple?white:[0xd8bc90,0xe2ceb2,0xe8dbc6][Math.floor(rng()*3)];
    box(g,stoneGrey,0,.14,0,w+.46,.35,d+.46);
    box(g,plaster,0,h/2+.17,0,w,h,d);
    for(let k=0;k<4;k++){
      const side=group(g);side.rotation.y=k*Math.PI/2;
      const L=k%2?d:w,z=(k%2?w:d)/2;
      for(const y of [.44,h-.06,...(tall?[1.94]:[])])box(side,c,0,y,z,L+.15,.17,.19);
      const n=Math.ceil(L/1.26);
      for(let j=0;j<=n;j++){
        const x=L*(j/n-.5);
        box(side,c,x,h*.51,z,.13,h,.15);
        if(!j)continue;
        const u=x-L/n/2;
        for(const y of tall?[1.12,2.7]:[temple?1.49:1.13]){

          const screen=(fish&&variation<.5)||(k===0&&j===2&&tall);
          box(side,screen?0xe8c88f:k||y>2?0x483331:0x372727,u,y,z,L/n-.14,temple?1.72:1.14,.085);
          if(screen)for(const dy of [-.4,.02,.4])box(side,c,u,y+dy,z+.074,L/n,.043,.034);
          for(let a=-2;a<=2;a++)box(side,temple?gilt:oak,u+a*L/n*.154,y,z+.065,.041,temple?1.76:1.16,.045);
          box(side,c,u,y-.24,z+.08,L/n,.066,.062);
        }
      }
    }
    roof(g,h+.1,w+1.24,d+1.28,farm?2.15:temple?1.76:1.13,farm?0x9e7945:roofTone,farm?.39:.65);
    // Exposed rafter tails, layered lintels and joinery on both eaves.
    for(const s of [-1,1]){
      const eave=group(g,0,h-.06,s*d/2);
      eave.rotation.y=s<0?Math.PI:0;
      box(eave,c,0,0,.18,w+.32,.114,.28);
      for(let j=-6;j<=6;j++){
        const x=j*w/13;
        box(eave,temple?red:oak,x,.061,.331,.089,.092,.61);
        box(eave,temple?gilt:white,x,.061,.641,.083,.073,.023);
        if(temple&&j%2===0)for(let n=0;n<3;n++)
          box(eave,n===1?white:red,x,-.32+n*.105,.126+n*.065,.21+n*.13,.097,.25+n*.084);
      }
    }
    if(fish||farm){
      const rack=group(g,-1.34,.04,2.19);
      for(const s of [-1,1])box(rack,oak,s*.51,.42,0,.072,.85,.079);
      for(let j=-3;j<=3;j++)box(rack,wood,j*.159,.79,0,.135,.066,.61);
      for(let j=0;j<4;j++)stone(rack,fish?0x86a8aa:0xc79548,j*.245-.36,.91,0,.106).scale.set(.72,.6,2.23);
    }
    if(farm)for(let j=-2;j<=2;j++)box(g,wood,j*.55,h+2.3,0,.12,.13,1.14);
    if(tall){
      for(const s of [-1,1]){
        box(g,oak,s*1.94,1.06,1.89,.089,1.93,.105);
        for(let j=0;j<5;j++)box(g,wood,s*1.94,.39+j*.28,1.89,.14,.05,.14);
      }
      roof(g,1.92,w+.79,d+1.47,.65);
      rail(group(g,0,2.07,d/2+.26),w,wood);
    }
    if(fish){
      const s=variation>.5?1:-1;
      box(g,wood,s*1.16,.52,1.94,.97,.64,.41);
      for(let j=-2;j<=2;j++)box(g,oak,s*1.16+j*.176,.54,2.16,.134,.57,.047);
      if(variation>.53)lantern(g,-1.31,1.49,1.95,.18);
      else for(let j=0;j<3;j++)round(g,0xb38a5a,-1.09+j*.44,.26,2.07,.19,.53,.215);
    }
    if(cloth){
      for(let j=0;j<3;j++)box(g,oak,0,.098+j*.085,2.41-j*.21,2.18,.18+j*.083,.23);
      box(g,wood,w*.42,1.31,1.96,.37,1.11,.16);
      for(let j=0;j<3;j++)box(g,0xe8c583,w*.42,1.65-j*.31,2.054,.16,.154,.04).rotation.z=j*.41;
      if(kind==='shop'){
        box(g,oak,1.61,.39,2.34,1.13,.76,.52);
        for(let j=0;j<4;j++)round(g,j%2?white:0x567770,1.21+j*.26,.91,2.34,.114,.28,.074);
      }
      for(let j=-2;j<=2;j++){
        box(g,cloth,j*.422,1.5,d/2+.3,.403,.68,.052);
        box(g,white,j*.422,1.27,d/2+.33,.37,.036,.03);
      }
      round(g,white,0,1.59,d/2+.34,.126,.026).rotation.x=Math.PI/2;
      lantern(g,-w*.39,1.44,d/2+.47);
    }
    if(temple){
      for(let j=0;j<3;j++)box(g,stoneGrey,0,.06+j*.105,2.77-j*.29,w*.51,.135+j*.1,.33);
      for(const s of [-1,1]){
        for(let j=0;j<3;j++)round(g,c,s*(w/2-j*.76),1.53,2.12,.11,2.94);
        lantern(g,s*w*.31,2,2.23,.33);
        rail(group(g,s*w*.39,.3,2.42),w*.26);
      }
      for(let j=-3;j<=3;j++)shioCraft.bracket(g,j*w*.15,2.48,2.26,c);
      const canopy=group(g,0,0,2.62);roof(canopy,2.48,w*.52,1.37,.68,tile,.26);
      for(const s of [-1,1]){
        round(g,red,s*w*.194,1.35,2.91,.083,2.42);
        round(g,gilt,s*w*.194,2.26,2.91,.104,.09);
      }
      box(g,c,0,2.66,2.15,w+.14,.3,.28);
      box(g,gilt,0,2.55,2.33,1.08,.54,.12);
      box(g,ink,0,2.55,2.41,.95,.43,.09);
      shioCraft.crest(g,0,2.79,3.3,.157);
      box(g,wood,0,.61,2.54,1.28,.49,.59);
      for(let j=0;j<8;j++)box(g,oak,j*.15-.53,.891,2.54,.091,.069,.58);
    }
  }
  function steps(g,a,b,w){
    const n=Math.max(3,Math.ceil(Math.abs(a[1]-b[1])/.18)),p=group(g,...a);
    const x=b[0]-a[0],z=b[2]-a[2],d=Math.hypot(x,z);
    p.rotation.y=Math.atan2(x,z);
    for(let j=0;j<n;j++){
      const y=(b[1]-a[1])*(j+.5)/n;
      box(p,j%2?0xb7af9c:0x99978c,0,y-.16,d*(j+.5)/n,w,.32,d/n+.035);
    }
    for(const s of [-1,1])beam(p,stoneGrey,[s*w/2,0,0],[s*w/2,b[1]-a[1],d],.19);
  }
  function castle(g,h){
    // Leave the summit intact. Each corner tower rests on its own terrace.
    footing(g,7.46,6.65,2.01);
    tower(group(g,0,2.01,-.33),5.41,4.52,5);
    for(const [j,x,z] of [[1,width,0],[2,-width,0],[3,-width/2,-6],[4,width/2,-6]]){
      const p=group(g,x,h[j],z);
      footing(p,4.76,4.54,1.19);
      if(j<3)tower(group(p,0,1.19),2.71,2.57,2);
      else house(group(p,0,1.19),'store',randomSource(j));
      const d=Math.hypot(x,z),u=x/d,v=z/d;
      const wall=group(g);wall.rotation.y=-Math.atan2(v,u);
      steps(wall,[2.8,1.97,0],[d-1.42,h[j]+1.2,0],1.27);
      for(let k=0;k<5;k++){
        const y=1.94+(h[j]-.76)*(k+.5)/5;
        box(wall,white,3.3+k*.48,y+.38,-.69,.5,.88,.24);
        box(wall,ink,3.3+k*.48,y+.84,-.69,.55,.13,.43);
      }
    }
    const a=group(g,-width/2,h[5],6);
    footing(a,5.62,4.65,.83);gate(group(a,0,.83),'');
    const b=group(g,width/2,h[6],6);
    footing(b,5.1,4.4,1.08);tower(group(b,0,1.08),2.66,2.42,2);
    steps(g,[-width/2,h[5]+.85,5.2],[-1.42,2.03,3.16],1.55);
    box(g,0x9b9485,-1.42,1.91,2.89,1.72,.24,1.25);
    steps(g,[-width/2,h[5],9.37],[-width/2,h[5]+.85,7.33],2.08);
    steps(g,[-1.58,h[5]+.81,6],[1.68,h[6]+1.09,6],1.44);
  }
  function stage(g,h,kind){
    const y=.42;
    house(group(g,0,y,-.6),kind,randomSource(2));
    for(let j=0;j<22;j++)box(g,j%2?oak:0x935736,0,y-.1,1.24+j*.267,5.92,.17,.258);
    for(const s of [-1,1]){
      const x=2.78*s;
      rail(group(g,x,y,s<0?5.67:4.1),s<0?2.82:5.95,red);
      g.children.at(-1).rotation.y=Math.PI/2;
      for(let k=0;k<3;k++){
        const z=4.26+k*1.28,base=h[s<0?1:2];
        box(g,wood,x,(y+base)/2-.13,z,.25,y-base+.21,.25);
        if(k)beam(g,wood,[x,base,z-1.28],[x,y-.16,z],.13);
      }
      beam(g,wood,[x,h[s<0?1:2],6.82],[0,y-.16,6.82],.18);
    }
    rail(group(g,0,y,7.01),5.76);
    box(g,oak,-3.47,y-.12,3.71,1.34,.2,1.47);
    steps(g,[-3.53,y,4.32],[-4.37,h[1],7.93],1.11);
    for(const s of [-1,1]){
      const ax=-3.53+s*.54,bx=-4.37+s*.54;
      beam(g,red,[ax,y+.54,4.32],[bx,h[1]+.54,7.93],.079);
      for(let j=0;j<=4;j++)box(g,wood,ax+(bx-ax)*j/4,y+(h[1]-y)*j/4+.21,4.32+j*.9,.079,.72,.079);
    }
  }
  function deck(g,length,w){
    const n=Math.ceil(length/.37);
    for(let j=0;j<n;j++)box(g,j%2?0x96603d:0xa4754e,0,.29,(j+.5)*length/n,w,.17,length/n-.022);
    for(const s of [-1,1])for(let j=0;j<=3;j++)round(g,wood,s*w*.46,.19,length*j/3,.108,.83);
  }
  function boatHouse(g){
    house(group(g,0,0,-.44),'fisher',randomSource(3));
    const p=group(g);p.rotation.y=step/2;
    for(const s of [-1,1]){
      deck(group(p,s*1.54,0,1.42),6.95,.76);
      for(let j=0;j<4;j++)box(p,wood,s*1.6,1.13,3.05+j*1.64,.18,2.56,.18);
      box(p,oak,s*1.62,2.02,5.62,.16,.66,5.34);
    }
    roof(group(p,0,0,5.55),2.33,4.59,6.49,1.05);
    for(const s of [-1,1]){
      beam(p,oak,[s*1.59,1.59,7.97],[s*.9,2.27,7.97],.124);
      lantern(p,s*1.37,1.84,8.05,.157);
      for(let j=0;j<3;j++)round(p,0xb2905e,s*1.54,.38+j*.109,7.92,.17,.12,.17,10);
    }
    box(p,wood,0,2.23,7.94,3.58,.15,.21);
    const boat=group(p,0,0,6.97);boat.rotation.y=Math.PI/2;shioLife.boat(boat,'skiff');
  }
  const profiles={egAbu:[[0,0],[-1,1],[0,1]],siKeep:[[0,0],[1,0],[-1,0],[0,-1],[1,-1],[-1,1],[0,1]],
    siSanctum:[[0,0],[-1,1],[0,1]],siBalcony:[[0,0],[-1,1],[0,1]]};
  const cache=new assets.Pool('terraces',32);
  // Pads live in the derived plan. Removing the building restores the
  // original ridge, including its seed and the boundary shared with neighbours.
  function pad(base,type,index){
    const high=base?.type==='greenRange'?3:base?.type==='firHill'?1.5:0;
    if(!high||!index)return high;
    return type==='siKeep'?Math.max(0,high-(index>=5?3:1.5)):0;
  }
  function heights(i,plan){
    const levels=occupied(i).map((c,j)=>{
      const base=plan.bases.get(hexKey(c));
      return relief.height(base)+pad(base,i.type,j);
    });
    return levels.map(y=>y-levels[0]);
  }
  function error(i,plan){
    const h=heights(i,plan);
    if(h.some(y=>y>0||y< -4.5))return '请将主楼置于最高处，周围落差不超过三级';
    if(i.type==='egAbu'&&(!h[1]||h[1]!==h[2]))return '岩窟需后高前低，前方两格同高';
    if(i.type==='siKeep'){
      if(h[5]>h[3]||h[6]>h[4])return '城门应朝向山脚，按 R 转向';
    }else if(h[1]===0&&h[2]===0)return '悬造前方两格至少一格需低于后方';
    return '';
  }
  function build(g,type,h){
    if(type==='egAbu')nileCraft.abu(g,h);
    else if(type==='siKeep')castle(g,h);
    else stage(g,h,type==='siSanctum'?'shrine':'tea');
    batchScenery(g);
  }
  function model(i,plan){
    const h=heights(i,plan).map(y=>Math.max(-4.5,Math.min(0,y))),k=i.type+':'+h;
    if(!cache.has(k)){
      const g=new THREE.Group();build(g,i.type,h);cache.set(k,g);
    }
    return cache.get(k);
  }
  return {house,gate,deck,boatHouse,profiles,error,model,build,pad};
})();
