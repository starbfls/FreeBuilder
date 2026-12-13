const briarVillage=(()=>{
  const oak=0x68472e,cream=0xe0cda3,rock=0x968d7a,straw=0xc59852;
  function branch(p,a,b,r,c=oak){
    const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),m=u.clone().lerp(v,.5);
    const stick=round(p,c,m.x,m.y,m.z,r,u.distanceTo(v)+.08,r*.69,7);
    stick.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.sub(u).normalize());
  }
  function tree(p,rng,bare=false){
    for(let n=0;n<9;n++){
      const side=group(p);
      side.rotation.y=2.4*n;
      const d=1.77+rng()*1.04,y=2.77+rng()*1.19;
      branch(side,[0,.56,0],[1.3,.04,0],.26);
      branch(side,[0,.99,0],[d*.44,2.4,0],.32);
      branch(side,[d*.44,2.4,0],[d,y,.17],.19);
      branch(side,[d*.63,2.73,0],[d*.68,y+.34,-.53],.117);
      branch(side,[d,y,.17],[d+.29,y+.66,.28],.084);
      if(!bare){
        const shade=[0x495d34,0x697737,0x586935][n%3];
        stone(side,shade,d,y,.14,1.24).scale.y=.77;
        stone(side,0x819043,d-.27,y+.6,.12,.87).scale.y=.7;
        stone(side,shade,d*.49,y+.76,-.38,1.12);
      }
    }
    round(p,0x503824,0,1.51,0,.65,3,.34,9);
    if(!bare)stone(p,0x75823c,0,4.58,0,1.32);
  }
  function pasture(type,p,rng){
    briarFields.ground(p);
    for(let n=0;n<(type==='heath'?36:10);n++){
      const a=n*2.4,r=type==='heath'?3.19*Math.sqrt(rng()):2.6+rng()*.64;
      const g=group(p,r*Math.cos(a),0,r*Math.sin(a));
      stone(g,0x526539,0,.081,0,.19).scale.y=.65;
      if(type==='heath')for(let j=-1;j<=1;j++)stone(g,j?0x986085:0xc38da7,j*.12,.21+rng()*.18,0,.126);
    }
    if(type==='oakwood'||type==='deadwood'){
      for(let j=0;j<4;j++){
        const a=j*1.57+rng()*.65,g=group(p,1.88*Math.cos(a),0,1.88*Math.sin(a));
        const crown=new THREE.Group();
        tree(crown,rng,type==='deadwood');
        briarStone.batch(crown);
        g.scale.setScalar(.41+rng()*.27);g.add(crown);
      }
    }
  }
  function cottage(p,kind,rng=randomSource(9)){
    const manor=kind==='manor',smith=kind==='smithy',h=manor?4.63:2.24;
    const wall=manor?0x776b66:smith?rock:[cream,0xe5cfac,0xbda381,0xdac69a][Math.floor(rng()*4)];
    const roof=manor?0x292a37:smith?0x734731:[straw,0xb48548,0xb39763,0x936b39][Math.floor(rng()*4)];
    if(kind==='farm'){
      const side=rng()<.5?-1:1;
      p.scale.set(.87+rng()*.19,.87+rng()*.21,.92+rng()*.12);
      if(rng()<.67)flowerBox(p,side*1.19,.76,1.24,.92);
      if(rng()<.52)box(p,oak,0,2.12,1.45,1.84,.151,1.03).rotation.x=.29;
      else for(let j=0;j<3;j++)stone(p,rock,0,.056,1.43+j*.55,.451).scale.set(1.34,.16,.71);
    }
    box(p,wall,0,h/2,-.43,4.04,h,2.87);
    for(const s of [-1,1]){
      const slope=group(p,0,h+.66,-.43+s*.8);
      slope.rotation.x=s*.73;
      box(slope,roof,0,0,0,4.61,.3,2.55);
      for(let j=-9;j<=9;j++)box(slope,manor?0x393640:smith?0x8c5037:0xd9ae62,j*.234,.149,0,.084,.06,2.48+(j%3)*.07);
      const end=group(p,2*s,h,-.43);end.rotation.y=s*Math.PI/2;
      for(let n=0;n<10;n++)box(end,wall,0,.07+n*.137,0,2.93-n*.29,.16,.12);
      for(let n=0;n<6;n++)box(p,n%2?rock:0x807667,s*1.99,.23,n*.48-1.6,.19,.46,.44);
      box(p,oak,s*1.88,h*.51,1.03,.15,h,.16);
      if(manor){
        for(const y of [.82,2.85])briarStone.windowAt(p,s*1.14,y,1.02,.58,1.37);
        const t=group(p,s*1.86,0,.72);
        round(t,wall,0,2.77,0,.59,5.54);
        round(t,roof,0,6.53,0,.78,2.27,.035);
      }else{
        box(p,oak,s*1.19,1.27,1.03,.86,.92,.16);
        box(p,smith?0xeb8939:0x354549,s*1.19,1.27,1.13,.68,.76,.06);
        box(p,cream,s*1.19,1.27,1.18,.056,.78,.05);
        flowerBox(p,s*1.19,.79,1.29,.89);
      }
    }
    box(p,oak,0,h+1.54,-.43,4.78,.21,.23);
    box(p,rock,1.36,h+.92,-.86,.59,2.39,.53);
    box(p,0x695a4d,1.36,h+2.18,-.86,.74,.19,.7);
    box(p,oak,0,.94,1.04,1.1,1.89,.16);
    for(let n=-2;n<=2;n++)box(p,manor?0x6d2434:0x3e625a,n*.18,.88,1.16,.169,1.72,.09);
    stone(p,0xd39847,.32,.83,1.24,.076);
    box(p,rock,0,.085,1.43,1.21,.17,.46);
    if(manor)briarStone.banner(p,0,3.54,1.24);
    else for(let j=0;j<6;j++)round(p,oak,-2.36,.18+.29*Math.floor(j/2),-.53+j%2*.31,.156,1.32).rotation.x=Math.PI/2;
    if(smith){
      round(p,0x463b32,1.46,.36,2.14,.36,.72);
      box(p,0x313538,1.46,.85,2.14,1,.28,.46);
    }
  }
  function mill(p){
    round(p,cream,0,2.36,0,1.72,4.72,1.13,12);
    for(let j=0;j<4;j++)round(p,rock,0,.12+j*.23,0,1.79-j*.032,.21,1.75-j*.032,12);
    round(p,0x59402f,0,5.42,0,1.61,1.83,.08,12);
    briarStone.arch(p,0,.04,1.66,1.03,1.81,oak);
    round(p,oak,0,3.94,1.54,.18,1.67).rotation.x=Math.PI/2;
    const rotor=group(p,0,3.94,2.21);rotor.rotation.z=.67;rotor.userData.motion='mill';
    for(let n=0;n<4;n++){
      const wing=group(rotor);wing.rotation.z=n*Math.PI/2;
      box(wing,oak,0,1.63,0,.117,3.37,.13);
      box(wing,0xf5dfaa,.38,2,-.025,.69,2.53,.06);
      for(let j=0;j<=5;j++)box(wing,oak,.36,.76+j*.5,.05,.79,.055,.06);
      box(wing,oak,.72,2,.05,.055,2.59,.07);
    }
    stone(rotor,0x453531,0,0,.14,.29);
  }
  function cross(p){
    box(p,rock,0,1.13,0,.36,2.26,.32);
    box(p,rock,0,1.63,0,1.56,.31,.32);
    mesh(p,new THREE.TorusGeometry(.51,.119,6,16),rock,0,1.63,0);
    stone(p,0xd1bb93,0,1.63,.18,.18);
    box(p,rock,0,.17,0,.81,.34,.72);
  }
  function abbey(p){
    const g=group(p,5.18,0,3);
    const rng=randomSource(6);
    function arcade(parent,x,h,w){
      const a=group(parent,x,0,0);
      for(const s of [-1,1]){
        box(a,rock,s*w,h*.5,0,.58,h,.66);
        for(const y of [.28,h-.07])box(a,0xc0ad8e,s*w,y,0,.81,.31,.84);
        for(let j=0;j<8;j++){
          const t=(j+.5)/8;
          const b=box(a,j%2?rock:0xb8ab94,s*w*(1-t*t),h+w*1.43*t,0,.54,w*.32,.64);
          b.rotation.z=s*Math.atan(t*1.39);
        }
      }
    }
    const rear=group(g,0,0,-4.13);
    arcade(rear,0,3.44,2.42);
    for(const x of [-1.19,1.19])arcade(rear,x,2.82,1.16);
    mesh(rear,new THREE.TorusGeometry(.79,.14,6,16),rock,0,5.46,0);
    for(const s of [-1,1]){
      const row=group(g,s*3.47,0,-1.96);row.rotation.y=-Math.PI/2;
      arcade(row,0,2.42,1.76);
      if(s>0)arcade(row,3.52,2.42,1.76);
      for(let j=0;j<17;j++){
        const z=rng()*7.65-3.7;
        stone(g,j%2?rock:0x6a7641,s*(3.46+rng()),.19,z,.26+rng()*.44);
      }
      for(let j=0;j<17;j++)stone(rear,j%2?0x536433:0x74843f,s*(2.16+rng()*.56),1+j*.21,.38,.31);
    }
    cross(group(g,-1.66,0,3.14));
  }
  return {tree,pasture,cottage,mill,abbey,cross};
})();
