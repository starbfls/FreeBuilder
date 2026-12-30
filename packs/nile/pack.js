const nilePack=(()=>{
  const {sand,lime,red,blue,gold,dark,ochre,rock,wood,beam,block,loft,disk,sun,cornice,column,obelisk,gate,face,king,abu,pyramid}=nileCraft;
  const {plot,colors,palm,rush}=nileNature;
  const ids=new Set(),labels={},one=[[0,0]],pair=[[0,0],[1,0]],ring=[...one,...directions];
  const water=new Set(['egQuay','egBarge','egReedBoat','egLotus','egCroc']);
  labels.egSand='风沙与河滩';
  const names=['黄金沙原','连绵沙丘','砾石荒漠','红岩残丘','盐碱洼地','尼罗河岸','椰枣绿洲','纸莎草湿地','河谷麦田','砂岩铺地'];
  Object.keys(colors).forEach((id,j)=>{
    ids.add(id);catalog[id]=names[j];terrain.push(id);
    const build=(g,rng)=>plot(g,rng,id);
    variedPlots.set(id,build);assets.build(id,build);
  });
  function add(id,name,make,cells=one){
    ids.add(id);catalog[id]=name+(cells.length>1?' · '+cells.length+'格':'');footprints[id]=cells;
    const build=(g,rng)=>{
      if(id==='egPalm'||id==='egPapyrus'||id==='egLotus'){
        const plant=group(g);
        plant.rotation.y=rng()*6.28;
        plant.scale.setScalar(.81+rng()*.35);
        make(plant,rng);
      }else make(g,rng);
      batchScenery(g);
    };
    if(['egAcacia','egPalm','egPapyrus','egLotus'].includes(id))registerProp(id,build);
    assets.build(id,build);
  }
  labels.egPyramid='王陵与神庙';
  add('egPyramid','大金字塔',pyramid,ring);
  add('egQueen','王后金字塔',(g,rng)=>pyramid(g,rng,true));
  add('egAbu','阿布辛贝岩窟神庙',g=>abu(g,[0,-3,-3]),shioTown.profiles.egAbu);
  add('egKarnak','卡尔纳克大神庙',g=>{
    box(g,ochre,0,.14,0,12.34,.32,13.4);
    const p=group(g,0,.3);
    gate(group(p,0,0,5.43));
    for(const s of [-1,1]){
      box(p,sand,s*5.91,1.08,-.13,.42,2.18,12.84);
      cornice(group(p,s*5.91,0,-.13),.44,12.86,2.164,.314);
      for(let j=0;j<8;j++)block(p,ochre,s*5.91,0,j*1.72-6,.64,2.173,.38,.84);
      for(let j=0;j<3;j++){
        const x=s*(1.17+j*1.83),h=j?3.47:5.03;
        for(let k=0;k<4;k++)column(p,x,-3.04+1.94*k,h);
        for(let k=0;k<4;k++)block(p,k%2?lime:0xf0cd91,x,h+1.277,-2.841+k*1.807,1.14,.55,1.801,.996);
        box(p,red,x,h+1.65,-.13,1.18,.094,7.26);
      }
    }
    block(p,sand,0,0,-5.24,10.9,5.62,2.6);
    cornice(group(p,0,0,-5.24),9.68,2.38,5.61,.64);
    box(p,dark,0,1.72,-4.01,1.52,3.54,.41);sun(p,4.35,-3.99);
  },ring);
  add('egGate','双塔日轮门',g=>gate(group(g,width/2),true),pair);
  add('egNeedle','玫瑰花岗岩方尖碑',obelisk);
  add('egSphinx','狮身人面像',g=>{
    const p=group(g,width/2,.27);p.rotation.y=Math.PI/2;
    block(p,ochre,0,-.27,0,4,.46,11);
    stone(p,sand,0,1,-1.23,2).scale.set(.8,.65,1.87);
    for(const s of [-1,1]){
      stone(p,ochre,s*1.19,.74,-2.61,1.27).scale.set(.61,.74,1.44);
      block(p,sand,s*1.01,.14,2.16,1.18,.89,5.71);
      for(let j=-1;j<=1;j++)stone(p,lime,s*1.01+.31*j,.4,4.97,.31).scale.set(.61,1,1.37);
    }
    block(p,sand,0,.49,1.06,2.83,2.59,2.87,.68);
    face(group(p,0,2.96,1.42),lime,true);
  },pair);
  add('egColossus','法老坐像',g=>king(g,false));
  add('egShrine','莲花圣舟殿',g=>{
    block(g,ochre,0,0,0,5,.65,4.9);
    for(const x of [-1.57,1.57])for(const z of [-1.49,1.49])column(group(g,0,.64),x,z,2.37);
    box(g,lime,0,4.52,0,5,.57,4.8);sun(g,4.52,2.43);
    cornice(g,5,4.8,4.802,.593);
    block(g,gold,0,.65,0,1.85,1.36,1.51);
  });
  labels.egHall='流沙遗迹';
  add('egHall','断柱大厅',(g,rng)=>{
    for(let j=0;j<5;j++)for(const z of [-1.42,1.42]){
      const x=j*2.15-.84;
      column(g,x,z,z<0&&j<2?4:.47+rng()*2.58,!(z<0&&j<2));
    }
    box(g,sand,.24,5.53,-1.42,4,.52,1.15);
    for(let j=0;j<25;j++)stone(g,j%2?sand:ochre,rng()*10-1,.12,rng()*4-2,.12+rng()*.37);
  },pair);
  add('egHead','半埋王首',g=>{
    const p=group(g,0,-.31);p.rotation.z=-.42;p.rotation.x=-.19;p.scale.setScalar(2.42);face(p,sand);
    for(let j=-2;j<=2;j++)stone(g,0xe9bc77,j,.08,1.46,.95).scale.y=.39;
  });
  add('egFallen','倒塌方尖碑',g=>{
    block(g,rock,-1.66,0,-.63,1.82,.74,1.75);
    block(g,ochre,-1.66,.74,-.63,1.26,.98,1.25);
    const p=group(g,-1.35,.61,.92);p.rotation.z=-1.52;p.rotation.y=.35;
    block(p,rock,0,0,0,1.12,3.94,1.12,.64);
    block(p,ochre,0,3.94,0,.72,.69,.72,0);
    for(let j=0;j<9;j++)box(p,dark,0,.41+j*.37,.54-j*.019,.36,.06,.053);
  });
  add('egTomb','地下墓道',g=>{
    for(let k=0;k<6;k++)box(g,ochre,0,.13*k,1.98-.48*k,2.74,.26*k+.12,.51);
    for(const s of [-1,1]){
      block(g,sand,s*1.61,0,-.04,1.32,2.72,4.36);
      box(g,lime,s*1.6,2.8,-.04,1.29,.21,4.39);
    }
    box(g,dark,0,1.28,-1.23,2.41,2.53,1.37);
    box(g,ochre,0,2.63,-1.09,2.23,.57,2.36);
  });
  labels.egHome='河谷聚落';
  function house(g,h,w,c){
    const tall=h>3,trim=tall?blue:rock;
    block(g,c,0,0,0,w,h,3.61,.95);
    block(g,ochre,0,0,0,w+.09,.22,3.72,.99);
    for(const s of [-1,1]){
      box(g,lime,0,h,s*1.66,w-.16,.49,.21);
      box(g,lime,s*(w/2-.15),h,0,.22,.48,3.33);
      round(g,ochre,0,h+.25,s*1.66,.111,w-.16,.111,10).rotation.z=Math.PI/2;
      round(g,ochre,s*(w/2-.15),h+.25,0,.111,3.32,.111,10).rotation.x=Math.PI/2;
      for(let j=0;j<3;j++){
        box(g,wood,s*(w/2-.05),h-.71,j-.8,.17,.48,.29);
        for(const y of [-.24,.24])box(g,ochre,s*(w/2-.05),h-.71+y,j-.8,.23,.078,.426);
      }
      const frame=group(g,s*1.31,h-.86,1.76);
      box(frame,dark,0,0,0,.54,.67,.092);
      for(const k of [-1,1]){
        box(frame,trim,0,k*.357,.01,.698,.077,.18);
        box(frame,ochre,k*.286,0,.028,.074,.72,.125);
      }
      for(let j=-1;j<=1;j++)box(frame,wood,j*.134,0,.049,.037,.66,.044);
      block(g,ochre,s*.596,.15,1.831,.238,1.76,.29,.88);
      box(g,trim,s*.492,1.01,1.921,.067,1.77,.093);
    }
    for(let j=-3;j<=3;j++)box(g,j%2?wood:0x855437,j*.132,.983,1.849,.127,1.804,.097);
    for(const y of [.42,1.52])box(g,dark,0,y,1.916,.923,.085,.061);
    for(let j=0;j<3;j++)box(g,sand,0,.039+j*.063,2.284-j*.15,1.56-.075*j,.094+j*.126,.235);
    box(g,trim,0,1.936,1.868,1.47,.125,.318);
    cornice(group(g,0,0,1.86),1.44,.321,1.992,.219);
    for(let j=-3;j<=3;j++)round(g,wood,j*.51,h-.25,1.79,.085,.49,.085,7).rotation.x=Math.PI/2;
    if(tall){
      for(const y of [2.41,2.56])box(g,y<2.5?red:blue,0,y,1.769,w*.966,.091,.085);
      for(let k=-4;k<=4;k++)box(g,sand,k*.408,3.63,2.179,.413,.085,1.27).rotation.x=.255;
      for(const s of [-1,1])beam(g,wood,[s*1.54,2.644,1.801],[s*1.54,3.45,2.736],.08);
    }
    for(let j=0;j<3;j++){
      const jar=group(g,j*.602-.63,h,-.849);
      jar.scale.setScalar(j===1?.83:1);
      loft(jar,j===2?ochre:red,[[0,.133],[.162,.24],[.411,.272],[.497,.216],[.58,.116],[.651,.144]],10);
      round(jar,dark,0,.655,0,.098,.014);
    }
  }
  add('egHome','泥砖平顶屋',g=>house(g,2.53,4.21,lime));
  add('egManor','彩绘庭院',g=>{
    house(group(g,1.51),4.61,4.54,lime);house(group(g,6.11),2.71,4.66,sand);
    for(let j=0;j<6;j++)box(g,j%2?blue:lime,4+j*.81,2.24,2.18,.82,.1,1.61).rotation.x=.26;
    for(const x of [3.7,8.36])round(g,wood,x,1,2.94,.075,2);
  },pair);
  add('egSilo','蜂巢粮仓',g=>{
    for(const [x,z] of [[-1.22,-.92],[1.22,-.92],[0,1.19]]){
      loft(group(g,x,0,z),ochre,[[0,1.169],[1.44,1.152],[2.12,1.049],[2.55,.928],[2.936,.737],[3.231,.406],[3.31,.349]],16);
      for(const [y,r] of [[.132,1.189],[2.124,1.067],[3.318,.366]])round(g,sand,x,y,z,r,.082,r,16);
      round(g,dark,x,3.33,z,.29,.05);
      box(g,wood,x,.56,z+1.09,.49,.74,.18);
    }
    for(const x of [-1.8,-1.19])beam(g,wood,[x,0,1],[x,3.56,-.52],.09);
    for(let j=0;j<9;j++)box(g,wood,-1.49,.33+j*.36,.86-j*.154,.75,.085,.081);
  });
  add('egMarket','陶器与香料摊',g=>{
    for(const x of [-2,2])for(const z of [-1,1])round(g,wood,x,1.34,z,.074,2.69);
    for(let j=-3;j<=3;j++){
      box(g,j%2?red:lime,j*.67,2.62,0,.68,.11,2.81).rotation.x=.14;
      round(g,rock,j*.64,.42,.71,.29,.86,.27);
      stone(g,[gold,red,0x768134][Math.abs(j)%3],j*.64,.86,.71,.27).scale.y=.47;
    }
  });
  add('egWell','提水桔槔',g=>{
    for(let j=0;j<14;j++)box(g,sand,Math.sin(j*.449),.36,Math.cos(j*.449),.47,.74,.37).rotation.y=j*.449;
    round(g,blue,0,.58,0,.86,.04);
    for(const z of [-.24,.24])round(g,wood,1.54,1.61,z,.1,3.22);
    const p=group(g,1.54,3.13);p.userData.motion='egLever';
    box(p,wood,-.52,0,0,3.58,.15,.15);
    stone(p,ochre,1,0,0,.38);round(p,wood,-2,-.81,0,.024,1.63);round(p,rock,-2,-1.65,0,.19,.39,.25);
  });
  add('egWay','圣羊仪道',g=>{
    box(g,ochre,0,.03,0,4,.09,5.48);
    for(let n=-3;n<=3;n++)box(g,lime,0,.09,n*.79,1.77,.09,.75);
    for(const s of [-1,1])for(let n=-1;n<=1;n++){
      const p=group(g,1.51*s,0,n*1.72);p.rotation.y=-s*Math.PI/2;
      block(p,sand,0,.056,0,1.39,.31,1.27);
      stone(p,ochre,0,.61,-.09,.49).scale.set(.81,.8,1.19);
      stone(p,sand,0,.96,.29,.34);
      stone(p,lime,0,.84,.56,.19);
      for(const k of [-1,1]){
        disk(p,rock,k*.28,1.02,.37,.189);
        disk(p,ochre,k*.28,1.02,.421,.102);
        box(p,sand,k*.23,.49,.39,.19,.19,.56);
      }
    }
  });
  add('egWall','彩带院墙',g=>{
    block(g,sand,0,0,0,width,1.89,.81,.97);
    for(const [h,c] of [[1.86,blue],[1.99,red],[2.12,lime]])box(g,c,0,h,0,width,.13,.98);
    for(let j=-1;j<=1;j++)block(g,ochre,j*2.85,0,0,.78,2.38,1.21,.87);
  });
  add('egPotter','陶工窑院',g=>{
    round(g,rock,-1,1,-.61,1.36,2,1.11,12);
    round(g,ochre,-1,2.44,-.61,1.11,.88,.53,12);
    round(g,dark,-1,2.89,-.61,.39,.036);
    box(g,dark,-1,.49,.68,.75,1,.21);
    for(let j=0;j<12;j++){
      const p=group(g,1.16+j%3*.54,0,Math.floor(j/3)*.65-.67);
      round(p,j%2?red:ochre,0,.31,0,.16,.62,.27);
      round(p,j%2?red:ochre,0,.72,0,.27,.21,.139);
      round(p,dark,0,.83,0,.103,.015);
    }
  });
  add('egQuay','芦篷河埠',g=>{
    for(let j=-6;j<=6;j++)box(g,j%2?wood:ochre,0,.34,j*.4,2.63,.18,.38);
    for(const s of [-1,1]){
      for(let j=-1;j<=1;j++)round(g,wood,s*1.18,.23,j*2.21,.13,.98);
      for(const z of [-2.26,.14])round(g,wood,s*1.17,1.54,z,.081,2.53);
      box(g,sand,s*.72,2.98,-1.03,1.71,.15,3.09).rotation.z=-s*.32;
      for(let k=0;k<8;k++)box(g,ochre,s*.72,3.064,k*.39-2.37,1.73,.064,.074).rotation.z=-s*.32;
    }
    for(let j=0;j<3;j++)round(g,rock,-.73+j*.68,.87,-1.37,.31,.89,.24);
    for(let j=0;j<4;j++)box(g,wood,2.46,.39,j*.33+.47,2.63,.16,.29);
  });
  add('egLoft','泥砖鸽舍',g=>{
    for(const s of [-1,1]){
      const tower=group(g,s*1.13),h=s<0?4.56:3.37;
      loft(tower,ochre,[[0,1.12],[.36,1.16],[h-.51,.84],[h-.38,.94],[h,.85]],16);
      round(tower,dark,0,h,.0,.62,.034,.62,16);
      for(let j=0;j<4;j++)for(let n=0;n<10;n++){
        const a=group(tower);a.rotation.y=n*Math.PI/5+j*.31;
        const y=h*(.34+.141*j),z=1.18-y/h*.37;
        round(a,dark,0,y,z,.097,.074,.097,8).rotation.x=1.57;
        box(a,wood,0,y-.139,z+.09,.068,.067,.32);
      }
      box(tower,wood,0,.49,1.11,.61,.98,.14);
    }
  });
  add('egLoom','亚麻织坊',g=>{
    for(const s of [-1,1])for(const t of [-1,1])round(g,wood,1.89*s,1.41,1.25*t,.086,2.82);
    for(let n=-6;n<=6;n++)box(g,n%3?lime:0xb76a41,n*.33,2.7,0,.332,.093,3.21).rotation.x=.09;
    for(const s of [-1,1])box(g,wood,s*.96,1.1,.38,.106,2.2,.114);
    for(const h of [.46,2])box(g,wood,0,h,.38,2.22,.13,.14);
    for(let n=-10;n<=10;n++)box(g,lime,n*.084,1.21,.38,.023,1.53,.028);
    for(let n=0;n<9;n++)box(g,n%3?blue:gold,0,.52+n*.092,.41,1.74,.092,.037);
    for(let n=0;n<4;n++)round(g,n%2?red:lime,1.51,.21+n*.31,-.34,.178,1.51).rotation.x=1.57;
  });
  add('egAcacia','尼罗金合欢',(g,rng)=>{
    const h=2.2+rng()*1.34;
    loft(g,wood,[[0,.32],[h*.47,.207,.19,.12],[h,.11,.14,-.27]],7);
    for(let j=0;j<9;j++){
      const branch=group(g);branch.rotation.y=2.4*j;
      const y=h+.78*rng(),r=.68+1.07*rng();
      beam(branch,wood,[0,h*.53,0],[0,y-.26,r],.151);
      for(let k=-1;k<=1;k++)stone(branch,[0x53642b,0x768134,0x95a043][k+1],k*.56,y+k*.087,r,.85).scale.set(1,.38,1.11);
    }
  });
  labels.egPalm='绿洲与生灵';
  add('egPalm','椰枣树',palm);add('egPapyrus','纸莎草',rush);
  add('egCamel','驮货单峰驼',g=>{
    for(const s of [-1,1])for(const x of [-.81,.81]){
      beam(g,ochre,[x,1.61,s*.32],[x+s*.21,.19,s*.34],.19,.21);
      box(g,dark,x+s*.21,.12,s*.34,.32,.21,.23);
    }
    stone(g,ochre,0,1.68,0,.86).scale.set(1.59,.77,.71);
    stone(g,ochre,0,2.12,0,.63);
    for(const s of [-1,1]){
      box(g,red,0,1.89,s*.57,1.39,1,.14);
      box(g,gold,0,1.62,s*.65,1.43,.09,.08);
      box(g,wood,0,2.07,s*.69,.82,.56,.38);
    }
    const p=group(g,1,1.66);p.userData.motion='egCamel';
    beam(p,ochre,[0,0,0],[.65,1.38,0],.44,.44);
    stone(p,sand,.88,1.39,0,.43).scale.set(1.49,.76,.72);
    for(const s of [-1,1]){
      stone(p,dark,.88,1.51,s*.27,.066);
      round(p,ochre,.56,1.69,s*.17,.111,.32,.04);
    }
  });
  add('egCroc','尼罗鳄',g=>{
    for(let j=0;j<10;j++){
      const r=j<3?.38:.62-.076*(j-3);
      stone(g,0x56602d,j*.49-2,.03,.35*Math.sin(j*.59),r).scale.set(1.41,.56,1);
      if(j>2)round(g,0x889746,j*.49-2,r*.46,.35*Math.sin(j*.59),r*.23,.21,0,4);
    }
    for(const s of [-1,1])stone(g,dark,-1.43,.23,.21+s*.23,.08);
  });
  add('egLotus','蓝睡莲',nileNature.lotus);
  function boat(g,sail){
    for(let j=-6;j<=6;j++){
      const z=1.57-.031*j*j;
      box(g,j%2?wood:rock,j*.45,.19+.021*j*j,0,.49,.47,z);
      box(g,ochre,j*.45,.45+.021*j*j,0,.47,.09,z);
      for(const s of [-1,1])box(g,blue,j*.45,.32+.021*j*j,s*z/2,.48,.12,.07);
    }
    if(!sail){
      for(let j=-2;j<=2;j++)round(g,red,j*.55,.84,0,.24,.68,.17);
      return;
    }
    round(g,wood,0,2.93,0,.071,5.17);
    for(const y of [1.71,5.16])box(g,wood,0,y,0,4.32,.11,.11);
    for(let j=0;j<10;j++){
      const a=j*Math.PI/10;
      box(g,j===1||j===8?red:lime,0,1.9+j*.343,.49*Math.sin(a),3.7,.39,.083).rotation.x=.41*Math.cos(a);
    }
    disk(g,gold,0,3.38,.56,.49);
  }
  add('egBarge','日轮帆船',g=>boat(g,true));add('egReedBoat','陶罐货舟',g=>boat(g,false));
  return {ids,labels,water};
})();
