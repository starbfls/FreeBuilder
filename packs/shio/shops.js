// Distinct silhouettes for the commercial district. X runs along the street.
const shioShops=(()=>{
  const {beam,roof,rail,lantern,crest,ink,wood,oak,white,gilt,red,tile}=shioCraft;
  function gable(p,w,d,h,rise,color,wall){
    const triangle=new THREE.Shape();
    triangle.moveTo(-w/2,0);triangle.lineTo(w/2,0);triangle.lineTo(0,rise);triangle.closePath();
    mesh(p,new THREE.ExtrudeGeometry(triangle,{depth:d,bevelEnabled:false}),wall,0,h,-d/2);
    const a=Math.atan2(rise,w/2),L=Math.hypot(w/2,rise);
    for(const s of [-1,1]){
      const wing=group(p,s*w/4,h+rise*.5,0);
      wing.rotation.z=-s*a;
      box(wing,color,0,.052,0,L+.82,.155,d+.76);
      const n=Math.ceil((d+.72)/.25);
      for(let j=0;j<n;j++){
        const z=(d+.72)*((j+.5)/n-.5);
        box(wing,0x59616a,0,.144,z,L+.84,.051,.056);
        round(wing,0x7d7a74,s*(L+.83)/2,.068,z,.077,.081,.077,8).rotation.z=Math.PI/2;
      }
      for(const side of [-1,1]){
        box(wing,wood,0,-.076,side*(d/2+.38),L+.84,.145,.12);
        box(wing,white,0,-.079,side*(d/2+.45),L+.78,.055,.047);
      }
    }
    box(p,ink,0,h+rise+.194,0,.286,.22,d+1.12);
    for(const s of [-1,1])box(p,ink,0,h+rise+.32,s*(d/2+.46),.32,.19,.23);
  }
  function screen(p,x,y,z,w,h,color){
    box(p,color,x,y,z,w,h,.067);
    for(const s of [-1,1]){
      box(p,wood,x+s*w/2,y,z+.055,.087,h+.09,.12);
      box(p,wood,x,y+s*h/2,z+.055,w+.07,.084,.12);
    }
    const n=Math.ceil(w/.25);
    for(let j=1;j<n;j++)box(p,wood,x+w*(j/n-.5),y,z+.051,.039,h,.053);
    for(const v of [-.25,0,.25])box(p,wood,x,y+v*h,z+.051,w,.041,.054);
  }
  function drape(p,x,y,z,w,c){
    box(p,wood,x,y+.352,z,w+.31,.064,.067);
    for(let j=-2;j<=2;j++){
      const u=x+j*w/5;
      box(p,c,u,y,z,w*.189,.667,.038);
      box(p,white,u,y-.241,z+.026,w*.176,.031,.023);
    }
    crest(p,x,y+.038,z+.03,.128);
  }
  function sake(g,rng){
    // Gable facing the street, roof monitor, hanging cedar ball and casks.
    const plaster=rng()<.5?0xede4cc:0xddd4bb;
    box(g,0x827b71,0,.19,-.37,4.59,.41,4.31);
    box(g,plaster,0,1.98,-.37,4.28,3.39,4.04);
    box(g,0x393336,0,1.02,-.37,4.36,1.49,4.13);
    for(const s of [-1,1]){
      for(let j=0;j<20;j++)box(g,wood,s*2.203,1.02,-2.36+j*.21,.074,1.53,.042);
      box(g,wood,s*2.15,1.95,-.37,.19,.17,4.27);
      for(let j=0;j<3;j++){
        const f=group(g,s*2.18,2.77,-1.69+j*1.35);f.rotation.y=s*Math.PI/2;
        screen(f,0,0,0,.78,.62,ink);
      }
    }
    gable(group(g,0,0,-.37),4.3,4.12,3.61,1.38,tile,plaster);
    const vent=group(g,0,0,-.64);
    box(vent,wood,0,5.08,0,1.32,.87,2.02);
    for(let j=0;j<4;j++)box(vent,ink,0,5.04+.112*j,0,1.38,.06,2.09);
    gable(vent,1.4,2.1,5.51,.39,ink,wood);
    const rear=group(g,0,0,-2.46);rear.rotation.y=Math.PI;
    for(const s of [-1,1]){
      screen(rear,s*.94,2.77,0,.91,.76,0x292528);
      box(rear,wood,s*2.02,1.89,0,.15,3.54,.16);
    }
    for(let j=-9;j<=9;j++)box(rear,wood,j*.214,1.07,0,.047,1.56,.11);
    box(rear,wood,0,1.91,0,4.24,.14,.21);
    crest(rear,0,4.06,.04,.235);
    screen(g,0,1.12,1.753,1.87,1.77,0x291e1a);
    for(const s of [-1,1]){
      screen(g,s*1.41,2.9,1.72,.89,.76,0x292528);
      box(g,wood,s*1.69,1.06,1.72,.92,1.63,.085);
    }
    for(let j=-5;j<=5;j++)box(g,wood,j*.41,2.2,2.09,.083,.101,1.07).rotation.x=.26;
    box(g,tile,0,2.29,2.08,4.92,.133,1.21).rotation.x=.26;
    drape(g,0,1.67,1.96,2.08,0x354b55);
    box(g,wood,0,3.67,1.721,3.8,.12,.17);
    box(g,wood,0,3.41,1.92,.087,1.01,.087);
    stone(g,0x385237,0,2.99,1.99,.485);
    for(let j=0;j<23;j++){
      const a=j*2.4,y=(j/22-.5)*.81,r=Math.sqrt(.2-y*y);
      stone(g,j%2?0x61723c:0x495839,r*Math.cos(a),3+y,1.98+r*Math.sin(a),.128);
    }
    for(let j=0;j<3;j++){
      const p=group(g,1.36+(j%2)*.61+(j>>1)*.31,(j>>1)*.69,2.19);
      round(p,0xe2c895,0,.39,0,.33,.72,.336,14);
      for(const y of [.12,.21,.56,.64])round(p,0x836044,0,y,0,.35,.038);
      box(p,red,0,.391,.334,.23,.27,.04);
    }
    lantern(g,-1.79,1.44,2.23,.33);
    crest(g,0,4.16,1.78,.243);
  }
  function store(g){
    const p=group(g);p.rotation.y=Math.PI/2;
    box(p,0x696766,0,.19,0,3.46,.42,4.56);
    box(p,0xe9e5d6,0,1.73,0,3.23,2.99,4.35);
    gable(p,3.27,4.4,3.19,1.09,0x48515e,white);
    for(let j=0;j<4;j++){
      const f=group(g);f.rotation.y=j*Math.PI/2;
      const z=j%2?2.185:1.63,w=j%2?3.29:4.39;
      box(f,0x46474c,0,.79,z,w,.93,.06);
      for(let k=0;k<Math.floor(w/.55);k++)for(const s of [-1,1])
        box(f,white,(k+.5)*.55-w/2,.79,z+.045,.042,.75,.035).rotation.z=s*.785;
      for(const x of [-.91,.91]){
        box(f,ink,x,2.42,z,.74,.72,.13);
        screen(f,x,2.42,z+.07,.57,.53,0x28282a);
        box(f,tile,x,2.91,z+.12,1,.104,.43).rotation.x=.19;
      }
    }
    box(g,white,0,1.14,1.77,1.64,2.07,.42);
    for(const s of [-1,1]){
      box(g,wood,s*.33,1.02,2.01,.63,1.84,.12);
      for(const y of [.34,.98,1.71])box(g,ink,s*.34,y,2.09,.61,.087,.05);
      stone(g,gilt,s*.14,.96,2.16,.061);
    }
    box(g,tile,0,2.13,2.06,1.91,.14,.87).rotation.x=.25;
  }
  function tea(g,rng){
    const p=group(g,-.47,0,-.89);
    box(p,0x827761,0,.11,0,4.3,.25,3.32);
    box(p,0xdaca9e,0,1.12,0,3.93,2.01,2.91);
    for(const s of [-1,1]){
      screen(p,s*.99,1.09,1.49,1.81,1.57,0xffddb1);
      const side=group(p,s*1.98,1.13,0);side.rotation.y=s*Math.PI/2;
      screen(side,0,0,0,2.45,1.49,0x967858);
    }
    roof(p,2.08,5.02,4.04,1.49,0x596050,.32);
    for(let j=0;j<7;j++)box(p,oak,0,.21,1.76+j*.137,4.42,.24,.13);
    for(const s of [-1,1])round(p,wood,s*1.87,1.19,2.34,.073,1.93);
    box(p,0x727443,0,2.03,2,4.47,.113,1.25).rotation.x=.23;
    drape(p,0,1.52,2.45,2.65,0x446141);
    const umbrella=group(g,1.61,0,1.44);
    round(umbrella,wood,0,1.16,0,.049,2.39);
    round(umbrella,red,0,2.34,0,1.38,.48,.126,20);
    round(umbrella,gilt,0,2.61,0,.079,.13);
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10;
      beam(umbrella,0x8c3324,[0,2.63,0],[1.38*Math.cos(a),2.11,1.38*Math.sin(a)],.027);
    }
    for(const x of [-1.46,1.26]){
      box(g,0xb63826,x,.42,2.27,1.84,.14,.58);
      for(const s of [-1,1])box(g,wood,x+s*.68,.21,2.27,.14,.42,.41);
      box(g,ink,x,.53,2.24,.64,.06,.36);
      for(const s of [-1,1])round(g,0xa1ad77,x+.14*s,.64,2.24,.078,.164,.101);
    }
    shioNature.bush(group(g,2.1,0,-1.08),'hydrangea',rng);
  }
  function inn(g,rng){
    const p=group(g,0,0,-.59);
    box(p,0x73706a,0,.16,0,5.31,.34,3.99);
    for(let j=0;j<3;j++){
      const y=.32+1.83*j,w=j===2?3.58:4.93,d=j===2?2.59:3.34;
      const floor=group(p,j===2?-.49:0,y,0);
      box(floor,j?0xebd2a3:wood,0,.88,0,w,1.78,d);
      for(let k=0;k<4;k++){
        const f=group(floor);f.rotation.y=k*Math.PI/2;
        const L=k%2?d:w,z=(k%2?w:d)/2;
        screen(f,0,.93,z+.03,L-.39,1.24,j===1?0xf9cd89:0x705048);
        for(let l=-1;l<=1;l++)box(f,wood,l*(L/2-.14),.88,z+.118,.13,1.76,.13);
        if(j)rail(group(f,0,.16,z+.29),L+.38,0x613326);
      }
      if(j===2)roof(floor,1.83,w+1.47,d+1.4,1.27,tile);
      else{
        box(floor,tile,0,1.8,0,w+1.12,.17,d+1.06);
        for(const s of [-1,1])box(floor,ink,0,1.84,s*(d/2+.49),w+1.19,.13,.14);
      }
    }
    gable(group(g,-.45,0,1.91),2.07,1.04,1.94,.76,tile,wood);
    drape(g,-.45,1.54,2.15,1.97,0x603451);
    for(const s of [-1,1]){
      round(g,wood,-.45+s*.97,1.01,2.23,.087,1.94);
      for(let j=0;j<2;j++)lantern(g,s*2.13,1.49+j*1.69,1.43,.234);
    }
    const tub=group(g,1.85,0,2.04);
    round(tub,oak,0,.34,0,.82,.62,.86,14);
    round(tub,0x65b3b0,0,.66,0,.74,.036,.74,14);
    for(const y of [.22,.53])round(tub,ink,0,y,0,.867,.056,.867,14);
    for(let j=0;j<3;j++){
      const m=stone(tub,0xece7da,.37*Math.cos(j*2.09),.87+j*.28,.26*Math.sin(j*2.09),.109);
      m.userData.motion='siMist';
    }
  }
  return {sake,store,tea,inn,gable,screen,drape};
})();
