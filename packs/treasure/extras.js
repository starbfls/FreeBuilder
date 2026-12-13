const islandExtras=(()=>{
  const oak=0x875531,tar=0x393932,linen=0xf5dfb1,rust=0xb44a32;
  function beam(p,color,a,b,r){
    const from=new THREE.Vector3(...a),to=new THREE.Vector3(...b);
    const mid=from.clone().lerp(to,.5);
    const rod=round(p,color,mid.x,mid.y,mid.z,r,from.distanceTo(to),r,6);
    rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),to.sub(from).normalize());
  }
  function seaArch(p){
    const g=group(p,width/2,0,0),rng=randomSource(33);
    for(const s of [-1,1]){
      for(let j=0;j<7;j++){
        const a=j*2.4,r=j*.31;
        const b=stone(g,j%2?0x81796a:0xa29580,s*(3.92+r*Math.cos(a)),.52,r*Math.sin(a),2.08-j*.21);
        b.scale.y=1.62-j*.12;
      }
    }
    for(let j=0;j<=12;j++){
      const a=j*Math.PI/12,x=3.92*Math.cos(a),y=4.61*Math.sin(a);
      const b=stone(g,[0x948775,0xb6a48a,0x897d6d][j%3],x,y,0,1.3+rng()*.27);
      b.scale.set(1,1.22,1.18);b.rotation.z=a;
      if(j>=3&&j<=9){
        stone(g,j%2?0x657934:0x829742,x,y+1.23,0,1.12).scale.y=.44;
        if(j%2)for(let k=0;k<4;k++)stone(g,0x4e722e,x+.12*Math.sin(k),y+1.19-k*.29,1.04,.24);
      }
    }
  }
  function coral(p,rng){
    const count=5+Math.floor(rng()*6),angle=rng()*Math.PI*2;
    const colors=[0xe4795a,0xeab263,0xbc6678,0xda8877];
    const dominant=Math.floor(rng()*colors.length);
    for(let j=0;j<count;j++){
      const a=angle+j*2.4+rng()*.34,r=Math.sqrt(j)*(.72+rng()*.13);
      const base=group(p,r*Math.cos(a),.04,r*Math.sin(a));
      stone(base,0x67877b,0,0,0,.68).scale.y=.31;
      base.rotation.y=a+rng()*1.3;
      const color=colors[rng()<.5?dominant:Math.floor(rng()*colors.length)];
      base.scale.setScalar(.66+rng()*.49);
      beam(base,color,[0,0,0],[0,.91,0],.103);
      for(const s of [-1,1]){
        beam(base,color,[0,.25,0],[s*.45,.67,0],.086);
        for(const k of [1,2]){
          const x=s*k*.21;
          beam(base,color,[x,.25+Math.abs(x),0],[x,.97+rng()*.37,.12],.069);
        }
      }
    }
  }
  function schooner(p){
    for(let j=-7;j<=7;j++){
      const w=2.24-.036*j*j;
      const h=.63+.006*j*j;
      box(p,0x603824,j*.39,h/2,0,.41,h,w);
      box(p,0xc79962,j*.39,h,0,.4,.084,w);
      for(const s of [-1,1])box(p,tar,j*.39,h-.16,s*w*.5,.41,.13,.06);
    }
    for(const s of [-1,1]){
      const mast=group(p,s*1.14,.68,0);
      mast.scale.setScalar(s<0?1:.83);
      round(mast,tar,0,2.38,0,.085,4.76,.051);
      for(const y of [1.01,2.67]){
        const w=y>2?1.51:2.05;
        box(mast,oak,0,y+1.17,0,w+.34,.09,.09);
        const sail=group(mast,0,y+1.17,0);
        sail.userData.motion='silk';
        for(let k=0;k<8;k++){
          const t=k/7;
          box(sail,k===1?rust:linen,0,-.11-t*1.16,.11+.27*Math.sin(t*Math.PI),w+.18*t,.19,.14);
        }
      }
      for(const side of [-1,1])beam(mast,tar,[0,3.8,0],[.23,0,side*.97],.025);
    }
    for(const s of [-1,1]){
      beam(p,tar,[s*1.14,s<0?5.4:4.6,0],[s*2.83,.77,0],.024);
      for(const z of [-.54,.54])round(p,oak,s*1.72,.79,z,.13,.36,.13,8);
    }
    const pennant=group(p,-1.14,3.48,0);pennant.scale.setScalar(.54);islandModels.flag(pennant);
  }
  function lighthouse(p){
    for(let n=0;n<15;n++){
      const a=n*Math.PI*2/15;
      const rock=stone(p,[0x77776d,0x948a79,0x615e56][n%3],1.92*Math.cos(a),.13,1.92*Math.sin(a),.53+.12*Math.sin(n*4));
      rock.scale.y=.68;
      rock.rotation.y=a;
    }
    round(p,0x776b59,0,.24,0,2.04,.48,1.86,12);
    for(let j=0;j<5;j++){
      const r=1.47-.126*j;
      round(p,j%2?rust:linen,0,1.06+j*1.16,0,r,1.16,r-.126,12);
      if(j)box(p,tar,0,1.06+j*1.16,r-.04,.32,.56,.14);
    }
    box(p,oak,0,1.04,1.42,.77,1.32,.19);
    for(const y of [6.32,7.91])round(p,tar,0,y,0,1.55,.14,undefined,12);
    round(p,0xffcb69,0,7.11,0,.78,1.51);
    for(let j=0;j<12;j++){
      const g=group(p);g.rotation.y=j*Math.PI/6;
      box(g,tar,0,7.19,1.42,.79,.068,.07);
      round(g,tar,0,6.78,1.42,.048,.87);
      if(j%2===0)round(g,tar,0,7.12,.8,.065,1.52);
    }
    round(p,rust,0,8.52,0,1.39,1.12,.1,12);
    stone(p,0xe2a744,0,9.12,0,.16);
  }
  function barrels(p){
    for(const [x,z] of [[-.45,.26],[.46,.26],[0,-.52]]){
      round(p,oak,x,.32,z,.37,.64,.44,10);
      round(p,0xa36a3c,x,.93,z,.44,.58,.37,10);
      for(const y of [.17,.62,1.06])round(p,tar,x,y,z,y===.62?.46:.414,.084,undefined,10);
      round(p,0xc99157,x,1.24,z,.326,.04);
    }
  }
  function camp(p){
    for(let n=0;n<10;n++){
      const a=n*Math.PI/5;
      stone(p,n%2?0x766c62:0xa19481,.91*Math.cos(a),.16,.91*Math.sin(a),.26);
    }
    for(let n=0;n<5;n++){
      const g=group(p);g.rotation.y=n*2.51;
      round(g,oak,0,.28,0,.14,1.57).rotation.x=1.38;
      round(g,n%2?0xffbe47:0xe65a27,.22,.71,0,.31,1.19-n*.09,0,5).rotation.z=.22;
      g.children[g.children.length-1].userData.motion='flame';
    }
  }
  function hammock(p){
    for(const s of [-1,1]){
      beam(p,oak,[s*2.03,0,0],[s*2.42,2.25,0],.12);
      for(const k of [-1,1])beam(p,linen,[s*2.36,1.94,0],[s*1.73,1.39,k*.67],.044);
    }
    for(let n=-8;n<=8;n++){
      const x=n*.206;
      box(p,n%3?linen:0x32877d,x,.62+x*x*.259,0,.279,.087,1.36).rotation.z=Math.atan(.518*x);
    }
  }
  return {seaArch,coral,schooner,lighthouse,barrels,camp,hammock};
})();
