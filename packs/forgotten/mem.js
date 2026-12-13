const winterMemory=(()=>{
  const {snow,blue,iron,stoneGrey,pale,bark,rod,powder,tree,slab,stairs}=frost;
  function cross(p,h=1.6){
    box(p,stoneGrey,0,h/2,0,.165,h,.165);
    slab(p,pale,0,h*.68,0,h*.47,.152,.19);
  }
  function grave(p,rng){
    const c=rng()<.5?stoneGrey:0x736e6a;
    slab(p,c,0,0,.48,.97,.18,1.58);
    const g=group(p,0,.18,-.087);g.rotation.z=(rng()-.5)*.37;
    if(rng()<.4)cross(g,1.31);
    else{
      slab(g,c,0,0,0,.75,.98,.219);
      round(g,c,0,.96,0,.38,.216,.38,12).rotation.x=Math.PI/2;
      for(let j=0;j<3;j++)box(g,iron,0,.48+j*.12,.113,.39-j*.05,.037,.029);
    }
    for(let i=0;i<5;i++)stone(p,0x972934,i*.096-.24,.279,.54+rng()*.37,.084);
  }
  function fence(p,w){
    for(const y of [.36,1.08])box(p,iron,0,y,0,w,.055,.059);
    const n=Math.ceil(w/.33);
    for(let j=0;j<=n;j++){
      const x=w*(j/n-.5);
      round(p,iron,x,.68,0,.036,1.36);
      round(p,iron,x,1.39,0,.085,.24,0,4);
    }
    for(const s of [-1,1])slab(p,stoneGrey,s*w/2,0,0,.39,1.59,.41);
  }
  function angel(p){
    slab(p,stoneGrey,0,0,0,1.19,.19,1.16);
    slab(p,pale,0,.19,0,.83,1.07,.82);
    round(p,pale,0,2.01,0,.53,1.52,.23);
    stone(p,pale,0,3,.18,.294);
    for(const s of [-1,1]){
      rod(p,pale,[s*.25,2.56,0],[0,2.31,.45],.101);
      for(let j=0;j<6;j++){
        const wing=stone(p,j%2?pale:0xb7afaa,s*(.42+.099*j),2.37+.133*j,-.23,.42);
        wing.scale.set(.4,1.98,.49);wing.rotation.z=-s*.47;
      }
    }
  }
  function cemetery(p,rng){
    const g=group(p,width*.75,0,3);
    for(const s of [-1,1]){
      fence(group(g,3*s,0,4.27),3.49);
      const edge=group(g,s*4.51,0,.88);edge.rotation.y=Math.PI/2;fence(edge,6.63);
      for(let j=0;j<3;j++)grave(group(g,s*(1.71+rng()*1.14),0,j*2.39-2.84),rng);
    }
    angel(group(g,0,0,-2.62));
    tree(group(g,-4.43,0,-3.15),rng,'deadGrove');
    for(const s of [-1,1]){
      slab(g,stoneGrey,s*1.33,0,4.27,.48,2.11,.48);
      round(g,iron,s*1.33,2.36,4.27,.176,.43,.031);
    }
    for(let j=0;j<16;j++){
      const a=j*Math.PI/16,b=(j+1)*Math.PI/16;
      rod(g,iron,[1.34*Math.cos(a),2.13+.73*Math.sin(a),4.27],[1.34*Math.cos(b),2.13+.73*Math.sin(b),4.27],.056);
      round(g,iron,1.34*Math.cos(a),2.27+.73*Math.sin(a),4.27,.041,.32,.017);
    }
    for(let j=0;j<10;j++)box(g,stoneGrey,.25*Math.sin(j),.038,4.77-j*.61,1.27,.079,.54);
  }
  function lancet(p,x,y,z,w,h){
    briarStone.arch(p,x,y,z,w,h,0xd4cbb6,.21);
    briarStone.arch(p,x,y,z+.218,w-.26,h-.22,0x272d36,.052);
    for(const s of [-1,1]){
      rod(p,pale,[x,y+h*.54,z+.29],[x+s*w*.31,y+h*.75,z+.29],.042);
      box(p,stoneGrey,x+s*w*.52,y+h*.4,z+.181,.084,h*.8,.103);
    }
    box(p,pale,x,y+h*.28,z+.29,.084,h*.55,.08);
    mesh(p,new THREE.TorusGeometry(w*.132,.041,5,12),pale,x,y+h*.755,z+.28);
  }
  function chapel(p,rng){
    const g=group(p,1.44,0,2.42);
    slab(g,stoneGrey,0,0,0,5.51,.49,8.35);
    for(const s of [-1,1]){
      const wall=group(g,s*2.24,0,0);wall.rotation.y=s*Math.PI/2;
      box(wall,0xbfb8ab,0,2.51,0,7.77,4.13,.37);
      for(let j=-1;j<=1;j++)lancet(wall,j*2.41,1.14,.186,1.49,2.99);
      for(let j=0;j<4;j++){
        const x=(j-1.5)*2.41;
        for(let k=0;k<3;k++)slab(wall,pale,x,.42+1.24*k,.35,.47,1.22,1.16-k*.28);
      }
      for(let j=0;j<12;j++){
        const z=j*.679-3.74;
        rod(g,bark,[0,7,z],[s*2.57,4.49,z],.086);
        if(j>2&&j<7&&s===1||j===5)continue;
        const roof=group(g,s*1.29,5.79,z);roof.rotation.z=-s*.767;
        box(roof,iron,0,0,0,3.8,.162,.68);
        for(let n=0;n<9;n++){
          const x=n*.406-1.61;
          box(roof,n%2?0x44484e:0x393e47,x,.088,0,.394,.021,.64);
          if(rng()<.53){
            const r=.21+rng()*.33;
            powder(roof,x,.123,rng()*.17-.08,r);
            powder(roof,x+.12,.126,.14,r*.71);
          }
        }
      }
      if(s===1)for(const z of [-3.84,3.84])for(let n=0;n<14;n++)
        box(g,pale,0,4.49+n*.176,z,4.77-n*.335,.18,.23);
    }
    box(g,pale,0,2.5,-3.84,4.81,4.33,.29);
    const t=group(g,0,0,3.33);
    box(t,0xb9afa1,0,4.02,0,3.02,8.03,2.81);
    for(let k=0;k<4;k++){
      const face=group(t);face.rotation.y=k*Math.PI/2;
      for(const s of [-1,1])lancet(face,s*.55,5.41,1.51,.93,2.38);
      const spire=group(face,1.43,0,1.41);
      slab(spire,pale,0,0,0,.37,8.22,.39);
      round(spire,iron,0,9.12,0,.265,1.78,0,6);
      for(const h of [1,4.96,7.95])slab(face,pale,0,h,1.53,3.36,.134,.37);
    }
    round(t,0x38414c,0,10.94,0,1.89,5.74,.061,8);
    for(let j=0;j<8;j++)rod(t,stoneGrey,[1.89*Math.sin(j*.7854),8.09,1.89*Math.cos(j*.7854)],[0,13.85,0],.039);
    for(let j=0;j<5;j++)round(t,0x535766,0,8.52+j*.939,0,1.821-j*.297,.076,1.784-j*.297,8);
    for(let j=0;j<4;j++){
      const side=group(t);side.rotation.y=j*Math.PI/2;
      for(const k of [-1,1]){
        rod(side,pale,[k*1.35,7.36,1.748],[0,8.73,1.748],.099);
        rod(side,snow,[k*1.36,7.47,1.75],[0,8.84,1.75],.055);
        box(side,pale,k*1.361,6.52,1.735,.164,2.98,.166);
      }
      for(let n=-4;n<=4;n++)box(side,pale,n*.29,4.89,1.69,.122,.21,.17);
      mesh(side,new THREE.TorusGeometry(.164,.045,5,12),stoneGrey,0,8.074,1.79);
    }
    cross(group(t,0,13.69,0),1.01);
    for(let n=0;n<4;n++)briarStone.arch(t,0,.47,1.74+n*.106,2.77-n*.25,4.19-n*.29,[pale,stoneGrey,pale,0x282628][n],.106);
    for(const s of [-1,1]){
      rod(t,pale,[s*1.52,3.37,1.96],[0,5.19,1.96],.109);
      rod(t,snow,[s*1.53,3.49,1.96],[0,5.31,1.96],.063);
      for(let j=0;j<8;j++){
        const x=s*(1.59+.19*Math.sin(j));
        rod(t,bark,[x,.24+j*.29,2.01],[s*(1.59+.19*Math.sin(j+1)),.53+j*.29,2.01],.028);
        stone(t,0x922535,x,.49+j*.29,2.01,.094);
      }
      for(let j=0;j<32;j++){
        const z=rng()*7.2-3.6;
        box(g,j%3?0xa19788:0x907462,s*2.431,.61+rng()*.62,z,.034,.101,.21+rng()*.14);
      }
    }
    mesh(t,new THREE.TorusGeometry(.24,.054,5,14),pale,0,4.42,1.79);
    const door=group(t,.91,.51,2.15);door.rotation.y=.78;
    for(let j=0;j<6;j++)box(door,bark,-.079-j*.151,1.12,0,.144,2.24,.146);
    for(const y of [.51,1.82])box(door,iron,-.46,y,.089,.94,.096,.06);
    stairs(t,0,2.21,3.38);
    const old=group(g,-5,0,.62);old.scale.setScalar(1.47);tree(old,rng,'deadGrove');
    angel(group(g,4.34,0,3.28));
    for(let j=0;j<3;j++)grave(group(g,4.04+j*.88,0,-2.41+j*1.5),rng);
    fence(group(g,-4.38,0,2.31),3.42);
    for(let n=0;n<38;n++)powder(g,rng()*10-5,.039,rng()*7-3,.35+rng()*.48);
  }
  return {chapel,grave,angel, cemetery,fence};
})();
