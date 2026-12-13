const suLandmarks=(()=>{
  const {rod,plate,wood,ink,ash,chalk,cedar,hall,wall}=suCraft;
  const {tree,rock,bamboo}=suNature;
  function tea(p){
    hall(p,2.72,2.26,true);
    round(p,wood,0,.62,0,.18,.72);
    round(p,cedar,0,.99,0,.63,.1);
    round(p,0x668776,0,1.14,0,.15,.23,.09);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      round(p,chalk,.4*Math.cos(a),1.1,.4*Math.sin(a),.067,.12,.083);
      round(p,wood,.96*Math.cos(a),.48,.96*Math.sin(a),.21,.45);
    }
    for(let j=0;j<3;j++)box(p,ash,0,.22-j*.08,1.48+j*.31,1.62,.105,.32);
  }
  function pavilion(p){
    round(p,ash,0,.115,0,1.66,.23,1.66,6);
    const point=(k,r,y)=>[Math.sin(k*step)*r,y,Math.cos(k*step)*r];
    for(let k=0;k<6;k++){
      const [x,,z]=point(k,1.37,0);
      round(p,wood,x,1.39,z,.093,2.38);
      round(p,ash,x,.38,z,.155,.31);
      for(const y of [2.26,2.48])rod(p,wood,point(k,1.37,y),point(k+1,1.37,y),.094);
      if(k!==0&&k!==5){
        for(const y of [.48,.87])rod(p,cedar,point(k,1.37,y),point(k+1,1.37,y),.049);
        for(let i=1;i<6;i++)round(p,wood,...point(k+i/6,1.22,.68),.028,.45);
      }
      const at=(i,t)=>{
        const u=i/8,r=2.1*t,y=2.54+1.63*(1-t)**2+.36*t*t*(2*u-1)**4;
        const a=point(k,r,y),b=point(k+1,r,y);
        return a.map((v,j)=>v+(b[j]-v)*u);
      };
      for(let i=0;i<8;i++){
        for(let j=0;j<5;j++){
          const a=j/5,b=(j+1)/5;
          plate(p,ink,[at(i,a),at(i+1,a),at(i+1,b),at(i,b)]);
          rod(p,suCraft.tileGrey,at(i,a),at(i,b),i?.026:.074);
        }
        rod(p,ink,at(i,1),at(i+1,1),.072);
      }
    }
    round(p,ink,0,4.22,0,.16,.47,.06);
    round(p,suCraft.amber,0,4.48,0,.09,.16,.058);
    round(p,ash,0,.63,0,.19,.83);
    round(p,chalk,0,1,0,.58,.1);
  }
  function balustrade(p,length){
    const count=Math.ceil(length/.83);
    for(const y of [.12,.55])box(p,wood,0,y,0,length,.074,.083);
    for(let i=0;i<=count;i++){
      const x=length*(i/count-.5);
      box(p,cedar,x,.32,0,.076,.64,.078);
      if(i<count){
        const g=group(p,x+length/count/2,.335,0);
        for(const s of [-1,1]){
          box(g,wood,s*.18,0,0,.047,.29,.052);
          box(g,wood,0,s*.119,0,.39,.043,.05);
        }
      }
    }
  }
  function gardenTrim(p,main,isle,rng){
    // Broken bands of reflected colour immediately under the eaves.
    for(let i=0;i<42;i++){
      const x=-3.75+rng()*1.34,z=rng()*3.92-1.96;
      box(p,i%3?0x417671:0x64918a,x,.171,z,.12+rng()*.49,.005,.033+rng()*.053);
    }
    for(let i=0;i<36;i++){
      const a=i*2.4,r=2.14+rng()*.34;
      const x=4.87+r*Math.cos(a),z=.39+r*Math.sin(a);
      if(z>1.82&&x<5.6)continue;
      const tuft=group(p,x,.41,z);
      for(let j=0;j<5;j++){
        const g=group(tuft);g.rotation.y=j*1.25;
        stone(g,j%2?0xa9ad4b:0x70863c,.11,.14,0,.24).scale.set(.38,1.43,.34);
        g.rotation.z=-.41-rng()*.67;
      }
    }
    const deck=group(main,0,.26,1.76);
    box(deck,ash,0,-.093,0,5.75,.18,.88);
    balustrade(group(deck,0,0,.42),5.66);
    for(let i=-3;i<=3;i++){
      box(deck,0x817767,i*.88,-.29,.21,.17,.57,.17);
      box(deck,cedar,i*.84,1.81,-.31,.33,.13,.34);
    }
    const back=group(p,-.84,.02,-5.56);
    back.scale.y=1.69;
    for(let i=-1;i<=1;i++)wall(group(back,i*3.93,0,0),3.93);
    const side=group(p,-7.95,0,1.91);
    side.rotation.y=Math.PI/2;wall(side,4.22);
    const tail=group(p,-6.59,0,4.19);
    tail.rotation.y=-.16;wall(tail,2.67);
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16;
      const x=2.12*Math.cos(a),z=2.12*Math.sin(a);
      stone(isle,i%3?0x948e7e:0x747c47,x,.36,z,.36+rng()*.29).scale.y=.89;
    }
    for(let i=0;i<90;i++){
      const a=i*2.4,r=.51+rng()*.68;
      const x=(5.96+.49*Math.cos(a*3))*Math.cos(a),z=(3.61+.36*Math.sin(4*a))*Math.sin(a);
      if(x< -4.11||x>3||Math.abs(x+2.7)<.68&&z>0)continue;
      stone(p,i%2?0x727d46:0x9b9587,x,.28,z,.34*r);
      for(let j=0;j<5;j++){
        const b=a+j*1.35;
        const leaf=group(p,x,.38,z);leaf.rotation.y=b;
        stone(leaf,j%2?0x738b39:0xa9a94f,.13,.12,0,.21).scale.set(.54,1.27,.31);
        leaf.rotation.z=-rng()*.95;
      }
    }
    for(let i=0;i<58;i++){
      const a=i*2.4,r=.75+rng()*1.34;
      box(p,i%2?0xc55326:0xdd882d,-.58+r*Math.cos(a),.067,4.45+r*.62*Math.sin(a),.104,.022,.066).rotation.y=a;
    }
  }
  function garden(parent,rng){
    const p=group(parent,width/4,0,3);
    const edge=(a,k=1)=>[k*(5.68+.46*Math.cos(a*3))*Math.cos(a),.16,k*(3.46+.33*Math.sin(4*a))*Math.sin(a)];
    for(let i=0;i<56;i++){
      const a=i*Math.PI/28,b=(i+1)*Math.PI/28;
      const pos=edge(a);
      plate(p,0x477f79,[[0,.16,0],pos,edge(b),[0,.16,0]]);
      const rim=stone(p,i%4?0x969184:0x758047,pos[0],.18,pos[2],.44+rng()*.33);
      rim.scale.y=.42+rng()*.55;
      if(i%3===0)box(p,0x82a59a,pos[0]*.68,.176,pos[2]*.74,.22+rng()*.48,.01,.043);
      if(i%11<3)round(p,0x678546,pos[0]*.81,.19,pos[2]*.81,.24,.05);
    }
    const main=group(p,-6.04,.17,-.41);main.rotation.y=Math.PI/2;
    hall(main,5.25,2.74);
    for(let i=0;i<4;i++){
      const g=group(p,-4.47+i*2.83,.08,-4.54+(i%2)*.49);
      g.rotation.y=i%2?.17:-.17;
      g.scale.y=i%2?.88:.94;hall(g,2.81,1.07,true);
      for(const y of [.49,.97])box(g,wood,0,y,.54,2.86,.068,.071);
      for(let j=-4;j<=4;j++)box(g,cedar,j*.29,.73,.54,.049,.52,.06);
      balustrade(group(g,0,.35,.55),2.79);
      if(i%2)suCraft.lantern(g,1,1.72,.59);
    }
    const isle=group(p,4.87,0,.39);
    round(isle,0x807d6a,0,.28,0,2.37,.59,2.06,9);
    round(isle,0x899450,0,.61,0,2.08,.12,2,9);
    pavilion(group(isle,0,.64,0));
    gardenTrim(p,main,isle,rng);
    suGardens.courts(p,randomSource(12));
    for(let i=0;i<8;i++){
      const t=i/7;
      const x=-2.59-2.81*t,z=3.97-2.05*t+.34*Math.sin(t*Math.PI);
      box(p,i%2?ash:chalk,x,.122,z,.54,.19,.74).rotation.y=-t*.8;
    }
    for(const [x,z] of [[-3.1,-1.23],[-1.28,1.66],[2.65,-1.32]]){
      const pads=group(p,x,.123,z);pads.scale.setScalar(.68);
      briarLegends.lilies(pads,rng);
    }
    const pine=group(isle,-1.62,.57,-.82);
    pine.scale.set(.83,1.18,.79);
    tree(pine,'suPine',rng);
    const path=[[4.87,2.3],[3.25,2.3],[3.25,3.18],[1.68,3.18],[1.68,4.5]];
    for(let j=1;j<path.length;j++){
      const [x,z]=path[j-1],[u,v]=path[j];
      box(p,ash,(x+u)/2,.59,(z+v)/2,Math.abs(u-x)+.65,.18,Math.abs(v-z)+.65);
      box(p,0x787263,x,.3,z,.29,.6,.29);
    }
    for(let j=0;j<3;j++)box(p,ash,1.68,.48-j*.16,4.93+j*.26,.91,.16,.29);
    wall(group(p,-2.61,0,4.41),5.41,true);
    const flank=group(p,7.45,0,-1.86);flank.rotation.y=Math.PI/2;wall(flank,4.35);
    const crag=group(p,-.22,0,4.96);
    crag.scale.set(.73,1.14,.69);crag.rotation.y=.58;
    rock(crag);
    const maple=group(p,.77,0,4.16);
    maple.scale.set(.79,.86,.75);tree(maple,'suMaple',rng);
    const shrub=group(p,-6.85,0,3.37);
    shrub.scale.setScalar(.68);tree(shrub,'suMulberry',rng);
    const goldTree=group(p,-7.3,0,-4.07);
    goldTree.scale.y=1.23;tree(goldTree,'suGinkgo',rng);
    bamboo(group(p,-2.61,0,-5.89),rng);
    bamboo(group(p,5.12,0,-3.67),rng);
  }
  function tower(p,rng){
    for(let i=0;i<14;i++){
      const a=i*Math.PI/7;
      if(Math.sin(a)>.85)continue;
      stone(p,i%3?0x898273:0x79854c,2*Math.cos(a),.32,2*Math.sin(a),.58+rng()*.56);
    }
    round(p,0x847968,0,.48,0,2.48,.96,2,8);
    for(let j=0;j<7;j++)box(p,ash,0,.91-j*.132,1.55+j*.28,1.54,.21,.31);
    const g=group(p,0,.96,0);g.rotation.z=-.048;
    for(let j=0;j<7;j++){
      const tier=group(g,0,j*1.52,0),r=1.69-j*.108;
      round(tier,j%2?0xa28566:0xb19777,0,.72,0,r,1.46,r-.04,8).rotation.y=Math.PI/8;
      for(let k=0;k<8;k++){
        const side=group(tier);side.rotation.y=k*Math.PI/4;
        const z=r*.924;
        briarStone.arch(side,0,.055,z,.58,.98,0x443933,.055);
        for(const s of [-1,1])round(side,0xc0a37c,s*r*.355,.69,z,.078,1.32);
        for(let n=-2;n<=2;n++)box(side,0x846b51,n*r*.14,1.21,z+.04,.099,.16,.17);
        for(let n=0;n<3;n++)box(side,0x92755a,(n%2?1:-1)*r*.24,.34+n*.28,z+.009,.148,.064,.035);
      }
      for(let k=0;k<3;k++)round(tier,[0x947553,0xc4a680,0x726454][k],0,1.31+k*.089,0,r+.12+k*.075,.105,r+.16+k*.075,8).rotation.y=Math.PI/8;
    }
    round(g,0x766957,0,10.76,0,1.16,.27,.68,8);
    tree(group(p,-1.91,.54,1.17),'suGinkgo',rng);
  }
  function bridge(p){
    const end=width*1.5,radius=3.72,half=1.29;
    const top=x=>.09+4.99*Math.min(1,Math.max(0,(8.03-Math.abs(x))/7));
    const arch=x=>Math.abs(x)>radius?0:Math.sqrt(radius**2-x*x)+.31;
    const segments=32;
    for(let i=-segments;i<segments;i++){
      const x=end*i/segments,u=end*(i+1)/segments,y=top((x+u)/2);
      const a=arch(x),b=arch(u);
      box(p,i%2?0xc6bda8:0xd3cbb9,(x+u)/2,y-.13,0,u-x,.26,half*2);
      for(const s of [-1,1]){
        const z=s*half;
        plate(p,i%4?0xaaa597:0xb6b0a1,[[x,a,z],[x,y,z],[u,y,z],[u,b,z]]);
        if(Math.abs(x)>8.15&&Math.abs(u)>8.15)continue;
        const h=top(x),k=top(u);
        plate(p,0xd4cdbc,[[x,h-.13,z],[x,h+.72,z],[u,k+.72,z],[u,k-.13,z]]);
        for(const offset of [0,.71])rod(p,chalk,[x,h+offset,z],[u,k+offset,z],.086);
        if(i%4===0){
          box(p,ash,x,h+.34,z,.22,1.07,.26);
          box(p,chalk,x,h+.89,z,.31,.14,.32);
          round(p,0xc0b89f,x,h+1.04,z,.127,.21,.091);
        }
      }
      if(a>.31||b>.31)plate(p,0x766f64,[[x,a,-half],[u,b,-half],[u,b,half],[x,a,half]]);
    }
    for(const s of [-1,1]){
      const z=s*(half+.034);
      for(let j=0;j<29;j++){
        const at=(i,r)=>[r*Math.cos(i*Math.PI/29),.31+r*Math.sin(i*Math.PI/29),z];
        plate(p,j%3?0xd4cbb6:0xbdb6a8,[at(j,radius-.07),at(j+1,radius-.07),at(j+1,radius+.39),at(j,radius+.39)]);
        rod(p,ash,at(j,radius-.07),at(j+1,radius-.07),.077);
        rod(p,chalk,at(j,radius+.39),at(j+1,radius+.39),.057);
      }
      for(const k of [-1,1]){
        box(p,ash,k*5.89,.23,z,4.2,.46,.39);
        box(p,chalk,k*5.89,.48,z,4.26,.105,.48);
        box(p,ash,k*4.08,.56,z,.51,1.12,.51);
      }
    }
  }
  return {garden,tea,tower,bridge,pavilion};
})();
