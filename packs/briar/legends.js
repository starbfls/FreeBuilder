const briarLegends=(()=>{
  const bark=0x59402c,oak=0x89603e,gold=0xd6ac57,ivory=0xe6ddc1;
  function branch(p,c,points){
    for(let n=1;n<points.length;n++){
      const a=points[n-1],b=points[n];
      const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),mid=v.clone().lerp(w,.5);
      const m=round(p,c,mid.x,mid.y,mid.z,a[3],v.distanceTo(w)+b[3]*.28,b[3],8);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),w.sub(v).normalize());
      if(n<points.length-1)stone(p,c,b[0],b[1],b[2],b[3]*1.04);
    }
  }
  function elder(p,rng){
    const leaves=[0x67253a,0x852d3b,0x9d3540,0xb14636,0xc35738,0xd16b3a];
    branch(p,0x695b54,[[0,0,0,1.14],[-.21,1.42,0,.85],[.34,2.38,.05,.79],[.18,3.54,0,.62],[-.46,4.89,0,.31]]);
    for(let j=0;j<11;j++){
      const g=group(p);g.rotation.y=j*2.4;
      const r=2.15+rng()*.91;
      branch(g,j%2?0x867367:0x574b47,[[.28,2.26,.19,.38],[.73,1.13,-.24,.39],[1.28,.45,-.08,.32],[r*.78,.24,.31,.16],[r,.04,.14,.026]]);
      if(j%2)stone(g,0x767345,1.18,.48,-.17,.37).scale.y=.51;
    }
    // A hollow trunk, long lateral limbs and hanging lichen distinguish the landmark.
    stone(p,0x30251e,-.05,1.47,.84,.42).scale.set(.79,1.61,.39);
    for(let j=0;j<9;j++){
      const g=group(p);g.rotation.y=j*2.4+.55;
      const r=3.01+rng()*1.14,h=4.83+rng()*1.61;
      const c=j%2?0x77665a:0x534442;
      branch(g,c,[[0,2.59,0,.62],[1.12,3.39,.19,.49],[r*.62,h-.61,-.23,.33],[r*.84,h-.48,.19,.22],[r,h+.35,.24,.079]]);
      branch(g,c,[[r*.62,h-.61,-.23,.25],[r*.68,h+.44,-.68,.16],[r*.55,h+1.29,-.71,.057]]);
      for(let k=0;k<7;k++){
        const a=k*2.4,dx=Math.cos(a)*1.12,z=Math.sin(a)*1.09;
        const leaf=stone(g,leaves[Math.min(5,Math.floor(k*.63)+(j%2))],r+dx,h+.29+k*.095,z,.74+rng()*.34);
        leaf.scale.set(1.15,.57,.99);
      }
      stone(g,0xb64a34,r*.53,h+1.46,0,1.53).scale.y=.66;
      for(let n=0;n<3;n++)round(g,0x817043,r+.65+n*.23,h-.32,-.34,.026,.87+rng(),.09,5);
    }
    stone(p,0xd06a3d,0,7.36,-.22,1.79).scale.y=.59;
  }
  function circle(p,rng){
    const g=group(p,width/2,0,2);
    round(g,0x8a905d,0,.049,0,3.93,.12,3.82,36);
    round(g,0x76804f,0,.11,0,3.53,.1,3.46,36);
    const tones=[0x817d72,0x9a9689,0x6e726e,0xaba08b];
    function slab(parent,x,y,z,w,h,d){
      const shape=new THREE.BoxGeometry(w,h,d,1,2,1),v=shape.attributes.position;
      const offsets=new Map();
      for(let n=0;n<v.count;n++){
        const key=[v.getX(n),v.getY(n),v.getZ(n)].join(',');
        if(!offsets.has(key))offsets.set(key,[(rng()-.5)*.17,(rng()-.5)*.09,(rng()-.5)*.14]);
        const [u,a,b]=offsets.get(key);
        v.setXYZ(n,v.getX(n)+u,v.getY(n)+a,v.getZ(n)+b);
      }
      return mesh(parent,shape,tones[Math.floor(rng()*4)],x,y,z);
    }
    for(let n=0;n<20;n++){
      const s=group(g);s.rotation.y=n*Math.PI/10;
      const h=2.23+rng()*.18;
      if(n!==0&&n!==6&&n!==15)slab(s,0,.15+h/2,3.24,.53,h,.56);
      if(![0,5,6,9,14,15,19].includes(n)){
        const top=group(s);top.rotation.y=Math.PI/20;
        slab(top,0,2.61,3.19,1.07,.42,.71);
        if(n%3===0)stone(top,0x808749,0,2.83,3.2,.35).scale.y=.25;
      }
      if(n%2)slab(s,0,.58,2.28,.29,.88,.34);
      stone(s,0x64733d,.22,.21,3.66,.25);
    }
    for(let n=-2;n<=2;n++){
      const s=group(g);s.rotation.y=Math.PI+n*1.14;
      const h=3.66-Math.abs(n)*.42;
      for(const x of [-.47,.47])slab(s,x,h/2+.16,1.68,.57,h,.65);
      slab(s,0,h+.34,1.68,1.73,.46,.74);
    }
    slab(g,-.16,.33,.13,.98,.31,1.92).rotation.y=.38;
    slab(g,1.37,.32,3.95,1.71,.57,.72).rotation.y=.42;
  }
  function lilies(p,rng){
    const count=7+Math.floor(rng()*8),angle=rng()*6.28;
    const flower=rng()<.5?0xffc7cf:0xfff3d9;
    for(let j=0;j<count;j++){
      const a=angle+j*2.4+rng()*.28,r=Math.sqrt(j)*(.32+rng()*.07);
      const pad=group(p,r*Math.cos(a),.067+j*.002,r*Math.sin(a));
      pad.rotation.y=a;
      round(pad,j%2?0x507c45:0x77994c,0,0,0,.24+rng()*.12,.028);
      if(j===0||rng()<.23){
        pad.scale.setScalar(.85+rng()*.33);
        for(let k=0;k<8;k++){
          const petal=group(pad);petal.rotation.y=k*Math.PI/4;
          stone(petal,flower,.103,.08,0,.112).scale.set(1.2,.53,.49);
        }
        stone(pad,gold,0,.136,0,.079);
      }
    }
  }
  function reeds(p,rng){
    const count=14+Math.floor(rng()*19),height=.76+rng()*.51;
    const angle=rng()*6.28;
    for(let n=0;n<count;n++){
      const a=angle+n*2.4+rng()*.38,r=Math.sqrt(n)*(.15+rng()*.065);
      const g=group(p,r*Math.cos(a),0,r*Math.sin(a));
      g.rotation.y=a;g.rotation.z=rng()*.35;
      const h=(.68+rng()*.68)*height;
      round(g,0x849044,0,h/2,0,.039,h,.019,5);
      if(rng()<.45)round(g,0x804d2b,0,h,0,.062,.27);
      for(const s of [-1,1])round(g,0x618040,s*.104,.4,0,.069,.76,.006,4).rotation.z=-s*.32;
    }
  }
  function swans(parent,rng){
    const p=group(parent),offset=(rng()-.5)*.95;
    p.rotation.y=rng()*Math.PI*2;
    const flock=[[offset,-.54,1],[.37-offset,.53,.9]];
    const young=Math.floor(rng()*3);
    for(let j=0;j<young;j++)flock.push([-1.13,young===1?0:j*.78-.39,.43+rng()*.18]);
    for(const [x,z,base] of flock){
      const size=base*(.94+rng()*.12),a=(rng()-.5)*.78;
      const g=group(p,x,0,z);g.scale.setScalar(size);g.rotation.y=a;
      g.userData.motion='swan';
      const white=base<.7?0xd4cdc0:0xfff9e9;
      stone(g,white,0,.24,0,.39).scale.set(1.56,.66,.83);
      for(const s of [-1,1])stone(g,0xe6e5da,-.14,.36,s*.19,.28).scale.set(1.43,.68,.46);
      branch(g,white,[[.31,.24,0,.127],[.52,.62,0,.084],[.44,.89,0,.081],[.57,1.04,0,.108]]);
      stone(g,white,.61,1.03,0,.147);
      for(const s of [-1,1])stone(g,0x292a29,.686,1.066,.099*s,.033);
      branch(g,0xd9752f,[[.726,1.02,0,.068],[.924,.939,0,.024]]);
    }
  }
  function jetty(p,rng){
    for(let j=0;j<17;j++){
      const z=3.14-j*.34;
      box(p,j%3?0xa16f47:0x875a3a,0,.42,z,j<11?1.49:3.74,.146,.315);
    }
    for(const s of [-1,1])for(const z of [-2.27,-.48,1.14,3.06]){
      const x=s*(z<0?1.74:.67);
      round(p,bark,x,.38,z,.107,.99);
      round(p,0xd2b689,x,.713,z,.124,.091);
    }
    for(let j=0;j<3;j++)box(p,oak,0,.36-j*.12,3.42+j*.23,1.29,.116,.242);
    const c=group(p,-1.15,.5,-1.39);c.scale.setScalar(.54);islandExtras.barrels(c);
    branch(p,bark,[[1.54,.48,-1.74,.062],[1.54,2.19,-1.74,.062],[.89,2.19,-1.74,.052]]);
    lantern(p,1.01,1.88,-1.74);
    for(let j=0;j<3;j++)mesh(p,new THREE.TorusGeometry(.298,.047,5,15),0xd6ae72,.62,.55+j*.077,-1.13).rotation.x=Math.PI/2;
    const boat=group(p,2.01,.04,1.41);boat.scale.setScalar(.71);islandModels.dinghy(boat);
    reeds(group(p,-1.36,0,2.23),rng);
  }
  function sanctuary(p,rng){
    const g=group(p,width/2,0,0);
    for(const s of [-1,1]){
      const wing=group(g,3.88*s,0,0);
      round(wing,0x8b9288,0,.14,0,1.82,.33,1.61,12);
      round(wing,ivory,0,.36,0,1.53,.14,1.49,12);
      for(let j=0;j<5;j++){
        const a=j*Math.PI/4;
        const h=1.49+Math.sin(a)*1.73;
        const x=s*1.13*Math.sin(a),z=1.12*Math.cos(a);
        round(wing,ivory,x,h/2+.43,z,.19,h,.132);
        round(wing,gold,x,h+.41,z,.23,.112);
        stone(wing,0x8cccc3,x,h+.61,z,.184);
      }
      box(g,ivory,2.66*s,.34,0,1.97,.23,1.34);
      lilies(group(g,s*2.79,0,1.63),rng);
    }
    for(let j=0;j<4;j++)round(g,j%2?ivory:0x8eaaa3,0,.16+j*.156,0,2.76-j*.19,.174,2.76-j*.19,16);
    round(g,0x42948e,0,.72,0,1.69,.13,1.69,20);
    for(let n=0;n<8;n++){
      const col=group(g);col.rotation.y=Math.PI/8+n*Math.PI/4;
      round(col,ivory,0,2.36,1.99,.186,3.54,.139);
      for(const y of [.89,3.92])round(col,gold,0,y,1.99,.237,.119);
      const arc=group(col);arc.rotation.y=Math.PI/8;
      for(const s of [-1,1])branch(arc,ivory,[[s*.763,3.56,1.84,.12],[s*.64,4.12,1.84,.129],[0,4.72,1.84,.113]]);
      branch(col,0x497e79,[[0,4.03,1.99,.145],[0,5.17,1.51,.125],[0,5.88,.74,.097],[0,6.13,0,.079]]);
    }
    round(g,gold,0,6.39,0,.166,.72,.012);
    round(g,ivory,0,1.16,0,.513,.87,.274);
    round(g,gold,0,1.65,0,.28,.25,.68);
    mesh(g,new THREE.OctahedronGeometry(.57),0x6ad4cc,0,2.49,0).scale.y=1.36;
    mesh(g,new THREE.TorusGeometry(1.04,.058,6,32),gold,0,2.52,0);
  }
  function rowboat(p){
    // Cross sections from the square stern to the raised bow.
    const hull=[[-1.42,.34,.39],[-.91,.54,.34],[0,.6,.32],[.87,.46,.39],[1.56,.025,.59]];
    for(let j=1;j<hull.length;j++){
      const [x,w,h]=hull[j-1],[u,v,t]=hull[j];
      const section=group(p,(x+u)/2,0,0);
      box(section,bark,0,.072,0,u-x,.1,(w+v)*.8);
      for(const s of [-1,1]){
        const side=group(section,0,(h+t)/2,s*(w+v)/2);
        side.rotation.y=-s*Math.atan2(v-w,u-x);
        side.rotation.z=Math.atan2(t-h,Math.hypot(u-x,v-w));
        const length=Math.hypot(u-x,v-w,t-h)+.035;
        for(let k=0;k<3;k++)
          box(side,k===1?0x99582e:oak,0,-.33+k*.13,s*(k-2)*.045,length,.145,.096);
        box(side,0xd19a5e,0,0,0,length,.074,.115);
      }
    }
    box(p,oak,-1.42,.22,0,.095,.35,.72);
    for(const x of [-.88,.18,.79])box(p,0xbc854e,x,.28,0,.25,.085,x===.18?1.13:.94);
    for(const s of [-1,1]){
      const oar=group(p,-.08,.46,s*.24);
      oar.rotation.y=s*.19;
      box(oar,bark,0,0,0,1.86,.058,.06);
      box(oar,0xc79962,-.91,0,0,.48,.068,.15);
    }
  }
  return {elder,circle,rowboat,swans,lilies,reeds,jetty,sanctuary};
})();
