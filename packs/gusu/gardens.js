const suGardens=(()=>{
  const {rod,plate,wood,ash,chalk}=suCraft;
  function banana(p,rng){
    for(let i=0;i<10;i++){
      const blade=group(p);
      blade.rotation.y=i*2.4;
      const h=1.35+rng()*1.28,l=.89+rng()*.91;
      rod(blade,0x768433,[0,0,0],[.22,h,0],.047);
      const at=(t,s)=>[.22+l*t,h+.62*Math.sin(t*2.9)-t*.41-Math.abs(s)*.14,s*.37*Math.sin(t*Math.PI)];
      for(let j=0;j<7;j++){
        const a=j/7,b=(j+1)/7;
        rod(blade,0x9ca74d,at(a,0),at(b,0),.018);
        for(const s of [-1,1])plate(blade,[0x41733d,0x638d3f,0x789646][(i+j%2)%3],
          [at(a,0),at(b,0),at(b,s),at(a+.018,s)]);
      }
    }
  }
  function oldTree(p,rng){
    const g=group(p,0,0,-.65);
    g.scale.set(1.29,1.43,1.19);
    suNature.tree(g,'suOsmanthus',rng);
    suCulture.go(group(p,.22,0,1.34));
    for(let i=0;i<78;i++){
      const a=i*2.4,r=.51+rng()*2.49;
      stone(p,0xefbc43,r*Math.cos(a),.04,r*Math.sin(a),.062).scale.y=.38;
    }
  }
  function plum(p,rng){
    for(let i=0;i<7;i++){
      const g=group(p);g.rotation.y=i*2.4;
      const h=1.29+i*.22;
      rod(g,0x49332b,[0,0,0],[.39,h*.59,0],.126);
      rod(g,wood,[.39,h*.59,0],[1,h,0],.071);
      for(let j=-1;j<=1;j++){
        const z=j*.53,y=h+rng()*.73;
        rod(g,wood,[1,h,0],[1.68,y,z],.033);
        for(let n=0;n<6;n++){
          const t=.12+rng();
          const bloom=group(g,1+t*.68,h+t*(y-h),z*t);
          bloom.rotation.y=n;
          for(let k=0;k<5;k++)stone(bloom,i%3?0xfff6df:0xf6c7bc,.076*Math.cos(k*1.257),.076*Math.sin(k*1.257),0,.068);
          stone(bloom,0xe29f35,0,0,.03,.044);
        }
      }
    }
  }
  function hill(p,rng){
    for(let i=0;i<5;i++){
      const h=.63+Math.sin(i*.78)*1.13;
      const g=group(p,i*2.29-1.08,0,i%2?-.67:.19);
      round(g,0x847966,0,h/2,0,2.14,h,1.72,9);
      round(g,0x869358,0,h,0,1.76,.21,1.63,9);
      plum(group(g,0,h,0),rng);
      for(let j=0;j<7;j++)stone(g,0x807d6b,1.83*Math.cos(j),.25,1.78*Math.sin(j),.46+rng()*.34);
    }
  }
  function stream(parent,rng){
    const p=group(parent,width/2,0,0);
    const at=(i,s)=>[i*.21-5.88,.124,1.06*Math.sin(i*.273)+s*.49];
    for(let i=0;i<56;i++){
      plate(p,0x498988,[at(i,-1),at(i,1),at(i+1,1),at(i+1,-1)]);
      for(const s of [-1,1]){
        const v=at(i,s);
        stone(p,i%4?ash:0x809058,...v,.171+rng()*.11).scale.y=.77;
      }
      if(i%11===5){
        const [x,y,z]=at(i,0);
        round(p,0x9e3b2a,x,y+.071,z,.083,.14,.18);
        round(p,0xe4b459,x,y+.14,z,.151,.02);
        const seat=group(p,x,0,z-Math.sign(z)*1.53);
        round(seat,ash,0,.28,0,.34,.56,.27);
        round(seat,chalk,0,.56,0,.41,.091);
      }
    }
    for(const s of [-1,1]){
      const [x,,z]=at(s===1?56:0,0);
      round(p,0x498988,x,.065,z,.6,.129);
      for(let j=0;j<10;j++)stone(p,ash,x+.59*Math.cos(j*.628),.14,z+.59*Math.sin(j*.628),.218);
      suNature.bamboo(group(p,4.14*s,0,-2.16),rng);
    }
  }
  function lion(p,rng){
    const g=group(p,width/2,0,1.42);
    for(let j=-4;j<=4;j++){
      const x=j*1.22,h=2.24+1.24*Math.cos(j*1.54);
      for(let n=0;n<4;n++){
        const m=stone(g,[0x8c8a7b,0xb0a58d,0x787970][n%3],x+rng()*.45,n*h*.25,-1+rng()*.65,1.12);
        m.scale.set(.92,.66+rng()*.44,1.22);
      }
      if(j%2===0)suNature.rock(group(g,x,h*.61,-1.19));
    }
    for(const s of [-1,1]){
      const foot=group(g,s*1.63,0,3.98);
      for(let n=0;n<9;n++)stone(foot,n%2?ash:0x898375,rng()*.72-.36,n*.37,rng()*.64,.79);
      suNature.rock(group(foot,0,2.12,0));
    }
    for(let j=-3;j<=3;j++)stone(g,0x8d897b,j*.51,3.22-j*j*.086,4,.86);
    for(let j=0;j<13;j++)box(g,ash,-2.7+j*.195,.12+j*.209,2.19-j*.167,1.12,.24,.46);
    const hut=group(g,.12,3.24,-.87);hut.scale.setScalar(.78);
    suLandmarks.pavilion(hut);
    suNature.tree(group(g,3.56,1.72,-.42),'suPine',rng);
  }
  function courts(p,rng){
    // Far corners of the staggered six-cell footprint.
    for(const s of [-1,1]){
      const yard=group(p,s*9.39,.025,s*3);
      if(s<0)yard.rotation.y=Math.PI;
      for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++)
        box(yard,(j+k)%2?0xc2b59b:0xd3c7b1,k*1.18,.026,j*.48,1.155,.068,.454);
      const side=group(yard,1.91,0,0);
      side.rotation.y=Math.PI/2;suCraft.wall(side,4.34);
      // Turn back toward the pavilion landing, rising to the island deck.
      if(s>0){
        for(let j=0;j<7;j++){
          const t=j/6;
          box(yard,j%2?ash:chalk,-1.95-2.57*t,.106,.61-.69*t+.36*Math.sin(t*Math.PI),.5,.124,.74);
        }
        for(let i=0;i<4;i++)box(yard,ash,-4.52,.184+i*.128,-.54-i*.217,.85,.153,.236);
      }
      if(s>0){
        suCulture.teaSet(group(yard,0,.09,0));
        for(const x of [-.61,.61])round(yard,wood,x,.32,.94,.27,.48);
        banana(group(yard,.83,.09,-1.47),rng);
        suCulture.jar(group(yard,-1.18,.08,1.54));
      }else{
        suNature.rock(group(yard,0,.08,.54));
        suNature.bamboo(group(yard,.72,0,-1.26),rng);
        suNature.bamboo(group(yard,-.93,0,1.46),rng);
      }
    }
  }
  return {banana,oldTree,hill,stream,lion,courts};
})();
