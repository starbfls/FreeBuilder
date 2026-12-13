const islandModels=(()=>{
  const oak=0x875531,dark=0x523626,rope=0xd4b47b,brass=0xe6a638;
  function flag(p){
    round(p,dark,0,1.98,0,.087,4,.059);
    stone(p,brass,0,4,0,.12);
    const cloth=group(p,0,3.2,0);cloth.userData.motion='flag';
    box(cloth,0x263034,.91,0,0,1.82,1.19,.065);
    for(const s of [-1,1]){
      const face=group(cloth,.91,0,s*.044);
      face.rotation.y=s===1?0:Math.PI;
      stone(face,0xffefcf,0,.17,0,.257).scale.z=.25;
      box(face,0xffefcf,0,-.044,0,.24,.15,.046);
      for(const k of [-1,1]){
        box(face,0xffefcf,0,-.31,0,.89,.059,.046).rotation.z=k*.4;
        box(face,0x25272a,k*.096,.15,.058,.094,.1,.036);
      }
    }
  }
  function chest(p){
    box(p,oak,0,.39,0,1.52,.78,1);
    const lid=group(p,0,.79,-.49);lid.rotation.x=-1.24;
    box(lid,dark,0,0,.5,1.55,.18,1);
    for(const x of [-.56,.56]){
      box(p,brass,x,.4,0,.11,.82,1.04);
      box(lid,brass,x,0,.5,.11,.21,1.02);
    }
    box(p,brass,0,.57,.53,.27,.25,.08);
    for(let n=0;n<28;n++)round(p,n%2?0xffd350:0xe79521,.54*Math.sin(n*2),.82+.084*Math.sin(n)+.05,n<21?.33*Math.cos(n*3):.36,.129,.072);
    for(let n=0;n<11;n++)round(p,brass,Math.sin(n),.046,.82+.35*Math.cos(4*n),.118,.069);
  }
  function cave(p){
    const rng=randomSource(19);
    // Three cells across the face and two behind it.
    for(const side of [-1,1]){
      for(let j=0;j<12;j++){
        const a=j*2.4,r=Math.sqrt(j)*1.02;
        const x=side*(4.96+r*Math.cos(a)),z=-1.36+r*Math.sin(a);
        const rock=stone(p,[0x716a5c,0x928670,0x867969][j%3],x,1.16,z,2.4-j*.081);
        rock.scale.y=1.1+rng()*.93;
        rock.rotation.y=a;
      }
      const hill=stone(p,0x726958,side*3.1,1.9,-5.04,3.5);
      hill.scale.y=1.34;
      stone(p,0x66823c,side*3,5.08,-5,2.78).scale.y=.52;
      islandNature.palm(group(p,side*3.46,5.48,-5),rng);
      islandNature.palm(group(p,side*7.58,0,1.38),rng);
      for(let n=0;n<8;n++){
        const x=side*(3+rng()*4);
        stone(p,n%2?0x426634:0x688636,x,.5,1.56+rng()*.69,.49+rng()*.6);
      }
    }
    const ridge=stone(p,0x837865,0,2.77,-4.52,3.54);
    ridge.scale.set(1.09,1.08,.88);
    stone(p,0x59783b,0,6.12,-4.45,2.38).scale.y=.49;
    stone(p,0x323331,0,1.42,-2.16,3.9).scale.set(1,1.16,.52);
    stone(p,0x171f20,0,1.28,-.38,3.03).scale.set(1,1.2,.23);
    for(let j=0;j<=10;j++){
      const a=j*Math.PI/10,x=3.47*Math.cos(a),y=4.64*Math.sin(a);
      const b=stone(p,j%2?0x908371:0xafa08b,x,y,.39,1.32+rng()*.41);
      b.scale.set(1.02,1.27,1.24);b.rotation.z=a;
      if(j>=2&&j<=8)stone(p,0x587538,x,y+1.24,.47,.86).scale.y=.56;
    }
    for(let n=0;n<16;n++){
      const t=n*2.39;
      const x=Math.cos(t)*3.49,z=-4.57+Math.sin(t)*1.84;
      stone(p,n%2?0x487439:0x779239,x,5.63+.43*Math.cos(t*2),z,.82+rng()*.52).scale.y=.74;
    }
    const loot=group(p,0,.04,1.77);loot.scale.setScalar(1.36);chest(loot);
    flag(group(p,3.41,1.51,1.99));
    for(let j=0;j<8;j++){
      const x=-2.6+rng()*5.2;
      for(let k=0;k<4;k++)stone(p,k%2?0x59712e:0x789040,x,5.92-x*x*.17-k*.28,1.56,.21);
    }
  }
  function platform(p,w,d,h){
    const count=Math.ceil(d/.42);
    for(let n=0;n<count;n++)box(p,n%3?0xaf794a:0x96623d,0,h,(n+.5)*d/count-d/2,w,.17,d/count-.023);
    for(const s of [-1,1])for(const k of [-1,1]){
      const x=s*(w/2-.13),z=k*(d/2-.13);
      round(p,dark,x,h/2+.24,z,.127,h+.5);
      round(p,rope,x,h+.27,z,.14,.12);
    }
  }
  function pier(p){
    for(let j=-1;j<=1;j++)platform(group(p,0,0,2.18*j),2.02,2.17,.49);
    for(let j=0;j<3;j++)box(p,oak,0,.41-j*.14,3.37+j*.33,1.54,.15,.36);
  }
  function hut(p){
    platform(p,4.52,4.13,.37);
    for(let j=-6;j<=6;j++)box(p,j%3?0xad7844:0x966338,j*.29,1.48,-.41,.28,2.08,2.64);
    for(const s of [-1,1]){
      box(p,dark,s*1.77,1.49,.97,.16,2.31,.2);
      box(p,dark,s*1.18,1.68,.96,.78,.85,.11);
      box(p,rope,s*1.18,1.68,1.04,.071,.86,.06);
      box(p,rope,s*1.18,1.68,1.04,.79,.07,.06);
    }
    box(p,0x35615b,0,1.35,.96,1.05,1.84,.12);
    stone(p,brass,.35,1.31,1.05,.081);
    for(let n=0;n<4;n++){
      const roof=round(p,n%2?0xd4a75d:0xc39046,0,2.65+n*.42,-.34,3.46-n*.72,.59,2.48-n*.72,4);
      roof.rotation.y=Math.PI/4;roof.scale.z=.91;
    }
    // Stagger the thatch along the eaves.
    for(let j=0;j<4;j++){
      const side=group(p,0,0,-.34);
      side.rotation.y=j*Math.PI/2;
      for(let n=-11;n<=11;n++){
        const w=.13+.08*Math.sin(n*4+j);
        const fringe=box(side,n%2?0xb87e3a:0xd19a4d,n*.202,2.4+w*.38,2.37,.18,.12,.34+w);
        fringe.rotation.x=.59;
      }
    }
    round(p,oak,0,4.26,-.34,.16,.54);
    for(let n=0;n<2;n++)box(p,oak,0,.29-n*.15,2.19+n*.34,1.54,.16,.37);
  }
  function lookout(p){
    for(const s of [-1,1])for(const k of [-1,1]){
      round(p,dark,s*1.25,2.72,k*1.25,.148,5.44);
      box(p,oak,s*1.25,2.19,0,.12,4.66,.14).rotation.x=.54*k;
      box(p,oak,0,5.31,s*1.25,2.68,.14,.14);
    }
    platform(p,3.28,3.28,4.24);
    for(const s of [-1,1])box(p,oak,s*.49,2.21,1.94,.09,4.58,.1).rotation.x=-.19;
    for(let n=0;n<11;n++)box(p,rope,0,.2+n*.39,2.32-n*.075,1,.086,.093);
    flag(group(p,-1.21,4.22,-1.26));
  }
  function boat(p,wreck){
    const hull=group(p,0,wreck ? .22 : .08,0);
    hull.rotation.z=wreck?-.28:0;
    for(let n=-5;n<=5;n++){
      const w=2.31-n*n*.075;
      box(hull,dark,0,.14,n*.48,w,.28,.49);
      for(const s of [-1,1]){
        const h=.63+n*n*.014;
        if(!wreck||s===1||n<0||n>2)box(hull,n%2?0x965839:oak,s*w*.48,h/2,n*.48,.18,h,.52);
      }
      if(n%3===0)box(hull,rope,0,.48,n*.48,w,.12,.31);
    }
    if(!wreck){hull.scale.setScalar(.67);return}
    for(const s of [-1,1]){
      const stay=round(hull,rope,s*.49,1.98,.23,.028,3.8,.028,5);
      stay.rotation.z=s*.27;
      stay.rotation.x=.24;
    }
    const mast=group(hull,0,.16,-.72);mast.rotation.x=.39;
    round(mast,dark,0,2.32,0,.14,4.72,.078);
    box(mast,oak,0,3.48,0,3.75,.11,.13);
    for(let n=-5;n<=5;n++){
      if(n===3)continue;
      const h=1.61+.28*Math.sin(n*4);
      box(mast,0xe6d4ad,n*.29,3.42-h/2,.12,.295,h,.05);
    }
    const banner=group(mast,0,2.42,0);banner.scale.setScalar(.69);flag(banner);
    const reef=group(p,1.17,0,-.64);reef.scale.setScalar(.79);islandNature.rocks(reef,randomSource(7));
  }
  return {cave,flag,chest,pier,hut,lookout,wreck:p=>boat(p,true),dinghy:p=>boat(p,false)};
})();
