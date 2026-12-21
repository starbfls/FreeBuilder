const siamLife=(()=>{
  const {loft,beam,scale,sides,red,gold,ivory,dark,jade}=siamCraft;
  function elephant(g,royal){
    const c=royal?0x766c69:0x817974;
    stone(g,c,0,1.67,-.23,1.11).scale.set(.99,1,1.46);
    for(const s of sides)for(const k of sides){
      const p=group(g,s*.64,0,k*.81-.32);
      loft(p,c,[[0,.337],[.25,.354],[.69,.294],[1.55,.427]],9);
      for(let j=-1;j<2;j++)stone(p,0xb5a497,j*.152,.104,.29,.089);
    }
    const p=group(g,0,2,1.09);
    stone(p,c,0,0,0,.91);
    const trunk=group(p,0,.032,.615);trunk.userData.motion='smTrunk';
    loft(trunk,c,[[-1.58,.12,.12,.65],[-1.44,.15,.15,.46],[-.83,.23,.21,.23],[0,.32],[.41,.28]],9);
    for(const s of sides){
      const ear=group(p,s*.54,0,0);ear.userData.motion='smEar';
      stone(ear,0x645d59,s*.378,0,-.179,.75).scale.set(.786,1.07,.26);
      stone(ear,0x997c70,s*.385,-.082,-.055,.56).scale.set(.77,.94,.18);
      stone(p,dark,s*.49,.131,.693,.091);
      stone(p,ivory,s*.49,.156,.76,.032);
      loft(p,ivory,[[-.64,.073,.073,1.01],[-.48,.105,.105,.77],[-.21,.115,.115,.55]],7).position.x=s*.38;
      if(royal){
        box(g,red,s*1.016,1.99,-.35,.098,1.14,1.56);
        for(let j=-3;j<=3;j++)stone(g,gold,s*1.085,1.48,j*.216-.35,.097);
        box(g,gold,s*1.085,2.1,-.35,.12,.528,.528).rotation.x=.785;
      }
    }
    if(royal){
      box(g,red,0,2.68,-.35,1.89,.33,1.59);
      for(const s of sides)for(const k of sides)round(g,gold,s*.71,3.37,k*.57-.35,.065,1.13);
      siamCraft.gable(group(g,0,3.87,-.35),1.87,1.58,.64,jade);
      stone(p,gold,0,.56,.63,.24);
    }else{
      const calf=scale(group(g,1.97,0,-.79),.52);
      stone(calf,c,0,1.41,0,1.19);stone(calf,c,0,1.89,1,.92);
      for(const s of sides){
        stone(calf,c,s*.91,1.91,.73,.58).scale.z=.3;
        stone(calf,dark,s*.48,2,1.71,.1);
        for(const z of sides)round(calf,c,s*.53,.61,z*.62,.34,1.27);
      }
      round(calf,c,0,1.18,1.82,.17,1.67,.31);
    }
    const tail=group(g,0,1.73,-1.62);tail.userData.motion='tail';
    beam(tail,c,[0,0,0],[0,-1.04,-.26],.086);stone(tail,dark,0,-1.06,-.27,.14);
  }
  function bird(g,peacock){
    const c=peacock?0x136886:ivory;
    for(const s of sides)round(g,dark,s*.185,.476,0,.04,.953);
    stone(g,c,0,.97,0,.52).scale.z=1.48;
    const neck=group(g,0,1.03,.32);neck.userData.motion='smBird';
    loft(neck,c,[[0,.22],[.52,.113,.11,.21],[1,.105,.107,.04]],7);
    stone(neck,c,0,1.065,.08,.23);
    round(neck,gold,0,1.07,.44,.066,.52,0).rotation.x=Math.PI/2;
    for(const s of sides)stone(neck,dark,s*.164,1.15,.18,.047);
    if(!peacock)return;
    const fan=group(g,0,1,-.55);fan.userData.motion='smPlume';
    for(let j=-9;j<=9;j++){
      const p=group(fan);p.rotation.z=j*.166;
      round(p,j%2?jade:0x429559,0,1.4,0,.04,2.8,.24,6);
      for(const [k,col] of [gold,0x37a8af,0x163765].entries())stone(p,col,0,2.52,.19+k*.069,.189-.043*k).scale.y=1.42;
    }
  }
  function ape(g){
    beam(g,dark,[-2.2,0,0],[-1.83,4,0],.39);
    beam(g,dark,[-2.1,3.94,0],[2.16,4.35,0],.24);
    siamNature.fan(group(g,-1.85,4.13),1.29);
    const p=group(g,0,4.14);p.userData.motion='smApe';
    for(const s of sides){
      beam(p,dark,[s*.76,0,0],[s*.31,-1.62,0],.198);
      beam(p,dark,[s*.22,-2.16,0],[s*.48,-2.78,.23],.22);
    }
    stone(p,dark,0,-2,0,.51).scale.y=1.46;
    stone(p,ivory,0,-1.46,.17,.431);stone(p,dark,0,-1.46,.345,.33);
    for(const s of sides)stone(p,ivory,s*.129,-1.39,.639,.049);
  }
  return {elephant,bird,ape};
})();
