const step = Math.PI / 3;
const width = Math.sqrt(48);
const catalog = {
  grass:'青草地', forest:'松树林', meadow:'花草甸', river:'河流', bend:'河湾',
  road:'石板路', turn:'弯道', bridge:'木桥河段',
  lake:'湖泊',wide:'宽河道',openWater:'纯水面',
  office:'松风邮局',lodge:'林舍 · 2格',hall:'会馆 · 3格',estate:'庄园 · 4格', bench:'长椅', post:'邮筒', lamp:'路灯', pine:'松树'
};

const makers = {lodge,hall,estate,office:buildPostOffice, bench:buildBench, post:buildPost, lamp:buildLamp,
  pine:p=>tree(p,0,0,3.7)};

const terrain = Object.keys(catalog).filter(type=>!Object.hasOwn(makers,type));

function road(p,curve){
  const half=width/2;
  for(const angle of [0,curve?2*step:Math.PI]){
    const arm=group(p);
    arm.rotation.y=angle;
    box(arm,0xc2ae8b,half/2,.034,0,half,.07,1.8);
    for(let i=0;i<4;i++) for(const s of [-1,1]){
      box(arm,(i+s+1)%3?0xe1ceab:0xd3c099,1.2+i*.64,.098,s*.41,.59,.076,.77);
    }
  }
  round(p,0xe1ceab,0,.1,0,.89,.075,.89,8);
}

function buildTerrain(p,type,seed=0){
  round(p,0x725743,0,-.59,0,3.85,.4,4,6);
  round(p,0xb47c55,0,-.3,0,4,.2,4,6);
  round(p,0x94a95e,0,-.1,0,4,.2,4,6);
  if(type==='forest') forest(p,seed);
  if(type==='road'||type==='turn') return road(p,type==='turn');
  if(streams.includes(type)){
    river(p,type,seed);
    if(type==='bridge'){
      const deck=group(p);
      deck.rotation.y=step/2;
      for(const s of [-1,1]){
        for(let i=0;i<3;i++) box(deck,0xe1ceab,0,.065,s*(2.08+i*.55),1.6,.13,.54);
      }
      for(let i=-5;i<=5;i++) box(deck,0xb97946,0,.23,i*.34,1.62,.21,.32);
      for(const s of [-1,1]){
        for(let i=-1;i<=1;i++) box(deck,wood,s*.77,.55,i*1.58,.14,1,.14);
        box(deck,wood,s*.77,.94,0,.14,.13,3.4);
      }
    }
    return;
  }
  for(let i=0;i<(type==='meadow'?30:7);i++){
    const a=i*2.4, r=type==='meadow'?Math.sqrt(i)*.56:2.7+.3*Math.cos(i*5);
    const x=r*Math.cos(a),z=r*Math.sin(a);
    stone(p,i%2?0x718f40:0x628346,x,.095,z,.23);
    for(let j=-1;j<=1;j++){
      stone(p,[0xffd568,0xffeee0,0xe98966,0xbe9ac9][i%4],x+j*.145,.29-j*j*.06,z+j*.08,.1);
    }
  }
}

// All copies share geometry and materials.
const library = {};
for(const type of Object.keys(catalog)){
  const model = new THREE.Group();
  if(waters.includes(type)) model.add(waterModel({type,q:0,r:0,rot:0},new Map()).clone());
  else if(terrain.includes(type)) buildTerrain(model,type);
  else makers[type](model);
  library[type]=model;
}


