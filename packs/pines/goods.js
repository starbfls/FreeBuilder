// Small rural pieces are shared by the default palette and the pine district.
function pineGoods(){
  function add(id,name,make,building=false){
    catalog[id]=name;
    if(building)footprints[id]=[[0,0]];
    const build=(g,rng)=>{make(g,rng);batchScenery(g)};
    if(!building)registerProp(id,build);
    library[id]=new THREE.Group();build(library[id],randomSource(7));
  }
  add('redBarn','干草谷仓',g=>{
    box(g,0x893428,0,1.52,0,4.76,3.04,3.76);
    for(const s of [-1,1]){
      const wall=group(g,0,0,1.88*s);wall.rotation.y=s<0?Math.PI:0;
      for(let j=-9;j<=9;j++)box(wall,0xb65737,j*.25,1.51,0,.043,3,.079);
      for(let j=0;j<12;j++)box(wall,0x9b4134,0,3+j*.151,0,4.81-j*.4,.162,.117);
      for(const k of [-1,1]){
        box(wall,wood,k*.61,1.224,.1,1.18,2.44,.132);
        box(wall,cream,k*1.245,1.26,.16,.126,2.54,.181);
        for(const d of [-1,1])londonFinish.bar(wall,cream,[k*.61+d*.54,.19,.19],[k*.61-d*.54,2.32,.19],.047);
        windowAtSide(wall,k*1.82,1.82);
      }
      windowAtSide(wall,0,3.53);
      box(wall,cream,0,2.57,.14,2.94,.131,.17);
      const roof=group(g,s*1.28,3.89,0);roof.rotation.z=-s*.644;
      box(roof,slate,0,0,0,3.43,.164,4.54);
      for(let j=-6;j<=6;j++)box(roof,teal,0,.09,j*.36,3.45,.053,.045);
      for(let j=-6;j<=6;j++)box(g,0xaa543d,s*2.39,1.51,j*.283,.059,3,.05);
      for(const z of [-1.86,1.86])box(g,cream,2.39*s,1.53,z,.144,3.14,.144);
    }
    for(let n=0;n<3;n++)round(g,0xe2ae4b,-1.92+n*.39,.344+n%2*.58,2.437,.39,.713,.39,12).rotation.x=1.57;
    function windowAtSide(p,x,y){
      box(p,cream,x,y,.095,.747,.712,.137);
      box(p,0x283e41,x,y,.172,.577,.531,.063);
      box(p,cream,x,y,.207,.061,.576,.068);
    }
  },true);
  add('apiary','林间蜂箱',(g,rng)=>{
    for(const s of [-1,1]){
      const h=group(g,s*.683,0,rng()*.49);
      for(let j=0;j<5;j++)box(h,j%2?0xd89b43:0xf7cf7e,0,.27+j*.215,0,1.037,.203,.89);
      box(h,wood,0,.34,.461,.59,.071,.034);
      box(h,wood,0,.25,.58,.76,.072,.301);
      for(const k of [-1,1])box(h,teal,k*.293,1.42,0,.741,.117,1.12).rotation.z=-k*.48;
    }
  });
  add('toadstools','林下蘑菇',(g,rng)=>{
    for(let j=0;j<8;j++){
      const h=.14+.36*rng(),x=.34*Math.sqrt(j)*Math.cos(2.4*j),z=.34*Math.sqrt(j)*Math.sin(2.4*j);
      round(g,cream,x,h/2,z,h*.23,h,h*.147);
      round(g,j%3?red:0xb97038,x,h,z,h*.65,h*.58,h*.17,9);
      for(let k=0;k<4;k++)stone(g,cream,x+h*.407*Math.cos(k*1.57),h*1.045,z+h*.407*Math.sin(k*1.57),.034);
    }
  });
}
pineGoods();
