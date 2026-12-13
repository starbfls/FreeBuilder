const londonCapital=(()=>{
  const {hip,windowAt,arch,signboard,steps}=londonArchitecture;
  const {bar}=londonFinish;
  const ash=0xc5ac8a,white=0xe7d5b6,iron=0x203539,red=0x8c2935,brick=0x984e3a,
    lead=0x405465,gold=0xd6ac58,green=0x34615b,oak=0x855536;
  function column(g,x,z,h){
    round(g,white,x,h/2,z,.177,h,.139,12);
    for(const y of [.23,h-.23]){
      box(g,white,x,y,z,.456,.225,.45);
      round(g,ash,x,y,z,.263,.083);
    }
  }
  function dome(g,y,r){
    const radii=[1,1.03,1,.91,.77,.57,.29,.12];
    for(let n=0;n<7;n++){
      const a=r*radii[n],b=r*radii[n+1],h=r*.174;
      round(g,lead,0,y+h*(n+.5),0,a,h,b,24);
      for(let j=0;j<16;j++){
        const c=Math.cos(j*.393),s=Math.sin(j*.393);
        bar(g,0x829193,[a*c,y+n*h,a*s],[b*c,y+(n+1)*h,b*s],r*.013);
      }
    }
    const tip=y+1.215*r;
    round(g,white,0,tip+.21*r,0,r*.18,r*.48,r*.18,12);
    round(g,lead,0,tip+.54*r,0,r*.24,r*.23,.041,12);
    round(g,gold,0,tip+.76*r,0,.033,.39*r);
    box(g,gold,0,tip+.82*r,0,.228*r,.052,.059);
  }
  function cathedral(p){
    const g=group(p,width*.75,0,2.77);
    box(g,ash,0,1.83,-.47,6.37,3.66,8.77);
    box(g,white,0,1.77,-.44,9.94,3.54,3.55);
    hip(g,0,3.55,-.44,10.36,3.88,1.27,lead);
    hip(g,0,3.66,-.47,6.61,8.96,1.59,lead);
    const drum=group(g,0,0,-.52);
    round(drum,ash,0,5.25,0,2.13,3.44,2.13,24);
    for(let n=0;n<24;n++){
      const side=group(drum);side.rotation.y=n*Math.PI/12;
      box(side,iron,0,5.87,2.132,.293,1.312,.064);
      round(side,white,.289,5.81,2.286,.106,2.19,.084,10);
    }
    for(const y of [4.67,4.96,6.87,7.14])round(drum,white,0,y,0,2.54,.18,2.54,32);
    dome(drum,7.21,2.47);
    for(const s of [-1,1]){
      const tower=group(g,3.61*s,0,3.16);
      box(tower,ash,0,2.79,0,1.73,5.58,1.83);
      for(const y of [.32,3.54,5.54,6.94])box(tower,white,0,y,0,2,.19,2);
      for(const a of [-1,1]){
        for(const z of [-.68,.68])round(tower,white,a*.68,6.21,z,.116,1.46);
        arch(tower,a*.352,3.99,.926,.454,1.186,iron);
      }
      round(tower,iron,0,6.19,0,.48,1.43);
      dome(tower,7,.98);
      const wall=group(g,s*3.21,0,0);wall.rotation.y=s*Math.PI/2;
      for(let n=-3;n<=3;n++)arch(wall,n*1.35,.77,0,.68,2.44,iron);
      const end=group(g,4.99*s,0,-.44);end.rotation.y=s*Math.PI/2;
      for(let k=-1;k<=1;k++)windowAt(end,k,1.93,0,.58,1.94);
      box(g,white,s*1.417,4.387,4.37,3.18,.172,1.24).rotation.z=-s*.39;
    }
    for(let j=-1;j<=1;j++)arch(g,j*1.455,.29,3.97,.94,2.72,iron);
    for(let j=-3;j<=3;j++)column(g,j*.815,4.63,3.62);
    box(g,white,0,3.646,4.33,5.62,.428,1.35);
    for(let j=0;j<9;j++)box(g,ash,0,3.91+j*.12,4.39,5.37-j*.59,.128,1);
    round(g,gold,0,4.27,4.94,.27,.11,.27,16).rotation.x=Math.PI/2;
    steps(g,5.37,5.45);
  }
  function palace(p){
    const g=group(p,width*.75,0,3);
    const glass=new THREE.MeshStandardMaterial({color:0x96d5cf,transparent:true,opacity:.46,depthWrite:false,side:THREE.DoubleSide});
    for(let j=-1;j<=1;j++){
      const hall=group(g,j*3.31,0,0),h=j?2.36:4.29;
      box(hall,ash,0,.23,0,3.32,.46,7.76);
      const skin=new THREE.CylinderGeometry(1.63,1.63,7.74,16,1,true,-Math.PI/2,Math.PI);
      skin.rotateX(-Math.PI/2);
      const roof=new THREE.Mesh(skin,glass);roof.position.y=h;hall.add(roof);
      box(hall,green,0,h/2,0,3.21,h,7.64).material=glass;
      for(let k=-5;k<=5;k++){
        const rib=group(hall,0,h,k*.774);
        for(let n=0;n<12;n++){
          const v=t=>[1.65*Math.cos(t*Math.PI/12),1.65*Math.sin(t*Math.PI/12),0];
          bar(rib,green,v(n),v(n+1),.044);
        }
        for(const s of [-1,1])box(rib,green,s*1.63,-h/2,0,.089,h,.098);
      }
      for(let n=-4;n<=4;n++){
        const x=n*.395,y=h+Math.sqrt(2.69-x*x);
        box(hall,green,x,y,0,.047,.061,7.91);
        for(const s of [-1,1])box(hall,green,x,y/2,s*3.88,.059,y,.063);
      }
      for(const s of [-1,1])for(const y of [.5,h*.63,h]){
        box(hall,white,0,y,s*3.9,3.38,.092,.146);
        box(hall,green,s*1.63,y,0,.123,.119,7.86);
      }
      for(let n=-2;n<=2;n++){
        round(hall,oak,0,1,n*1.45,.111,1.95);
        stone(hall,n%2?0x457743:0x639846,0,1.68,n*1.45,.848);
      }
    }
    arch(g,0,.32,4,2.29,3.12,green);windowAt(g,0,1.47,4.1,1.54,2.09,green,0x629995);
    signboard(g,'CRYSTAL PALACE',3.31,3.57,4.09,green);steps(g,4.51,2.64);
  }
  function gas(p){
    for(const x of [-5.66,0]){
      const g=group(p,x,0,0),h=x?3.39:4.65;
      round(g,0x526561,0,h/2,0,2.35,h,2.35,20);
      for(let j=0;j<16;j++){
        const side=group(g);side.rotation.y=j*Math.PI/8;
        box(side,iron,0,3,2.58,.114,6,.111);
        for(let k=0;k<3;k++){
          const y=k*1.93;
          bar(side,iron,[0,y,2.58],[.99,y+1.93,2.386],.036);
          bar(side,iron,[.99,y,2.386],[0,y+1.93,2.58],.036);
        }
      }
      for(let n=0;n<=3;n++){
        const ring=new THREE.TorusGeometry(2.57,.08,5,32);
        mesh(g,ring,iron,0,n*1.93,0).rotation.x=Math.PI/2;
      }
      round(g,iron,0,h+.16,0,2.43,.34,.72,20);
    }
    box(p,brick,5.96,1.48,0,5.019,2.96,3.11);
    hip(p,5.96,2.96,0,5.31,3.35,.92);
    for(let k=0;k<4;k++)windowAt(p,4.192+1.156*k,1.59,1.597,.81,1.91,iron);
    for(const x of [4.73,6.01]){
      round(p,brick,x,4,-.92,.557,8,.316,12);
      for(const y of [6.8,7.55,7.99])round(p,ash,x,y,-.92,.391,.114);
    }
  }
  function theatre(p){
    const g=group(p,width/2,0,0);
    box(g,brick,0,2.38,-.47,10.78,4.76,3.81);
    hip(g,0,4.76,-.47,11,4.12,1.48,lead);
    for(let k=-4;k<=4;k++){
      const x=k*1.181;
      arch(g,x,.17,1.46,.931,2.03,red);
      windowAt(g,x,3.766,1.474,.643,1.191);
      column(g,x+.56,1.73,4.77);
      for(const s of [-1,1])box(g,gold,x+.135*s,1.04,1.561,.038,.484,.033);
    }
    for(const y of [2.28,4.77])box(g,white,0,y,1.581,11,.196,.811);
    box(g,red,0,2.49,2.081,7.847,.529,1.414);
    signboard(g,'R O Y A L    T H E A T R E',6.9,2.49,2.821,red);
    for(let k=-18;k<=18;k++)for(const y of [2.204,2.798])stone(g,0xffdb83,k*.207,y,2.811,.052);
    for(const x of [-4.25,4.25])dome(group(g,x,0,0),5.231,1.25);
    for(const s of [-1,1]){
      const wall=group(g,s*5.41,0,-.47);wall.rotation.y=s*Math.PI/2;
      for(const x of [-1,0,1])windowAt(wall,x,3.74,0,.613,1.173);
    }
  }
  function agency(g){
    box(g,brick,0,2.77,0,4.49,5.54,3.54);
    hip(g,0,5.54,0,4.77,3.93,1.31);
    for(const y of [.23,2.47,5.42])box(g,ash,0,y,0,4.71,.19,3.74);
    for(const s of [-1,1]){
      const flank=group(g,s*2.267,0,0);flank.rotation.y=s*Math.PI/2;
      for(const x of [-.84,.84])for(const y of [1.32,3.94])windowAt(flank,x,y,0,.69,1.54);
      box(g,brick,s*1.52,6.12,0,.711,1.97,.552);
      for(const dx of [-.18,.18])round(g,oak,s*1.52+dx,7.36,0,.129,.56);
      masonry(g,s*2.09,1.829,.3,5.01);
    }
    for(const x of [-1.34,0,1.34])windowAt(g,x,3.953,1.807,.854,1.663);
    arch(g,-1.11,.2,1.81,1.49,2.19,white);
    box(g,0x151d20,-1.11,1.22,1.931,1.136,1.937,.128);
    const plate=group(g,-1.11,1.544,2.047);signboard(plate,'221 B',.884,0,0,iron);
    box(g,gold,-1.11,.876,2.03,.453,.082,.041);
    lantern(g,-1.842,1.83,2.094);
    windowAt(g,.933,1.39,1.981,1.63,1.521);
    flowerBox(g,.913,.581,2.172,1.81);
    steps(g,2.46,1.54);
  }
  function crane(g){
    round(g,iron,0,.39,0,.94,.78,.762);
    for(const s of [-1,1]){
      const z=s*.46;
      bar(g,green,[-.65,.72,z],[0,4.76,z],.081);
      bar(g,green,[.65,.72,z],[0,4.76,z],.081);
      bar(g,iron,[-1.53,3.28,z],[3.18,4.16,z],.113);
      bar(g,iron,[0,4.76,z],[3.18,4.16,z],.033);
      for(let j=0;j<5;j++)bar(g,green,[j%2?-.35:.35,.78+j*.58,z],[j%2?.35:-.35,1.36+j*.58,z],.054);
    }
    box(g,brick,-.78,2.949,0,1.42,1.12,1.36);
    windowAt(g,-.78,3,.694,.936,.566,iron);
    box(g,iron,3.13,4.127,0,.16,.16,1.13);
    round(g,iron,3.13,3.21,0,.032,1.84);
    box(g,oak,3.13,1.92,0,.914,.742,.913);
    for(const x of [2.83,3.43])box(g,iron,x,1.92,0,.06,.801,.952);
  }
  function quay(g){
    for(const x of [0,width]){
      box(g,brick,x,1.51,-.47,5.96,3.02,3.36);
      hip(g,x,3.02,-.47,6.32,3.69,1.13);
      for(const dx of [-2.26,-1.41,1.41,2.26])windowAt(g,x+dx,1.89,1.25,.567,1.381,iron);
      for(let k=-4;k<=4;k++)box(g,oak,x+k*.219,1.155,1.286,.205,2.31,.115);
      for(const y of [.28,2.12])box(g,iron,x,y,1.364,2.01,.066,.094);
    }
    for(let j=0;j<21;j++)box(g,oak,width/2,.27,1.51+j*.302,5.61,.251,.285);
    for(const x of [1.01,5.97])for(let n=0;n<4;n++)round(g,iron,x,.361,2+n*1.621,.152,.72);
    const rig=group(g,3.47,.391,4.49);rig.rotation.y=-1.571;crane(rig);
    signboard(group(g,width,0,0),'THAMES WHARF',4.12,2.777,1.348,iron);
  }
  function entrance(g){
    box(g,iron,0,.094,0,3.31,.189,2.27);
    for(let j=0;j<9;j++)box(g,ash,0,.19+j*.08,j*.22-.97,2.843,.128,.21);
    for(const s of [-1,1]){
      for(let j=0;j<10;j++)round(g,green,s*1.53,.61,j*.22-1,.043,1.22);
      box(g,green,s*1.53,1.228,0,.099,.098,2.31);
      round(g,green,s*1.53,1.38,1.03,.081,2.76);
      lantern(g,s*1.53,2.774,1.03);
    }
    mesh(g,new THREE.TorusGeometry(.798,.172,7,28),red,0,2.69,1.061);
    signboard(g,'UNDERGROUND',3.08,2.696,1.29,0x223460);
  }
  function kiosk(g){
    box(g,green,0,.697,0,2.15,1.394,1.431);
    for(const s of [-1,1])for(const z of [-.607,.607])round(g,green,s*.97,1.92,z,.063,1.81);
    hip(g,0,2.68,0,2.73,2.06,.688,green);
    signboard(g,'DAILY NEWS',2.59,2.612,.977,iron);
    for(let j=-3;j<=3;j++){
      box(g,j%2?white:ash,j*.283,1.451,.737,.254,.721,.052);
      for(let k=0;k<4;k++)box(g,iron,j*.283,1.654-k*.089,.773,.198,k?.017:.042,.019);
    }
  }
  function fountain(g){
    round(g,white,0,.27,0,2.46,.54,2.41,24);
    round(g,0x558a91,0,.551,0,2.14,.043,2.14,24);
    for(const y of [1.37,2.41]){
      round(g,green,0,y-.44,0,.27,1.09,.149);
      round(g,green,0,y,0,.22,.441,1.77/y,16);
      round(g,0x90bfc1,0,y+.224,0,1.58/y,.03,1.58/y,16);
      for(let k=0;k<8;k++){
        const a=k*.785;
        bar(g,0x8db9bd,[1.76/y*Math.cos(a),y+.21,1.76/y*Math.sin(a)],[2.12/y*Math.cos(a),y-.84,2.12/y*Math.sin(a)],.027);
      }
    }
    stone(g,gold,0,2.837,0,.219);
  }
  function vehicle(g,tram){
    const c=tram?0x893129:0x20262b,w=tram?5.76:2.96;
    box(g,c,0,1,0,w,1.276,1.66);
    box(g,tram?white:iron,0,1.969,0,w,1.07,1.59);
    for(const s of [-1,1]){
      for(const x of [-1.12,1.12]){
        const axle=group(g,x*(tram?1.64:1),.429,s*.776);
        round(axle,0x1d2121,0,0,0,.399,.224,.399,14).rotation.x=1.571;
        round(axle,ash,0,0,s*.119,.214,.047).rotation.x=1.571;
      }
      const face=group(g,0,0,s*.811);face.rotation.y=s<0?Math.PI:0;
      for(let j=0;j<(tram?7:3);j++)windowAt(face,(j-(tram?3:1))*(tram?.766:.884),1.977,0,.596,.747,tram?oak:iron,tram?0xf9bd72:0x678083);
      const end=group(g,s*w/2,1.94,0);end.rotation.y=s*Math.PI/2;
      windowAt(end,0,0,0,1.311,.78,iron,0x839995);
      box(g,gold,0,1.371,s*.854,w,.076,.057);
    }
    box(g,tram?ash:c,0,2.551,0,w+.21,.174,1.856);
    if(tram){
      for(const s of [-1,1]){
        bar(g,iron,[0,2.66,0],[s*.86,3.159,0],.039);
        bar(g,iron,[s*.86,3.159,0],[0,3.64,0],.039);
      }
      box(g,iron,0,3.642,0,.147,.058,1.26);
      signboard(g,'CITY  •  17',2.06,1.028,.867,green);
    }else{
      box(g,c,1.991,.947,0,1.146,.834,1.242);
      for(let j=-4;j<=4;j++)box(g,ash,2.58,.951,j*.083,.057,.697,.036);
      for(const s of [-1,1])round(g,0xffd775,2.606,1.183,s*.55,.121,.121).rotation.z=1.571;
      signboard(g,'TAXI',.924,2.808,0,iron);
      g.scale.setScalar(.81);
    }
  }
  function boat(p,cargo){
    const g=group(p,0,.063,0);
    for(const [y,c,w,h] of [[.16,red,.89,.31],[.396,iron,1.034,.316],[.586,oak,1.046,.102]]){
      const shape=new THREE.Shape();
      shape.moveTo(-2.87,-w*.49);shape.lineTo(-2.41,-w);shape.lineTo(1.93,-w);
      shape.quadraticCurveTo(2.94,-w*.64,3.187,0);shape.quadraticCurveTo(2.94,w*.64,1.93,w);
      shape.lineTo(-2.41,w);shape.lineTo(-2.87,w*.49);shape.closePath();
      mesh(g,new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}),c,0,y+h/2,0).rotation.x=Math.PI/2;
    }
    const cabin=group(g,cargo?-1.98:.28,.618,0);
    box(cabin,white,0,.547,0,1.251,1.106,1.38);
    box(cabin,green,0,1.16,0,1.523,.164,1.623);
    for(const s of [-1,1]){
      const flank=group(cabin,0,.721,s*.711);flank.rotation.y=s<0?Math.PI:0;
      for(const x of [-.283,.283])windowAt(flank,x,0,0,.394,.43,oak,iron);
      for(let j=-2;j<=2;j++)mesh(g,new THREE.TorusGeometry(.221,.067,5,12),iron,j*1.022,.412,s*1.051);
      for(let j=0;j<4;j++)round(g,iron,1.08+j*.331,.881,s*.844,.029,.53);
      box(g,white,1.57,1.141,s*.844,1.03,.041,.045);
    }
    if(!cargo){
      round(g,iron,-1.16,1.504,0,.372,1.832,.327,12);
      round(g,red,-1.16,2.053,0,.36,.33);
      round(g,iron,-1.16,2.442,0,.408,.144);
      round(g,oak,1.34,1.752,0,.061,2.32);
      box(g,red,1.657,2.674,0,.63,.374,.071);
    }else for(let j=0;j<4;j++)for(const s of [-1,1]){
      const boxcar=group(g,-.69+.802*j,.979,s*.396);
      box(boxcar,j%2?oak:ash,0,0,0,.766,.676,.749);
      for(const x of [-.256,.256])box(boxcar,iron,x,0,0,.067,.709,.768);
    }
  }
  return {boat,cathedral,palace,gas,theatre,agency,quay,entrance,kiosk,fountain,vehicle};
})();
