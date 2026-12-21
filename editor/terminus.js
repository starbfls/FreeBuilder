// Local -X is the sole approach. The station owns the last length of rail.
function buildSummitTerminus(){
  const g=new THREE.Group(),timber=0x613f2c,slate=0x324b4a,cream=0xe7d2a4,iron=0x343936;
  const start=-width/2,end=1.98,mid=(start+end)/2;
  box(g,0x776a58,mid,.024,0,end-start,.048,2.25);
  for(let n=0;n<14;n++)box(g,0x61442d,start+.19+n*.39,.075,0,.16,.074,1.81);
  for(const s of [-1,1]){
    box(g,iron,mid,.119,s*.58,end-start,.06,.142);
    box(g,0xb7b7ab,mid,.15,s*.58,end-start,.018,.078);
    link(g,iron,[1.22,.13,s*.58],[1.94,.76,s*.58],.14);
    box(g,iron,1.94,.42,s*.58,.15,.71,.144);
    box(g,iron,1.76,.75,s*.58,.21,.23,.26);
  }
  box(g,0xaf3522,1.94,.73,0,.17,.27,2.04);
  for(let j=-2;j<=2;j++)box(g,0xf7edd6,1.94,.731,j*.405,.178,.277,.17);
  box(g,iron,2.28,.65,0,.075,1.3,.075);
  box(g,0xaf2521,2.28,1.23,0,.14,.42,.49);
  box(g,cream,2.28,1.23,0,.15,.092,.465);
  // Raised platform, pale nosing and stone foundation.
  box(g,0x90836d,0,.21,-1.85,5.46,.42,1.41);
  for(let n=-7;n<=7;n++)box(g,0xdac99f,n*.365,.432,-1.23,.354,.085,.19);
  const h=group(g,0,.42,-2.04);
  box(h,cream,0,.92,0,3.8,1.84,1.38);
  for(const s of [-1,1]){
    for(let k=0;k<8;k++)box(h,timber,s*1.89,1.89+k*.094,0,.084,.099,1.38-k*.169);
    const roof=group(h,0,2.12,s*.51);roof.rotation.x=s*.77;
    box(roof,slate,0,0,0,4.08,.13,1.34);
    for(let j=-9;j<=9;j++)box(roof,0x496763,j*.218,.078,0,.028,.034,1.46);
    for(const z of [-.68,.68])box(h,timber,s*1.87,.94,z,.1,1.9,.12);
    box(h,timber,s*1.934,1,0,.081,.9,.72);
    box(h,glass,s*1.981,1,0,.032,.73,.58);
    box(h,timber,s*2.005,1,0,.036,.75,.055);
  }
  box(h,iron,0,2.65,0,4.35,.107,.116);
  box(h,0x945f47,1.23,2.57,-.2,.36,.95,.32);
  box(h,0xb9a58b,1.23,3.06,-.2,.46,.12,.43);
  for(let n=-2;n<=2;n++){
    const x=n*.71;
    box(h,timber,x,n?.88:.67,.714,.59,n?.88:1.34,.08);
    box(h,glass,x,.926,.764,.46,.604,.04);
    box(h,timber,x,.93,.8,.044,.66,.04);
    box(h,timber,x,.96,.8,.49,.044,.04);
    if(n)box(h,0x886141,x,.443,.8,.66,.08,.23);
  }
  for(const x of [-1.76,1.76]){
    box(h,timber,x,.91,.93,.094,1.82,.095);
    link(h,timber,[x,1.16,.94],[x,1.63,1.42],.075);
  }
  box(h,0x355954,0,1.69,1.09,4.82,.117,.82).rotation.x=.15;
  box(h,0xc0a270,0,1.61,1.5,4.86,.125,.076);
  const clock=group(h,0,1.99,1.18);
  for(const [r,z,c] of [[.39,0,timber],[.333,.07,cream]])round(clock,c,0,0,z,r,.1,r,24).rotation.x=Math.PI/2;
  for(let j=0;j<12;j++)box(clock,timber,.28*Math.cos(j*step/2),.28*Math.sin(j*step/2),.131,.035,.035,.027);
  link(clock,iron,[0,0,.14],[.14,.136,.14],.034);
  link(clock,iron,[0,0,.14],[-.18,.09,.14],.029);
  for(let j=0;j<3;j++)box(g,0xb3a38b,2.73,.068+j*.122,-1.34-j*.22,.43,.134,.246);
  for(const x of [-1.32,-.44,.44]){
    box(g,timber,x,1.42,-2.766,.65,.92,.119);
    box(g,glass,x,1.42,-2.84,.51,.76,.045);
    box(g,timber,x,1.42,-2.875,.044,.762,.043);
    box(g,timber,x,1.48,-2.874,.51,.055,.043);
    box(g,timber,x,.951,-2.85,.78,.093,.239);
  }
  // Rear platform exit meets the northeast edge of the hex.
  for(let n=0;n<4;n++){
    box(g,0xbda788,1.73,.35-.1*n,-2.46-n*.155,1.48,.13,.19);
  }
  box(g,0x563a29,1.32,1.13,-2.75,.71,1.42,.09);
  box(g,0xffdb94,1.32,1.44,-2.81,.49,.52,.06);
  box(g,timber,1.32,1.44,-2.85,.052,.55,.045);
  batchScenery(g);
  return g;
}
catalog.summitTerminus='山地终点站';
footprints.summitTerminus=[[0,0]];
assets.register('summitTerminus',buildSummitTerminus);
