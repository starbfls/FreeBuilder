const briarTravel=(()=>{
  const slate=0x35485a,stonework=0xa79b83,trim=0xd7c8aa,oak=0x684329;
  const red=0x902d3a,brass=0xc89b48,black=0x27272c,steel=0x9ca9b0;
  function station(p){
    londonTransport.route(p,true);
    const g=group(p,0,0,-1.21);
    box(g,stonework,0,.16,-.76,4.76,.32,1.58);
    for(let n=-6;n<=6;n++)box(g,trim,n*.36,.34,0,.35,.09,.26);
    box(g,stonework,0,1.29,-1.02,3.54,1.98,1.23);
    for(const s of [-1,1]){
      briarStone.windowAt(g,s*1.14,.91,-.39,.51,.85);
      for(let j=0;j<6;j++)box(g,trim,s*1.69,.55+j*.31,-.39,j%2?.28:.19,.28,.18);
      const roof=group(g,0,2.65,-1.02+s*.38);
      roof.rotation.x=s*.81;
      box(roof,slate,0,0,0,3.92,.17,1.26);
      for(let n=-2;n<=2;n++)box(roof,0x293848,0,.085,n*.25,3.92,.058,.044);
      for(let j=0;j<8;j++)box(g,stonework,s*1.74,2.29+j*.093,-1.02,.09,.1,1.38-j*.17);
      box(g,oak,s*1.55,1.1,-.12,.09,1.64,.09);
    }
    briarStone.arch(g,0,.36,-.38,.95,1.64,oak);
    for(let j=-2;j<=2;j++)box(g,0x385752,j*.151,1.02,-.27,.14,1.3,.069);
    box(g,slate,0,2.03,-.15,3.52,.109,.74).rotation.x=.18;
    const bell=group(g,0,2.53,-.89);
    box(bell,stonework,0,.57,0,1.01,1.46,1.05);
    box(bell,trim,0,1.28,0,1.19,.14,1.19);
    round(bell,slate,0,1.9,0,.99,1.18,.032,4).rotation.y=Math.PI/4;
    round(bell,brass,0,2.67,0,.037,.63);
    box(bell,red,.29,2.83,0,.61,.29,.052);
    for(let j=0;j<4;j++){
      const side=group(bell);side.rotation.y=j*Math.PI/2;
      for(const [z,r,color] of [[.55,.409,black],[.59,.345,0xffe6a1]])
        round(side,color,0,.72,z,r,.067,r,16).rotation.x=Math.PI/2;
      box(side,black,0,.83,.64,.04,.25,.034);
      box(side,black,.086,.68,.64,.21,.048,.036).rotation.z=-.49;
    }
    const sign=group(g,-1.06,1.72,.071);sign.scale.setScalar(.32);briarStone.banner(sign,0,0,0);
    lantern(g,1.52,1.64,.056);
  }
  function limb(p,c,a,b,r,t=r){
    const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),m=u.clone().lerp(v,.5);
    const part=round(p,c,m.x,m.y,m.z,r,u.distanceTo(v)+.028,t,8);
    part.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.sub(u).normalize());
  }
  function horse(p,coat){
    stone(p,coat,0,1.19,0,.54).scale.set(1.63,.88,.71);
    for(const s of [-1,1]){
      stone(p,coat,s*.53,1.21,0,.433).scale.y=1.09;
      for(const k of [-1,1]){
        const x=s*.55,z=k*.205,step=k*s*.176;
        const knee=x+step+(s<0?-.134:.045);
        limb(p,coat,[x,1.21,z],[knee,.56,z],.169,.091);
        limb(p,coat,[knee,.56,z],[x+step*1.6,.127,z],.092,.062);
        round(p,black,x+step*1.6,.084,z,.106,.157,.082);
      }
    }
    const body=p,neck=group(body,.55,1.28,0);
    neck.userData.motion='horseHead';
    p=group(neck,-.55,-1.28,0);
    limb(p,coat,[.55,1.28,0],[.96,2.05,0],.37,.196);
    limb(p,black,[.31,1.53,0],[.88,2.24,0],.14,.095);
    stone(p,coat,1.06,2.04,0,.285);
    limb(p,coat,[1.09,2.06,0],[1.45,1.81,0],.23,.152);
    stone(p,0x44332c,1.45,1.81,0,.15);
    for(const s of [-1,1]){
      round(p,coat,.994,2.35,s*.119,.081,.235,.008).rotation.z=-.22;
      stone(p,black,1.16,2.11,s*.219,.046);
      limb(p,oak,[.94,2.2,s*.189],[1.39,1.79,s*.166],.035);
      limb(p,oak,[1.39,1.79,s*.166],[.22,1.92,s*.29],.023);
      stone(p,brass,1.34,1.839,s*.19,.057);
    }
    p=body;
    const tail=group(p,-.76,1.46,0);tail.userData.motion='tail';
    limb(tail,black,[0,0,0],[-.33,-.38,0],.099,.158);
    limb(tail,black,[-.33,-.38,0],[-.45,-1.07,0],.15,.084);
    box(p,oak,0,1.28,0,.146,.78,.785);
  }
  function wagon(p){
    horse(group(p,1.47,0,0),0x935633);
    const bed=group(p,-1.31,0,0);
    box(bed,oak,0,.73,0,2.55,.19,1.44);
    for(const s of [-1,1]){
      box(bed,oak,2.08,.88,s*.444,2.19,.101,.091);
      for(let j=0;j<3;j++)box(bed,j%2?0xa16839:0x935932,0,.905+j*.175,s*.675,2.46,.159,.103);
      for(const k of [-1,1]){
        box(bed,oak,k*1.12,1.05,s*.69,.103,.75,.154);
        const w=group(bed,k*.84,.51,s*.817);
        mesh(w,new THREE.TorusGeometry(.466,.059,6,20),0x402e23,0,0,0);
        for(let j=0;j<5;j++)box(w,oak,0,0,0,.065,.91,.065).rotation.z=j*Math.PI/5;
        round(w,brass,0,0,0,.112,.186).rotation.x=Math.PI/2;
      }
    }
    for(let j=0;j<12;j++){
      const a=Math.PI*(j+.5)/12;
      const strip=group(bed,0,1.32+.764*Math.sin(a),.764*Math.cos(a));
      strip.rotation.x=-a;
      box(strip,0xead8ae,-.21,0,0,2.06,.213,.069);
      for(const x of [-1.22,-.52,.12,.79])box(strip,oak,x,0,.046,.054,.217,.049);
    }
    box(bed,oak,-1.21,1.11,0,.12,.61,1.39);
    box(bed,red,1.04,1.12,0,.4,.18,1.31);
    lantern(bed,1.17,1.33,.79);
  }
  function rider(p){
    horse(p,0x584039);
    box(p,red,-.14,1.47,0,.97,.45,.84);
    box(p,oak,-.09,1.69,0,.78,.18,.72);
    round(p,slate,-.09,2.106,0,.299,.827,.4);
    round(p,brass,-.09,1.926,0,.331,.089);
    for(const s of [-1,1]){
      const z=s*.41;
      limb(p,slate,[-.14,1.82,z*.6],[.26,1.44,z],.171,.133);
      limb(p,0x352a26,[.26,1.44,z],[.12,.98,z],.121,.089);
      box(p,black,.213,.955,z,.306,.156,.186);
      stone(p,steel,-.06,2.39,z*.84,.211);
      limb(p,steel,[-.06,2.38,z*.89],[.106,2.079,z],.13,.098);
      limb(p,steel,[.106,2.079,z],[.39,2.02,z*.55],.107,.081);
      stone(p,oak,.398,2.02,z*.55,.099);
    }
    const cape=group(p,-.61,2.04,0);cape.rotation.z=-.71;
    round(cape,red,0,0,0,.56,1.34,.324,8).scale.x=.23;
    box(cape,brass,-.116,0,0,.045,.66,.07);
    box(cape,brass,-.116,.11,0,.05,.083,.46);
    round(p,steel,-.039,2.795,0,.247,.537,.273,10);
    stone(p,steel,-.039,3.023,0,.282).scale.y=.58;
    round(p,black,-.039,2.858,0,.277,.074,.277,10);
    box(p,brass,.222,2.795,0,.059,.39,.052);
    for(let j=0;j<7;j++)stone(p,red,-.068-j*.076,3.19+.166*Math.sin(j*.68),0,.113-j*.007);
  }
  return {station,wagon,rider};
})();
