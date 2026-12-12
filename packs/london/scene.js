const buildings=group(scene), quay=group(scene), props=group(scene);
const wood=0x663e30;
const iron=0x203235, brick=0xa5523d, paper=0xedd5ab, roof=0x36434d;
const green=0x164941, gold=0xc99850, ruby=0xb82d22, amber=0xffbd62;
const water=0x416e75;
const lamps=[];
const half=z=>Math.min(Math.sqrt(12),(4-Math.abs(z))*Math.sqrt(3));

// Extrude the quayside to the waterline, keeping the six-sided footprint.
function ground(z0,z1,y,depth,color){
  const outline=new THREE.Shape();
  const levels=[z0,...[-2,2].filter(v=>v>z0&&v<z1),z1];
  const points=[...levels.map(z=>[-half(z),-z]),...levels.reverse().map(z=>[half(z),-z])];
  outline.moveTo(...points[0]);
  for(const p of points.slice(1))outline.lineTo(...p);
  outline.closePath();
  const geo=new THREE.ExtrudeGeometry(outline,{depth,bevelEnabled:false});
  mesh(scene,geo,color,0,y-depth,0).rotation.x=-Math.PI/2;
}
ground(-4,4,-.54,.36,0x514b44);
ground(-4,1.58,0,.54,0x857867);
ground(1.58,4,-.32,.22,water);
for(let i=-6;i<=6;i++){
  box(quay,0xb5ab96,i*.526,.04,1.47,.509,.1,.29);
  for(let j=0;j<4;j++){
    box(quay,[0x948e80,0xa59c8d,0x9c988c][(i+j+6)%3],
      i*.5+j%2*.22,.016,1.17-j*.29,.48,.055,.27);
  }
}
for(let i=0;i<32;i++){
  const z=1.7+(i*.817)%2.06;
  const x=Math.sin(i*37)*(half(z)-.35);
  box(quay,i%4?0x689296:0xa6bcb0,x,-.313,z,.18+(i%6)*.079,.009,.023);
}

londonStreet.shop(buildings,-1.04,2.24,3.3,brick,green,'F O G   &   Q U I L L');
londonStreet.shop(buildings,.99,1.8,2.91,0x965138,0x593935,'T E A   R O O M');

// Glazed telephone kiosk
const kiosk=group(props,2.45,0,.45);
londonStreet.phone(kiosk);
for(let i=-12;i<=12;i++){
  if(i>=-2&&i<=2)continue;
  const x=i*.257;
  round(props,iron,x,.35,1.48,.022,.59);
  stone(props,iron,x,.66,1.48,.038);
}
for(const s of [-1,1]){
  for(const y of [.23,.59])box(props,iron,s*1.93,y,1.48,2.38,.038,.045);
  const lamp=group(props,s<0?-2.86:3.26,0,s<0?1.16:.12);
  londonStreet.lamp(lamp);
  const light=new THREE.PointLight(0xffa43f,0,3);
  light.position.set(0,1.77,.16);
  lamp.add(light);
  lamps.push(light);
}
const boat=group(props,-.14,-.32,2.38);
boat.scale.setScalar(.91);
steamPacket(boat);
for(const [x,z] of [[-2.67,-.62],[2.52,-1.28],[-1.24,-2.61]]){
  londonStreet.tree(quay,x,z);
}
const draw=mountGallery([buildings,quay,props],1.22,.47,.47);
function lighting(misty){
  scene.fog=misty?new THREE.FogExp2(0x909da2,.027):null;
  sky.intensity=misty?1.15:1.9;
  sun.intensity=misty?1.36:2.5;
  materials.get(amber).emissive.setHex(misty?0xff932d:0x502510);
  lamps.forEach(light=>light.intensity=misty?3:0);
  document.querySelector('#fog').textContent=misty?'晴日':'暮雾';
  draw();
}
document.querySelector('#fog').onclick=()=>lighting(!scene.fog);
lighting(true);

