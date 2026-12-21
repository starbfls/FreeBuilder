// Siamese halls face +Z. Roof courses follow a flared, stepped gable.
const siamCraft=(()=>{
  const {beam,loft}=nileCraft;
  const gold=0xf5b534,light=0xffdb76,red=0xa13222,jade=0x137364,blue=0x18505c,
    ivory=0xffedd0,sand=0xcfaa79,wood=0x703925,teak=0xad6032,dark=0x3d2927,brick=0xad5032;
  const sides=[-1,1];
  function scale(g,n){g.scale.setScalar(n);return g}
  function flare(g,x,y,z,n){
    const p=group(g,x,y,z);
    loft(p,gold,[[0,.106,.1],[.22,.13,.09,.06],[.5,.075,.05,.22],[.79,.019,.016,.25],[.86,.003,.003,.19]],6);
    p.scale.setScalar(n);
  }
  function gable(g,w,d,h,c,rich=true){
    const W=w/2,D=d/2;
    const profile=[[0,1],[.29,.62],[.68,.17],[1,0]];
    const path=new THREE.Shape([...profile.slice(1).reverse().map(([x,y])=>new THREE.Vector2(-x*W,y*h)),
      ...profile.map(([x,y])=>new THREE.Vector2(x*W,y*h))]);
    mesh(g,new THREE.ExtrudeGeometry(path,{depth:d,bevelEnabled:false}),rich?red:c,0,0,-D);
    for(const s of sides){
      const xy=([x,y])=>[s*x*W,y*h];
      for(let j=1;j<4;j++){
        const a=xy(profile[j-1]),b=xy(profile[j]);
        // Flat tile strips run parallel to the ridge.
        const m=box(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,0,Math.hypot(a[0]-b[0],a[1]-b[1])+.036,.123,d+.23);
        m.rotation.z=Math.atan2(b[1]-a[1],b[0]-a[0]);
        const count=Math.ceil(d/.52);
        for(let k=1;k<count;k++){
          const z=d*(k/count-.5);
          beam(g,c,[a[0],a[1]+.067,z],[b[0],b[1]+.067,z],.05);
        }
        for(const z of sides)beam(g,rich?gold:teak,[...a,z*(D+.14)],[...b,z*(D+.14)],.142);
      }
      box(g,rich?gold:teak,s*W,0,0,.15,.19,d+.38);
      if(!rich)continue;
      const p=group(g,0,0,s*(D+.15));if(s<0)p.rotation.y=Math.PI;
      box(p,gold,0,0,0,w,.14,.12);
      for(const k of sides){
        const horn=group(p,k*W,0);horn.rotation.y=k*Math.PI/2;flare(horn,0,0,0,.77);
        for(let j=1;j<=4;j++){
          const x=j*W*.145;
          beam(p,light,[0,.12,0],[x*k,h*(.83-.17*j),.02],.061);
          stone(p,j%2?jade:gold,k*x,.136,.04,.078);
        }
      }
      for(let j=0;j<3;j++)box(p,j===1?blue:gold,0,h*.36,.07+j*.037,W*(.33-.104*j),W*(.33-.104*j),.05).rotation.z=Math.PI/4;
      flare(p,0,h,0,1.12);
    }
    box(g,rich?gold:dark,0,h,0,.117,.127,d+.4);
  }
  function column(g,x,z,h){
    round(g,ivory,x,h/2,z,.177,h,.132,8);
    for(const [y,r,d,c] of [[.18,.27,.36,red],[.39,.24,.084,gold],[h-.51,.174,.14,jade],[h-.37,.19,.09,gold],[h-.19,.18,.32,gold]])
      round(g,c,x,y,z,r,d,y===h-.19?.29:r,8);
  }
  function stairs(g,w,n,rise,run,c=ivory,naga=true){
    for(let j=0;j<n;j++){
      const h=rise*(1-j/n);
      box(g,j%2?c:sand,0,h/2,run*(j+.5)/n,w,h,run/n+.008);
    }
    if(naga)for(const s of sides){
      const p=group(g,s*w/2);
      beam(p,red,[0,rise+.22,0],[0,.24,run],.22,.28);
      beam(p,gold,[0,rise+.4,0],[0,.42,run],.135);
      for(let j=-1;j<2;j++)flare(p,j*.123,.27,run,.88-.18*Math.abs(j));
    }
  }
  function hall(g,w,d,c,tiers=3){
    for(const [y,a,b] of [[.18,.36,.16],[.41,.11,.29],[.56,.19,0]])
      box(g,y===.41?gold:ivory,0,y,0,w+b,a,d+b);
    box(g,red,0,2.1,0,w-1.42,3,d-1.69);
    for(const s of sides){
      for(let j=0;j<5;j++)column(g,s*(w/2-.23),(j-2)*(d-.56)/4,3.8);
      const f=group(g,0,.62,s*(d/2-.82));if(s<0)f.rotation.y=Math.PI;
      for(const k of [-1,0,1]){
        const x=k*(w-1.71)*.33,h=k?1.67:2.27;
        box(f,gold,x,2.37-h/2,0,.95,h,.15);
        box(f,blue,x,2.37-h/2,.095,.73,h-.19,.066);
        for(const a of [-1,0,1])box(f,light,x+a*.23,2.37-h/2,.14,.035,h-.23,.036);
        box(f,gold,x,2.46,.091,.53,.53,.1).rotation.z=Math.PI/4;
      }
      for(const k of sides)column(g,k*1.04,s*(d/2-.25),3.8);
      for(let j=-1;j<2;j++){
        box(g,gold,s*(w/2-.7),2.16,j*d*.21,.13,1.56,.87);
        box(g,blue,s*(w/2-.62),2.16,j*d*.21,.09,1.31,.65);
      }
    }
    for(let j=0;j<tiers;j++){
      const p=group(g,0,3.68+j*.84);
      box(p,gold,0,-.076,0,w+.57-j*.66,.17,d+.56-j*.8);
      gable(p,w+1-j*.66,d+.98-j*.8,1.92+j*.14,j===1?0xc44021:c);
    }
  }
  function spire(g,n=1){
    const p=scale(group(g),n);
    loft(p,gold,[[0,.65],[.46,.5],[1.24,.24],[2.16,.11],[3.6,.004]],10);
    for(let j=0;j<8;j++)round(p,j%2?light:gold,0,.18+j*.235,0,.69-j*.074,.105,.63-j*.074,10);
    stone(p,light,0,2.42,0,.1);
  }
  function stupa(g){
    for(let j=0;j<4;j++)round(g,j%2?sand:ivory,0,.16+j*.3,0,2.48-j*.22,.31,2.42-j*.22,8);
    loft(g,gold,[[1.18,1.78],[1.53,1.94],[1.71,1.7],[2.27,1.39],[2.64,1.46],[2.8,1.32],[3.48,1.19],[4.09,.92],[4.46,.42]],20);
    for(const [h,r] of [[1.63,1.91],[2,1.63],[2.49,1.51],[2.8,1.46],[4.38,.67]])
      round(g,light,0,h,0,r,.12,r-.05,20);
    box(g,red,0,4.58,0,1.04,.39,1.04);
    spire(group(g,0,4.78),1.25);
  }
  function palace(g){
    for(let j=0;j<3;j++)box(g,j===1?sand:ivory,0,.17+j*.32,0,15-j*.32,.34,10.4-j*.32);
    hall(group(g,0,.98),5.37,8.35,jade);
    for(const s of sides){
      const wing=group(g,s*5.69,.96,-.58);wing.rotation.y=s*Math.PI/2;
      hall(scale(wing,.746),6.38,6.6,red,2);
      for(const z of sides)stupa(scale(group(g,6.29*s,.98,z*3.94),.364));
      for(let j=0;j<6;j++)box(g,gold,s*(2.37+.56*j),1.27,4.7,.105,.66,.11);
      box(g,red,s*3.79,1.64,4.7,3.16,.14,.18);
    }
    for(let j=0;j<5;j++){
      const r=2.61-j*.36;
      round(g,j%2?red:jade,0,7+j*.68,0,r,.69,r*.62,4).rotation.y=Math.PI/4;
      round(g,gold,0,6.72+j*.68,0,r+.12,.13,r,4).rotation.y=Math.PI/4;
      for(const s of sides)for(const k of sides)flare(g,s*r*.7,6.74+j*.68,k*r*.7,.64);
    }
    spire(group(g,0,10.08),1.34);stairs(group(g,0,0,4.36),3.65,9,1.56,3.23);
    for(const s of sides)guardian(group(g,s*2.7,0,6.24));
  }
  function guardian(g){
    box(g,sand,0,.19,0,1,.38,1);
    loft(g,jade,[[.37,.38],[.91,.32],[1.45,.49],[1.6,.27]],8);
    stone(g,red,0,1.87,0,.42);
    for(const s of sides){
      stone(g,ivory,s*.146,1.94,.34,.075);
      beam(g,gold,[s*.46,1.43,0],[0,1.18,.48],.17);
    }
    round(g,gold,0,1,.52,.082,1.56);spire(group(g,0,2.09),.51);
  }
  function prang(g){
    for(let j=0;j<4;j++){
      const r=3.12-j*.385,y=j*1.27;
      round(g,ivory,0,y+.61,0,r,1.25,r-.32,12);
      for(const [dy,c] of [[.08,sand],[.27,jade],[.41,ivory],[1.18,red]])round(g,c,0,y+dy,0,r+.11-.2*dy,.124,r-.2*dy,12);
      for(let k=0;k<12;k++){
        const p=group(g,0,y);p.rotation.y=(k+.5)*Math.PI/6;
        box(p,ivory,0,.78,r-.19,.34,.73,.4);
        box(p,k%2?gold:blue,0,.82,r+.03,.208,.208,.07).rotation.z=.785;
      }
    }
    for(let j=0;j<9;j++){
      const r=1.79-.089*j-.009*j*j,y=5+j*.7;
      round(g,ivory,0,y+.36,0,r,.78,r-.12,12);
      round(g,j%2?jade:sand,0,y+.09,0,r+.096,.138,r+.08,12);
      for(let k=0;k<8;k++){
        const a=k*Math.PI/4;
        round(g,ivory,r*Math.sin(a),y+.49,r*Math.cos(a),r*.167,.94,.037,5);
      }
    }
    spire(group(g,0,11.3),.82);
  }
  function dawn(g){
    for(let j=0;j<3;j++)round(g,j===1?sand:ivory,0,.28+j*.52,0,8.1-j*.43,.56,7.99-j*.43,8);
    prang(group(g,0,1.55));
    for(let j=0;j<4;j++){
      const p=group(g);p.rotation.y=j*Math.PI/2;
      prang(scale(group(p,4.19,1.58,4.19),.443));
      stairs(group(p,0,1.58,1.93),1.13,15,4.67,3.43);
      stairs(group(p,0,0,6.57),2.41,8,1.59,2);
    }
  }
  return {beam,loft,gold,light,red,jade,blue,ivory,sand,wood,teak,dark,brick,sides,scale,flare,gable,column,stairs,hall,spire,stupa,palace,guardian,dawn};
})();
