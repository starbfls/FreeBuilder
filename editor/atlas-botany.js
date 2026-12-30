// Geometry is shared by species. A branch, flower or leaf opens from its
// own attachment point when a finer level is enabled.
function atlasBotanicalMesh(id,tools){
  const {face,limb,crown,polar,color,tau}=tools;
  const palette={
    cherry:0xf7a9be,weeping:0xe98db0,bamboo:0x7d9d43,ginkgo:0xefbd36,cedar:0x315e47,
    blackPine:0x395d3b,wisteria:0x658449,osmanthus:0x618439,banana:0x72a63c,rowan:0x809143,
    olive:0x849465,baobab:0x809441,datePalm:0x788c45,mangrove:0x447443,willow:0x92ad4c,
    frostFir:0x426658,cactus:0x639455,fern:0x71a348,heather:0x77873e,lavender:0x879a68,
    plume:0xb4a958,lupine:0x618b49,daisy:0x77a944,poppy:0x8caa42,gentian:0x7a9447,
    lotus:0x59934d,lily:0x548555,papyrus:0x77a34c,cattail:0x869941,duckweed:0x94bb4d,iris:0x749648
  };
  const extra=typeof atlasFloraMesh==='function'?atlasFloraMesh:require('./atlas-flora.js');
  const leaf=color(palette[id]),bark=color(id==='cherry'||id==='weeping'?0x54363b:0x715036);
  const gold=color(0xffc749),pink=color(0xffc8d8),ivory=color(0xfff4da);
  const twig=(p,q,r,t=bark,n=4)=>limb(p,q,r,n,t);
  const tuft=(p,r,h,t=leaf,k=1,n=5)=>crown(p,r,h,p[0]*12,k,n,t);
  function blade(p,a,len,rise,w,t=leaf,k=1,bend=.015){
    const base=polar(...p,len*.46,a),tip=polar(...p,len,a);
    base[1]+=rise*.54+bend;tip[1]+=rise;
    for(const s of [-1,1]){
      const edge=polar(...base,w,a+s*1.571);edge[1]-=w*.32;
      face(p,base,edge,t,p,k+s*.07);face(edge,base,tip,t,p,k+s*.07);
    }
  }
  function bloom(p,r,t,n=5){
    for(let j=0;j<n;j++){
      const a=j*tau/n+p[0]*30;
      const tip=polar(...p,r,a),mid=polar(...p,r*.64,a+.48);
      tip[1]+=r*.44;mid[1]+=r*.2;
      face(p,tip,mid,t,p,1.08);face(p,mid,polar(...p,r,a+.83),t,p,.96);
    }
    tuft(p,r*.31,r*.21,gold,1,4);
  }
  if(!palette[id])return extra(id,{...tools,twig,tuft,blade,bloom});
  const base=[0,-.045,0];
  function bamboo(level){
    const stem=color(0x799445),node=color(0xc3bb68);
    for(let j=0;j<5;j++){
      const a=j*2.4,r=j ? .113:0,h=.96+.29*Math.cos(4*j);
      const point=t=>polar(0,t*h,0,r*(1+.69*t),a);
      if(!level)twig(point(-.04),point(1),.018,stem);
      if(level===2)for(let k=1;k<7;k++)twig(point(k/7),point(k/7+.012),.019-.001*k,node);
      const count=[1,3,4][level];
      for(let k=0;k<count;k++){
        const d=a+k*2.4+level*.93,t=.95-.124*k-.053*level,p=point(t);
        const q=polar(...p,.086,d);q[1]+=.076;
        twig(p,q,.006,stem,3);
        for(let l=-1;l<=1;l++)blade(q,d+l*.73,.133-.025*Math.abs(l),-.054+l*.04,.019,leaf,.8+.24*t+.13*Math.cos(j+k),.028);
      }
    }
  }
  function fronds(level){
    const palm=id==='datePalm',h=palm ? .85:.43;
    if(!level)twig(base,[0,h,0],palm ? .046:.033,palm?bark:leaf);
    for(let j=0;j<7;j++){
      const a=j*2.4+level*1.28,p=[0,h-.04*level,0];
      if(palm){
        const at=t=>polar(0,h+.155*Math.sin(t*3)+(.105*level-.15)*t,0,t*(.35-.055*level),a);
        for(let n=0;n<4;n++){
          const q=at(n/4),tip=at((n+1)/4);
          twig(q,tip,.008,leaf,3);
          for(const s of [-1,1])blade(q,a+s*.81,.116,-.036,.025,leaf,.87+.11*level,.039);
        }
        if(level===2)tuft(at(.24),.03,.064,color(0xb46723));
      }else blade(p,a,.31-.054*level,.08*level+.145*Math.sin(j),.067,leaf,.86+.13*level,.12);
    }
  }
  function tree(level){
    const sakura=id==='cherry'||id==='weeping',droop=id==='willow'||id==='weeping'||id==='wisteria';
    const wide=id==='baobab'||id==='blackPine',fan=id==='ginkgo',rooted=id==='mangrove';
    const height=wide ? .78:rooted ? .55:fan ? .88:.705;
    const spread=wide ? .31:fan ? .182:rooted ? .217:.261;
    const knee=[-.041,height*.34,0],fork=[.041,height*.62,-.016],head=[-.028,height,0];
    const radius=id==='baobab' ? .129:rooted ? .057:.039;
    if(!level){
      twig(rooted?[0,.14,0]:base,knee,radius,bark,7);
      twig(knee,fork,radius*.73);twig(fork,head,radius*.52);
      tuft(head,spread*.85,fan ? .25:wide ? .105:.167,leaf,1,7);
    }
    if(rooted||id==='baobab'||sakura){
      for(let j=0;j<(rooted?6:3);j++){
        const a=tau*j/(rooted?6:3)+level*.66;
        if(rooted&&level<2)twig(polar(0,-.037,0,.19,a),knee,.024);
        else if(level===2&&!rooted)twig(polar(0,-.027,0,.124,a),[-.015,.057,0],.022);
      }
    }
    const n=[3,5,10][level];
    for(let j=0;j<n;j++){
      const a=j*2.4+level*1.71,bias=Math.sin(5.2*j+level);
      const tip=polar(0,height+(.073*bias-.062+level*.035)*(wide ? .51:1),0,spread*(.79-.19*bias),a);
      const elbow=polar(...fork,spread*.58,a-.27);elbow[1]+=.095+.046*bias;
      if(level<2){
        twig(fork,elbow,.021-level*.008);
        twig(elbow,tip,.014-level*.004);
      }
      const d=spread*[.595,.48,.356][level];
      const tint=sakura&&level===2&&j%3?pink:leaf;
      tuft(tip,d,d*(wide ? .52:fan?1.28:.82),tint,.94+.08*bias+.044*level);
      if(level===2){
        const spray=polar(...tip,d*.83,a+.61);spray[1]+=d*.45;
        tuft(spray,d*.59,d*.49,tint,1.11);
        if(sakura||id==='osmanthus'||id==='rowan'){
          for(let k=0;k<4;k++){
            const p=polar(...spray,d*.48,a+1.57*k);p[1]+=d*.22;
            if(sakura)bloom(p,.025,k%2?ivory:pink);
            else tuft(p,.015,.017,id==='rowan'?color(0xcf4d27):gold,1.1,4);
          }
        }
        if(fan||id==='olive')for(let k=0;k<5;k++)blade(spray,a+k,fan ? .065:.048,.033,fan ? .043:.014,leaf,1.2);
      }
      if(droop&&level>0){
        const flowers=id==='wisteria',t=flowers?color(0xb295de):tint;
        const length=(flowers ? .23:.38)+bias*.089;
        let p=tip;
        for(let k=0;k<5;k++){
          const q=polar(...p,.043-k*.009,a);q[1]-=length*.2;
          const edge=polar(...q,.032-k*.004,a+1.57);
          face(p,q,edge,t,tip,1.07);face(p,q,polar(...q,.026,a-1.57),t,tip,.92);
          if(level===2)tuft(q,.029-k*.003,.043,t,1.06,4);
          p=q;
        }
      }
    }
  }
  function pine(level){
    const fir=id==='frostFir',snow=color(0xe4eff1);
    if(!level)twig(base,[0,.98,0],.033);
    for(let k=0;k<4;k++){
      const h=.2+.185*k,r=(fir ? .263:.176)*(1-k*.185);
      for(let j=0;j<7;j++){
        const a=j*tau/7+k*.82+level*.41;
        const y=h+level*.046,tip=[0,h+.327,0],anchor=[0,h+.162,0];
        const e=polar(0,y-.045,0,r*(level ? .99:.86),a);
        if(!level)face(e,tip,polar(0,y-.045,0,r*.86,a+tau/7),leaf,anchor,.82+.087*k);
        else{
          const stripe=polar(0,y+.082,0,r*.77,a);
          for(const sign of [-1,1]){
            const p=polar(0,y,0,r*.96,a+sign*.47);
            face(e,p,stripe,leaf,anchor,.81+.08*k);
            face(stripe,p,tip,fir?snow:leaf,anchor,.91+.045*k);
          }
        }
      }
    }
  }
  function aquatic(level){
    const floating=id==='duckweed',lotus=id==='lotus';
    for(let j=0;j<(floating?5:2);j++){
      const a=j*2.4+level*1.25;
      const p=polar(0,lotus ? .042+.038*j:.022,0,.067+.06*level,a);
      const r=floating ? .045:.093-.012*level;
      if(lotus)twig([p[0],-.03,p[2]],p,.006,leaf,3);
      for(let k=0;k<8;k++){
        const u=k*.738+a;
        const v=polar(...p,r,u),w=polar(...p,r,u+.738);
        v[1]+=.01;w[1]+=.01;
        face(p,v,w,leaf,p,.82+.05*k);
      }
    }
    if(!floating){
      const p=[0,lotus ? .19:.06,0];
      if(!level)twig(base,p,.006,leaf,3);
      bloom(p,.079-level*.017,lotus?pink:ivory,7);
      if(level===2&&lotus){
        for(let j=0;j<7;j++)blade(p,tau*j/7,.042,.065,.016,color(0xff84aa),1.2);
      }
      if(level===2)tuft(p,.021,.036,gold);
    }
  }
  function ground(level){
    if(id==='cactus'){
      if(!level)twig(base,[0,.43,0],.071,leaf,7);
      for(const s of [-1,1]){
        const p=[s*.105,.126,0],q=[s*.105,.304+s*.051,0];
        if(level===1){twig([0,.076,0],p,.038,leaf);twig(p,q,.037,leaf)}
        if(level===2)bloom(q,.039,pink);
      }
      return;
    }
    const heads={heather:0xbf81b4,lavender:0x9884d4,lupine:0x756ccc,daisy:0xfff6cf,poppy:0xf15034,gentian:0x696bed,iris:0xb584e9};
    const tall=['papyrus','plume','cattail','lupine'].includes(id);
    for(let j=0;j<(level?4:3);j++){
      const a=j*2.4+level*.86,p=polar(0,-.018,0,.055,a);
      const h=(tall ? .34:.156)*(.95+.22*Math.sin(j+level));
      const q=polar(0,h,0,.116,a);
      if(id==='fern'){
        blade(p,a,.19,.09,.024,leaf,1,.087);
        if(level)for(let k=1;k<=4;k++)for(const s of [-1,1]){
          const v=polar(0,.044+.021*k,0,.057+.032*k,a);
          blade(v,a+s*1.06,.07-k*.006,.022,.014,leaf,1.04);
        }
        continue;
      }
      blade(p,a+.57,.105,h*.71,.024);
      if(!level&&j>1)continue;
      twig(p,q,.005,leaf,3);
      if(id==='papyrus')for(let k=0;k<7;k++)blade(q,k*tau/7,.065,.018,.009);
      else if(id==='plume'||id==='cattail')tuft(q,.019,.066,id==='plume'?ivory:bark);
      else if(id==='lavender'||id==='lupine'||id==='heather'){
        for(let k=0;k<3;k++)tuft([q[0],q[1]-k*.026,q[2]],.017+.004*k,.029,color(heads[id]),1.11-.08*k,4);
      }else bloom(q,.044,color(heads[id]));
    }
  }
  if(id==='bamboo')return bamboo;
  if(id==='banana'||id==='datePalm')return fronds;
  if(id==='cedar'||id==='frostFir')return pine;
  if(['lotus','lily','duckweed'].includes(id))return aquatic;
  if(['cactus','fern','heather','lavender','plume','lupine','daisy','poppy','gentian','papyrus','cattail','iris'].includes(id))return ground;
  return tree;
}
if(typeof module!=='undefined')module.exports=atlasBotanicalMesh;
