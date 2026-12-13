const cream=0xffe6b9, wood=0x663e30, gold=0xe6a348, red=0xb43b29;
const slate=0x24494a, teal=0x387070, glass=0xffc460;
function buildPostOffice(house){
  paving(house);
// Timber post office, with a folded standing-seam roof.
box(house,0x887568,0,.17,0,3.22,.34,2.24);
box(house,cream,0,1.12,0,3,1.68,2);
box(house,wood,0,.45,0,3.05,.14,2.05);
for(const s of [-1,1]){
  for(const z of [-1,1]) box(house,wood,s*1.48,1.16,z,.115,1.76,.115);
  const outline = new THREE.Shape();
  outline.moveTo(-1,0);
  outline.lineTo(1,0);
  outline.lineTo(0,.84);
  outline.closePath();
  const triangle = new THREE.ExtrudeGeometry(outline,{depth:.09,bevelEnabled:false});
  mesh(house,triangle,cream,s*1.41,1.95,0).rotation.y=s*Math.PI/2;
  for(let n=-2;n<=2;n++)box(house,wood,s*1.516,2.185,n*.105,.05,.31-Math.abs(n)*.062,.056);
  box(house,wood,s*1.515,1.96,0,.07,.092,2.04);
  const roof=group(house,0,2.42,s*.62);
  roof.rotation.x=s*.69;
  box(roof,slate,0,0,0,3.55,.14,1.64);
  box(roof,teal,0,.08,0,3.54,.06,1.63);
  for(let i=-5;i<=5;i++) box(roof,slate,i*.34,.13,0,.035,.045,1.64);
  const wall=group(house,s*1.52,1.19,0);
  wall.rotation.y=s*Math.PI/2;
  windowFrame(wall);
}
box(house,slate,0,2.99,0,3.66,.14,.15);
function windowFrame(p){
  box(p,wood,0,0,0,.69,.89,.1);
  box(p,glass,0,0,.06,.56,.74,.03);
  box(p,wood,0,0,.09,.04,.74,.03);
  box(p,wood,0,.09,.09,.57,.04,.03);
  box(p,cream,0,.484,.038,.82,.082,.16);
  flowerBox(p,0,-.52,.184,.72);
  box(p,0xb46940,0,-.46,.06,.8,.09,.24);
}
for(const x of [-.97,.97]) windowFrame(group(house,x,1.14,1.02));
box(house,wood,0,1.02,1.03,.86,1.58,.15);
for(const x of [-.18,.18])for(const y of [.65,1.41])
  box(house,0x933225,x,y,1.169,.26,.41,.017);
box(house,red,0,1,1.13,.68,1.45,.07);
box(house,gold,0,1.1,1.18,.4,.065,.045);
stone(house,gold,.23,.86,1.21,.06);
for(let i=0;i<3;i++) box(house,0xc6ad8c,0,.055+i*.09,1.72-i*.23,1.15,.11+i*.18,.26);
box(house,wood,0,1.79,1.24,1.12,.39,.11);
box(house,cream,0,1.79,1.31,.5,.26,.03);
for(const s of [-1,1]) box(house,red,s*.12,1.83,1.334,.29,.025,.02).rotation.z=s*.55;

// Clock turret
const tower=group(house,-.87,0,0);
box(tower,wood,0,3.59,0,1.18,.13,1.18);
box(tower,cream,0,3,0,.97,1.26,.94);
for(const s of [-1,1]){

  const dial=group(tower,0,3.19,s*.49);
  dial.rotation.y=s===1?0:Math.PI;
  for(const x of [-.44,.44])box(dial,wood,x,0,.005,.054,.78,.062);
  for(let n=0;n<12;n++){
    const a=n*Math.PI/6;
    box(dial,wood,.233*Math.sin(a),.233*Math.cos(a),.085,.019,.052,.014).rotation.z=-a;
  }
  round(dial,wood,0,0,0,.34,.08,.34,24).rotation.x=Math.PI/2;
  round(dial,cream,0,0,.05,.28,.05,.28,24).rotation.x=Math.PI/2;
  box(dial,wood,-.06,.07,.09,.033,.22,.03).rotation.z=.7;
  box(dial,wood,.09,.05,.09,.03,.24,.03).rotation.z=-1;
}
round(tower,teal,0,4.14,0,.99,1,.11,4).rotation.y=Math.PI/4;
round(tower,gold,0,4.74,0,.045,.36);
stone(tower,gold,0,4.98,0,.11);
box(house,0x9e5139,1.08,2.92,-.42,.4,1.25,.4);
round(house,0x954733,1.08,3.76,-.42,.159,.26);
round(house,wood,1.08,3.88,-.42,.185,.066);
box(house,wood,1.08,3.58,-.42,.53,.15,.53);
}
function buildPost(post){
round(post,slate,0,.1,0,.26,.2);
round(post,red,0,.59,0,.21,.9,.21,16);
round(post,red,0,1.09,0,.28,.14,.18,16);
box(post,wood,0,.87,.21,.28,.079,.03);
box(post,cream,0,.59,.22,.21,.23,.02);
}
function buildBench(bench){
for(let i=0;i<2;i++) box(bench,0xba6935,0,.65+i*.18,-.21,1.54,.14,.08);
for(const s of [-1,1]){
  box(bench,slate,s*.57,.21,0,.08,.42,.45);
  box(bench,slate,s*.57,.6,-.21,.07,.61,.07);
}
for(let i=0;i<3;i++) box(bench,0xba6935,0,.44,i*.17-.17,1.54,.07,.15);
}
function buildLamp(lamp){
round(lamp,slate,0,.88,0,.065,1.76);
round(lamp,slate,0,.19,0,.16,.38,.1);
round(lamp,glass,0,1.92,0,.17,.4,.24,6);
round(lamp,slate,0,2.23,0,.32,.23,.04,6);
}


// Broken perimeter courses taper into grass on all sides.
function paving(parent) {
  const tones = [0xc4b296,0xb8ab96,0xd7c6a9,0xcbbb9e,0xbcae95];
  for(let row=-4;row<=6;row++){
    for(let col=-4;col<=4;col++){
      const x=(col+(row%2)*.5)*.54;
      const z=row*.34;
      if(Math.abs(x)<1.3 && Math.abs(z)<.91) continue;
      const edge=Math.hypot(x/2.54,(z-.27)/2.09);
      const n=(col*31+row*13+500)%17;
      if(edge>1.03 || (edge>.88 && n%3===0)) continue;
      const fade=Math.max(0,(edge-.75)*3.3);
      const w=.515-fade*.16, d=.316-fade*.1;
      const slab=box(parent,tones[n%5],x,.012,z,w,.055+(n%3)*.005,d);
      slab.rotation.y=(n-8)*(.003+fade*.021);
      if(edge>.84 && n%2){
        stone(parent,0x899c50,x+w*.52,.034,z,.074).scale.y=.58;
        stone(parent,0x748c40,x+w*.55,.041,z+.08,.055);
      }
    }
  }
}
