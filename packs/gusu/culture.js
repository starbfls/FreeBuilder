const suCulture=(()=>{
  const {rod,roof,wood,cedar,ink,amber,chalk,lantern,ash}=suCraft;
  const red=0x9b2625,jade=0x245d54;
  function go(p){
    round(p,ash,0,.39,0,.29,.78,.22);
    round(p,chalk,0,.77,0,.84,.15,.84,16);
    box(p,0xc58a49,0,.89,0,1.08,.1,1.08);
    for(let i=-5;i<=5;i++){
      box(p,wood,i*.097,.944,0,.009,.009,.98);
      box(p,wood,0,.944,i*.097,.98,.009,.009);
    }
    for(let i=0;i<18;i++)round(p,i%2?chalk:ink,(i%5-2)*.097,.967,(Math.floor(i/5)-2+i%2)*.097,.044,.043);
    for(let i=0;i<4;i++){
      const g=group(p,1.19*Math.sin(i*Math.PI/2),0,1.19*Math.cos(i*Math.PI/2));
      round(g,ash,0,.26,0,.27,.52,.21);
      round(g,chalk,0,.53,0,.33,.09);
    }
  }
  function teaSet(p){
    box(p,wood,0,.76,0,1.64,.11,.73);
    for(const s of [-1,1]){
      for(const k of [-1,1])box(p,cedar,s*.69,.36,k*.29,.09,.72,.09);
      round(p,chalk,s*.51,.92,0,.098,.19,.127);
      round(p,jade,s*.51,1.02,0,.101,.022);
    }
    stone(p,0x96432b,0,.971,0,.205);
    round(p,cedar,0,1.16,0,.145,.05);
    rod(p,cedar,[.12,.96,0],[.31,1.11,0],.044);
    mesh(p,new THREE.TorusGeometry(.111,.029,5,12),cedar,-.19,1,0);
  }
  function qin(p){
    box(p,cedar,0,.74,0,2.38,.13,.77);
    for(const s of [-1,1]){
      box(p,wood,s*.88,.37,0,.14,.74,.56);
      box(p,wood,s*.88,.07,0,.32,.14,.83);
    }
    box(p,0x452920,0,.867,0,2.03,.115,.39);
    for(let j=-3;j<=3;j++)box(p,chalk,0,.932,j*.047,1.89,.01,.009);
    for(let i=0;i<13;i++)round(p,amber,(i-6)*.14,.934,.174,.017,.013);
    box(p,wood,0,.33,.88,.86,.12,.43);
    for(const s of [-1,1])box(p,cedar,s*.31,.16,.88,.12,.33,.36);
  }
  function parasols(p){
    box(p,wood,0,.29,0,2.43,.57,.77);
    for(let j=-1;j<=1;j++){
      const g=group(p,j*.93,j===0?2.36:1.55,0);
      g.rotation.z=-j*.48;
      round(g,wood,0,-.71,0,.039,1.52);
      round(g,[red,0xebb25a,jade][j+1],0,-.17,0,.81,.34,.06,16);
      for(let k=0;k<16;k++){
        const a=k*Math.PI/8;
        rod(g,0xe7bd87,[0,.029,0],[.81*Math.cos(a),-.325,.81*Math.sin(a)],.012);
        if(k%2===0)round(g,red,.8*Math.cos(a),-.42,.8*Math.sin(a),.024,.18);
      }
    }
  }
  function frame(p){
    for(const s of [-1,1]){
      box(p,wood,s*.83,.72,0,.096,1.44,.11);
      box(p,cedar,s*.83,.07,0,.22,.14,.89);
    }
    const g=group(p,0,1.12,0);g.rotation.x=-.57;
    box(g,chalk,0,0,0,1.51,1.14,.044);
    for(const s of [-1,1])round(g,cedar,0,s*.56,0,.076,1.87).rotation.z=Math.PI/2;
    rod(g,wood,[-.65,-.48,.04],[.52,.34,.04],.019);
    for(let i=0;i<5;i++){
      const x=i*.213-.43;
      for(let k=0;k<5;k++)stone(g,i%2?red:0xd68179,x+.079*Math.cos(k*1.257),x*.7+.081*Math.sin(k*1.257),.069,.055);
    }
  }
  function jar(p){
    round(p,chalk,0,.33,0,.41,.61,.62,16);
    round(p,0x33557e,0,.65,0,.647,.096,.64,16);
    round(p,0x487878,0,.708,0,.57,.033,.56,16);
    for(let j=0;j<16;j++){
      const a=j*Math.PI/8;
      stone(p,0x42618b,.542*Math.sin(a),.425,.542*Math.cos(a),.082);
    }
    for(let j=0;j<3;j++)round(p,0x799041,j*.21-.22,.74,.12-j%2*.31,.177,.034);
  }
  function theatre(parent){
    const p=group(parent,width/2,0,-.38);
    box(p,ash,0,.34,0,9.91,.68,3.54);
    for(let j=0;j<14;j++)box(p,cedar,0,.71,(j-6.5)*.243,9.82,.094,.231);
    box(p,red,0,2.06,-1.55,9.7,2.69,.2);
    for(let j=-11;j<=11;j++)box(p,j%2?0x812326:0xad3531,j*.404,2.13,-1.36,.41,2.71,j%2?.15:.26);
    for(const s of [-1,1]){
      const wing=group(p,s*4.05,0,0);
      roof(wing,3.46,3.86,3.24);
      for(let i=0;i<5;i++)box(wing,wood,(i-2)*.49,1.67,.66,.091,1.83,.091);
      for(const y of [.91,1.92,2.53])box(wing,amber,0,y,.66,2.19,.079,.12);
      for(const x of [2.77,4.91]){
        round(p,red,s*x,2.03,1.36,.133,2.88);
        for(const y of [.86,2.93,3.17])round(p,amber,s*x,y,1.36,.18,.12);
        lantern(p,s*(x-.3),2.71,1.41);
      }
      for(let k=0;k<6;k++)box(p,0xbf4040,s*(2.4-k*.14),2.01+k*.198,.96,.175,2.51-k*.4,.26);
      for(let j=0;j<4;j++)box(p,ash,s*4.1,.62-j*.16,1.86+j*.255,1.33,.17,.265);
    }
    box(p,jade,0,3.33,1.37,6.17,.43,.32);
    for(let j=-11;j<=11;j++)box(p,amber,j*.252,3.34,1.55,.148,.148,.04).rotation.z=.785;
    roof(p,6.96,4.32,3.58);
    roof(p,5.46,2.78,4.38);
    for(let i=0;i<3;i++)round(p,[amber,jade,amber][i],0,2.17,-1.12+i*.045,.92-i*.087,.056,.92-i*.087,24).rotation.x=Math.PI/2;
    const table=group(p,0,.76,.19);teaSet(table);
    box(table,red,0,.4,.37,1.55,.69,.041);
    for(let i=-5;i<=5;i++)box(table,amber,i*.134,.13,.41,.033,.23,.041);
  }
  function bookHall(p){
    suCraft.hall(p,4.32,3.39,true);
    box(p,wood,0,1.23,-1.47,4.18,2.09,.16);
    for(let j=-2;j<=2;j++){
      box(p,jade,j*.79,1.26,-1.35,.72,1.83,.09);
      for(let k=-2;k<=2;k++)box(p,cedar,j*.79+k*.142,1.26,-1.28,.031,1.72,.05);
    }
    teaSet(group(p,-.4,.26,-.32));
    const lute=group(p,1.11,.29,-.29);lute.rotation.z=-.29;
    stone(lute,0xdb9746,0,.44,0,.34).scale.set(.93,1.28,.42);
    box(lute,cedar,0,1.08,0,.121,.91,.099);
    for(let k=0;k<4;k++)box(lute,chalk,k*.023-.035,.88,.133,.011,1.19,.01);
    for(const s of [-1,1]){
      lantern(p,s*1.72,1.79,1.69);
      box(p,cedar,s*1.03,.58,1.14,1.48,.126,.41);
      for(const k of [-1,1])box(p,wood,s*1.03+k*.54,.4,1.14,.102,.36,.32);
    }
    for(let j=0;j<3;j++)box(p,ash,0,.214-j*.08,2.09+j*.264,2.54,.092,.271);
  }
  return {go,teaSet,qin,parasols,frame,jar,theatre,bookHall};
})();
