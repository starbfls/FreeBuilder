const winterFestival=(()=>{
  const {rod,snow,iron,amber}=frost;
  const red=0xad302c,gold=0xd4a142,green=0x235344,cream=0xffe6bc,black=0x262634;
  function camp(g){
    const c=0xd6782b;
    for(const s of [-1,1]){
      const side=group(g,s*.83,1.15,-.48);side.rotation.z=s*.62;
      box(side,c,0,0,0,.099,2.88,3.14);
      rod(g,cream,[0,2.34,1.08],[s*1.74,0,1.08],.054);
      rod(g,iron,[s*.95,1.14,.91],[s*2.37,0,1.41],.022);
      suCraft.plate(g,s<0?0xb75223:0x904125,[[0,2.33,-2],[s*1.72,0,-2],[0,0,-2],[0,1,-2]]);
      for(let j=0;j<4;j++)stone(g,snow,s*1.64,.15,j*.77-1.72,.47).scale.y=.47;
    }
    box(g,0x44332e,0,.06,-.49,3.19,.12,3.06);
    round(g,iron,.91,.56,1.39,.033,1.12);
    round(g,amber,.91,1.14,1.39,.153,.31);
    round(g,iron,.91,1.37,1.39,.24,.14,.12);
    for(let j=0;j<7;j++){
      const a=j*.898;
      stone(g,0x61514a,-.54+.5*Math.cos(a),.16,1.94+.5*Math.sin(a),.192);
    }
    const fire=group(g,-.54,.18,1.94);fire.userData.motion='flame';
    round(fire,0xf98027,0,.38,0,.37,.79,.015,6);
    round(fire,amber,.11,.24,.18,.246,.56,.01,6);
  }
  function carousel(p){
    const g=group(p,width/2,0,0);
    for(const [y,r,c] of [[.13,3.09,green],[.32,2.98,gold],[.48,2.86,red],[.57,2.8,cream]])
      round(g,c,0,y,0,r,.176,r,32);
    round(g,red,0,2.19,0,.62,3.36,.62,16);
    const ride=new THREE.Group();
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      const b=group(ride);b.rotation.y=a;
      round(b,gold,0,2.18,.62,.045,3.26);
      const x=3.27*Math.sin(Math.PI/8),z=3.27*Math.cos(Math.PI/8);
      suCraft.plate(b,j%2?cream:red,[[0,5.5,.021],[.008,5.5,.019],[x,3.96,z],[0,3.96,3.27]]);
      box(b,j%2?red:green,x/2,3.78,(3.27+z)/2,1.29,.49,.164).rotation.y=Math.PI/16;
      stone(b,amber,0,3.7,3.34,.124);
      if(j%2)continue;
      const horse=group(b,0,1.77+.22*Math.sin(1.33*j),2.02);
      const coat=j%4?cream:0x9b5631;
      round(b,gold,0,2.19,2.02,.049,3.25);
      stone(horse,coat,0,0,0,.42).scale.set(1.54,.82,.7);
      box(horse,red,0,.19,0,.58,.29,.62);
      rod(horse,coat,[.39,0,0],[.57,.61,0],.146);
      stone(horse,coat,.67,.59,0,.23).scale.x=1.53;
      rod(horse,black,[-.48,.14,0],[-.81,-.32,0],.082);
      for(const s of [-1,1]){
        stone(horse,black,.7,.66,s*.166,.041);
        for(const x of [-.34,.34])rod(horse,coat,[x,-.12,s*.136],[x*1.47,-.61,s*.14],.067);
      }
    }
    briarStone.batch(ride);ride.userData.motion='roundabout';g.add(ride);
    for(const y of [3.51,4])round(g,gold,0,y,0,3.32,.1,3.32,32);
    round(g,gold,0,5.71,0,.083,1.14,.064);
    box(g,red,.41,6.06,0,.81,.39,.052);
  }
  function snowman(g,rng){
    const scarf=[red,green,0x455b91][Math.floor(rng()*3)];
    const p=group(g);p.scale.setScalar(.79+.4*rng());
    for(const [y,r] of [[.61,.71],[1.41,.551],[2.12,.46]])stone(p,snow,0,y,0,r);
    for(const s of [-1,1]){
      stone(p,black,s*.147,2.18,.393,.05);
      rod(p,0x674331,[s*.37,1.44,0],[s*1.09,1.6+rng()*.52,0],.04);
    }
    for(let j=0;j<3;j++)stone(p,black,0,1.21+j*.166,.49,.06);
    round(p,0xe37225,0,2.07,.54,.092,.43,.009).rotation.x=Math.PI/2;
    round(p,scarf,0,1.79,0,.49,.17);
    box(p,scarf,.224,1.59,.48,.175,.53,.077);
    round(p,black,0,2.49,0,.55,.09);
    round(p,black,0,2.74,0,.316,.48);
    round(p,scarf,0,2.59,0,.327,.11);
  }
  function lamp(g){
    round(g,green,0,1.61,0,.12,3.22,.067);
    round(g,iron,0,.29,0,.29,.58,.17);
    for(const s of [-1,1]){
      rod(g,green,[0,2.43,0],[s*.55,2.99,0],.063);
      round(g,amber,s*.54,3.24,0,.181,.52,.279,6);
      round(g,green,s*.54,3.58,0,.36,.25,.056,6);
      round(g,snow,s*.54,3.67,0,.264,.17,.047,6);
    }
    for(let j=0;j<14;j++)stone(g,green,.338*Math.sin(j*.449),2.35+.338*Math.cos(j*.449),.19,.135);
    for(const s of [-1,1])box(g,red,s*.125,2.08,.32,.26,.18,.087).rotation.z=s*.51;
  }
  function guard(g){
    round(g,green,0,.11,0,.63,.22,.63,12);
    for(const s of [-1,1]){
      round(g,black,s*.187,.73,0,.145,1.04);
      box(g,black,s*.187,.33,.109,.32,.201,.48);
      round(g,red,s*.449,1.64,0,.122,.84);
      round(g,gold,s*.449,2.03,0,.182,.13);
      stone(g,cream,s*.449,1.13,0,.137);
      stone(g,black,s*.128,2.56,.33,.049);
      stone(g,cream,s*.15,2.36,.34,.105).scale.x=1.57;
    }
    round(g,red,0,1.62,0,.341,1.13,.414,12);
    round(g,black,0,1.33,0,.381,.13);
    for(let k=0;k<4;k++)box(g,gold,0,1.56+k*.141,.385,.48,.041,.046);
    round(g,0xe7ae81,0,2.45,0,.359,.584,.35,14);
    round(g,black,0,3.13,0,.411,.78,.453,12);
    round(g,gold,0,2.81,0,.423,.111);
    box(g,gold,0,3.13,.428,.21,.21,.07).rotation.z=.785;
    stone(g,red,0,3.64,0,.154);
  }
  function owl(g,rng){
    const c=rng()<.5?0xd4dce6:0xeee9db;
    round(g,0x684d41,0,.53,0,.37,1.06,.27);
    stone(g,snow,0,1.04,0,.44).scale.y=.39;
    stone(g,c,0,1.61,0,.431).scale.y=1.41;
    const head=group(g,0,2.1,0);head.userData.motion='owlLook';
    stone(head,c,0,0,0,.426);
    for(const s of [-1,1]){
      stone(g,0xb5c2d0,s*.318,1.55,0,.237).scale.set(.54,1.88,1.13);
      for(let j=0;j<3;j++)stone(g,iron,s*.38,1.44+.139*j,.145,.037);
      stone(head,0xfffcf1,s*.169,.026,.29,.198);
      stone(head,gold,s*.158,.056,.442,.084);
      stone(head,black,s*.158,.056,.507,.052);
    }
    round(head,black,0,-.077,.439,.015,.163,.072);
  }
  return {owl,camp,carousel,snowman,lamp,guard};
})();
