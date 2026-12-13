const winterLands=(()=>{
  const {rod,snow,blue}=frost;
  const {plate}=suCraft;
  const slate=[0x444b58,0x646978,0x797e88],ice=[0x80ccd9,0x539ebf,0xb8e6ee];
  function rocks(g,rng){
    for(let j=0;j<4;j++){
      const x=Math.cos(2.4*j)*.6,z=Math.sin(2.4*j)*.49,r=.39+rng()*.49;
      stone(g,slate[j%3],x,.34*r,z,r).scale.y=.84;
      stone(g,snow,x,r*.94,z,r*.86).scale.y=.34;
    }
  }
  function crystals(g,rng){
    for(let j=0;j<7;j++){
      const a=j*2.39,h=j? .48+rng()*1.14:1.9+rng()*.52;
      const shard=group(g);
      shard.rotation.y=a;
      const needle=group(shard,j?.29:0,0,0);
      needle.rotation.z=j?-.18-rng()*.47:.09;
      const r=h*.14;
      round(needle,ice[j%3],0,h*.39,0,r*.86,h*.78,r,5);
      round(needle,j%2?0xd4faff:ice[2],0,h*.89,0,r,h*.22,0,5);
      stone(shard,snow,.52,.094,0,.33).scale.y=.48;
    }
  }
  function timber(p,rng){
    const g=group(p);
    const c=0x5b453d;
    g.rotation.y=rng()*1.3;
    round(g,c,0,.29,0,.35,3.32,.19,9).rotation.z=Math.PI/2;
    round(g,0xb78a60,1.67,.29,0,.26,.028).rotation.z=Math.PI/2;
    for(let k=0;k<8;k++){
      const x=k*.39-1.36;
      stone(g,snow,x,.54,0,.34).scale.set(1,.54,.87);
      if(k%2===0)rod(g,c,[x,.32,0],[x-.4,.65+rng()*.51,k%4?.42:-.42],.073);
    }
  }
  function rime(g,rng){
    const h=3.1+rng()*1.62;
    round(g,0x736465,0,h*.45,0,.142,h*.9,.048);
    for(let k=0;k<14;k++){
      const b=group(g,0,h*(.26+k*.046),0);
      b.rotation.y=k*2.4+rng()*.32;
      const l=1.36-k*.055;
      rod(b,0x887d77,[0,0,0],[l,.96,0],.047);
      for(const s of [-1,1]){
        rod(b,blue,[l*.42,.4,0],[l,1.33,s*.42],.045);
        for(let j=0;j<3;j++){
          const tip=stone(b,j?0xeaf3f7:0xc2d5e0,l*(.61+j*.22),.69+j*.31,s*(.08+j*.16),.26);
          tip.scale.set(.84,1.81,.66);tip.rotation.z=-.49;
        }
      }
    }
  }
  function ancient(p,rng){
    const g=group(p,width/2,0,0);
    round(g,0x48352a,0,5,0,.86,10,.18,12);
    for(let k=0;k<10;k++){
      const root=group(g);root.rotation.y=k*.628;
      rod(root,0x5c4235,[.39,1.66,0],[2.08,.12,.19],.206);
      stone(root,snow,1.78,.24,.15,.57).scale.y=.39;
    }
    for(let j=0;j<8;j++){
      const r=4.72-j*.524,y=1.84+j*1.14;
      for(let k=0;k<11;k++){
        const b=group(g,0,y+.34*rng(),0);
        b.rotation.y=k*.571+j*1.61;
        b.scale.z=.51;
        const l=r*(.8+rng()*.2)*(1-.35*Math.abs(Math.sin(b.rotation.y)));
        rod(b,0x574236,[0,.82,0],[l,.02,0],.092);
        for(let n=0;n<3;n++){
          const x=l*(.36+n*.24),z=(rng()-.5)*.49;
          const leaf=stone(b,n%2?0x254942:0x316057,x,.93-n*.41,z,.7);
          leaf.scale.set(l*.53,.97,l*.57);leaf.rotation.z=-.33;
          const cap=stone(b,snow,x,1.32-n*.41,z,.65);
          cap.scale.set(l*.52,.69,l*.53);cap.rotation.z=-.33;
        }
        if(k%2)round(b,ice[2],l*.91,-.39,0,.009,.67+rng(),.1,5);
      }
    }
    round(g,snow,0,11.06,0,.83,2.52,0,9);
  }
  function spring(g,rng){
    const pool=group(g);
    pool.scale.z=.48;
    for(const [r,y,c] of [[6,.092,0xb2ded7],[5.41,.125,0x6ab8b7],[4.18,.149,0x398d92]]){
      round(pool,c,0,y/2,0,r,y,r,28);
    }
    for(let j=0;j<39;j++){
      const a=j*6.283/39,x=6*Math.cos(a),z=2.78*Math.sin(a),r=.56+rng()*.57;
      stone(g,slate[j%3],x,.21,z,r);
      if(j%3)stone(g,snow,x,.18+r*.82,z,r*.9).scale.y=.37;
    }
    for(const x of [-7.61,7.63])alpinePeaks.fir(g,x,.11,4.41,rng);
    for(let j=0;j<21;j++)stone(g,0xb0ece6,(rng()-.5)*7,.161,(rng()-.5)*2.71,.14).scale.set(1.76,.055,.29);
  }
  function arch(p,rng){
    const g=group(p,width/2,0,0);
    for(const s of [-1,1]){
      for(let k=0;k<6;k++){
        const h=2.48+rng()*2.2;
        round(g,slate[k%3],s*(3.92+rng()*1.35),h/2,(rng()-.5)*2.86,1.24,h,.87,7);
      }
    }
    for(let j=-9;j<=9;j++){
      const a=j*.161,x=Math.sin(a)*4.64,y=1.22+3.36*Math.cos(a);
      const b=group(g,x,y,0);b.rotation.z=-a;
      stone(b,slate[(j+9)%3],0,0,0,1.19).scale.set(.75,1,1.46);
      stone(b,blue,0,.79,0,1.07).scale.set(.78,.58,1.48);
      stone(b,snow,0,1.04,0,1.14).scale.set(.79,.48,1.41);
      if(j%2)round(g,ice[2],x,y-.97,.79,.01,.58+rng()*.92,.17);
    }
  }
  function fissure(p,rng){
    const g=group(p,width*.75,0,3);
    let last;
    for(let j=0;j<=18;j++){
      const x=(j-9)*.58,z=x*.34+Math.sin(j*1.33)*.39;
      const gap=.18+Math.sin(j*Math.PI/18)*1.17;
      const banks=[];
      for(const s of [-1,1]){
        const taper=Math.sin(j*Math.PI/18)**.52;
        const h=.14+taper*(1.94+rng()*1.16);
        const outer=gap+1.12+rng()*.49;
        if(j>0&&j<18){
          const drift=stone(g,snow,x,h+.13,z+s*(gap+.42),.61);
          drift.scale.set(.87,.41,1.18);
          const base=stone(g,j%3?blue:ice[2],x,.34,z+s*(outer+.55),.85);
          base.scale.y=.74;
          if(j%2)stone(g,snow,x,.84,z+s*(outer+.47),.78).scale.y=.38;
          if(j%3===0)round(g,ice[2],x,h*.79,z+s*gap,.01,h*.38,.15,5);
        }
        const side=[[x,.064,z+s*gap*.44],[x,h*.49,z+s*gap*.65],[x,h,z+s*gap],
          [x,h+.19,z+s*(gap+.32)],[x,h*.78,z+s*(outer)],[x,0,z+s*(outer+1.29)]];
        if(last){
          const prev=last[banks.length];
          for(let k=0;k<5;k++)plate(g,[0x155579,ice[j%3],0xb4e9fa,snow,0x9eb7c9][k],[prev[k],side[k],side[k+1],prev[k+1]]);
        }
        banks.push(side);
      }
      if(last)plate(g,0x0f3656,[last[0][0],banks[0][0],banks[1][0],last[1][0]]);
      if(j===0||j===18){
        for(let k=-2;k<=2;k++)stone(g,snow,x,.14,z+.59*k,.68).scale.y=.49;
      }
      last=banks;
    }
  }
  return {rocks,crystals,timber,rime,ancient,spring,arch,fissure};
})();
