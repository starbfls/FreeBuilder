const siamVillage=(()=>{
  const {beam,loft,gold,red,jade,ivory,sand,wood,teak,dark,brick,sides,scale,flare,gable,stairs,hall,stupa}=siamCraft;
  function ruins(g){
    for(const s of [-1,0,1]){
      const p=group(g,s*5.7);p.scale.y=s===0?1:s>0?.59:.41;
      for(let j=0;j<12;j++){
        const r=2.67-j*.141;
        round(p,j%3?brick:0x903e2b,0,.26+j*.53,0,r,.548,r-.09,8);
        for(let k=0;k<8;k++){
          const a=group(p);a.rotation.y=k*.7854+(j%2)*.22;
          box(a,k%3?0xc3633c:0x914029,0,.25+j*.53,r*.918,.49,.32,.14);
        }
      }
      for(let k=0;k<7;k++)round(p,brick,.74*Math.sin(k),6.42,.74*Math.cos(k),.31,.45+(k%4)*.37,.25,5);
      box(p,dark,0,2.24,2.22,1.31,2.94,.19);
      for(const k of sides)box(p,sand,k*.84,2.2,2.28,.28,3.37,.43);
      for(let j=0;j<8;j++)stone(p,j%2?brick:0x52632b,Math.sin(j)*2.63,.18,Math.cos(j)*2.53,.39);
    }
  }
  function mountain(g){
    for(const k of [-1,0,1]){
      const a=group(g,k*width);
      loft(a,0x897f69,[[0,3.95,3.46],[2.12,3.42,3.15],[4.07,3.32,2.55],[5,3.26,2.44]],8);
      for(const s of sides)for(let j=0;j<4;j++)stone(a,0x49713a,j*1.6-2.33,2.12+j*.47,s*2.39,.94);
      box(a,ivory,0,5,0,width,.4,4.91);
      if(k)stupa(scale(group(a,0,5.2),.79));
    }
    hall(scale(group(g,0,5.2,-.25),.72),5.87,5.31,red,2);
    // Staircase runs down the cliff along the facade.
    const ramp=group(g,-5.7,0,2.61);ramp.rotation.y=Math.PI/2;
    stairs(ramp,1.23,28,5.34,11.86,0xb08a5a);
    beam(ramp,0x775142,[.63,5.18,0],[.63,-.08,11.86],.24);
    for(let k=0;k<8;k++){
      const p=group(g,k*1.41-5.77,0,3.04);
      stone(p,0x827d67,0,.37,0,.66);
      siamNature.fan(p,1.14,6);
    }
    for(const s of sides)for(let k=0;k<9;k++){
      const x=s*(2.08+k*.93);
      round(g,red,x,5.52,2.24,.088,.74);
      round(g,gold,x,5.94,2.24,.111,.17,.03);
      if(k<8)box(g,gold,x+s*.465,5.73,2.24,.93,.079,.12);
    }
  }
  function statue(g){
    stone(g,sand,0,1.01,0,1).scale.y=1.16;
    for(const s of sides){
      stone(g,wood,s*.33,1.11,.921,.146).scale.set(1.33,.24,.31);
      stone(g,sand,s*.93,.83,0,.27).scale.y=1.58;
    }
    stone(g,sand,0,.91,.98,.15).scale.y=1.61;
    for(let j=0;j<15;j++){
      const p=group(g);p.rotation.y=j*.317-.64;
      loft(p,j%2?wood:teak,[[0,.18,.19,2.18],[.52,.164,.17,1.32],[1.44,.14,.12,1.14],[2.11,.162,.13,.69],[3.3,.16,.16,.39]],6);
    }
    siamNature.fan(group(g,0,2.69,-.38),1.46);
  }
  function deck(g){
    for(let k=-8;k<=8;k++)box(g,k%3?teak:0x96512e,0,.765,k*.295,5.01,.15,.283);
    for(const s of sides)for(const z of [-2.26,0,2.26]){
      round(g,wood,2.32*s,.29,z,.127,1.64);
      round(g,sand,2.32*s,.95,z,.142,.077);
    }
    for(const s of sides)beam(g,wood,[s*2.32,.1,-2.16],[-s*2.32,.67,-2.16],.148);
  }
  function fruit(g){
    box(g,wood,0,.27,0,3.37,.54,.81);
    for(let j=-1;j<2;j++){
      box(g,sand,j*1.09,.55,0,1,.21,.78);
      for(let k=0;k<8;k++)stone(g,[gold,0x9ca42b,0xde5521][j+1],j*1.09+(k%4-1.5)*.212,.72,Math.floor(k/4)*.32-.16,.157);
    }
  }
  function house(g,id,rng){
    const inn=id==='smInn',hut=id==='smHut',shop=id==='smShop',open=id==='smSala'||shop||id==='smStall';
    deck(g);
    const top=inn?5.22:3.26;
    const trim=[red,jade,teak,0x446181][Math.floor(rng()*4)];
    for(const s of sides){
      const lantern=group(g,s*1.78,top-.47,1.45);
      round(lantern,dark,0,.33,0,.025,.66);
      loft(lantern,trim,[[-.24,.103],[-.12,.166],[.11,.16],[.21,.09]],8);
      for(const y of [-.22,.19])round(lantern,gold,0,y,0,.115,.048);
      beam(g,teak,[s*1.86,top-.81,1.21],[s*1.25,top,1.21],.118);
      if(!open)for(let j=0;j<6;j++)box(g,trim,s*1.86,1.11+j*.19,-1.84,.17,.061,.17);
    }
    for(const s of sides)for(const k of sides)box(g,wood,s*1.86,(top+.81)/2,k*1.49-.28,.161,top-.81,.161);
    if(!open){
      for(let n=0;n<(inn?2:1);n++){
        const p=group(g,0,.84+n*2.08,-.43);
        box(p,hut?0xc79757:wood,0,1.09,0,3.68,2.18,2.81);
        for(let j=-9;j<=9;j++)box(p,hut?0xe2bf78:teak,j*.19,1.09,1.421,.159,2.18,.064);
        box(p,dark,0,.97,1.48,.88,1.94,.08);
        for(const s of sides){
          box(p,dark,s*1.18,1.23,1.48,.88,1.12,.11);
          for(let k=-2;k<=2;k++)box(p,sand,s*1.18+k*.166,1.23,1.55,.047,1.05,.044);
          for(let j=0;j<8;j++)box(p,teak,s*1.86,.19+j*.26,0,.07,.175,2.69);
        }
        if(n){
          box(p,teak,0,0,.34,4.61,.14,4.24);
          for(let j=-8;j<=8;j++)box(p,wood,j*.26,.36,2.33,.062,.76,.062);
          box(p,wood,0,.75,2.33,4.27,.1,.12);
        }
      }
    }
    if(shop||id==='smStall')fruit(group(g,0,.85,1.3));
    const roof=group(g,0,top,-.21);
    gable(roof,4.82,4.17,hut?1.12:shop?.89:1.75,hut?0xbd8649:inn?jade:id==='smStall'?0x365966:rng()>.5?0x9f3f26:0x794634,id==='smSala'||inn);
    if(hut)for(let j=0;j<29;j++)for(const s of sides)box(roof,0xd1a065,s*2.4,-rng()*.147,j*.143-2,.11,.31,.096);
    if(shop||inn)for(let j=-3;j<=3;j++)box(g,j%2?trim:ivory,j*.565,2.88,1.83,.56,.11,1.32).rotation.x=.23;
  }
  function boat(g,id){
    const royal=id==='smBarge',c=royal?gold:wood;
    for(const s of sides){
      const p=group(g);p.rotation.y=s>0?0:Math.PI;
      for(let j=0;j<6;j++){
        const a=j/6,b=(j+1)/6;
        for(const k of sides)beam(p,c,[2.78*a,.25+a**4*.46,k*.69*(1-a*a)],[2.78*b,.25+b**4*.46,k*.69*(1-b*b)],.14,.42);
      }
      if(royal)flare(p,2.72,.72,0,1.15);
    }
    round(g,dark,0,.147,0,.65,.25,.71,12).scale.x=3.79;
    if(id==='smFruit')fruit(scale(group(g,0,.23),.93));
    if(id==='smFerry'||royal){
      for(const s of sides)for(const k of sides)box(g,c,s*.91,.88,k*.49,.089,1.21,.089);
      const p=group(g,0,1.49);p.rotation.y=Math.PI/2;
      gable(p,1.64,2.26,.68,royal?red:jade,royal);
    }else{
      round(g,sand,1.83,.54,0,.28,.52,.33);
      beam(g,teak,[-2,.56,-.44],[.12,.41,1.21],.081);
    }
  }
  function bridge(g,naga){
    for(let j=-12;j<=12;j++){
      const z=j*.292,y=.12+.79*(1-(j/12)**2);
      box(g,naga?ivory:j%2?teak:sand,0,y,z,1.97,.18,.286);
      for(const s of sides){
        if(j<12){
          const next=.12+.79*((144-(j+1)**2)/144);
          beam(g,naga?sand:wood,[s*.78,y-.16,z],[s*.78,next-.16,z+.292],.21,.22);
          beam(g,naga?red:teak,[s*.91,y+.31,z],[s*.91,next+.31,z+.292],.064);
          if(naga)round(g,ivory,s*.91,y+.36,z,.052,.63,.039,6);
          else beam(g,teak,[s*.91,y+.21,z],[s*.91,next+.69,z+.292],.04);
        }
        if(j%3===0){
          round(g,naga?gold:sand,s*.91,y+.785,z,.113,.091,.069);
          if(naga)round(g,gold,s*.91,y+.914,z,.076,.175,.012);
        }
        if(j%3===0)round(g,naga?red:wood,s*.91,y+.36,z,.072,.77);
        if(j<12)beam(g,naga?gold:wood,[s*.91,y+.72,z],[s*.91,1.63-.79*((j+1)/12)**2,z+.292],.116);
      }
    }
    if(naga)for(const s of sides)for(const k of sides)flare(g,s*.91,.82,k*3.47,1.06);
  }
  // Deck connectors meet at the exact shared edge, facing local +X.
  const parts=new assets.Pool('siamDocks',12);
  function arm(kind){
    if(!parts.has(kind)){
      const p=new THREE.Group(),start=kind==='hub'||kind==='ramp'?1.26:2.31;
      const n=kind==='hub'?8:5;
      for(let j=0;j<n;j++){
        const dx=(width/2-start)/n,x=start+dx*(j+.5);
        box(p,j%2?teak:wood,x,kind==='step'?.77-.16*j:.77,0,dx+.005,.14,1.38);
      }
      for(const s of sides){
        round(p,dark,start+.12,.41,s*.68,.089,1.59);
        if(kind==='hub')beam(p,wood,[start,1.31,s*.68],[width/2,1.31,s*.68],.083);
      }
      batchScenery(p);parts.set(kind,p);
    }
    return parts.get(kind).clone();
  }
  function hub(g){
    round(g,teak,0,.754,0,1.73,.168,undefined,6);
    for(const s of sides)for(const k of sides)round(g,wood,s*.99,.28,k*.76,.136,1.37);
  }
  return {ruins,mountain,statue,house,boat,bridge,arm,hub,fruit};
})();
