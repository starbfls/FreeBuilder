const pastoralWater=(()=>{
  const oak=0x724121,iron=0x383c37,wood=0xb8793c,rock=0x898273;
  function spray(g,x,y,z,w,rng){
    for(let n=0;n<19;n++){
      const m=stone(g,n%3?0xc1e4d7:0xf5ffff,x+w*(rng()-.5),y,z+rng()*.52,.14+rng()*.21);
      m.scale.set(1.37,.54,1);
      m.userData.motion='spray';
    }
  }
  function spill(g,x,y,z,w,h,rng){
    const count=Math.ceil(w*6);
    for(let n=0;n<count;n++){
      const u=x+w*((n+.5)/count-.5),offset=rng()*.14;
      const start=[u,y,z],bend=[u,y-.34,z+.29+offset],end=[u,y-h,z+.6+offset];
      const tone=[0x76bdbe,0x93d0ce,0xaddddb,0x639fa9][n%4];
      link(g,tone,start,bend,w/count+.061);
      link(g,tone,bend,end,w/count+.061);
      const streak=box(g,0xe3fbef,u,y-.62,z+.55,.034,.32+rng()*.46,.033);
      Object.assign(streak.userData,{motion:'pfFlow',y,h,z:z+offset});
    }
    spray(g,x,y-h+.09,z+.43,w,rng);
  }
  function wheel(g){
    const spinner=group(g,0,1.66,0);
    spinner.userData.motion='pfWheel';
    for(let j=0;j<20;j++){
      const paddle=group(spinner);paddle.rotation.z=j*Math.PI/10;
      box(paddle,wood,1.61,0,0,.32,.115,1.31);
      for(const s of [-1,1]){
        box(paddle,j%2?oak:0x84542c,1.49,0,s*.627,.28,.503,.133);
        box(paddle,iron,1.622,0,s*.637,.041,.533,.16);
        stone(paddle,iron,1.48,0,s*.715,.049);
        if(j%2===0)box(paddle,wood,.75,0,s*.57,1.44,.129,.125);
      }
    }
    for(const s of [-1,1]){
      round(spinner,iron,0,0,s*.62,.381,.24,.38,16).rotation.x=Math.PI/2;
      for(let j=0;j<6;j++)stone(spinner,0xc3a77d,Math.cos(j*step)*.271,Math.sin(j*step)*.271,s*.761,.044);
      for(let j=0;j<5;j++)box(g,j%2?rock:0xb8a581,0,.17+j*.326,s*1.12,1.08-j*.097,.311,.531);
    }
    round(spinner,iron,0,0,0,.155,3.04).rotation.x=Math.PI/2;
    const rig=group(g,-1.16,0,0);
    for(const s of [-1,1]){
      box(rig,oak,-1.11,3.89,s*.624,2.52,.41,.13);
      box(rig,oak,-1.98,1.89,s*.588,.154,3.78,.154);
      link(rig,wood,[-1.98,2.49,s*.588],[-.64,3.72,s*.588],.133);
    }
    box(rig,wood,-1.13,3.687,0,2.47,.122,1.26);
    box(rig,0x80b9bb,-1.13,3.81,0,2.45,.108,1.137);
    const pour=group(rig,.077,0,0);pour.rotation.y=Math.PI/2;
    spill(pour,0,3.86,0,1.01,1.09,randomSource(12));
    spray(g,-.62,.12,-.091,1.85,randomSource(5));
  }
  function mill(g){
    const shed=group(g,-.88,0,-6.27);
    for(const s of [-1,1]){
      for(let n=-2;n<=2;n++){
        const x=n*1.93;
        for(let k=0;k<4;k++)box(shed,k%2?rock:0xa1987e,x,.148+k*.283,s*1.93,.84-k*.055,.28,.79);
        box(shed,oak,x,2.95,s*1.93,.246,3.69,.251);
        for(const a of [-1,1])link(shed,wood,[x,3.53,s*1.93],[x+a*.93,4.52,s*1.93],.145);
      }
      box(shed,oak,0,4.49,s*1.93,8.52,.277,.28);
      box(shed,wood,0,1.14,s*1.93,8.63,.244,.24);
    }
    for(let j=-11;j<=11;j++)box(shed,j%3?0xab7040:wood,j*.37,1.29,0,.36,.176,4.41);
    const roof=group(shed);roof.rotation.y=Math.PI/2;
    pastoralHouses.roof(roof,4.55,8.91,4.52,1.68,0x735640);
    for(let j=-2;j<=2;j++){
      const truss=group(shed,j*1.92,4.55,0);
      box(truss,oak,0,0,0,.212,.178,4.41);
      box(truss,wood,0,.74,0,.16,1.48,.16);
      for(const s of [-1,1])link(truss,wood,[0,1.54,0],[0,0,s*2.15],.18);
    }
    const saw=group(shed,-.35,1.4,.74);
    for(const z of [-.61,.61])box(saw,iron,0,.21,z,5.32,.132,.11);
    for(const x of [-.7,.7])box(saw,oak,x,1.42,-.57,.14,2.84,.147);
    box(saw,iron,0,1.54,-.34,.274,2.51,.062);
    round(saw,iron,0,2.73,-.22,.433,.12,.43,14).rotation.x=Math.PI/2;
    const log=group(saw,0,.76,0);log.rotation.y=1.57;pastoralForest.log(log,0,0,0,4.83,.41);
    for(let j=0;j<9;j++)for(let n=0;n<3;n++)box(shed,j%2?0xd89a51:0xf2bc74,2.78,1.52+j*.132,-1.28+n*.43,1.94,.118,.41);
    const ramp=group(g,4.04,.63,-4.75);ramp.rotation.x=.214;
    for(let j=-3;j<=3;j++)box(ramp,oak,j*.413,0,0,.39,.14,4.56);
    for(const x of [-.76,0,.76])pastoralForest.log(ramp,x,.414,0,3.59,.357);
    for(const s of [-1,1]){
      const stack=group(g,s*1.27,0,-11.76);stack.scale.setScalar(1.18);pastoralForest.pile(stack);
    }
    batchScenery(g);
    const unit=new THREE.Group();wheel(unit);
    const spinner=unit.children.find(m=>m.userData.motion==='pfWheel');
    spinner.userData.motion=null;spinner.position.y=0;batchScenery(spinner);
    spinner.position.y=1.66;spinner.userData.motion='pfWheel';
    batchScenery(unit);unit.name='millRig';g.add(unit);
    // A rotating shaft and service beams span the bank even on a bend.
    for(const [name,radius,color] of [['shaft',.118,iron],['leftBrace',.088,oak],['rightBrace',.088,oak]]){
      const rod=round(g,color,0,1.66,-2.61,radius,1,radius,9);
      rod.name=name;rod.rotation.x=1.57;rod.scale.y=3;
    }
  }
  function fit(g,i,plan){
    const key=hexKey(i),stream=plan.hydro.get(key),cell=plan.bases.get(key);
    if(!stream)return;
    const lines=hydro.surface(cell,plan).lines;
    const line=lines[0],centre=line[12],a=line[9],b=line[15];
    const unit=g.getObjectByName('millRig'),angle=i.rot*step;
    unit.position.set(centre.x*Math.cos(angle)-centre.z*Math.sin(angle),0,centre.z*Math.cos(angle)+centre.x*Math.sin(angle));
    unit.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x)-angle+(stream.sign<0?Math.PI:0);
    const inner=Math.cos(unit.rotation.y)>0?-1:1;
    for(const [name,dx] of [['shaft',0],['leftBrace',-.44],['rightBrace',.44]]){
      const rod=g.getObjectByName(name);
      const start=new THREE.Vector3(dx,dx?1.13:1.66,inner*1.1).applyQuaternion(unit.quaternion).add(unit.position);
      const finish=new THREE.Vector3(dx-.49,dx?1.15:1.66,-4.26);
      rod.position.lerpVectors(start,finish,.5);
      rod.scale.y=start.distanceTo(finish);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),finish.sub(start).normalize());
    }
  }
  function falls(g,rng){
    for(let j=-8;j<=8;j++){
      const x=j*1.04,h=10.4-5.7*(Math.abs(j)/8)**1.39+rng()*1.27;
      for(let n=0;n<6;n++){
        const z=-1.24-n*.27+(Math.abs(x)>2.5?1.64:0)+rng()*.64;
        const slab=stone(g,[0x777971,0x807e71,0x999381,0x60645a][(j+8+n)%4],x,h*(n+.32)/6,z,1.28);
        slab.scale.set(.96,h*.173,1.4);slab.rotation.z=rng()*.48-.24;
      }
      if(Math.abs(x)>2.7){
        stone(g,0x597341,x,h-.14,-1.18,1.17).scale.y=.55;
        if(j%2)tree(group(g,x,h,-1.26),0,0,2+rng()*2,rng);
      }
    }
    for(let j=0;j<12;j++)stone(g,0x737a65,2.83+rng()*2,1.7,-5.7,1.32+rng()).scale.y=2.21;
    for(let j=0;j<4;j++)tree(g,1+j*1.38,-6.47,4.2+rng()*2,rng);
    for(const s of [-1,1]){
      for(let k=0;k<4;k++)tree(g,s*(5+rng()*3),1.37,2.4+rng()*2,rng);
      for(let k=0;k<9;k++)stone(g,rock,s*(2.27+rng()*2.2),.38,1+rng()*1.52,.68+rng()*.42);
    }
    round(g,0x4c9d9a,0,.088,1.19,2.75,.172,2.74,28).scale.z=.8;
    for(let k=0;k<14;k++)round(g,0xbcebe0,rng()*4-2,.187,1+rng()*1.71,.12+rng()*.38,.015).scale.z=.26;
    // Keep moving components outside the static terrain batch.
    batchScenery(g);
    const sheet=group(g);spill(sheet,0,9.66,-.098,3.71,9.51,rng);
    for(const s of [-1,1]){
      spill(sheet,s*2.15,7.63,-.19,.52,7.35,rng);
      for(let j=0;j<20;j++){
        const tuft=group(g,s*(2.66+rng()*4.21),.62+rng()*6.27,1.13+rng()*.69);
        stone(tuft,j%3?0x637448:0x51683b,0,0,0,.37+rng()*.34).scale.set(1.33,.58,1);
      }
    }
    for(let n=0;n<16;n++)stone(sheet,0xa2d3cb,3.45*rng()-1.7,9.49,-rng()*.91,.42);
    const mistMat=new THREE.MeshBasicMaterial({color:0xe1ffff,transparent:true,opacity:.118,depthWrite:false});
    for(let k=0;k<23;k++){
      const fog=new THREE.Mesh(new THREE.IcosahedronGeometry(.49+rng()*.49,1),mistMat);
      fog.position.set(rng()*4.25-2.1,.54,1+rng()*.81);fog.userData.motion='pfMist';g.add(fog);
    }
    const arc=group(g,0,.59,2.75);
    arc.userData.motion='pfRainbow';arc.visible=daylight(new Date().getHours());
    for(const [j,color] of [0xe06d60,0xf6af53,0xffef98,0x96edab,0x85e2ef,0x998de5].entries()){
      const strip=new THREE.Mesh(new THREE.RingGeometry(3.21-j*.093,3.31-j*.093,56,1,.08,2.98),
        new THREE.MeshBasicMaterial({color,transparent:true,opacity:.31,side:THREE.DoubleSide,depthWrite:false}));
      arc.add(strip);
    }
  }
  const daylight=h=>h>=6&&h<18;
  return {mill,fit,falls,daylight};
})();