const winterStreet=(()=>{
  const {snow,blue,iron,brick,stoneGrey,pale,teal,amber,bark,rod,slab,windowAt,stairs}=frost;
  function bench(p){
    for(let i=0;i<4;i++)box(p,bark,0,.49,i*.15-.19,1.98,.089,.133);
    for(const s of [-1,1])box(p,iron,s*.73,.47,-.15,.095,.99,.127);
    slab(p,bark,0,.65,-.18,2,.29,.097);
  }
  function stop(p){
    bench(p);
    slab(p,0x597c92,0,0,-.74,4.44,2.38,.11);
    for(const s of [-1,1])slab(p,teal,s*2.15,0,0,.14,2.38,1.62);
    slab(p,0x517293,0,2.41,0,4.79,.154,2.17);
    winterDetails.icicles(group(p,0,2.53,1.061),4.67,22);
    for(let j=-9;j<=9;j++)box(p,j%3?teal:0x7d929b,j*.217,1.94,-.66,.15,.23,.043);
    box(p,pale,-1.26,1.31,-.63,.93,.97,.072);
    for(let j=0;j<6;j++)box(p,iron,-1.26,1.61-j*.114,-.58,.69,.031,.042);
    windowAt(p,1.21,1.38,-.65,.85,1.23,true);
  }
  function plaza(p){
    const g=group(p,width/2,0,0);
    slab(g,stoneGrey,0,0,0,4.12,.34,3.54);
    for(let j=0;j<4;j++){
      const blade=group(g);blade.rotation.y=j*1.57;
      box(blade,0x869399,.51,2.31,0,.51,4.21,.86).rotation.z=-.37;
    }
    box(g,iron,0,.257,1.79,1.72,.31,.044);
    for(let j=-5;j<=5;j++)box(g,0xbda270,j*.124,.26,1.82,.061,.14,.026);
    for(const s of [-1,1])bench(group(g,s*3.96,0,1.14));
  }
  function station(p){
    for(const x of [-width,0,width]){
      londonTransport.route(group(p,x,0,0),true);
      slab(p,stoneGrey,x,0,-1.56,width,.34,.92);
      slab(p,brick,x,.12,-2.36,4.37,2.88,1.73);
      for(const s of [-1,1])windowAt(p,x+s*1.33,1.61,-1.49,1.01,1.55,true);
      briarStone.arch(p,x,.39,-1.46,1.14,2.24,iron,.12);
      for(const s of [-1,1]){
        const roof=group(p,x,3.38,-2.39+s*.55);
        roof.rotation.x=s*.51;slab(roof,teal,0,0,0,4.86,.112,1.33);
      }
    }
    for(let i=-21;i<=21;i++){
      box(p,teal,i*.445,2.868,-1.34,.039,.08,1.35);
      box(p,pale,i*.445,.29,-1.075,.417,.212,.12);
    }
    winterDetails.icicles(group(p,0,2.71,-.68),19,11);
    for(const x of [-width,0,width]){
      for(const s of [-1,1]){
        winterDetails.gutter(p,x+s*2.08,-1.398,3.04);
        winterDetails.fixture(group(p,x+s*.73,2.26,-1.16));
        box(p,bark,x+s*.233,1.19,-1.311,.43,1.61,.12);
        box(p,amber,x+s*.233,1.57,-1.242,.31,.632,.039);
        for(let j=0;j<7;j++)box(p,pale,x+s*2.06,.61+.307*j,-1.46,j%2?.226:.307,.22,.11);
      }
    }
    for(let i=0;i<3;i++)slab(p,brick,0,4.39+i*.157,-2,2.27-i*.62,.119,1.64);
    slab(p,brick,0,3,-2,2.02,1.39,1.57);
    londonArchitecture.clockFace(p,3.71,-1.17,.617);
    slab(p,teal,0,2.63,-1.34,19.37,.118,1.29);
    for(let i=-5;i<=5;i++){
      const x=i*1.88;
      round(p,teal,x,1.53,-1.29,.073,2.26);
      for(const s of [-1,1])rod(p,teal,[x,2.11,-1.29],[x+s*.61,2.63,-1.29],.047);
    }
  }
  function diesel(p){
    const g=group(p,0,.14,0),paint=0x187577,deep=0x12515a,cream=0xf2d6a1,glass=0x253642;
    box(g,iron,0,.61,0,6.08,.38,1.66);
    box(g,deep,0,1.04,0,6,.63,1.61);
    box(g,paint,0,1.77,0,5.82,1.11,1.62);
    box(g,cream,0,1.29,0,6.03,.167,1.649);
    box(g,0x444e53,0,2.38,0,5.97,.18,1.71);
    box(g,0x66767b,0,2.51,0,5.72,.13,1.43);
    box(g,iron,0,.35,0,1.65,.42,1.22);
    for(const s of [-1,1]){
      const cab=group(g);cab.rotation.y=s<0?Math.PI:0;
      for(const k of [-1,1]){
        box(cab,cream,2.921,1.85,k*.375,.046,.73,.697);
        box(cab,glass,2.95,1.85,k*.375,.033,.591,.59);
        rod(cab,iron,[2.98,1.58,k*.17],[2.98,1.89,k*.51],.018);
        round(cab,cream,3.019,1.04,k*.59,.128,.09,.128,12).rotation.z=Math.PI/2;
        round(cab,amber,3.072,1.04,k*.59,.089,.029).rotation.z=Math.PI/2;
        rod(cab,cream,[3.027,1.36,k*.78],[3.027,1.07,0],.04);
      }
      round(cab,iron,2.91,2.41,0,.187,.24,.187,14).rotation.z=Math.PI/2;
      round(cab,amber,3.04,2.41,0,.133,.035).rotation.z=Math.PI/2;
      box(cab,0x973b2e,3.045,.59,0,.11,.26,1.67);
      for(const x of [-2.49,2.49]){
        box(g,glass,x,1.87,s*.827,.588,.61,.039);
        box(g,deep,x*.751,1.51,s*.831,.474,1.51,.059);
        box(g,glass,x*.751,1.88,s*.871,.329,.51,.04);
        for(const k of [-1,1])box(g,cream,x*.751+k*.237,1.14,s*.89,.027,.79,.047);
      }
      for(let j=-1;j<=1;j++){
        box(g,deep,j,1.88,s*.83,.89,.67,.05);
        for(let k=-3;k<=3;k++)box(g,0x458787,j,1.88+k*.083,s*.872,.84,.034,.058);
      }
      for(const x of [-2.55,-1.92,-1.29,1.29,1.92,2.55]){
        round(g,iron,x,.321,s*.65,.31,.22,.31,14).rotation.x=Math.PI/2;
        round(g,stoneGrey,x,.321,s*.782,.135,.063).rotation.x=Math.PI/2;
      }
      for(const x of [-1.92,1.92])box(g,iron,x,.43,s*.811,1.79,.138,.117);
      round(g,iron,s*.69,2.59,0,.514,.098,.514,20);
      for(let k=-3;k<=3;k++)box(g,stoneGrey,s*.69+k*.114,2.656,0,.04,.034,.96-.049*k*k);
    }
  }
  function motor(p,id){
    if(id==='snowDiesel')return diesel(p);
    const bus=id==='frostBus',car=id==='frostCar',rail=!bus&&!car;
    const w=rail?6.08:bus?4.65:3.37,h=car?1.26:2.33,c=rail?0x365560:bus?0xb68544:0x758890;
    const g=group(p,0,rail?.14:.054,0);
    slab(g,c,0,.44,0,w,h-.44,1.51);
    box(g,pale,0,1.19,0,w+.03,.17,1.55);
    for(const s of [-1,1]){
      const axle=group(g,s*w*.326,.36,0);
      for(const k of [-1,1]){
        round(axle,iron,0,0,k*.687,.36,.19,.36,14).rotation.x=Math.PI/2;
        round(axle,stoneGrey,0,0,k*.781,.17,.081).rotation.x=Math.PI/2;
      }
      if(car)slab(g,iron,0,1.29,0,2.12,.56,1.36);
      else{
        box(g,iron,s*(w/2+.021),1.81,0,.053,.68,1.26);
        for(let j=-3;j<=3;j++){
          const x=j*w*.126;
          box(g,0x27323a,x,1.81,s*.759,w*.102,.641,.04);
        }
      }
      round(g,amber,w/2+.047,.896,s*.51,.126,.069).rotation.z=Math.PI/2;
    }
    if(id==='freightVan'){
      for(const s of [-1,1]){
        const side=group(g,0,1.45,s*.849);
        box(side,brick,0,0,0,6.12,1.74,.146);
        for(let j=-5;j<=5;j++)box(side,iron,j*.536,0,0,.068,1.78,.23);
        box(side,bark,0,0,0,1.98,1.77,.25);
        rod(side,iron,[-.93,-.77,.145*s],[.93,.77,.145*s],.056);
      }
    }
  }
  function crows(p){
    for(let i=-1;i<=1;i++){
      const bird=group(p,i*.91,1.73+i*.52,.24*i);
      bird.userData.motion='crow';
      stone(bird,iron,0,0,0,.155).scale.z=1.61;
      for(const s of [-1,1])stone(bird,0x272730,s*.26,.08,0,.22).scale.set(1.7,.28,.84);
    }
  }
  return {bench,stop,plaza,station,motor,crows};
})();
