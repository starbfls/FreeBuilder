const pastoralLife=(()=>{
  function horse(p,rng){
    const coat=[0x944927,0x603724,0xbc7843,0xe0d5be][Math.floor(rng()*4)];
    const mane=coat===0xbc7843?0xe5bd77:0x30221c;
    p.scale.setScalar(.85+.17*rng());
    stone(p,coat,0,1.08,0,.51).scale.set(1.81,.9,.78);
    for(const s of [-1,1]){
      stone(p,coat,s*.54,1.06,0,.4).scale.set(.98,1.14,.91);
      const x=s*.59;
      for(const side of [-1,1]){
        const z=side*.205,step=side*s*.083,knee=x+(s<0?-.13:.04);
        link(p,coat,[x,1.04,z],[knee,.48,z],.158);
        link(p,coat,[knee,.5,z],[x+step,.15,z],.113);
        round(p,0xefe1bd,x+step,.19,z,.069,.17,.064);
        box(p,0x31271e,x+step+.025,.068,z,.194,.13,.159);
      }
    }
    const head=group(p,.54,1.31,0);head.userData.motion='pfGraze';
    round(head,coat,.2,.29,0,.338,1.04,.195,9).rotation.z=-.49;
    for(let n=0;n<6;n++)stone(head,mane,-.15+n*.111,.13+n*.135,0,.137).scale.set(.95,1.56,1.12);
    stone(head,coat,.61,.702,0,.277).scale.set(1.23,1,.78);
    round(head,coat,.815,.562,0,.155,.57,.219).rotation.z=.88;
    stone(head,0x574339,1.03,.389,0,.166).scale.x=1.19;
    link(head,0xf1dfbc,[.75,.87,0],[1.09,.54,0],.082);
    for(const s of [-1,1]){
      stone(head,0x211c1a,.72,.74,s*.19,.042);
      round(head,coat,.481,1,s*.122,.083,.32,.01,5).rotation.z=.16;
    }
    for(let j=0;j<4;j++)stone(p,mane,-.88-.094*j,1.26-.215*j,0,.142).scale.set(1,1.96,.89);
  }
  function creature(p,id,rng){
    if(id==='pfHorse')return horse(p,rng);
    const deer=id==='pfHart',cow=id==='pfCow',goat=id==='pfGoat',boar=id==='pfBoar',dog=id==='pfDog',tiny=id==='pfSquirrel';
    const fur=deer?0xa46234:cow?0xf0ddbe:goat?0xd4c4a4:boar?0x53392a:dog?0xb87a3b:0xaf4b1e;
    const dark=0x39271f,h=deer?.93:cow?.82:.61;
    p.scale.setScalar((tiny?.37:dog?.77:1)*(.78+rng()*.31));
    stone(p,fur,0,h,0,.49).scale.set(1.69,cow||boar?1.09:.86,.83);
    for(const s of [-1,1]){
      if(cow)for(let k=0;k<2;k++)stone(p,0x93492b,k*.62-.32,h+.11,s*.291,.314).scale.z=.52;
      for(const x of [-.49,.47]){
        round(p,fur,x,h/2,.207*s,.069,h,.117,6);
        box(p,dark,x,.081,.207*s,.171,.128,.139);
      }
    }
    const head=group(p,.574,h+.17,0);head.userData.motion='pfGraze';
    const y=deer?.729:.252;
    link(head,fur,[0,-.12,0],[.28,y,0],.339);
    stone(head,fur,.31,y,0,.324).scale.x=1.27;
    stone(head,cow?0xc38d7a:dark,.604,y-.07,0,.183).scale.z=1.27;
    for(const s of [-1,1]){
      stone(head,dark,.457,y+.072,s*.229,.053);
      stone(head,fur,.146,y+.23,s*.222,.121).scale.y=1.6;
      if(deer||goat||cow){
        const len=deer?.85:goat?.458:.27;
        link(head,0xe5cc98,[.215,y+.211,s*.123],[.081,y+len+.172,s*.487],.062);
        if(deer)for(let j=1;j<=3;j++)link(head,0xe5cc98,[.2-j*.03,y+j*.21,s*(.12+j*.077)],[.37,y+.197+j*.21,s*(.17+j*.087)],.047);
      }
      if(boar)link(head,0xede4ba,[.57,y-.158,s*.11],[.72,y+.084,s*.22],.059);
    }
    if(tiny)stone(p,fur,-.72,h+.53,0,.45).scale.set(.91,1.66,.8);
    else link(p,fur,[-.62,h+.17,0],[-.99,h+(dog?.42:-.224),0],.091);
    if(cow||goat)round(p,0xe5ac46,.592,h-.184,0,.137,.21,.076);
  }
  function animal(p,id,rng){
    const single=id==='pfDog'||id==='pfSquirrel';
    const count=single?1:1+Math.floor(rng()*2);
    for(let n=0;n<count;n++){
      const body=group(p,0,0,(n-(count-1)/2)*1.46);
      body.rotation.y=rng()*1.36-.68;creature(body,id,rng);
    }
  }
  function prop(p,id,rng){
    const oak=0x72432b;
    if(id==='pfLogs')pastoralForest.pile(p);
    if(id==='pfFence')pastoralForest.fence(p);
    if(id==='pfSign'){
      round(p,oak,0,1.18,0,.094,2.38);
      for(let j=0;j<3;j++){
        const f=group(p,0,2.14-j*.38,0);f.rotation.y=.84*j;
        box(f,0xad7240,.39,0,0,1.49,.31,.099);
        box(f,0xf5e2ad,.69,0,.062,.61,.039,.037);
        for(const s of [-1,1])box(f,0xf5e2ad,.93,s*.05,.061,.16,.036,.037).rotation.z=-s*.61;
      }
    }
    if(id==='pfTrough'){
      for(const s of [-1,1]){
        box(p,0x776b59,s*1.03,.128,0,.39,.256,1.21);
        for(let j=0;j<3;j++){
          box(p,[oak,0x9c6238,0xb47c49][j],0,.31+.179*j,s*.462,3.04,.17,.117);
          box(p,0x945d36,s*1.43,.31+.179*j,0,.133,.17,.821);
        }
        box(p,0xcd975e,0,.777,s*.462,3.08,.063,.151);
        for(const z of [-.54,.54]){
          box(p,0x3f433d,s*1.16,.495,z,.127,.571,.052);
          for(const y of [.314,.698])stone(p,0x998e73,s*1.16,y,z*1.048,.038);
        }
      }
      box(p,0x4d9996,0,.612,0,2.77,.061,.834);
      round(p,oak,-1.69,.99,0,.178,1.98,.14);
      round(p,0xd3a165,-1.69,1.987,0,.135,.021);
      for(const y of [.47,1.36,1.89])round(p,0x43403b,-1.69,y,0,.185,.092);
      round(p,0xa87540,-1.24,1.61,0,.123,1.09).rotation.z=Math.PI/2;
      round(p,0x42514a,-.74,1.49,0,.106,.23);
      round(p,0xbfeae0,-.74,1,0,.038,.76);
      for(const r of [.119,.238,.34])mesh(p,new THREE.TorusGeometry(r,.012,4,20),0xb2ded0,-.74,.65,0).rotation.x=Math.PI/2;
      for(let j=0;j<4;j++)pastoralForest.flora(group(p,1.61,.01,j*.25-.4),rng,true);
    }
    if(id==='pfHay'){
      for(let j=0;j<8;j++)round(p,j%2?0xc79a37:0xdfb749,0,.13+j*.23,0,1.03-j*.108,.27,1-j*.118,11);
      for(const s of [-1,1])box(p,oak,0,1.28,0,.077,2.29,.073).rotation.z=s*.429;
    }
    if(id==='pfCart'){
      const logs=group(p,0,.65,0);logs.scale.setScalar(.81);pastoralForest.pile(logs);
      box(p,oak,0,.56,0,2,.19,2.1);
      for(const s of [-1,1]){
        box(p,oak,s*.55,.57,1.47,.098,.118,2.35);
        for(const z of [-.66,.66]){
          const wheel=group(p,s*1.04,.52,z);wheel.rotation.y=1.57;
          mesh(wheel,new THREE.TorusGeometry(.49,.071,5,14),0x433428,0,0,0);
          for(let n=0;n<5;n++)box(wheel,oak,0,0,0,.97,.061,.062).rotation.z=n*.628;
        }
      }
    }
    if(id==='pfMilk')for(let j=-1;j<=1;j++){
      round(p,0x8c9490,j*.63,.396,0,.29,.794,.227,12);
      round(p,0xb6b8a9,j*.63,.845,0,.16,.135);
      round(p,0x4d5650,j*.63,.926,0,.207,.04);
      for(const y of [.09,.68])round(p,0x59645f,j*.63,y,0,.302-y*.076,.046);
      mesh(p,new THREE.TorusGeometry(.221,.022,5,14,Math.PI),0x534b40,j*.63,.84,0);
      round(p,oak,j*.63,1.052,0,.036,.181).rotation.z=1.57;
    }
    if(id==='pfStump'){
      round(p,oak,0,.33,0,.49,.66,.377);
      for(let n=0;n<4;n++)round(p,n%2?0xc38c4a:0xe9b870,0,.665+n*.008,0,.34-n*.083,.028);
      for(let k=0;k<5;k++)pastoralForest.flora(group(p,Math.cos(k)*.62,0,Math.sin(k)*.62),rng,true);
    }
    if(id==='pfTent'){
      for(const s of [-1,1])box(p,0xb3a368,s*.61,.88,0,.111,2.21,2.73).rotation.z=s*.59;
      box(p,oak,0,1.77,0,.124,.133,3.11);
      box(p,oak,0,.91,1.39,.086,1.82,.093);
    }
    if(id==='pfShrine'){
      for(let j=0;j<3;j++)box(p,0x938777,0,.088+j*.169,0,1.56-.24*j,.162,1.38-.2*j);
      for(let j=0;j<5;j++)for(const s of [-1,1]){
        const row=group(p,0,.607+.217*j,0);
        row.rotation.y=j%2?Math.PI/2:0;
        box(row,j%2?0xa9a08c:0xbdb097,s*.209,0,0,.408,.209,.84);
      }
      box(p,0x726556,0,1.637,0,1.31,.149,1.19);
      box(p,oak,0,2.29,-.33,1.25,1.2,.25);
      box(p,0xead4a2,0,2.28,-.176,1.013,1.073,.09);
      round(p,0xe6a13e,0,2.44,-.108,.312,.062,.312,20).rotation.x=1.57;
      box(p,0x553322,0,2.33,-.029,.087,.9,.085);
      box(p,0x553322,0,2.47,-.029,.56,.091,.085);
      for(const s of [-1,1]){
        box(p,oak,s*.55,2.28,.39,.135,1.23,.154);
        for(const y of [1.84,2.76])box(p,0xbd8848,s*.55,y,.39,.176,.102,.193);
        round(p,0xb13227,s*.32,1.86,.27,.078,.304);
        stone(p,0xffd468,s*.32,2.055,.27,.069).scale.y=1.65;
        for(let j=0;j<3;j++)pastoralForest.flora(group(p,s*(.79+rng()*.23),0,.54-j*.44),rng,true);
      }
      box(p,oak,0,2.84,.39,1.47,.125,.177);
      pastoralHouses.roof(p,1.27,1.04,2.89,.59,0x465b56);
      box(p,0xa98144,0,3.682,0,.062,.572,.063);
      box(p,0xa98144,0,3.78,0,.333,.063,.064);
    }
  }
  return {animal,creature,prop};
})();