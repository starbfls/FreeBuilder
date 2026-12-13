const suStreet=(()=>{
  const {hall,roof,rod,ash,wood,cedar,ink,chalk,amber}=suCraft;
  function wheel(p){
    for(const z of [-.35,.35]){
      for(const s of [-1,1])rod(p,wood,[s*.83,0,z],[0,1.31,z],.081);
      box(p,wood,0,.09,z,1.96,.14,.16);
    }
    const rotor=group(p,0,1.26,0);
    for(let i=0;i<12;i++){
      const g=group(rotor);g.rotation.z=i*Math.PI/6;
      box(g,cedar,0,.52,0,.078,1,.084);
      box(g,wood,0,1,0,.55,.125,.32);
    }
    round(p,amber,0,1.26,0,.14,1.04).rotation.x=Math.PI/2;
    round(p,0xab713c,1.72,.24,0,.41,.42,.55);
    round(p,chalk,1.72,.46,0,.46,.033);
    for(let i=-1;i<=1;i++)rod(p,chalk,[.63,2.1,i*.11],[1.72,.46,i*.12],.018);
    for(let i=0;i<2;i++){
      const x=-.82+i*.76;
      round(p,cedar,x,.21,.78,.28,.39,.39);
      for(let j=0;j<7;j++)stone(p,chalk,x+.22*Math.cos(j),.42,.78+.22*Math.sin(j),.128);
    }
  }
  function silk(p){
    for(const s of [-1,1])for(const k of [-1,1])rod(p,cedar,[s*1.52,0,k*.46],[s*1.52,2,0],.059);
    box(p,wood,0,1.91,0,3.54,.12,.12);
    [0x476483,0x88aa96,0xe89c70].forEach((c,j)=>{
      for(let i=0;i<8;i++)box(p,c,(j-1)*.92+(i-3.5)*.099,1.19,.075+Math.sin(i)*.041,.111,1.52,.087);
    });
  }
  function atelier(p){
    const g=group(p,width/2,0,-.96);
    hall(g,8.35,2.72);
    wheel(group(g,-2.61,0,3));silk(group(g,2.44,0,3));
  }
  function inn(p){
    const g=group(p,width/2,0,-.57);
    hall(g,7.88,3.14);
    hall(group(g,0,2.94,0),6.19,2.59);
    box(g,wood,0,3.14,1.79,7,.19,1.15);
    box(g,cedar,0,3.79,2.29,7,.12,.12);
    for(let i=-9;i<=9;i++)box(g,wood,i*.38,3.49,2.29,.073,.68,.069);
    for(let i=0;i<3;i++)box(g,ash,0,.22-i*.08,2+i*.34,3.4,.11,.34);
  }
  function temple(p,rng){
    hall(p,4.49,2.81);
    const bell=group(p,width*.5,0,6);
    hall(bell,2.73,2.43,true);
    round(bell,0x567261,0,1.42,0,.73,1.34,.46,12);
    round(bell,amber,0,.8,0,.79,.14);
    const pagoda=group(p,width,0,0);
    hall(pagoda,3.56,2.73);
    roof(pagoda,3.07,2.67,3.25);
      suNature.tree(group(p,-1.65,0,2.22),'suMaple',rng);
      suNature.tree(group(p,5.47,0,3.88),'suGinkgo',rng);
  }
  function boat(p){
    briarLegends.rowboat(p);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/12,b=a+Math.PI/12;
      const at=(x,t)=>[x,.34+.61*Math.sin(t),.51*Math.cos(t)];
      suCraft.plate(p,i%2?ink:0x493c34,[at(-.95,a),at(.37,a),at(.37,b),at(-.95,b)]);
      for(const x of [-.95,-.32,.37])rod(p,cedar,at(x,a),at(x,b),.029);
    }
    rod(p,wood,[-1.28,.48,.21],[-2.15,.077,.81],.043);
  }
  function koi(p,rng){
    for(let i=0;i<4;i++){
      const g=group(p,i*.62-.96,.09,rng()*.92-.45);
      g.rotation.y=.27+rng()*.61;
      g.scale.setScalar(.71+rng()*.55);
      stone(g,i%2?chalk:amber,0,0,0,.21).scale.set(.72,.42,2.22);
      stone(g,0xe65328,0,.047,.13,.117).scale.y=.53;
      for(const s of [-1,1])stone(g,0xc4532d,s*.082,0,-.49,.115).scale.set(.73,.29,1.34);
    }
  }
  return {wheel,silk,atelier,inn,temple,boat,koi};
})();
