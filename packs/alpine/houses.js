const alpineHouses=(()=>{
  const {rod,snow,iron,amber}=frost;
  const pine=0x235444,oak=0x805038,beam=0x503329,red=0xad302c,cream=0xead6af,gold=0xd6a248,roofTile=0x633f32;
  function wreath(p,x,y,z,r){
    for(let k=0;k<14;k++){
      const a=k*Math.PI/7;
      stone(p,k%2?pine:0x326451,x+r*Math.cos(a),y+r*Math.sin(a),z,.34*r);
      if(k%3===0)stone(p,red,x+r*Math.cos(a),y+r*Math.sin(a),z+.23*r,.14*r);
    }
    for(const s of [-1,1])box(p,red,x+s*r*.29,y-r,z+.29*r,.59*r,.33*r,.09).rotation.z=s*.48;
  }
  function windowAt(p,x,y,z,w=.81,h=1.03){
    box(p,beam,x,y,z,w+.14,h+.14,.12);
    box(p,amber,x,y,z+.071,w,h,.059);
    box(p,oak,x,y,z+.122,.052,h,.05);
    for(const s of [-1,1]){
      box(p,oak,x,y+s*h*.164,z+.112,w,.045,.053);
      box(p,pine,x+s*(w*.5+.18),y,z,.24,h,.099);
      for(let j=-2;j<=2;j++)box(p,0x457660,x+s*(w*.5+.18),y+h*.16*j,z+.06,.21,.036,.035);
    }
    box(p,snow,x,y-h/2-.06,z+.095,w+.36,.099,.31);
  }
  function roof(p,w,d,y,rise){
    const len=Math.hypot(w/2,rise),angle=Math.atan2(rise,w/2);
    for(const s of [-1,1]){
      const side=group(p,s*w/4,y+rise/2,0);
      side.rotation.z=-s*angle;
      box(side,roofTile,0,0,0,len+.19,.23,d);
      box(side,snow,0,.19,0,len+.26,.25,d+.18);
      for(const end of [-1,1]){
        box(side,beam,0,-.063,end*d/2,len+.26,.27,.12);
        box(side,0xbf8857,0,-.053,end*(d/2+.065),len+.18,.043,.039);
      }
      const n=Math.ceil(d/.42);
      for(let k=0;k<n;k++){
        const z=d*((k+.5)/n-.5);
        stone(side,snow,s*len/2,.16,z,.31).scale.set(.91,.67,1.12);
        if(k%2===0)round(p,0xc0e1e9,s*w/2,y-.19,z,.012,.27+.35*Math.abs(Math.sin(k)),.052,5);
      }
    }
    for(const end of [-1,1]){
      const face=group(p,0,y,end*(d/2-.43));if(end<0)face.rotation.y=Math.PI;
      for(let j=0;j<12;j++)box(face,oak,0,rise*(j+.5)/12,0,(w-.7)*(1-j/12),rise/12+.006,.14);
      box(face,beam,0,rise*.46,.094,.15,rise,.13);
      for(const s of [-1,1])rod(face,beam,[s*(w*.41),0,.12],[0,rise*.95,.12],.079);
    }
  }
  function lantern(p,x,y,z){
    round(p,iron,x,y+.31,z,.028,.52);
    round(p,amber,x,y,z,.139,.31,.139,6);
    for(const s of [-1,1])round(p,iron,x,y+s*.19,z,.19,.09,.13);
  }
  function tree(p){
    frost.tree(p,randomSource(12),'winterFir');
    for(let k=0;k<46;k++){
      const y=.86+k*.092,r=(5.51-y)*.31+.14,a=k*2.39;
      stone(p,[gold,red,amber][k%3],r*Math.sin(a),y,r*Math.cos(a),.115);
    }
    for(let k=0;k<5;k++){
      const arm=group(p,0,5.61,0);arm.rotation.z=k*1.257;
      round(arm,gold,0,.19,0,.16,.44,0,4);
    }
    for(let k=0;k<5;k++){
      const x=1.63*Math.cos(k*1.26),z=1.63*Math.sin(k*1.26);
      box(p,k%2?red:pine,x,.24,z,.54,.48,.51);
      box(p,gold,x,.25,z,.098,.5,.53);box(p,gold,x,.25,z,.55,.5,.09);
    }
  }
  function chalet(p,shop=false){
    const w=shop?5.7:4.08,d=3.63,h=shop?4.78:2.86;
    const g=group(p,shop?width/2:0,0,-.42),front=d/2;
    box(g,0x82766c,0,.21,0,w+.34,.42,d+.28);
    box(g,shop?cream:oak,0,h/2+.17,0,w,h-.34,d);
    for(let j=0;j<10;j++)if(!shop||j%3===0){
      const y=.48+j*(h-.5)/10;
      box(g,shop?beam:0x68422c,0,y,0,w+.16,shop?.103:.039,d+.14);
    }
    for(const s of [-1,1]){
      for(const z of [-front,front])box(g,beam,s*w/2,h/2,z,.2,h,.21);
      const side=group(g,s*w/2,0,0);side.rotation.y=s*Math.PI/2;
      for(const x of [-.86,.86])windowAt(side,x,1.54,0,.74);
      windowAt(g,s*w*.31,1.52,front,shop?1.12:.66);
      if(shop){
        windowAt(g,s*1.52,3.68,front,1.02);
        windowAt(side,0,3.68,0);
      }
    }
    box(g,beam,0,1.28,front,1.13,2.25,.25);
    for(let j=-2;j<=2;j++)box(g,oak,j*.185,1.29,front+.139,.17,2.13,.052);
    wreath(g,0,1.86,front+.23,.286);
    lantern(g,.68,2.08,front+.39);
    frost.stairs(g,0,front+.22,1.81,3);
    roof(g,w+.94,d+.93,h,shop?2.54:1.88);
    windowAt(g,0,h+.64,front+.16,.67,.67);
    const chimney=group(g,-1.34,h,-.69);
    frost.slab(chimney,0x935344,0,0,0,.61,2.44,.63);
    box(chimney,beam,0,2.26,0,.75,.19,.77);
    if(shop){
      box(g,beam,0,2.81,2.18,w+.32,.19,1.02);
      for(let j=-10;j<=10;j++){
        box(g,oak,j*.272,3.27,2.62,.092,.89,.092);
        stone(g,cream,j*.272,3.22,2.62,.103);
        stone(g,pine,j*.272,3.61,2.74,.19);
        if(j%2)stone(g,red,j*.272,3.59,2.88,.085);
      }
      box(g,snow,0,3.76,2.62,w+.2,.104,.21);
      wreath(g,0,3.55,2.91,.54);
      for(const s of [-1,1]){
        box(g,beam,s*2.57,1.43,2.48,.174,2.87,.174);
        const wing=group(g,s*4.09,0,0);
        box(wing,oak,0,1.23,0,2.54,2.46,3.05);
        roof(wing,3.02,3.88,2.49,1.04);
        windowAt(wing,0,1.39,1.53,1.44,1.58);
      }
    }else{
      for(let k=0;k<4;k++)for(let j=0;j<4-k;j++)
        round(g,0xb78051,-1.77+j*.28+k*.14,.16+.24*k,2.29,.138,.76).rotation.x=Math.PI/2;
      for(const s of [-1,1]){
        rod(g,cream,[0,h+.02,front+.31],[s*.76,h+.55,front+.31],.046);
        for(let j=1;j<=3;j++)rod(g,cream,[s*.22*j,h+.16*j,front+.31],[s*.24*j,h+.17*j+.23,front+.31],.034);
      }
    }
  }
  function tower(p){
    box(p,cream,0,3.54,0,3.47,7.08,3.47);
    for(let k=0;k<4;k++){
      const side=group(p);side.rotation.y=k*Math.PI/2;
      londonArchitecture.clockFace(side,5.27,1.76,1.23);
      for(const s of [-1,1]){
        lantern(side,s*1.18,2.58,2);
        for(const y of [4.1,6.45])box(side,gold,s*1.18,y,1.79,.27,.27,.099).rotation.z=.785;
        rod(side,gold,[s*1.34,7.19,1.31],[s*.76,8.95,1.31],.039);
      }
      box(side,0xd4b084,1.58,3.52,1.73,.26,7,.21);
      box(side,beam,0,1.48,1.76,1.74,2.96,.21);
      wreath(side,0,2.21,1.94,.5);
      const bell=group(side,0,8.05,1.07);
      round(bell,gold,0,0,0,.49,1.04,.26,12);
      round(bell,0xc38932,0,-.52,0,.61,.18,.46,12);
      round(bell,iron,0,-.69,0,.12,.19);
    }
    for(const y of [.36,3.49,6.91,8.99])frost.slab(p,0xb98551,0,y,0,3.88,.18,3.88);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4;
      round(p,cream,1.74*Math.cos(a),8.06,1.74*Math.sin(a),.177,2.07,.15,10);
    }
    const rings=[1.69,2.16,2.22,2.05,1.44,.72,.24,.098];
    for(let j=1;j<rings.length;j++){
      const y=9.27+.411*(j-1);
      round(p,j===5?snow:0x397770,0,y+.206,0,rings[j-1],.418,rings[j],16);
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6;
        rod(p,0xbb935a,[rings[j-1]*Math.cos(a),y,rings[j-1]*Math.sin(a)],[rings[j]*Math.cos(a),y+.41,rings[j]*Math.sin(a)],.031);
      }
    }
    round(p,gold,0,12.41,0,.065,1.43,.018);
    stone(p,gold,0,12.12,0,.27);
    for(const s of [-1,1]){
      const wing=group(p,s*4.49,0,-.34);
      for(let j=-2;j<=2;j++){
        box(wing,beam,j*1.24,1.41,1.25,.148,2.82,.15);
        lantern(wing,j*1.24,2.28,1.51);
        box(wing,pine,j*1.24,1.29,-1.23,1.25,2.58,.12);
      }
      const canopy=group(wing);canopy.rotation.y=Math.PI/2;
      roof(canopy,3.72,5.72,2.78,1.52);
      for(let j=-2;j<2;j++){
        const x=j*1.24+.62;
        windowAt(wing,x,1.51,-1.15,.59,.97);
        for(const k of [-1,1])rod(wing,oak,[x+k*.6,2.02,1.25],[x,2.74,1.25],.055);
      }
      frost.slab(wing,0xb2a28a,0,0,0,5.52,.083,3.18);
    }
    tree(group(p,-8.13,0,.64));
  }
  function stall(g){
    box(g,oak,0,.54,0,3.78,1.08,1.77);
    for(let j=-7;j<=7;j++)box(g,j%2?oak:0x986047,j*.25,.54,.91,.233,1.07,.08);
    box(g,beam,0,1.06,0,4,.093,2.04);
    wreath(g,0,.57,1.04,.34);
    for(const x of [-1.77,1.77]){
      box(g,beam,x,1.58,.78,.13,2.43,.13);
      lantern(g,x,2.06,1.03);
    }
    for(let j=-4;j<=4;j++){
      box(g,j%2?red:cream,j*.464,2.71,0,.465,.17,2.71).rotation.x=.23;
      box(g,j%2?red:cream,j*.464,2.29,1.32,.465,.25,.12);
      stone(g,[red,gold,pine][(j+4)%3],j*.37,1.23,.49,.21);
    }
    wreath(g,0,2.37,1.48,.41);
  }
  function station(g){
    for(const x of [0,width]){
      londonTransport.route(group(g,x,0,0),true);
      frost.slab(g,0x897a70,x,0,-1.92,width,.28,1.93);
    }
    const hall=group(g,width/2,.36,-2.36);
    box(hall,red,0,1.31,0,10.64,2.62,1.59);
    for(let j=-3;j<=3;j++){
      const x=j*1.53;
      if(j)windowAt(hall,x,1.33,.81,.81,1.42);
      else box(hall,pine,0,1.11,.84,1.26,2.22,.19);
      box(hall,beam,x+.74,1.34,.83,.117,2.68,.17);
      box(hall,pine,x,1.29,1.16,.104,2.57,.108);
      lantern(hall,x+.28,1.99,1.25);
      rod(hall,cream,[x,1.95,1.16],[x+.42,2.46,1.16],.042);
      wreath(hall,x,2.42,1.32,.208);
    }
    const long=group(hall);long.rotation.y=Math.PI/2;
    roof(long,2.64,11.67,2.61,1.21);
    box(hall,cream,0,3.29,.49,2.36,1.89,1.31);
    roof(group(hall,0,0,.49),2.93,2.03,4.21,1.19);
    londonArchitecture.clockFace(hall,3.47,1.17,.71);
    for(const s of [-1,1]){
      frost.slab(hall,0x8e5140,4.27*s,3.17,-.22,.49,1.42,.51);
      const treeBase=group(hall,s*5.96,0,.27);
      treeBase.scale.setScalar(.43);tree(treeBase);
    }
  }
  return {tree,chalet,tower,station,stall};
})();
