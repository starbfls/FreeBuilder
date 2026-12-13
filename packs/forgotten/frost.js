const frost=(()=>{
  const snow=0xe1e7eb,blue=0xb3c3cf,iron=0x394147,brick=0x995745,stoneGrey=0x878384,
    pale=0xc9bdab,teal=0x497b78,amber=0xffce81,bark=0x594740;
  const {rod}=suCraft;
  const colors={drift:0xd9e1eb,thaw:0x858185,permafrost:0x706765,frozenSquare:0xa2a1a1,
    birches:0xd9e1eb,winterFir:0xd9e1eb,rowanWood:0x858185,deadGrove:0x858185};
  function powder(p,x,y,z,r){
    const m=stone(p,snow,x,y,z,r);m.scale.set(1,.08,.54);m.rotation.y=x*3+z;
  }
  function tree(p,rng,id){
    const fir=id==='winterFir',birch=id==='birches',rowan=id==='rowanWood';
    const h=3.38+rng()*1.64,c=birch?0xd4cfc5:bark;
    if(fir){
      round(p,bark,0,h*.45,0,.19,h*.9,.078);
      for(let j=0;j<5;j++){
        const r=1.41-j*.21,y=h*(.34+j*.146);
        round(p,0x345149,0,y,0,r,1.98,.034,9);
        round(p,snow,0,y+.19,0,r*.91,1.74,.026,9);
        for(let k=0;k<8;k++){
          const a=k*.785+j*.24;
          const branch=group(p,0,y-.51+rng()*.16,0);
          branch.rotation.y=a;
          const tip=stone(branch,0x304c45,r*.69,-.17,0,.41);
          tip.scale.set(r*1.28,.53,r*.85);
          const cap=stone(branch,snow,r*.66,.011,0,.42);
          cap.scale.set(r*1.24,.44,r*.8);cap.rotation.z=-.22;
        }
        for(let k=0;k<6;k++)powder(p,r*.72*Math.sin(k*1.05),y-.53,r*.72*Math.cos(k*1.05),r*.32);
      }
      return;
    }
    const lean=rng()*.52-.26;
    rod(p,c,[0,0,0],[lean,h*.52,0],birch?.084:.17);
    rod(p,c,[lean,h*.52,0],[0,h,0],.066);
    for(let i=0;i<12;i++){
      const a=i*2.4,t=i/12,r=1.41-t*.81;
      const x=Math.cos(a)*r,z=Math.sin(a)*r,y=h*(.45+t*.53);
      if(birch)box(p,iron,lean*(1-Math.abs(2*t-1)),t*h,0,.184,.073,.177);
      const end=[x,y+.32,z];
      rod(p,c,[lean*(1-t),y-.64,0],end,.053);
      for(const s of [-1,1]){
        const v=[x+s*.39,y+.67+rng()*.39,z+s*.24];
        rod(p,bark,end,v,.027);
        if(rowan)for(let k=0;k<4;k++)stone(p,k%2?0xa93429:0xc24831,v[0]+k*.084,v[1]-.06*(k%2),v[2],.109);
      }
      if(i%2===0)powder(p,x,y+.36,z,.29);
    }
  }
  function plot(id,p,rng){
    round(p,0x574e4c,0,-.59,0,3.85,.4,4,6);
    round(p,0x827571,0,-.3,0,4,.2,4,6);
    round(p,colors[id],0,-.1,0,4,.2,4,6);
    const patch=['thaw','rowanWood','deadGrove'].includes(id);
    for(let j=0;j<(patch?31:14);j++){
      const a=j*2.4,r=Math.sqrt(rng())*2.93;
      const x=r*Math.cos(a),z=r*Math.sin(a);
      if(id==='permafrost'||patch&&j%5===0){
        for(let n=-1;n<=1;n++)box(p,0x957957,x+n*.054,.136,z,.033,.29,.032).rotation.z=n*.45;
      }else rng(); // Preserve the saved woodland layout without polygonal snow patches.
    }
    if(id==='frozenSquare')for(let j=-5;j<=5;j++){
      const z=j*.57,w=Math.min(width,(3.69-Math.abs(z))*3.46);
      for(let k=0;k<5;k++)box(p,(k+j)%2?0x949399:0xa19ea1,((k+.5)/5-.5)*w,.011,z,w/5-.019,.024,.547);
    }
    if(!['winterFir','rowanWood','birches','deadGrove'].includes(id))return;
    for(let j=0;j<4;j++){
      const g=new THREE.Group(),a=j*1.57+rng()*.62;
      tree(g,rng,id);briarStone.batch(g);
      g.scale.setScalar(.59+rng()*.55);g.position.set(1.92*Math.cos(a),0,1.92*Math.sin(a));p.add(g);
    }
  }
  function slab(p,c,x,y,z,w,h,d){
    box(p,c,x,y+h/2,z,w,h,d);
    box(p,snow,x,y+h+.056,z,w+.077,.112,d+.081);
  }
  function windowAt(p,x,y,z,w,h,lit=false){
    box(p,pale,x,y,z,w+.109,h+.114,.114);
    box(p,lit?amber:0x35424f,x,y,z+.064,w,h,.064);
    box(p,iron,x,y,z+.113,.045,h,.046);
    box(p,iron,x,y+h*.173,z+.113,w,.041,.046);
    for(const s of [-1,1])box(p,0x64605a,x+s*w*.475,y,z+.111,.037,h,.043);
    if(lit)box(p,0xd39865,x-w*.24,y-h*.15,z+.103,w*.41,h*.6,.012);
    box(p,stoneGrey,x,y-h/2-.078,z+.084,w+.19,.094,.21);
    box(p,snow,x,y-h/2,z+.11,w+.15,.082,.211);
  }
  function stairs(p,x,z,w,n=4){
    for(let i=0;i<n;i++)box(p,stoneGrey,x,.064*(n-i),z+i*.29,w,.128*(n-i),.312);
  }
  return {snow,blue,iron,brick,stoneGrey,pale,teal,amber,bark,rod,colors,powder,tree,plot,slab,windowAt,stairs};
})();
