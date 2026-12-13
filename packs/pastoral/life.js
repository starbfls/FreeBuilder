const pastoralLife=(()=>{
  function creature(p,id,rng){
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
      box(p,0x868474,0,.32,0,2.72,.64,.91);
      box(p,0x71a4a0,0,.649,0,2.45,.02,.69);
      round(p,oak,-1.15,.85,0,.147,1.71);
      box(p,oak,-.854,1.5,0,.791,.148,.167);
      round(p,0xc0ebe2,-.54,1.05,0,.033,.81);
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
      box(p,0x8c8271,0,.86,0,.71,1.72,.72);
      box(p,0x64422f,0,1.98,0,1.09,1,.92);
      box(p,0xeac079,0,1.98,.49,.687,.791,.05);
      box(p,oak,0,1.98,.55,.067,.58,.055);box(p,oak,0,2.08,.55,.39,.058,.055);
      pastoralHouses.roof(p,1.06,.87,2.45,.6,0x465b56);
    }
  }
  return {animal,creature,prop};
})();