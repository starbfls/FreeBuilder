// Pine lake buildings use the same local +X axis as the two-cell lodge.
(()=>{
  const timber=0x714734,oak=0xb98251,ivory=0xffe6b6,red=0xb43828,green=0x244d48;
  const beam=(...args)=>londonFinish.bar(...args);
  function pier(p,x,z,w,d){
    const deck=group(p,x,0,z),n=Math.ceil(w/.28);
    for(let i=0;i<n;i++)box(deck,[oak,0xc38e5a,0xac774c][i%3],(i+.5)*w/n-w/2,.44,0,w/n-.013,.12,d);
    for(const s of [-1,1]){
      const v=s*(d/2-.14);
      box(deck,timber,0,.29,v,w,.19,.16);
      const count=Math.ceil(w/2);
      for(let j=0;j<=count;j++){
        const a=(w-.32)*(j/count-.5);
        round(deck,timber,a,.29,v,.108,1.04);
        round(deck,0xe3b678,a,.817,v,.107,.026);
        for(let l=0;l<2;l++)round(deck,0x443832,a,.64+l*.07,v,.115,.046);
        if(j<count)beam(deck,timber,[a,.02,v],[a+.57,.36,v],.056);
      }
    }
  }
  function windowPane(p,x,y,z,w){
    box(p,ivory,x,y,z,w,.96,.1);
    box(p,0x243b3d,x,y,z+.055,w-.12,.81,.045);
    for(const s of [-1,1]){
      box(p,0xffc15e,x+s*(w-.12)/4,y,z+.082,(w-.21)/2,.72,.025);
      box(p,ivory,x,y+s*.17,z+.105,w-.12,.045,.04);
    }
    box(p,ivory,x,y-.5,z+.02,w+.15,.085,.23);
  }
  function cabin(p,w,d,h,open){
    const paint=open?0x92603e:red,roof=open?0x3e4852:green;
    for(const s of [-1,1]){
      const side=group(p,s*w/2,0,0);side.rotation.y=s*Math.PI/2;
      box(side,paint,0,h/2+.5,0,d,h,.13);
      for(let j=-7;j<=7;j++)box(side,open?timber:0x912f23,j*d/16,h/2+.5,.073,.035,h,.048);
      for(const x of [-d*.26,d*.26])windowPane(side,x,h*.55+.5,.1,.79);
      const face=group(p,0,0,s*d/2);face.rotation.y=s<0?Math.PI:0;
      if(!open||s<0){
        box(face,paint,0,h/2+.5,0,w,h,.14);
        for(let j=0;j<h-.08;j+=.18)box(face,open?timber:0x923124,0,.56+j,.08,w,.033,.026);
        for(const x of [-w*.31,w*.31])windowPane(face,x,h*.54+.5,.11,w*.21);
      }
      for(const a of [-1,1]){
        box(face,ivory,a*w/2,h/2+.46,0,.17,h-.08,.21);
        if(open)beam(face,ivory,[a*w/2,h-.27,.02],[a*(w/2-.78),h+.5,.02],.068);
      }
      const top=h+.5;
      box(face,ivory,0,top-.058,0,w+.08,.13,.22);
      for(let j=0;j<12;j++)box(face,paint,0,top+(j+.5)*w/40,0,w*(1-(j+.56)/12),w/40+.008,.12);
      windowPane(face,0,top+.51,.09,.69);
      const length=(w/2+.32)*Math.hypot(1,.6);
      const wing=group(p,s*(w/2+.32)/2,top+.3*w-.3*(w/2+.32),0);
      wing.rotation.z=-s*Math.atan(.6);
      box(wing,roof,0,0,0,length,.14,d+.75);
      for(let j=-6;j<=6;j++)box(wing,open?0x56606a:0x38625a,0,.084,j*(d+.64)/12,length,.048,.045);
      for(const a of [-1,1])box(wing,ivory,0,-.045,a*(d+.75)/2,length,.15,.075);
    }
    round(p,roof,0,h+.58+.3*w,0,.106,d+.85).rotation.x=Math.PI/2;
  }
  function canoe(p){
    // Twin swept gunwales, tapered planking and raised stems.
    for(const s of [-1,1]){
      let last;
      for(let j=-8;j<=8;j++){
        const t=j/8,v=[t*1.65,.32+.24*t*t,s*.46*(1-t*t)];
        if(last){
          for(let k=0;k<4;k++){
            const lower=([x,y,z])=>[x*(1-k*.018),y-k*.102,z*(1-k*.19)];
            beam(p,k===0?0xf0b671:k===1?0xe3462e:0xa6231b,lower(last),lower(v),k?.067:.046);
          }
        }
        last=v;
      }
    }
    for(const x of [-.64,.64])box(p,oak,x,.27,0,.27,.078,.75);
    box(p,timber,0,.087,0,2.4,.08,.42);
    beam(p,ivory,[-1.12,.41,-.31],[.92,.41,.26],.03);
    box(p,oak,.99,.41,.28,.52,.056,.17).rotation.y=-.27;
  }
  function post(p){
    pier(p,.34,0,5.86,5.05);pier(p,5.96,.28,5.4,1.47);
    cabin(group(p,.16,0,-.57),4.34,3.05,2.65,false);
    box(p,ivory,.16,1.52,1.08,1.06,2.05,.14);
    box(p,green,.16,1.47,1.18,.88,1.95,.09);
    box(p,0xeaba6c,.16,1.92,1.239,.61,.59,.035);
    round(p,0xecbb52,.46,1.32,1.25,.056,.09).rotation.x=1.57;
    box(p,green,.16,2.8,1.2,1.48,.55,.09);
    box(p,ivory,.16,2.8,1.26,.78,.39,.04);
    for(const s of [-1,1])beam(p,red,[.16,2.73,1.29],[.16+s*.38,2.98,1.29],.023);
    box(p,0x8e4735,-1.06,4.12,-1.28,.49,1.58,.46);
    box(p,timber,-1.06,4.94,-1.28,.62,.18,.59);
    round(p,red,2.15,1.04,1.86,.24,1.08,.24,12);
    round(p,red,2.15,1.61,1.86,.29,.15,.17,12);
    box(p,0x331e18,2.15,1.39,2.096,.28,.078,.034);
    round(p,ivory,7.94,1.96,.31,.043,3.14);
    box(p,red,8.48,3.17,.31,1.05,.57,.038);
    box(p,ivory,8.49,3.17,.34,.45,.26,.025);
    canoe(group(p,5.69,0,1.76));
    for(let j=0;j<3;j++){
      const crate=group(p,3.98+j%2*.63,.79+Math.floor(j/2)*.58,.3);
      box(crate,oak,0,0,0,.59,.56,.58);
      for(const s of [-1,1])box(crate,timber,s*.19,0,0,.048,.58,.6);
    }
  }
  function boathouse(p){
    for(const s of [-1,1])pier(p,1.78*s,0,1.07,4.92);
    cabin(group(p,0,0,-.48),3.7,3.45,2.19,true);
    const boat=group(p,0,0,.51);boat.rotation.y=1.57;canoe(boat);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.24,.074,6,16),new THREE.MeshStandardMaterial({color:0xf4512e}));
    ring.position.set(1.86,1.54,1.405);p.add(ring);
    for(const s of [-1,1])box(p,ivory,1.86+s*.24,1.54,1.41,.148,.11,.17);
  }
  function island(p,rng){
    for(const [x,z,r,h] of [[.42,.25,2.68,1.01],[6.49,.21,2.62,.81],[3.46,5.46,2.56,.64],[3.44,1.99,3.19,1.18]]){
      round(p,0x827865,x,h*.38,z,r,h*.94,r*.82,11);
      round(p,0x768146,x,h*.91,z,r*.84,h*.18,r*.73,11);
      for(let i=0;i<18;i++){
        const a=i*2.4,b=r*(.88+rng()*.16);
        const rock=stone(p,[0x938777,0x686663,0xb7af97][i%3],x+b*Math.cos(a),.24,z+b*Math.sin(a),.42+rng()*.41);
        rock.scale.y=.5+rng()*.47;rock.rotation.y=a;
      }
      for(let j=0;j<3;j++){
        const a=j*2.1+x;
        tree(p,x+Math.cos(a),z+Math.sin(a),2.42+rng()*2.5,rng);
        const trunk=p.children.at(-1);trunk.position.y=h-.14;
        stone(p,0x52632d,x+1.55*Math.cos(a),h,z+1.55*Math.sin(a),.48).scale.y=.69;
      }
    }
    pier(p,5.29,5.48,2.66,1.06);
  }
  function buoy(p){
    round(p,red,0,.18,0,.41,.45,.31,12);
    round(p,ivory,0,.53,0,.31,.26,.23,12);
    round(p,red,0,.78,0,.23,.25,.14,12);
    round(p,timber,0,.97,0,.095,.16);
    round(p,0xffbc47,0,1.15,0,.122,.22);
    round(p,red,0,1.29,0,.16,.097,.083);
  }
  function ducks(p,rng){
    const n=2+Math.floor(rng()*3);
    for(let j=0;j<n;j++){
      const duck=group(p,j?-.22-Math.floor((j-1)/2)*.69:.85,0,j?((j%2)-.5)*(.71+rng()*.46):0);
      duck.rotation.y=rng()*.53-.26;
      if(j)duck.scale.setScalar(.52+rng()*.16);
      stone(duck,j?0xeab54f:0x998874,0,.195,0,.55).scale.set(1,.48,.58);
      stone(duck,j?0xd09038:0x804632,.32,.26,0,.28);
      round(duck,ivory,.34,.435,0,.184,.073);
      stone(duck,j?0xffd36e:0x14523e,.39,.59,0,.243);
      box(duck,0xf5a01d,.658,.551,0,.254,.082,.177);
      for(const s of [-1,1]){
        stone(duck,0x211c16,.504,.647,s*.186,.037);
        stone(duck,j?0xad702d:0x5d5655,-.091,.24,s*.25,.31).scale.set(1,.45,.29);
      }
    }
  }
  for(const [id,name,make,cells] of [
    ['pineLakePost','湖心邮局 · 2格',post,[[0,0],[1,0]]],
    ['pineLakeHouse','湖畔船屋',boathouse,[[0,0]]],
    ['pineIslet','湖心松岛 · 3格',island,[[0,0],[1,0],[0,1]]],
    ['pineBuoy','红白浮标',buoy],['pineCanoe','红色独木舟',canoe],['pineDucks','野鸭群',ducks]
  ]){
    catalog[id]=name;
    const build=(g,rng)=>{make(g,rng);batchScenery(g)};
    if(cells)footprints[id]=cells;
    else if(id==='pineDucks')registerProp(id,build);
    assets.build(id,build);
  }
})();
