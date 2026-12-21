const shioLife=(()=>{
  const {beam,roof,red,wood,ink,oak,white,gilt,lantern,stoneGrey}=shioCraft;
  function boat(g,kind){
    const sail=kind==='sail',n=14;
    if(sail)g.scale.setScalar(1.29);
    for(let j=0;j<n;j++){
      const t=(j+.5)/n*2-1,w=.69*(1-.83*t**4),y=.15+.41*t**4;
      box(g,oak,t*2.35,y,0,.346,.23,2*w);
      for(const s of [-1,1]){
        box(g,wood,t*2.35,y+.18,s*w,.35,.37,.11);
        box(g,ink,t*2.35,y+.39,s*w,.35,.074,.14);
      }
      if(j%3===0)box(g,0xba895e,t*2.35,y+.29,0,.19,.09,2*w);
    }
    beam(g,oak,[-1.95,.62,0],[.28,.61,1.58],.071);
    if(sail){
      round(g,wood,0,2.4,0,.073,4.52);
      for(let j=0;j<10;j++){
        const z=.39*Math.sin(Math.PI*(j+.5)/10);
        box(g,j===6?red:0xefe1bd,0,1.27+.3*j,z,2.73-j*.057,.31,.06);
        box(g,0xb69662,0,1.12+.3*j,z,2.79-j*.057,.036,.087);
      }
      for(const s of [-1,1])beam(g,wood,[0,4.36,0],[2.12*s,.6,0],.035);
      box(g,red,.41,4.49,0,.82,.22,.038);
    }else if(kind==='canopy'){
      for(const s of [-1,1])for(const x of [-1,.6])box(g,wood,x,.86,s*.57,.074,1,.074);
      roof(group(g,-.24,0),1.29,2.32,1.68,.54,0x92704a);
      lantern(g,.64,1,.68,.13);
    }else for(let j=0;j<3;j++)round(g,0xbb9061,.71-j*.46,.52,0,.21,.38,.236);
  }
  function animal(g,id){
    if(id==='gull'||id==='egret'){
      const h=id==='egret'?.88:.21;
      for(const s of [-1,1]){
        round(g,wood,0,h*.5,s*.087,.022,h);
        stone(g,id==='egret'?white:0xbfc6c9,-.08,h+.17,s*.16,.23).scale.set(1.42,.51,.28);
      }
      stone(g,white,0,h+.14,0,.25).scale.set(1.49,.79,.78);
      beam(g,white,[.22,h+.17,0],[.32,2*h+.13,0],.11);
      stone(g,white,.33,2*h+.16,0,.137);
      box(g,gilt,.49,2*h+.15,0,.31,.049,.057);
      return;
    }
    if(id==='koi'){
      for(let j=0;j<3;j++){
        const p=group(g,Math.cos(j*2.09)*.73,.074,Math.sin(j*2.09)*.73);
        p.rotation.y=-j*2.09;
        stone(p,white,0,0,0,.17).scale.set(1,.51,2.91);
        stone(p,red,0,.034,.13,.124).scale.y=.74;
        round(p,0xe68c47,0,0,-.52,.184,.31,.027,4).rotation.x=Math.PI/2;
      }
      return;
    }
    const deer=id==='deer',cat=id==='cat',statue=id==='statue',fox=id==='fox'||id==='white';
    const c=statue?stoneGrey:cat||id==='white'?white:deer?0xb58252:fox?0xd77532:0x705349;
    const h=deer?.91:.49;
    if(cat)g.scale.setScalar(.78);
    for(const s of [-1,1])for(const x of [-.32,.32]){
      beam(g,c,[x,h, .17*s],[x*1.14,.09,.17*s],.108);
      box(g,ink,x*1.14,.065,.17*s,.14,.12,.13);
    }
    stone(g,c,0,h,0,.35).scale.set(1.74,1,.85);
    const head=group(g,.49,h+(deer?.54:.27),0);
    if(!statue)head.userData.motion='siHead';
    beam(g,c,[.29,h,0],head.position.toArray(),.3);
    stone(head,c,0,0,0,.298);
    stone(head,statue?stoneGrey:white,.207,-.093,0,.17).scale.x=1.26;
    stone(head,ink,.38,-.068,0,.061);
    for(const s of [-1,1]){
      round(head,c,-.044,.245,s*.168,.139,.31,.013,4).rotation.x=s*.29;
      stone(head,ink,.212,.021,s*.159,.043);
      if(deer){
        beam(head,wood,[0,.19,.1*s],[-.26,.79,.22*s],.056);
        beam(head,wood,[-.17,.54,.18*s],[.064,.71,.24*s],.043);
        for(let j=0;j<5;j++)stone(g,white,-.36+j*.121,h+.16+(j%2)*.059,s*.206,.039);
      }
    }
    if(cat)stone(head,0xb76e32,-.04,.16,.1,.165);
    const tail=group(g,-.46,h,0);
    if(!statue)tail.userData.motion='siTail';
    stone(tail,c,-.29,.15,0,.18).scale.set(deer?1:2.2,cat?.52:1,cat?.51:1);
    if(!deer)stone(tail,statue?stoneGrey:cat?ink:white,-.62,.26,0,.132);
    if(statue||id==='white')box(head,red,0,-.272,0,.289,.099,.46);
  }
  function prop(g,id){
    if(id==='lamp'){
      box(g,stoneGrey,0,.1,0,.74,.2,.74);
      round(g,stoneGrey,0,.67,0,.182,1.16,.124,6);
      box(g,stoneGrey,0,1.19,0,.69,.14,.69);box(g,0xffd090,0,1.47,0,.44,.49,.44);
      for(const x of [-.22,.22])for(const z of [-.22,.22])box(g,wood,x,1.47,z,.058,.5,.058);
      round(g,stoneGrey,0,1.86,0,.72,.34,.15,4).rotation.y=Math.PI/4;
      stone(g,stoneGrey,0,2.11,0,.12);
    }else if(id==='net'||id==='ema'||id==='dry'){
      for(const x of [-1.23,1.23])round(g,wood,x,1,0,.071,2);
      for(const y of [.48,1.22,1.87])box(g,oak,0,y,0,2.68,.069,.074);
      if(id==='ema')roof(g,2,3.04,.94,.46);
      for(let j=0;j<11;j++){
        const x=(j-5)*.216;
        if(id==='net'){
          beam(g,0x7d775e,[x,1.91,0],[x-.2,.31,.22],.027);
          box(g,0x9b906c,0,.42+j*.144,.12,2.41,.026,.027);
        }else for(let k=0;k<2;k++){
          const y=.95+.66*k+.038*(j%3);
          if(id==='dry')stone(g,j%2?0xa9bbc0:0xc9a681,x,y,0,.091).scale.y=2.69;
          else box(g,j%3?0xcb995e:red,x,y,.09,.184,.22,.04).rotation.z=.15*(j%3-1);
        }
      }
    }else if(id==='well'||id==='bell'){
      for(const x of [-1,1])for(const z of [-.73,.73])box(g,wood,x,1.19,z,.15,2.42,.15);
      roof(g,2.37,3.2,2.57,.96);
      if(id==='bell'){
        round(g,0x345650,0,1.67,0,.67,1.39,.42,16);
        for(let j=0;j<4;j++)round(g,0x557065,0,1+j*.29,0,.69-j*.05,.068);
        box(g,wood,0,1.17,.91,1.95,.18,.18);
      }else{
        box(g,stoneGrey,0,.44,0,1.7,.76,1.16);
        box(g,0x61aaa4,0,.832,0,1.48,.06,.94);
        for(const x of [-.47,0,.47])box(g,0xcba266,x,.91,0,.054,.072,1.19);
      }
    }else if(id==='basket'||id==='barrel'){
      for(let j=0;j<3;j++){
        const p=group(g,Math.cos(j*2.09)*.41,0,Math.sin(j*2.09)*.41);
        round(p,oak,0,.34,0,.32,.67,.36,12);
        for(let k=0;k<4;k++)round(p,id==='basket'?0xcea462:ink,0,.11+k*.17,0,.34+k*.012,.055);
        if(id==='basket')for(let k=0;k<3;k++)stone(p,0x9fbabe,k*.16-.16,.73,0,.09).scale.z=2.9;
      }
    }else if(id==='flag'){
      round(g,wood,0,1.41,0,.054,2.84);
      box(g,oak,.51,2.65,0,1.14,.066,.06);box(g,0x293f55,.51,1.66,0,.87,1.96,.044);
      round(g,gilt,.51,2.08,0,.28,.066,.28,8).rotation.x=Math.PI/2;
    }else if(id==='lantern'){
      box(g,wood,0,1.16,0,.11,2.34,.11);box(g,wood,.25,2.24,0,.85,.11,.14);
      lantern(g,.51,1.81,0,.29);
    }else if(id==='fence'){
      for(let j=-7;j<=7;j++)round(g,0xa59956,j*.19,.48,0,.076,1.04);
      for(const y of [.26,.81])box(g,wood,0,y,.07,2.98,.067,.07);
    }else if(id==='fire'){
      for(let j=0;j<9;j++){
        const p=stone(g,j%2?0x93edff:0xe6ffa8,Math.cos(j*2.4)*1.6,.6+j*.16,Math.sin(j*2.4)*1.6,.089);
        p.userData.motion='siFire';
      }
    }
  }
  return {boat,animal,prop};
})();
