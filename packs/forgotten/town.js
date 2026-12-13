const winterTown=(()=>{
  const {snow,blue,iron,brick,stoneGrey,pale,teal,amber,bark,rod,slab,windowAt,stairs}=frost;
  function apartment(p,rng){
    const c=[0x817d76,0x948a80,0x88776c,0x728187][Math.floor(rng()*4)];
    winterDetails.housing(p,randomSource(c%29));
    slab(p,c,0,0,-.17,6.53,4.87,3.54);
    for(let n=0;n<3;n++){
      const y=1.02+n*1.52;
      box(p,stoneGrey,0,y+.67,1.63,6.51,.055,.086);
      for(const s of [-1,1]){
        for(const x of [1.18,2.52]){
          windowAt(p,x*s,y,1.63,1.02,.92,rng()<.21);
          windowAt(p,x*s,y,-1.98,.93,.87);
        }
        if(n){
          const g=group(p,s*1.18,y-.55,1.96);
          slab(g,stoneGrey,0,0,0,1.25,.069,.71);
          slab(g,rng()<.5?teal:0x7d939a,0,.097,.34,1.26,.41,.068);
          for(let k=-3;k<=3;k++)box(g,iron,k*.17,.32,.382,.018,.44,.028);
        }
      }
      if(n)windowAt(p,0,y,1.64,.52,1.02,true);
      for(const x of [-1.87,-.57,.57,1.87])box(p,0x645f5b,x,y,1.619,.024,1.46,.036);
    }
    slab(p,teal,0,.31,1.68,.9,1.37,.19);
    slab(p,stoneGrey,0,1.62,1.94,1.47,.112,.87);
    stairs(p,0,1.94,1.31,3);
    for(const s of [-1,1])slab(p,stoneGrey,s*1.72,4.93,-.79,.71,.72,.51);
  }
  function palace(parent){
    const p=group(parent,width/2,0,-.96);
    for(let j=-5;j<=5;j++){
      const g=group(p,j*1.01,0,-.056*j*j+.99);
      g.rotation.y=.108*j;
      slab(g,stoneGrey,0,0,0,1.13,1.63,2.48);
      slab(g,pale,0,1.66,0,1.18,2.58,3.51);
      windowAt(g,0,2.96,1.76,.86,1.81,true);
      box(g,iron,0,2.93,1.88,.97,.066,.059);
      box(g,teal,.5,2.94,1.92,.095,2.58,.161);
      box(g,iron,0,3.67,1.91,.94,.045,.066);
      box(g,0x877d66,0,1.85,1.78,1.03,.16,.13);
      box(g,snow,.52,4.43,0,.1,.091,3.54);
    }
    for(let n=-2;n<=2;n++)box(p,teal,n*.67,.96,2.29,.633,1.54,.21);
    round(p,snow,0,1.81,2.25,1.93,.19,1.91,12).scale.z=.57;
    stairs(p,0,2.55,3.23);
  }
  function house(p,id){
    const big=id==='school'||id==='warehouse';
    const g=group(p,big?width/2:0,0,0),w=big?10:4.34,h=id==='school'?4.29:2.41;
    const c={kiosk:0x49778b,school:0xb59979,keeper:bark,logHome:0x806049,warehouse:brick,department:teal}[id];
    slab(g,c,0,0,0,w,h,3.38);
    for(let j=0;j<Math.floor(h/.29);j++)box(g,iron,0,j*.29,1.699,w,.022,.021);
    for(const s of [-1,1]){
      const roof=group(g,0,h+.53,s*.92);roof.rotation.x=s*.51;
      slab(roof,iron,0,0,0,w+.55,.145,2.18);
      for(let j=0;j<10;j++)box(g,c,0,h+j*.096,0,w,.11,3.61-j*.36);
      for(let n=0;n<(big?3:1);n++){
        windowAt(g,s*(1.34+n*1.42),1.41,1.72,1.12,1.09,id!=='warehouse');
        if(h>4)windowAt(g,s*(1.34+n*1.42),3.29,1.72,1.17,1.09,n===1);
      }
    }
    const timber=id==='keeper'||id==='logHome';
    for(const s of [-1,1]){
      const end=group(g,s*w/2,0,0);end.rotation.y=s*Math.PI/2;
      if(timber)for(let k=0;k<10;k++){
        box(end,0x4c372e,0,k*.25,.015,3.48,.043,.045);
        for(const z of [-1.62,1.62])round(end,0x947353,z,.12+k*.25,.061,.116,.153,.116,8).rotation.x=Math.PI/2;
      }
      windowAt(end,0,1.41,.039,1.09,1.04,id==='keeper');
      for(const k of [-1,1])rod(end,bark,[k*1.94,h+.09,.286],[0,h+1.12,.286],.067);
      box(end,iron,0,h+.34,.15,.57,.45,.12);
      for(let j=0;j<4;j++)box(end,stoneGrey,0,h+.19+j*.095,.23,.51,.035,.057);
      winterDetails.gutter(g,s*(w/2-.15),1.79,h+.1);
      if(timber)for(const k of [-1,1]){
        const x=s*1.34+k*.71;
        box(g,teal,x,1.42,1.806,.265,1.22,.087);
        for(const y of [1.01,1.82])box(g,iron,x,y,1.857,.28,.053,.025);
      }
    }
    winterDetails.icicles(group(g,0,h+.19,1.94),w,Math.floor(w*7));
    winterDetails.fixture(group(g,.03,1.83,1.94));
    for(let j=-2;j<=2;j++)box(g,bark,j*.195,.91,1.851,.18,1.61,.046);
    box(g,0x9d8042,.39,1.06,1.92,.074,.19,.076);
    box(g,iron,0,1,1.74,1.14,2,.19);
    slab(g,stoneGrey,0,2.04,1.94,1.57,.084,.71);
    stairs(g,0,1.91,1.44,2);
    slab(g,brick,-1.51,h+.35,-.65,.54,1.26,.54);
    if(id==='kiosk'||id==='department'){
      slab(g,teal,0,2.15,2.11,w+.15,.125,1.34);
      for(const s of [-1,1]){
        box(g,bark,s*1.54,.27,2.17,1.1,.54,.67);
        for(let j=0;j<9;j++)stone(g,0xda752e,s*1.54+(j%3-1)*.27,.59,1.93+Math.floor(j/3)*.244,.173);
        for(let j=0;j<8;j++)box(g,[pale,brick,teal][j%3],s*1.35+(j%4-1.5)*.24,1.12+.32*Math.floor(j/4),1.88,.21,.27,.046);
      }
    }
  }
  function chimney(p,h){
    for(let j=0;j<6;j++)round(p,j>=2&&j%2?snow:brick,0,h*(j+.5)/6,0,.71-j*.044,h/6,.666-j*.044,16);
    round(p,iron,0,h,0,.49,.17,.49,16);
    for(let j=0;j<h*2;j++)box(p,iron,0,j*.49,.693-j*.013,.36,.041,.086);
  }
  function works(parent,mine){
    const p=group(parent,mine?width/2:0,0,0);
    if(mine){
      const g=group(p,1.46,0,.33);
      for(const s of [-1,1])for(const k of [-1,1]){
        rod(g,teal,[s*1.64,0,k*1.54],[s*1.15,6.87,k*1.22],.132);
        for(let i=0;i<3;i++)rod(g,teal,[s*1.5,i*1.96,k*1.36],[-s*1.41,(i+1)*1.96,k*1.36],.067);
      }
      for(const y of [3.79,6.18]){
        slab(g,teal,0,y,0,3.62,.24,3.61);
        for(const z of [-.84,.84]){
          const wheel=group(g,0,y+.46,z);wheel.userData.motion='mineWheel';
          mesh(wheel,new THREE.TorusGeometry(1.34,.138,6,26),0xb55632,0,0,0);
          for(let j=0;j<8;j++)box(wheel,brick,0,0,0,.089,2.63,.118).rotation.z=j*Math.PI/8;
          round(wheel,iron,0,0,0,.24,.46).rotation.x=Math.PI/2;
          rod(g,iron,[-5,1.93,z],[0,y+1.79,z],.032);
        }
        for(const s of [-1,1]){
          for(let j=-3;j<=3;j++)box(g,teal,j*.54,y+.59,s*1.74,.049,.76,.049);
          box(g,teal,0,y+.96,s*1.74,3.55,.064,.071);
        }
      }
      winterDetails.rail(group(p,-3.69,2.4,1.48),2.87);
      for(const k of [-1,1]){
        rod(g,teal,[-4.67,3.22,1.44+k*.35],[-1.01,7.17,1.44+k*.35],.044);
        for(let i=0;i<5;i++)box(g,teal,-4.58+i*.89,2.89+i*.94,1.44+k*.35,.044,.79,.044);
      }
      slab(p,brick,-3.69,0,0,3.01,2.28,3.22);
      windowAt(p,-3.69,1.31,1.62,2.28,1.25);
      for(let j=0;j<19;j++)box(g,teal,-4.58+j*.198,2.49+j*.21,1.44,.22,.11,.73);
      return;
    }
    winterDetails.plant(p);
    slab(p,brick,-1.48,0,-.21,10.48,4.13,3.57);
    for(let j=0;j<6;j++)windowAt(p,-5.75+j*1.66,2.48,1.59,1.31,2.43,j===2);
    for(let j=0;j<3;j++)slab(p,iron,-4.21+j*2.88,4.21,0,.87,.58,.72);
    for(const x of [5.51,7.81])chimney(group(p,x,0,0),x>6?8:9.58);
    for(const y of [1.13,1.69]){
      round(p,stoneGrey,0,y,2.19,.186,13.2).rotation.z=Math.PI/2;
      for(let j=-5;j<=5;j++)round(p,iron,j*1.19,y,2.19,.215,.081).rotation.z=Math.PI/2;
    }
    for(let j=-2;j<=2;j++)box(p,iron,j*2.79,.81,2.19,.143,1.62,.41);
  }
  return {apartment,palace,house,works};
})();
