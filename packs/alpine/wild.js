const alpineWild=(()=>{
  const {rod,iron,snow}=frost;
  function deer(g,stag){
    const c=stag?0x865030:0xa16a43;
    stone(g,c,0,1.04,0,.52).scale.set(1.59,.89,.73);
    stone(g,0xe8cda4,-.61,1.13,0,.208);
    for(const s of [-1,1]){
      for(const x of [-.47,.47]){
        const a=[x,.86,s*.17],b=[x-.067,.48,s*.18],d=[x+.042,.069,s*.18];
        rod(g,c,a,b,.078);rod(g,0x563925,b,d,.05);
        box(g,iron,d[0],.073,d[2],.171,.14,.123);
      }
    }
    const head=group(g,.47,1.2,0);
    head.userData.motion=stag?'horseHead':'graze';
    rod(head,c,[0,0,0],[.31,.61,0],.16);
    stone(head,c,.39,.68,0,.305).scale.set(1.29,.94,.77);
    stone(head,0xecd3b4,.676,.561,0,.184);
    stone(head,iron,.805,.59,0,.093);
    for(const s of [-1,1]){
      stone(head,iron,.56,.744,s*.165,.048);
      stone(head,c,.26,.868,s*.21,.119).scale.y=1.62;
      if(stag){
        for(let k=0;k<3;k++){
          const a=[.29-k*.144,.85+k*.217,s*(.092+.127*k)];
          rod(head,0xc19660,a,[a[0]-.144,a[1]+.217,a[2]+s*.127],.039);
          rod(head,0xc19660,a,[a[0]+.117,a[1]+.303,a[2]+s*.076],.029);
        }
      }
    }
  }
  function herd(g,rng){
    for(let n=0;n<2;n++){
      const d=group(g,n?.58:-.58,0,n?.81:-.74);
      d.rotation.y=rng()*.78-.2;d.scale.setScalar((n?.69:.92)+rng()*.094);
      deer(d,!n);
    }
    for(let j=0;j<7;j++)stone(g,0x9caebe,-2+j*.28,.015,-.58+j%2*.29,.09).scale.set(1.45,.19,.77);
  }
  function hare(g,rng){
    for(let n=0;n<2;n++){
      const body=group(g,n?.46:-.46,0,n?.54:-.54);
      body.rotation.y=rng()*3;
      stone(body,0xe1dcd3,0,.268,0,.33).scale.x=1.41;
      stone(body,snow,-.41,.33,0,.147);
      const head=group(body,.29,.49,0);head.userData.motion='horseHead';
      stone(head,snow,0,0,0,.225);
      for(const s of [-1,1]){
        stone(head,iron,.132,.066,s*.141,.039);
        const ear=stone(head,0xd4c5bd,-.061,.289,s*.098,.078);
        ear.scale.y=3.1;ear.rotation.z=.27;
      }
    }
  }
  function sleigh(g){
    const red=0x9e252c,gold=0xd6a248;
    const animal=group(g,1.69,.041,0);animal.scale.setScalar(.87);
    deer(animal,true);
    const body=group(g,-1.23,.09,0);
    box(body,red,0,.55,0,2.77,.19,1.34);
    box(body,red,-1.31,1.02,0,.19,1.03,1.38).rotation.z=.21;
    for(const s of [-1,1]){
      const z=s*.618;
      box(body,0x623221,-.08,.129,z,3.19,.137,.113);
      for(const x of [-1,1])rod(body,gold,[x,.16,z],[x*.85,.57,z],.069);
      box(body,red,0,.81,z,2.72,.49,.136);
      box(body,gold,0,1.07,z,2.75,.056,.16);
      for(let j=0;j<8;j++){
        const point=k=>[1.49+.42*Math.sin(k*.36),.55-.42*Math.cos(k*.36),z];
        rod(body,gold,point(j),point(j+1),.061);
      }
      rod(g,0x613a28,[.06,1.06,z],[2.04,1.18,s*.24],.032);
      stone(g,red,2.02,1.18,s*.24,.109);
      for(let j=-2;j<=2;j++)stone(body,gold,j*.48,.86,z*1.12,.071);
    }
    for(let j=-1;j<=1;j++){
      box(body,j?0x29604a:red,-.76,1.13,.37*j,.61,.68,.345);
      box(body,gold,-.76,1.47,.37*j,.078,.055,.354);
    }
    box(body,0x643122,.459,.89,0,.62,.34,1.12);
  }
  return {herd,hare,sleigh};
})();
