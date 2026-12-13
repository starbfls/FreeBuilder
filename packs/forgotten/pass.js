const winterPass=(()=>{
  const {rod,snow,iron,bark,teal,amber}=frost;
  function ridge(p,rng){
    for(let i=0;i<11;i++){
      const x=-1.52+i*.98,z=.74*Math.sin(i*2.35);
      const h=1.35+2.89*Math.sin(i*.314)+rng()*.74;
      const rock=group(p,x,0,z);
      rock.rotation.y=rng()*2;
      for(let j=0;j<3;j++){
        const part=group(rock,.58*j,0,.37*j);
        const y=h*(1-j*.28),r=1.41-j*.26;
        const stoneColor=[0x65727e,0x82919b,0x9aa8ad][j];
        const rings=[[],[],[],[]],lean=(rng()-.5)*.8;
        for(let k=0;k<8;k++){
          const a=k*Math.PI/4,dx=r*Math.cos(a),dz=r*Math.sin(a);
          const edge=.55+rng()*.26,slope=y+.46*dx+(rng()-.5)*.45;
          rings[0].push([dx,0,dz]);
          rings[1].push([lean+dx*edge,slope-.11-rng()*.29,dz*edge]);
          rings[2].push([lean+dx*edge,slope,dz*edge]);
          rings[3].push([lean+dx*.33,y+.24+dx*.18,dz*.33]);
        }
        for(let n=0;n<3;n++){
          const verts=[],lo=rings[n],hi=rings[n+1];
          for(let k=0;k<8;k++){
            const l=(k+1)%8;
            verts.push(...lo[k],...hi[k],...lo[l],...hi[k],...hi[l],...lo[l]);
            if(n===2)verts.push(...hi[k],lean,y+.35,0,...hi[l]);
          }
          const geo=new THREE.BufferGeometry();
          geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
          mesh(part,geo,[stoneColor,0xbbcbd5,snow][n],0,0,0);
        }
      }
    }
    for(const x of [0,5.1,7.44]){
      const pine=group(p,x,0,1.94);pine.scale.setScalar(.43+rng()*.29);
      frost.tree(pine,rng,'winterFir');
    }
  }
  function bell(p){
    for(let n=0;n<3;n++)frost.slab(p,0x757880,0,n*.21,0,3.44-n*.48,.18,2.77-n*.36);
    for(const s of [-1,1]){
      for(const z of [-.69,.69]){
        box(p,bark,s*.97,2.13,z,.23,3.12,.23);
        box(p,iron,s*.97,.94,z,.29,.45,.29);
        rod(p,bark,[s*.97,2.72,z],[s*.27,3.48,z],.085);
        rod(p,bark,[s*.97,3.52,z],[0,4.52,z],.105);
      }
      const roof=group(p,s*.79,3.94,0);roof.rotation.z=-s*.69;
      frost.slab(roof,teal,0,0,0,2.11,.15,2.68);
      for(let j=-4;j<=4;j++)box(roof,0xd8e3ea,0,.27,j*.29,2.06,.073,.043);
      box(p,bark,0,3.48,s*.72,2.84,.22,.24);
    }
    box(p,bark,0,3.42,0,.24,.31,1.61);
    round(p,0xb18a50,0,2.81,0,.54,1,.29,16);
    round(p,0xcba365,0,2.32,0,.68,.22,.51,16);
    round(p,iron,0,2.19,0,.14,.23);
    round(p,0x92603e,0,1.55,0,.034,1.27);
    box(p,0xa83928,0,1.06,0,.16,.41,.13);
    for(const x of [-1.25,1.25]){
      round(p,iron,x,1,1,.075,1.26);
      round(p,amber,x,1.65,1,.16,.41);
      round(p,iron,x,1.91,1,.27,.25,.04);
    }
  }
  function fox(p,rng,arctic=false){
    const g=group(p),red=arctic?(rng()>.5?0xd5dfe6:0xc2d0da):rng()>.5?0xc25224:0xb74924,cream=arctic?0xffffff:0xffebcc;
    g.scale.setScalar(.88+.21*rng());
    stone(g,red,0,.64,0,.47).scale.set(1.39,.76,.66);
    stone(g,cream,.35,.56,0,.29);
    for(const s of [-1,1])for(const x of [-.35,.35]){
      round(g,iron,x,.18,s*.14,.065,.36,.078);
      stone(g,red,x,.45,s*.14,.17).scale.y=1.55;
    }
    const head=group(g,.51,.89,0);head.userData.motion='horseHead';
    stone(head,red,0,0,0,.343);
    stone(head,cream,.24,-.091,0,.193).scale.x=1.38;
    stone(head,iron,.46,-.064,0,.071);
    for(const s of [-1,1]){
      round(head,iron,-.07,.31,s*.18,.138,.37,.01,4);
      round(head,red,-.04,.28,s*.18,.139,.31,.02,4);
      stone(head,iron,.258,.049,s*.151,.044);
    }
    const tail=group(g,-.44,.59,0);tail.userData.motion='tail';
    if(arctic)tail.scale.set(1,1.36,1.26);
    stone(tail,red,-.41,-.14,0,.268).scale.x=1.99;
    stone(tail,cream,-.81,-.12,0,.164).scale.x=1.55;
  }
  return {ridge,bell,fox};
})();

function snowPassDistrict(){
  const data=[],rows=['  fddbf',' bddddd','rtdddbf',' tddddd','  tddf'];
  const types={f:'winterFir',b:'birches',d:'drift',t:'thaw',r:'rowanWood'};
  rows.forEach((row,r)=>[...row].forEach((ch,q)=>{
    if(types[ch])data.push(tile(q-Math.floor(r/2),r,types[ch]));
  }));
  for(const [q,r,id] of [[3,0,'snowRidge'],[1,2,'passBell'],[2,2,'icePool'],[3,2,'redFox'],
    [2,1,'crows'],[4,1,'redRowan'],[1,4,'snowBirch'],[2,4,'redFox']])data.push(tile(q,r,id));
  for(let q=0;q<=5;q++)data.push(makePath(q,3,'rail'));
  return data;
}
