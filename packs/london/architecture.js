const londonArchitecture=(()=>{
const redBrick=0x9d503b, honey=0xc4996a, stonework=0xe6cf9e, roof=0x344452;
const ink=0x203638, brass=0xd59d47, pine=0x205444, light=0xffc16a, copper=0x41786e;

function signboard(p,text,w,y,z,color){
  box(p,color,0,y,z,w,.37,.11);
  const c=document.createElement('canvas');
  c.width=768; c.height=120;
  const g=c.getContext('2d');
  g.strokeStyle='#edc787';g.lineWidth=6;g.strokeRect(5,5,758,110);
  g.fillStyle='#ffdc96';g.font='bold 82px Georgia';g.textAlign='center';
  g.fillText(text,384,89,708);
  const map=new THREE.CanvasTexture(c);
  map.colorSpace=THREE.SRGBColorSpace;
  const board=new THREE.Mesh(new THREE.PlaneGeometry(w-.04,.32),new THREE.MeshBasicMaterial({map,transparent:true}));
  board.position.set(0,y,z+.059);p.add(board);
}

function windowAt(p,x,y,z,w,h,frame=stonework,glass=light){
  box(p,frame,x,y,z,w+.11,h+.11,.12);
  box(p,ink,x,y,z+.06,w,h,.05);
  box(p,glass,x,y,z+.092,w-.09,h-.09,.02);
  box(p,ink,x,y,z+.118,.038,h,.025);
  box(p,ink,x,y+h*.13,z+.118,w,.04,.025);
  box(p,frame,x,y-h/2-.06,z,w+.19,.08,.23);
}

function sideWindows(p,x,y,zs){
  for(const s of [-1,1]){
    const face=group(p,x*s,y,0);
    face.rotation.y=s*Math.PI/2;
    for(const z of zs)windowAt(face,z,0,0,.42,.78);
  }
}

function hip(p,x,y,z,w,d,h,c=roof){
  const cap=round(p,c,x,y+h/2,z,Math.SQRT1_2,h,.16,4);
  cap.rotation.y=Math.PI/4;

  const base=group(p,x,y,z);
  base.add(cap);cap.position.set(0,h/2,0);
  base.scale.set(w,1,d);
}

function arch(p,x,y,z,w,h,c){
  const a=new THREE.Shape(), r=w/2;
  a.moveTo(-r,0);a.lineTo(r,0);a.lineTo(r,h-r);
  a.absarc(0,h-r,r,0,Math.PI,false);
  a.closePath();
  mesh(p,new THREE.ExtrudeGeometry(a,{depth:.07,bevelEnabled:false}),c,x,y,z);
}

function clockFace(p,y,z,r){
  for(const [color,size,d] of [[ink,r,0],[brass,r*.9,.05],[0xffe6b2,r*.81,.095]]){
    round(p,color,0,y,z+d,size,.06,size,32).rotation.x=Math.PI/2;
  }
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    box(p,ink,r*.67*Math.sin(a),y+r*.67*Math.cos(a),z+.138,.025,.066,.015).rotation.z=-a;
  }
  for(const a of [-1,.88]){
    const hand=group(p,0,y,z+.16);
    hand.rotation.z=a;
    hand.userData.motion=a<0?'hour':'minute';
    const length=r*(a<0?.46:.67);
    box(hand,ink,0,length*.45,0,.038,length,.033);
  }
}

function steps(p,z,w){
  for(let n=0;n<3;n++)box(p,0xb7aa93,0,.045+n*.055,z-.15*n,w,.09+.11*n,.17);
}

function station(p){
  box(p,redBrick,0,1.28,0,5.6,2.56,2.2);
  hip(p,0,2.56,0,5.88,2.45,.76);
  sideWindows(p,2.8,1.38,[-.54,.54]);
  for(const s of [-1,1]){
    const wing=group(p,s*2,0,0);
    for(const x of [-.36,.36]){
      arch(wing,x,.35,1.12,.64,1.86,stonework);
      arch(wing,x,.41,1.2,.51,1.7,ink);
      windowAt(wing,x,1.14,1.27,.39,1.14,ink);
    }
    for(const h of [.22,2.39])box(wing,stonework,0,h,1.11,1.67,.16,.29);
    for(const x of [-.72,.72])round(wing,ink,x,.74,1.88,.047,1.48);
    box(wing,copper,0,1.58,1.58,1.67,.1,.97).rotation.x=.17;
    for(let i=-3;i<=3;i++)box(wing,ink,i*.245,1.633,1.58,.026,.034,.98).rotation.x=.17;
  }
  box(p,redBrick,0,1.72,.45,2.34,3.44,1.97);
  for(const s of [-1,1])box(p,stonework,s*1.1,1.7,1.46,.17,3.4,.18);
  arch(p,0,.17,1.45,1.91,2.82,stonework);
  arch(p,0,.17,1.53,1.66,2.67,ink);
  for(let i=-3;i<=3;i++){
    const h=1.84+Math.sqrt(.62-(i*.21)**2);
    box(p,0x759e9a,i*.213,.18+h/2,1.61,.172,h,.03);
  }
  for(const h of [1.01,2.09])box(p,ink,0,h,1.65,1.64,.07,.07);
  signboard(p,'NORTH   STATION',2.03,1.58,1.76,ink);
  box(p,stonework,0,3.4,.46,2.57,.19,2.14);
  hip(p,0,3.48,.46,2.66,2.27,.68);
  clockFace(p,3.31,1.59,.55);
  for(const s of [-1,1]){
    masonry(p,2.69*s,1.14,.28,2.01);
    lantern(p,1.11*s,1.27,1.68);
    box(p,brass,2*s,2.25,1.18,1.13,.052,.11);
    for(let n=0;n<4;n++)box(p,stonework,s*(1.46+n*.34),2.52,1.2,.15,.19,.16);
  }
  steps(p,2.02,2.02);
}

function chapel(p){
  box(p,0xb39f7e,0,1.05,0,3.36,2.1,1.84);
  for(const s of [-1,1]){
    const slope=box(p,roof,0,2.59,s*.52,3.65,.14,1.62);
    slope.rotation.x=s*.8;
    const gable=new THREE.Shape();
    gable.moveTo(-.92,0);gable.lineTo(.92,0);gable.lineTo(0,1.02);
    mesh(p,new THREE.ExtrudeGeometry(gable,{depth:.08,bevelEnabled:false}),0xb39f7e,s*1.63,2.1,0).rotation.y=s*Math.PI/2;
  }
  for(const x of [-.19,.54,1.27]){
    arch(p,x,.46,.94,.52,1.4,stonework);
    arch(p,x,.53,1.02,.37,1.25,0x38596b);
    box(p,brass,x,1.07,1.11,.031,1.04,.02);
    box(p,brass,x,1.21,1.11,.32,.034,.02);
    box(p,stonework,x+.36,.87,1.02,.14,1.74,.34);
  }
  sideWindows(p,1.68,1.24,[-.4,.4]);
  const b=group(p,-1.13,0,.67);
  box(b,0xb7a286,0,1.77,0,1.38,3.54,1.4);
  for(const y of [.18,2,3.46])box(b,stonework,0,y,0,1.53,.145,1.56);
  arch(b,0,.15,.71,.99,1.6,stonework);
  arch(b,0,.15,.8,.76,1.46,0x56372d);
  for(const h of [.62,1.13])box(b,ink,0,h,.884,.73,.067,.028);
  for(let n=0;n<4;n++){
    const side=group(b);side.rotation.y=n*Math.PI/2;
    for(const x of [-.23,.23]){
      arch(side,x,2.28,.72,.34,.92,ink);
      for(let j=0;j<4;j++)box(side,0x685748,x,2.39+j*.15,.8,.31,.05,.024);
    }
  }
  round(b,copper,0,4.52,0,1.02,2,.04,4).rotation.y=Math.PI/4;
  stone(b,brass,0,5.56,0,.089);
  box(b,brass,0,5.82,0,.045,.58,.045);
  box(b,brass,0,5.9,0,.34,.044,.044);
  for(const s of [-1,1]){
    masonry(b,s*.62,.71,.24,3.15,.135);
    roofCourses(p,3.63,1.64,2.64,s*.8,s*.576,ink);
    box(p,stonework,.46,.18,s*.98,2.53,.21,.23);
  }
  hedge(p,.65,1.42,2.09,0,.33);
  hedge(p,1.99,.24,1.95,Math.PI/2,.38);
  lantern(b,.49,1.41,.954);
  steps(b,1.24,1.13);
  // Tracery, roof finials and leaded glass.
  for(const s of [-1,1]){
    for(const z of [-.61,.61]){
      round(b,stonework,s*.607,3.713,z,.109,.526,.102,8);
      round(b,copper,s*.607,4.118,z,.141,.348,.009,6);
      stone(b,brass,s*.607,4.312,z,.043);
    }
    const rear=group(p,0,0,s*.947);if(s<0)rear.rotation.y=Math.PI;
    for(const x of [-.19,.54,1.27]){
      if(s<0)arch(rear,x,.482,0,.443,1.364,ink);
      for(let j=0;j<4;j++){
        box(rear,j%2?0x4e8492:0xb25741,x,.774+j*.218,.172,.181,.181,.022).rotation.z=Math.PI/4;
        box(rear,brass,x,.887+j*.218,.204,.31,.024,.021);
      }
      round(rear,brass,x,1.568,.201,.137,.037,.137,10).rotation.x=Math.PI/2;
    }
  }
  for(const x of [-.433,.229,.925,1.614]){
    box(p,0xcdb893,x,.48,1.117,.207,.96,.477);
    box(p,stonework,x,1.021,1.142,.236,.191,.521).rotation.x=.32;
  }
  box(p,copper,.26,3.205,0,3.11,.106,.129);
}

function pub(p){
  const wine=0x702d2b;
  box(p,redBrick,0,1.56,0,3.2,3.12,2.4);
  hip(p,0,3.13,0,3.56,2.76,.94);
  sideWindows(p,1.6,2.42,[-.62,.62]);
  for(const s of [-1,1]){
    box(p,redBrick,s*1.12,3.75,-.3,.46,1.22,.47);
    box(p,stonework,s*1.12,4.35,-.3,.55,.13,.57);
    for(const n of [-1,1])round(p,redBrick,s*1.12+.128*n,4.55,-.3,.091,.33);
    box(p,wine,0,.8,s*1.21,3.25,1.6,.18);
    box(p,wine,s*1.61,.8,0,.12,1.6,2.4);
    windowAt(p,s*1.1,.88,1.36,.74,.92,wine);
    windowAt(p,s*1.05,2.42,1.23,.57,.91);
    const side=group(p,s*1.68,.83,0);side.rotation.y=s*Math.PI/2;
    for(const x of [-.61,.61])windowAt(side,x,0,0,.78,.85,wine);
    for(const x of [.48,1.55]){
      box(p,ink,s*x,.83,1.46,.11,1.66,.15);
      box(p,brass,s*x,1.48,1.46,.16,.11,.17);
    }
  }
  windowAt(p,0,2.42,1.23,.6,.91);
  box(p,ink,0,.8,1.37,.79,1.6,.14);
  box(p,0x366357,0,.76,1.46,.65,1.42,.06);
  box(p,light,0,1,1.504,.44,.53,.022);
  stone(p,brass,.21,.56,1.53,.047);
  signboard(p,'THE   COPPER   FOX',3.5,1.72,1.52,wine);
  box(p,stonework,0,3.09,0,3.38,.14,2.57);
  for(const x of [-1.05,0,1.05])flowerBox(p,x,1.95,1.4,.74);
  for(const s of [-1,1]){
    lantern(p,s*.49,1.22,1.68);
    box(p,brass,s*1.03,.236,1.43,.88,.047,.03);
    masonry(p,s*1.53,1.205,1.89,1.12,.115);
  }
  for(const s of [-1,1]){
    for(let n=0;n<4;n++)box(p,brass,s*(.725+n*.233),.216,1.454,.161,.161,.027).rotation.z=Math.PI/4;
    box(p,ink,s*1.578,2.426,1.298,.062,1.234,.09);
    round(p,brass,s*1.578,2.971,1.298,.062,.1);
    const rear=group(p,s*1.007,2.366,-1.211);rear.rotation.y=Math.PI;
    windowAt(rear,0,0,0,.61,.931);
    for(const z of [-.677,.534])box(p,ink,s*1.633,2.979,z,.059,.139,.159);
  }
  for(const x of [-1.22,-.62,0,.62,1.22])box(p,stonework,x,3.012,1.284,.124,.216,.193);
  box(p,ink,0,4.117,0,.958,.093,.814);
  steps(p,1.92,.93);
  for(const x of [-1.34,-.88]){
    round(p,0x925833,x,.267,1.89,.224,.534);
    for(const h of [.11,.43])round(p,ink,x,h,1.89,.233,.047);
  }
  box(p,ink,2.07,2.76,.98,.99,.065,.067);
  for(const x of [1.95,2.34])box(p,brass,x,2.61,.98,.026,.29,.03);
  box(p,brass,2.15,2.2,.98,.76,.67,.085);
  box(p,wine,2.15,2.2,1.03,.68,.59,.03);
  stone(p,brass,2.15,2.2,1.07,.154).scale.z=.3;
}

function florist(p){
  box(p,0x93aa90,0,.96,0,2.84,1.92,1.94);
  hip(p,0,1.92,0,3.12,2.25,.84,copper);
  box(p,pine,0,.89,1,2.94,1.78,.17);
  sideWindows(p,1.42,1.02,[-.44,.44]);
  for(const s of [-1,1]){
    windowAt(p,s*.91,1,1.13,.77,.94,pine,0x91b6a3);
    box(p,pine,s*1.37,.79,1.85,.042,1.58,.042);
  }
  box(p,stonework,0,.77,1.12,.73,1.54,.12);
  box(p,pine,0,.75,1.19,.61,1.5,.04);
  box(p,light,0,1,1.229,.42,.71,.04);
  signboard(p,'M A Y   •   F L O R A',2.45,2,1.18,pine);
  for(let n=-6;n<=6;n++){
    const c=n%2?0xf9dcaf:0xcb7153;
    box(p,c,n*.235,1.65,1.51,.236,.065,.97).rotation.x=.29;
    box(p,c,n*.235,1.43,1.96,.233,.18,.045);
  }
  for(const s of [-1,1])for(let n=0;n<6;n++){
    const x=s*(.63+n%3*.38),z=1.49+Math.floor(n/3)*.51;
    const h=n<3?.52:.29;
    round(p,0xaa5439,x,h/2,z,.135,h,.18);
    for(let i=0;i<8;i++){
      const a=i*2.4;
      const dx=x+.134*Math.cos(a),dz=z+.134*Math.sin(a);
      stone(p,0x49713d,dx,h+.065,dz,.107);
      stone(p,[0xed8a94,0xffcf54,0xffeee0,0xd95949][(n+(s+1))%4],dx,h+.145+.054*Math.sin(i),dz,.082);
    }
  }
  for(const s of [-1,1]){
    const face=group(p,s*1.47,.65,0);
    face.rotation.y=s*Math.PI/2;
    flowerBox(face,0,0,.118,1.46);
    box(p,pine,s*1.42,.97,1,.11,1.94,.11);
  }
  box(p,stonework,0,1.94,0,3.08,.089,2.17);
  box(p,pine,0,2.76,0,.84,.064,.58);
  stone(p,brass,0,2.85,0,.087);
  for(const x of [-.65,.65]){
    box(p,pine,x,2.27,.772,.47,.35,.2);
    windowAt(p,x,2.29,.89,.34,.25,stonework);
    hip(p,x,2.51,.79,.64,.59,.19,pine);
  }
  for(const s of [-1,1]){
    box(p,brass,s*1.37,1.467,1.868,.184,.073,.147);
    lantern(p,s*1.346,1.263,1.975);
    const back=group(p,s*.76,.987,-.978);back.rotation.y=Math.PI;
    windowAt(back,0,0,0,.74,.96,pine,0x709a95);
    for(let j=0;j<8;j++){
      const z=j*.213-.747;
      stone(p,0x346342,s*1.535,1.57+.081*Math.sin(j),z,.149);
      stone(p,j%2?0xd05854:0xffffff,s*1.626,1.62,z,.069);
    }
  }
  for(let n=-6;n<=6;n++)round(p,n%2?0xf9dcaf:0xcb7153,n*.235,1.346,1.962,.116,.047,.116,12).rotation.x=Math.PI/2;
  steps(p,1.68,.79);
}


return {clockFace,station,chapel,pub,florist,signboard,hip,windowAt,steps,arch};
})();
