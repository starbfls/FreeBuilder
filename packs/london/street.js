const londonStreet=(()=>{
const wood=0x663e30;
const iron=0x203235, brick=0xa5523d, paper=0xedd5ab, roof=0x36434d;
const green=0x164941, gold=0xc99850, ruby=0xb82d22, amber=0xffbd62;
function sign(parent,text,x,y,z,w,h,bg){
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=144;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=bg;ctx.fillRect(0,0,768,144);
  ctx.strokeStyle='#e2b875';ctx.lineWidth=5;ctx.strokeRect(7,7,754,130);
  ctx.fillStyle='#ffe2a8';ctx.textAlign='center';ctx.font='bold 86px Georgia';
  ctx.fillText(text,384,100,710);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  const face=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture}));
  face.position.set(x,y,z);
  parent.add(face);
}

function sash(parent,x,y,z,w,h){
  box(parent,paper,x,y,z,w+.105,h+.11,.095);
  box(parent,iron,x,y,z+.055,w,h,.05);
  box(parent,amber,x,y,z+.086,w-.075,h-.075,.025);
  box(parent,iron,x,y,z+.115,.034,h,.024);
  box(parent,iron,x,y+.07,z+.115,w,.033,.024);
  box(parent,paper,x,y-h/2-.056,z+.03,w+.21,.09,.22);
}

function shop(buildings,x,w,h,wall,trim,label){
  const p=group(buildings,x,0,-1.02);
  box(p,wall,0,h/2,0,w,h,2);
  for(let i=0;i<38;i++){
    const dx=Math.sin(i*73)*(w/2-.12);
    box(p,i%3?0x874737:0xd08b62,dx,1.61+(i*.37)%(h-1.66),1.004,.17,.061,.012);
  }
  for(const side of [-1,1]){
    const face=group(p,side*w/2,0,0);
    face.rotation.y=side*Math.PI/2;
    if(Math.abs(x+side*w/2)>.8){
      for(const j of [-.46,.46])sash(face,j,h-.7,0,.44,.74);
      box(face,iron,.81,h/2,.055,.07,h,.07);
    }
    box(p,trim,side*(w/2-.07),.74,1.07,.15,1.48,.21);
    sash(p,side*w*.233,h-.7,1,.48,.77);
  }
  for(const s of [-1,1]){
    masonry(p,s*(w/2-.086),1.01,1.71,h-1.76,.11);
    flowerBox(p,s*w*.233,h-1.16,1.187,.62);
    box(p,trim,s*w*.43,h+.046,1.122,.13,.177,.12);
  }
  lantern(p,-w*.44,1.12,1.33);
  box(p,trim,0,.76,1.06,w,1.52,.12);
  box(p,iron,-w*.28,.63,1.14,.55,1.26,.08);
  box(p,amber,-w*.28,.85,1.19,.39,.59,.04);
  stone(p,gold,-w*.28+.18,.42,1.21,.046);
  sash(p,w*.15,.74,1.17,w*.47,.79);
  if(trim===green){
    for(let i=0;i<11;i++){
      const height=.14+((i*7)%5)*.032;
      const color=[0x944337,0x325650,0x9a682e,0x543b32][i%4];
      const x=w*.15+(i-5)*.081;
      box(p,color,x,.405+height/2,1.305,.073,height,.055);
      box(p,gold,x,.44,1.336,.068,.018,.012);
    }
  }
  box(p,trim,0,1.5,1.18,w+.03,.34,.28);
  sign(p,label,0,1.5,1.329,w-.04,.305,'#163d39');
  box(p,paper,0,h,0,w+.08,.13,2.1);
  box(p,roof,0,h+.13,0,w+.09,.15,2.16);
  const cap=round(p,roof,0,h+.45,0,1.49,.62,.94,4);
  box(p,roof,0,h+.76,0,w*.71,.066,1.4);
  box(p,trim,0,h+.041,1.073,w+.12,.061,.089);
  cap.rotation.y=Math.PI/4;
  cap.scale.x=w/2;
  box(p,brick,-w*.27,h+.78,-.31,.45,.95,.4);
  box(p,paper,-w*.27,h+1.23,-.31,.54,.11,.5);
  for(const d of [-.12,.12])round(p,0x854632,-w*.27+d,h+1.39,-.31,.086,.26);
}
function phone(kiosk){
box(kiosk,ruby,0,.89,0,.81,1.78,.81);
for(let i=0;i<4;i++){
  const face=group(kiosk);
  face.rotation.y=i*Math.PI/2;
  for(let j=-1;j<=1;j++)for(let k=0;k<6;k++){
    box(face,0x46525a,j*.194,.32+k*.195,.414,.156,.154,.02);
  }
  sign(face,'TELEPHONE',0,1.56,.42,.71,.18,'#8e251f');
}
box(kiosk,ruby,0,1.78,0,.93,.11,.93);
stone(kiosk,ruby,0,1.81,0,.54).scale.set(1,.34,1);
}
function lamp(lamp){
  round(lamp,iron,0,.86,0,.06,1.72,.041);
  round(lamp,iron,0,.22,0,.13,.43,.075);
  round(lamp,amber,0,1.88,0,.16,.41,.235,4).rotation.y=Math.PI/4;
  round(lamp,iron,0,2.18,0,.31,.23,.04,4).rotation.y=Math.PI/4;
}
function tree(quay,x,z,rng){
  let seed=Math.round(Math.abs(112*x+491*z))+43;
  rng=rng||(()=>((seed=seed*16807%2147483647)/2147483647));
  const palettes=[[0x88442b,0xb85b30,0xdb8241],[0xad6d26,0xd39831,0xe6b548],
    [0x863c23,0xb14124,0xce653b],[0x856033,0xaa7937,0xd29b4d]];
  const tones=palettes[Math.floor(rng()*palettes.length)];
  const parent=group(quay,x,0,z);
  const height=1.6+rng()*.5;
  round(parent,wood,0,height/2,0,.135,height,.074);
  for(let n=0;n<8;n++){
    const a=2.4*n,r=(.52-.046*n)*(.8+rng()*.4);
    const leaf=stone(parent,tones[Math.floor(n/3)],Math.cos(a)*r,height-.12+.172*n,Math.sin(a)*r,.48+rng()*.24);
    leaf.scale.y=.83+rng()*.4;
  }
}
return {sign,shop,phone,lamp,tree};
})();
