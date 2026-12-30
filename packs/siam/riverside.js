(()=>{
  const {asset,plot,one,pair,row}=collection(siamPack);
  const {gold,ivory,red,jade,wood,teak,dark,sand,blue,brick,beam,loft,scale,gable,spire}=siamCraft;
  const {fruit,house,boat}=siamVillage;
  const {canopy,fan}=siamNature;
  const sides=[-1,1];
  function pot(g,x,y,z,c,n=1){
    const p=scale(group(g,x,y,z),n);
    loft(p,c,[[0,.184],[.16,.309],[.38,.33],[.543,.181],[.63,.18],[.674,.23]],10);
    round(p,dark,0,.68,0,.176,.021);
    for(const h of [.226,.36])round(p,sand,0,h,0,.336,.026,undefined,10);
  }
  function wheel(g,x,z,r){
    const p=group(g,x,r+.04,z);p.rotation.x=Math.PI/2;
    round(p,0x26282a,0,0,0,r,.182,undefined,14);
    round(p,sand,0,0,0,r*.66,.198,undefined,12);
    round(p,dark,0,0,0,r*.32,.23);
    for(let j=0;j<4;j++){
      const a=group(p);a.rotation.y=j*.7854;box(a,0x73787b,0,0,0,r*1.25,.214,.037);
    }
  }
  siamPack.labels.smVillage='河畔街坊与古迹';
  siamPack.decks.add('smVillage');
  asset('smVillage','水上村落',(g,r)=>{
    house(g,r()<.5?'smTeak':'smInn',r);
    const f=group(g,width);
    for(let j=-9;j<=9;j++)box(f,j%2?teak:wood,0,.765,j*.266,5.25,.148,.258);
    for(const s of sides){
      const h=group(f,s*1.34,.469,s*.69);
      scale(h,.478);house(h,s<0?'smHut':'smTeak',r);
      for(const z of [-2,0,2])round(f,wood,s*2.35,.31,z,.093,1.56);
      pot(f,s*1.43,.85,-s*1.42,brick,.86);
    }
    for(let j=-4;j<=4;j++)box(g,teak,width/2+j*.24,.765,0,.232,.145,1.48);
    for(const s of sides)beam(g,wood,[2.46,1.29,s*.72],[4.47,1.29,s*.72],.074);
    for(const x of [2.46,4.47])for(const s of sides)round(g,wood,x,.67,s*.72,.06,1.37);
  },pair,true);
  function stall(g,c){
    for(const x of [-1.4,1.4])for(const z of [-.7,.7])round(g,wood,x,1.13,z,.057,2.26);
    for(let j=-5;j<=5;j++)for(const s of sides){
      const f=group(g,j*.303,2.33,s*.548);
      box(f,j%3?c:ivory,0,0,0,.302,.093,1.19).rotation.x=s*.348;
      box(f,j%3?c:ivory,0,-.28,s*.547,.302,.193,.054);
    }
    beam(g,wood,[-1.73,2.56,0],[1.73,2.56,0],.081);
    box(g,wood,0,.36,-.47,2.93,.72,.69);
  }
  asset('smBazaar','河畔传统集市',(g,r)=>{
    for(let j=0;j<3;j++){
      const p=group(g,width/2+(j-1)*3.56,0,j===1?-1.35:-.41);
      stall(p,[red,jade,0xcf792f][j]);
      if(j===0)fruit(group(p,0,0,.37));
      if(j===1)for(let k=-2;k<=2;k++)pot(p,k*.54,.72,-.44,k%2?jade:brick,.74+r()*.26);
      if(j===2)for(let k=-3;k<=3;k++){
        const a=group(p,k*.411,.98,-.43);
        round(a,[sand,red,jade,gold][(k+3)%4],0,0,0,.195,1.12).rotation.x=Math.PI/2;
        round(a,wood,0,0,0,.073,1.15).rotation.x=Math.PI/2;
      }
      for(const x of [-1.49,1.49])pot(p,x,0,1.27,teak,.74);
    }
    for(const s of sides)fruit(scale(group(g,width/2+s*2.02,0,1.83),.73));
  },pair,true);
  asset('smRing','泰拳训练场',g=>{
    box(g,wood,0,.28,0,4.41,.56,4.41);
    box(g,blue,0,.58,0,4.42,.12,4.42);
    round(g,sand,0,.65,0,.914,.026,undefined,16);
    for(let j=0;j<4;j++){
      const p=group(g);p.rotation.y=j*Math.PI/2;
      round(p,j%2?red:blue,2.11,1.31,2.11,.12,1.79);
      for(let k=0;k<4;k++)box(p,[red,ivory,blue,ivory][k],0,.86+k*.34,2.11,4.31,.045,.045);
      for(const s of sides)box(p,ivory,s,1.39,2.11,.059,1.05,.053);
      round(p,wood,2.38,1.73,2.38,.106,3.46);
      beam(p,wood,[2.38,2.74,2.38],[1.72,3.51,2.38],.113);
    }
    gable(group(g,0,3.42),5.51,5.28,1.31,red,false);
    for(let j=0;j<3;j++)box(g,teak,0,.09+j*.18,2.92-j*.26,1.22,.18,.27);
    round(g,dark,-2.61,1.74,0,.278,1.53);
    round(g,red,-2.61,2.16,0,.28,.19);
    beam(g,dark,[-2.61,2.5,0],[-2.38,3.48,0],.048);
  });
  asset('smPottery','陶器工坊',g=>{
    const f=group(g,1.4,0,-.47);
    loft(f,brick,[[0,1.24],[.78,1.21],[1.49,.94],[1.91,.46],[3.52,.343]],12);
    for(let j=0;j<6;j++)round(f,wood,0,.19+j*.26,0,1.24-j*j*.011,.041,undefined,12);
    veniceCraft.windowArch(group(f,0,0,1.169),0,.014,.85,1.03,false,sand,0x30231c);
    for(const x of [-2.46,-.15])for(const z of [-1.92,.8])round(g,wood,x,1.31,z,.094,2.62);
    gable(group(g,-1.31,2.58,-.59),2.93,3.55,.91,jade,false);
    for(const y of [.42,1.28]){
      box(g,wood,-1.32,y,-.47,2.44,.102,.99);
      for(let j=-1;j<=1;j++)pot(g,-1.32+j*.72,y+.052,-.38,j?brick:jade);
    }
    for(let j=-2;j<=2;j++)pot(g,j*.87,0,1.77,j%2?brick:teak,1.04+j*.083);
  });
  asset('smRoyalGarden','泰式皇家花园',(g,r)=>formalGarden(g,r,true),pair);
  asset('smForestBuddha','丛林石佛遗迹',(g,r)=>{
    const c=0x9e9271,moss=0x697443;
    for(const s of sides){
      canopy(group(g,s*7.61,0,-.82),4.46+r(),r,'green');
      for(let j=0;j<6;j++){
        const x=s*(2.37+j*1.25);
        for(let k=0;k<2+j%3;k++)box(g,k%2?c:0x827758,x,.27+k*.53,-1.24,1.22,.52,.86);
        stone(g,moss,x,1.08+j%3*.53,-1.27,.53).scale.set(1.23,.38,.99);
        fan(group(g,x,.24,1.63),1.16);
      }
    }
    for(let j=0;j<3;j++)box(g,c,0,.22+j*.38,0,5.93-j*.5,.414,3.46-j*.27);
    for(const s of sides){
      stone(g,c,s*.91,1.57,.46,1).scale.set(1.32,.58,.91);
      stone(g,c,s*1.22,2.62,0,.76).scale.set(.64,1.39,.82);
      beam(g,c,[s*1.23,2.68,.22],[s*.27,2.1,1.13],.52,.48);
      stone(g,c,s*.2,2.12,1.09,.34).scale.set(1.32,.61,.82);
    }
    loft(g,c,[[1.54,1.46,.92],[2.46,1.16,.86],[3.52,1.64,.77],[3.95,.47,.44],[4.4,.51,.5]],12);
    stone(g,c,0,4.91,0,1.09).scale.y=1.19;
    for(const s of sides){
      stone(g,c,s*.99,4.65,0,.28).scale.y=2.09;
      stone(g,0x544e41,s*.35,4.94,.97,.204).scale.set(1.24,.19,.23);
    }
    stone(g,c,0,4.74,1.01,.17).scale.y=1.64;
    stone(g,0x776551,0,4.41,.894,.2).scale.set(1.21,.26,.49);
    for(let j=0;j<4;j++)for(let n=0;n<16;n++){
      const f=group(g);f.rotation.y=n*.3927+j*.19;
      stone(f,0x64654f,0,5.43+j*.21,1-j*j*.043,.209);
    }
    loft(g,0x696853,[[5.87,.74],[6.38,.39],[6.56,.31],[7.25,.017]],12);
    for(const side of sides)for(let j=0;j<5;j++){
      const f=group(g,side*7.61,0,-.82);
      loft(f,wood,[[0,.163,.16,1.79,-side*(1.07+j*.69)],[.62,.147,.124,1.21,-side*(.83+j*.47)],
        [1.32,.091,.11,.14,-side*(.23+j*.17)],[1.94,.08,.08,0]],6);
    }
  },row);
  siamPack.labels.smPark='林荫与河滩';
  plot('smPark','热带公园',0x91ac55);
  gardens.register('smPark',{grass:0x91ac55,path:0xd9bd87,trim:0xba915b,fence:wood,
    tree:(g,r,j)=>canopy(g,2.61+r()*.9,r,j?'flower':'fire'),shrub:g=>fan(g,1.19)});
  plot('smMangrove','红树林湿地',0x797746,(g,r)=>{
    const count=2+Math.floor(r()*2);
    for(let j=0;j<count;j++){
      const a=j*6.28/count+r()*.69,f=group(g,1.68*Math.cos(a),0,1.68*Math.sin(a));
      const h=1.08+r()*.82;
      for(let k=0;k<7;k++){
        const b=group(f);b.rotation.y=k*2.4;
        loft(b,wood,[[0,.045,.05,.97],[.48,.074,.081,.72],[.87,.09,.08,.28],[1.29,.109,.13,0]],6);
      }
      canopy(scale(group(f,0,.84),.76),h,r);
    }
  });
  plot('smOrchard','热带果园',0x8c9a4c,(g,r)=>{
    for(const x of [-1.57,1.57])for(const z of [-1.37,1.37]){
      const f=group(g,x,0,z);f.rotation.y=r()*6.28;
      if(r()<.59)fruitTree(f,r,true);
      else{
        round(f,0x8c8138,0,1.22,0,.187,2.43,.121);
        fan(group(f,0,2.42),1.69,11,true);
        for(let j=0;j<7;j++)stone(f,0xe6b42f,Math.cos(j)*.25,2.09,Math.sin(j)*.25,.144).scale.y=1.87;
      }
    }
  });
  siamPack.labels.smShrine='街头与水乡';
  asset('smShrine','泰式神龛',g=>{
    for(const [y,r,h,c] of [[.09,.77,.18,ivory],[.24,.6,.16,gold],[.88,.216,1.31,ivory],[1.56,.84,.15,gold]])
      round(g,c,0,y,0,r,h,undefined,8);
    for(const x of sides)for(const z of sides)round(g,gold,x*.39,2,z*.36,.052,.83);
    gable(group(g,0,2.4),1.42,1.29,.53,red);
    spire(group(g,0,2.88),.29);
    stone(g,gold,0,1.84,0,.17).scale.y=1.38;
    stone(g,gold,0,2.135,0,.137);
    for(const s of sides)pot(g,s*.44,1.63,.43,jade,.34);
  },null);
  siamPack.boats.add('smKratong');
  asset('smKratong','莲花水灯',(g,r)=>{
    for(let n=0;n<3;n++){
      const p=group(g,(n-1)*.92,.087,(n%2-.5)*.81);
      p.scale.setScalar(.71+r()*.4);
      round(p,jade,0,0,0,.39,.107,.46,12);
      for(let j=0;j<12;j++){
        const f=group(p);f.rotation.y=j*.5236;
        stone(f,j%2?0xf08b9e:ivory,0,.151,.323,.156).scale.set(.64,1.16,.71);
        stone(f,0x679544,0,.104,.414,.13).scale.set(.91,1.28,.54);
      }
      round(p,gold,0,.21,0,.072,.35);
      stone(p,0xffdb72,0,.46,0,.069).scale.y=1.84;
    }
  },null,true);
  asset('smSnack','街边小吃车',g=>{
    for(const s of sides){
      wheel(g,-.55,s*.54,.423);
      round(g,wood,.73,.331,s*.42,.046,.64);
      round(g,dark,s*.89,1.48,-.41,.039,1.76);
    }
    box(g,jade,0,.79,0,1.96,.68,1.01);
    box(g,sand,0,1.15,0,2.11,.087,1.14);
    for(let j=-4;j<=4;j++)box(g,j%2?red:ivory,j*.25,2.32,0,.246,.059,1.41).rotation.x=.17;
    for(const x of [-.57,0]){
      round(g,0x94948b,x,1.38,0,.241,.413);
      round(g,ivory,x,1.61,0,.261,.108,.086);
      stone(g,wood,x,1.73,0,.069);
    }
    for(let j=0;j<6;j++){
      const z=j*.139-.34;
      box(g,sand,.67,1.22,z,.79,.023,.03);
      for(let k=0;k<3;k++)stone(g,j%2?brick:gold,.412+k*.14,1.282,z,.074);
    }
  },null);
  asset('smBuffalo','水牛',(g,r)=>{
    scale(g,.78+r()*.32);
    const hide=r()<.5?0x594d48:0x71645b;
    stone(g,hide,0,1,0,.78).scale.set(1.69,.84,.86);
    for(const x of [-.82,.82])for(const z of [-.38,.38]){
      round(g,hide,x,.53,z,.118,.938,.203);
      round(g,dark,x,.106,z,.135,.191);
    }
    beam(g,hide,[-1.09,1.21,0],[-1.44,.47,.12],.069);
    stone(g,dark,-1.45,.42,.12,.099).scale.y=1.52;
    const h=group(g,1.07,1.14);h.userData.motion='graze';
    stone(h,hide,.28,0,0,.477).scale.x=1.28;
    stone(h,0x433832,.734,-.153,0,.282).scale.z=1.22;
    for(const s of sides){
      stone(h,dark,.467,.112,s*.359,.066);
      stone(h,hide,.013,.126,s*.52,.17).scale.z=1.53;
      loft(h,0xc0ad8e,[[.16,.141,.129,s*.29,.21],[.24,.123,.114,s*.72,.14],[.446,.081,.072,s*.93,-.16],[.73,.014,.011,s*.92,-.51]],7);
    }
  },null,true);
  asset('smHornbill','犀鸟',(g,r)=>{
    const p=scale(g,.84+r()*.28);
    beam(p,wood,[0,0,0],[-.18,1.68,.17],.241);
    beam(p,teak,[-.67,1.29,0],[.75,1.63,0],.157);
    stone(p,0x282931,0,1.97,0,.401).scale.set(1.38,1.17,.92);
    box(p,dark,-.66,1.86,0,1.16,.108,.37).rotation.z=.34;
    box(p,ivory,-.99,1.74,0,.181,.113,.39).rotation.z=.34;
    stone(p,ivory,.23,2.24,0,.37);
    stone(p,dark,.331,2.49,0,.309);
    stone(p,gold,.891,2.49,0,.28).scale.set(2.04,.64,.59);
    stone(p,0xe68c24,.648,2.711,0,.219).scale.set(1.69,.64,.73);
    for(const s of sides){
      stone(p,red,.39,2.54,s*.287,.059);
      stone(p,0x353942,-.17,2,s*.304,.25).scale.set(1.78,1.05,.51);
      beam(p,ivory,[-.44,1.88,s*.369],[-.124,2.17,s*.396],.06);
    }
  },null,true);
  asset('smTuk','嘟嘟车',g=>{
    const chrome=0xb3bab6;
    wheel(g,1.21,0,.362);
    for(const s of sides){
      wheel(g,-.94,s*.755,.376);
      for(const x of [-1.34,.14])round(g,chrome,x,1.32,s*.688,.048,1.68);
      for(const y of [.76,.924,1.088])box(g,chrome,-.596,y,s*.71,1.51,.061,.071);
      beam(g,chrome,[1.22,.39,s*.17],[.91,1.39,s*.17],.069);
      stone(g,gold,1.196,1.11,s*.458,.092);
      beam(g,dark,[1.09,1.23,s*.548],[.684,2.067,s*.664],.067);
    }
    box(g,blue,-.199,.56,0,2.66,.35,1.42);
    box(g,jade,-1.34,1,0,.25,.79,1.41);
    for(const x of [-.99,.23]){
      box(g,red,x,.837,0,.561,.261,1.142);
      box(g,red,x-.26,1.143,0,.186,.764,1.174).rotation.z=.141;
    }
    box(g,blue,.99,.97,0,.342,.796,1.07).rotation.z=.236;
    stone(g,ivory,1.221,1.23,0,.186);
    for(const [y,c] of [[2.084,gold],[2.186,0x254058]])box(g,c,-.346,y,0,2.641,.128,1.697);
    for(let j=-2;j<=2;j++)box(g,chrome,j*.48-.33,2.251,0,.051,.041,1.591);
  });
  siamPack.boats.add('smLongtail');
  asset('smLongtail','长尾机动船',g=>{
    boat(scale(group(g),.811),'smCanoe');
    for(let j=-2;j<=2;j++)box(g,teak,j*.51,.42,0,.161,.1,1.03);
    for(const s of sides){
      for(const x of [-.98,.86])round(g,dark,x,.782,s*.497,.031,.89);
      for(let j=-4;j<=4;j++)box(g,j%2?gold:jade,j*.25,1.26,s*.34,.25,.062,.741).rotation.x=s*.23;
      beam(g,red,[-1.47,.431,s*.341],[1.49,.431,s*.341],.067);
    }
    box(g,dark,-1.773,.736,0,.641,.509,.586);
    for(let j=0;j<5;j++)box(g,0x878479,-2.012+j*.11,1.024,0,.055,.134,.557);
    beam(g,dark,[-1.88,.67,0],[-3.29,.049,0],.087);
    for(let j=0;j<3;j++)box(g,[gold,red,blue][j],2.113,.54+j*.094,0,.147,.079,.399);
  });
})();
