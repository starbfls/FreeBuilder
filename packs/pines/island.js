const house = group(scene,-.45,0,-.55);
const garden = group(scene);
const props = group(scene);
round(scene,0x675449,0,-.62,0,3.8,.34,4,6);
round(scene,0xa87551,0,-.34,0,4,.28,4,6);
round(scene,0x889d52,0,-.1,0,4,.2,4,6);
const shade = new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.16}));
shade.rotation.x=-Math.PI/2;
shade.position.y=-.81;
shade.receiveShadow=true;
scene.add(shade);

buildPostOffice(house);
// Grounds
let seed=17;
function random(){
  seed=seed*16807%2147483647;
  return seed/2147483647;
}
for(const [x,z,h] of [[-2.55,-.9,3.3],[-2.8,.22,2.4],[.88,-2.61,3.4],[1.87,-1.89,2.7],[2.65,-.84,1.9],[-1.42,-2.36,2.3]]){
  tree(garden,x,z,h,random);
}
for(let i=1;i<6;i++){
  const slab=round(garden,i%2?0xdbc69e:0xc2b395,-.45+i*.085,.027,1.55+i*.365,.48,.06,.47,7);
  slab.scale.z=.39;
}
for(let i=0;i<46;i++){
  const a=random()*Math.PI*2;
  const x=Math.cos(a)*3.02,z=Math.sin(a)*3.02;
  if(z>0 && x>-.85 && x<.85) continue;
  stone(garden,i%3?0x658442:0x9ca747,x,.13,z,.19+random()*.23);
  for(let j=0;j<3;j++){
    stone(garden,[0xffd469,0xffeee0,0xe68c71][j],x+random()*.36-.18,.35+random()*.16,z+random()*.32-.16,.075);
  }
}
// Painted pillar box and park bench
const post=group(props,.68,0,2.15);
buildPost(post);
const bench=group(props,1.99,0,.88);
bench.rotation.y=-.83;
buildBench(bench);
const lamp=group(props,-1.61,0,1.92);
buildLamp(lamp);
const glow=new THREE.PointLight(0xff9a32,0,4);
glow.position.set(0,1.81,.25);
lamp.add(glow);

const draw=mountGallery([house,garden,props]);
document.querySelector('#night').onclick=event=>{
  const night=glow.intensity===0;
  glow.intensity=night?3:0;
  materials.get(glass).emissive.setHex(night?0xff901e:0);
  sky.intensity=night?.74:1.8;
  sky.color.setHex(night?0x8288dc:0xfffaff);
  sun.intensity=night?.84:2.4;
  sun.color.setHex(night?0xff905d:0xffedcd);
  document.body.style.background=night?'radial-gradient(#9d827d,#333950)':'';
  document.body.style.color=night?'ivory':'';
  document.querySelector('small').style.color=night?'wheat':'';
  event.target.textContent=night?'日间':'黄昏';
  draw();
};
