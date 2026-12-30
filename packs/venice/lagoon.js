(()=>{
  const {asset,plot,one,pair}=collection(venicePack);
  const {roof,rail,beam,windowArch,ivory,oak,green,ink,glass,gold,terra,stoneC}=veniceCraft;
  const {loft}=nileCraft;
  const colors=[0xdf6751,0xe8a63f,0x68a6bd,0x78a87c,0xcc7592,0xe48549,0x9884b2];
  const sides=[-1,1];
  function shrub(p,r){fruitTree(siamCraft.scale(p,.57),r,false)}
  const style={grass:0x84965c,path:0xe6cfad,trim:0xb79273,fence:0x395853,
    tree:(g,r,j)=>(j?venicePack.cypress:venicePack.pine)(siamCraft.scale(g,.79),r),shrub};
  gardens.register('veGarden',style);
  function mask(p,c){
    stone(p,ivory,0,0,0,.23).scale.set(.94,1.23,.54);
    for(const s of sides){
      stone(p,c,s*.124,.047,.097,.142).scale.set(1.13,.77,.39);
      stone(p,ink,s*.121,.047,.144,.069).scale.set(1.21,.56,.47);
      stone(p,gold,s*.195,.131,.086,.041);
    }
    round(p,gold,0,-.038,.141,.04,.14,.012).rotation.x=.42;
    stone(p,0x972124,0,-.148,.09,.038).scale.x=1.54;
    for(let j=-1;j<=1;j++){
      const a=group(p,0,.206);a.rotation.z=j*.51;
      stone(a,j?c:gold,0,.128,0,.127).scale.set(.44,1.56,.31);
    }
  }
  function easel(p){
    for(const s of sides)beam(p,oak,[s*.52,0,.26],[0,2.13,0],.086);
    beam(p,oak,[0,0,-.64],[0,1.81,0],.087);
    box(p,oak,0,.6,.22,1.43,.094,.36);
    const art=group(p,0,1.22,.184);art.rotation.x=-.14;
    box(art,ivory,0,0,0,1.27,1.07,.08);
    box(art,0x89bec9,0,0,.047,1.16,.96,.027);
    for(let j=0;j<6;j++){
      const x=(j-2.5)*.177,h=j===1?.59:.2+.09*(j%3);
      box(art,colors[j],x,h/2-.23,.074,.164,h,.014);
      round(art,terra,x,h-.18,.081,.123,.119,0,4);
    }
    box(art,green,0,-.352,.083,1.16,.25,.016);
  }
  function facade(p,w,h,c,r,kind){
    const studio=kind==='studio',shop=kind==='mask',wide=studio||shop,d=wide?3.48:3.24;
    box(p,c,0,h/2,0,w,h,d);
    for(const y of [.18,1.97,h-.11])box(p,ivory,0,y,0,w+.074,y===.18?.33:.11,d+.1);
    roof(group(p,0,h),w+.21,d+.28,.62,r()<.5?terra:0xc9603b);
    const flue=group(p,w*.31,h+.28,-.73);
    loft(flue,0xa15439,[[0,.165],[.56,.16],[.83,.263],[.9,.26]],6);
    round(flue,ivory,0,.76,0,.26,.061,undefined,6);
    const tint=r()<.5?0x2e635b:0x4b4650;
    for(const side of sides){
      const f=group(p,0,0,side*d/2);if(side<0)f.rotation.y=Math.PI;
      for(const s of sides)round(f,0x79594b,s*(w/2-.068),h/2,.078,.043,h);
      const n=studio?5:wide?4:2;
      for(let y=2.24;y+1.23<h;y+=1.77)for(let j=0;j<n;j++){
        const x=(j-(n-1)/2)*(w-.28)/n;
        windowArch(f,x,y,.55,1.22,shop,ivory,glass);
        if(!studio)for(const k of sides){
          box(f,tint,x+k*.469,y+.5,.06,.24,.98,.08);
          for(let l=0;l<4;l++)box(f,green,x+k*.469,y+.22+l*.168,.11,.214,.037,.04);
        }
        if(r()<.48)flowerBox(f,x,y,.18,.74);
      }
      windowArch(f,-w*.245,.03,.87,1.74,false,stoneC,oak);
      for(let j=0;j<3;j++)box(f,ink,-w*.245+(j-1)*.233,.77,.076,.028,1.4,.039);
      stone(f,gold,-w*.245+.29,.8,.123,.059);
      windowArch(f,w*.195,.43,w*.34,1.29);
      if(!wide||side<0)continue;
      box(f,stoneC,0,2.04,.36,w*.93,.159,.91);
      rail(group(f,0,2.11,.79),w*.92,ink);
      for(const s of sides){const end=group(f,s*w*.454,2.11,.41);end.rotation.y=Math.PI/2;rail(end,.8,ink)}
      for(let j=-5;j<=5;j++){
        const x=j*w/11,col=j%2?ivory:shop?0x902432:green;
        box(f,col,x,1.812,.53,w/11,.072,1.13).rotation.x=.28;
        box(f,col,x,1.57,1.062,w/11,.19,.076);
      }
      if(shop){
        for(let j=0;j<3;j++)mask(group(f,.48+j*.55,.94,.18),colors[j]);
        const sign=group(f,0,2.68,.892);
        box(sign,oak,0,.14,0,1.27,1.02,.1);
        mask(siamCraft.scale(group(sign,0,0,.08),1.31),0x973453);
      }
      else easel(siamCraft.scale(group(f,1.24,.02,1.28),.72));
    }
    for(const s of sides){
      const f=group(p,s*w/2);f.rotation.y=s*Math.PI/2;
      for(let y=.46;y+1.2<h;y+=1.78)windowArch(f,0,y,.76,1.23);
    }
  }
  venicePack.labels.veBurano='彩岛与手艺人';
  asset('veBurano','布拉诺彩色街坊',(g,r)=>{
    const start=Math.floor(r()*7);
    for(let j=0;j<4;j++){
      const x=width/2+(j-1.5)*2.87;
      facade(group(g,x,0,r()*.39-.33),2.79,r()<.48?3.93:5.7,colors[(start+j*3)%7],r,'casa');
    }
    const p=group(g,width/2,3.54,1.91);
    beam(p,ink,[-3,0,0],[3,0,0],.026);
    for(let j=-3;j<=3;j++)box(p,j%2?ivory:0x6895af,j*.67,-.31,0,.48,.65,.041);
  },pair,true);
  asset('veMasks','假面制作工坊',(g,r)=>facade(g,4.36,4.09,0xcc8050,r,'mask'));
  asset('veAtelier','临水画室',(g,r)=>{
    facade(g,4.51,5.79,0xc0ad8e,r,'studio');
    for(let j=-2;j<=2;j++)box(g,0x758e98,j*.49,6.11,.98,.437,.102,1.44).rotation.x=.34;
  });
  function fountain(g){
    for(const [y,r,c] of [[.092,1.44,stoneC],[.222,1.32,ivory],[.309,1.18,0x57abb2]])
      round(g,c,0,y,0,r,.157,undefined,20);
    loft(g,ivory,[[.34,.42],[.55,.23],[1,.137],[1.16,.78],[1.25,.78],[1.28,.14],[1.68,.112],[1.78,.41],[1.86,.41]],16);
    stone(g,gold,0,2,0,.17);
    for(let j=0;j<8;j++){
      const p=group(g);p.rotation.y=j*Math.PI/4;
      for(let k=0;k<5;k++){
        const at=t=>[.73+.361*t,1.23-.858*t*t,0];
        beam(p,0x98dbe1,at(k/5),at((k+1)/5),.041);
      }
    }
  }
  asset('veFormal','意大利式庭园',(g,r)=>{formalGarden(g,r,false);fountain(group(g,width/2,.088))},pair);
  asset('veBeacon','潟湖灯塔',g=>{
    round(g,stoneC,0,.12,0,2.36,.51,undefined,12);
    loft(g,ivory,[[.33,1.32],[.56,1.32],[.68,1.18],[5.91,.73],[6.26,1.12],[6.39,1.12]],12);
    for(let j=0;j<12;j++){
      const p=group(g);p.rotation.y=j*Math.PI/6;
      box(p,ink,1,6.72,0,.05,.69,.05);
      beam(p,ink,[1,7.04,0],[.866,7.04,.5],.056);
      if(j%3===0)for(let k=0;k<3;k++)box(p,glass,0,1.51+k*1.52,1.122-k*.127,.219,.59,.133);
    }
    round(g,0xffca65,0,7.03,0,.586,1.29);
    for(let j=0;j<8;j++){
      const f=group(g);f.rotation.y=j*.7854;box(f,ink,0,7,.586,.071,1.31,.071);
    }
    round(g,terra,0,7.97,0,.96,.78,0,12);stone(g,gold,0,8.4,0,.104);
  });
  asset('veFishHut','潟湖渔屋',(g,r)=>{
    for(let j=-8;j<=8;j++)box(g,oak,j*.272,.63,0,.263,.14,4.2);
    for(const x of [-2,0,2])for(const z of [-1.89,1.89])round(g,0x613e31,x,.52,z,.126,1.38);
    const c=colors[Math.floor(r()*5)];
    for(let j=0;j<11;j++)box(g,c,0,.81+j*.18,-.51,3.58,.17,2.73);
    roof(group(g,0,2.78,-.51),3.94,3.09,.81);
    box(g,oak,-.72,1.57,.899,.91,1.78,.13);
    windowArch(group(g,0,0,.885),.68,1.29,.87,1.11);
    for(let j=0;j<10;j++){
      beam(g,stoneC,[.39+j*.181,2.03,1.81],[.22+j*.181,.72,1.99],.022);
      beam(g,stoneC,[.39,2-j*.13,1.81+j*.018],[2.04,2-j*.13,1.81+j*.018],.022);
    }
    for(const x of [.33,2.08])round(g,oak,x,1.35,1.83,.061,1.59);
  },one,true);
  venicePack.labels.veWalkPark='岛岸绿地';
  plot('veWalkPark','滨水公园',0x819952);
  gardens.register('veWalkPark',{...style,grass:0x819952,tree:(g,r)=>venicePack.pine(siamCraft.scale(g,.63),r)});
  plot('veLemon','柑橘庭院',0xb6ab72,(g,r)=>{
    for(const s of sides){
      hedge(g,0,s*2.52,3.31);
      for(const k of sides)fruitTree(group(g,s*1.42,0,k*1.21),r,false);
    }
    for(let j=-3;j<=3;j++)box(g,stoneC,0,.024,j*.68,1,.05,.643);
  });
  plot('veShoal','潟湖浅滩',0xd1bb89,(g,r)=>{
    for(let j=0;j<8;j++){
      const a=r()*6.28,p=group(g,2.16*Math.sin(a),0,2.16*Math.cos(a));
      for(let n=0;n<6;n++)round(p,n%2?0x909747:0xb6a457,r()*.36,.26,r()*.32,.043,.55+r()*.42,0,5).rotation.x=r()*.56;
      if(j<3)round(p,oak,0,.51,0,.1,1.19);
    }
  });
  venicePack.labels.veFountain='广场与庆典';
  asset('veFountain','大理石喷泉',fountain,null);
  asset('veMaskCart','狂欢节假面摊',g=>{
    box(g,oak,0,.49,0,2.65,.96,.96);
    for(const x of [-1.24,1.24])box(g,oak,x,1.58,-.34,.09,1.92,.1);
    for(let j=-4;j<=4;j++)box(g,j%2?gold:0x822549,j*.32,2.48,0,.32,.11,1.51).rotation.x=.17;
    for(const y of [1.01,1.76]){
      box(g,oak,0,y,0,2.64,.077,.69);
      for(let j=-2;j<=2;j++)mask(group(g,j*.49,y+.27,.22),colors[j+2]);
    }
  },null);
  asset('veEasel','街头画架',easel,null);
  asset('veGelato','冰淇淋推车',g=>{
    box(g,0x76b8b1,0,.67,0,1.82,.81,1);
    for(const s of sides){
      round(g,ink,-.54,.389,s*.53,.375,.104,undefined,16).rotation.x=Math.PI/2;
      round(g,ivory,-.54,.389,s*.594,.282,.045).rotation.x=Math.PI/2;
      round(g,oak,.7,.25,s*.37,.04,.51);
      for(let j=-1;j<=1;j++)round(g,stoneC,j*.51,1.1,s*.221,.185,.12,.064);
    }
    round(g,oak,0,1.69,0,.042,1.46);
    for(let j=0;j<12;j++){
      const p=group(g);p.rotation.y=j*Math.PI/6;
      const fabric=new THREE.BufferGeometry();
      fabric.setAttribute('position',new THREE.Float32BufferAttribute([0,2.51,0,-.341,2.04,1.273,.341,2.04,1.273],3));
      fabric.setIndex([0,1,2,2,1,0]);
      mesh(p,fabric,j%2?ivory:0xe06365,0,0,0);
      box(p,j%2?ivory:0xe06365,0,1.978,1.273,.682,.129,.027);
    }
  },null);
  asset('veGulls','海鸥群',(g,r)=>{
    for(let j=0;j<3;j++){
      const f=group(g,(j-1)*1.46,1.59+r(),j%2-.5);f.rotation.y=r()*.72;f.userData.motion='glide';
      stone(f,ivory,0,0,0,.161).scale.z=2;
      stone(f,ivory,0,.12,.27,.112);stone(f,gold,0,.091,.403,.055).scale.z=1.63;
      for(const s of sides){
        beam(f,ivory,[0,0,0],[s*.46,.25,0],.16,.07);
        beam(f,0x909ba3,[s*.46,.25,0],[s*.79,.04,-.23],.113,.057);
      }
    }
  },null,true);
  venicePack.boats.veTaxi='水上出租艇';
  asset('veTaxi','水上出租艇',g=>{
    loft(g,oak,[[0,2.21,.51],[.38,2.81,.82],[.45,2.8,.82]],18);
    loft(g,ivory,[[.39,2.83,.83],[.5,2.8,.81]],18);
    box(g,glass,-.22,.91,0,2.84,.85,1.24);
    for(const s of sides)for(let j=0;j<5;j++)box(g,oak,j*.71-1.64,.94,s*.632,.085,.9,.09);
    box(g,ivory,-.22,1.42,0,3.18,.16,1.48);
    box(g,gold,-.15,1.61,0,.64,.24,.34);
    for(const s of sides)beam(g,oak,[1.22,1.32,s*.63],[1.82,.49,s*.53],.092);
  });
})();
