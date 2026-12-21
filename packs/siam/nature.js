const siamNature=(()=>{
  const {beam,loft,wood,teak,dark,ivory,gold,scale,sides}=siamCraft;
  const green=[0x235940,0x337044,0x518537,0x789c39,0x9ab648];
  function leaf(g,length,w,lift,c){
    // A folded blade with a raised midrib, an arched tip and notched margins.
    const v=[],idx=[];
    const segments=length<1?3:7;
    for(let j=0;j<=segments;j++){
      const t=j/segments,y=lift*t+length*.29*Math.sin(Math.PI*t),z=length*t;
      const r=w*Math.sin(Math.PI*t)**.68*(j%2?.83:1);
      v.push(-r,y-r*.4,z,0,y,z,r,y-r*.62,z);
      if(j)for(const i of [j*3,j*3+1])idx.push(i-3,i,i+1,i-3,i+1,i-2,i-3,i+1,i,i-3,i-2,i+1);
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);
    mesh(g,geo,c,0,0,0);
  }
  function fan(p,r,n=9,palm=false){
    for(let j=0;j<n;j++){
      const a=group(p);a.rotation.y=j*2.4;a.rotation.z=.14*Math.sin(j*3.7);
      const l=r*(.62+.38*(j%5)/4);
      leaf(a,l,r*(palm?.037:.19),r*(.94-1.42*j/n),green[1+j%4]);
      if(palm)for(let k=1;k<=7;k++)for(const s of sides){
        const t=.07+k*.112;
        const b=group(a,0,t*r*(.94-1.42*j/n)+l*.29*Math.sin(t*Math.PI),t*l);
        b.rotation.y=s*(1.28-.67*t);leaf(b,(.31-.16*t)*r,.039*r,-r*(.11+.15*t),green[1+(k+j)%3]);
      }
    }
  }
  function palm(p,h){
    loft(p,teak,[[0,.26],[h*.26,.18,.18,.19],[h*.67,.147,.147,.69],[h,.17,.17,.72]],7);
    for(let j=1;j<16;j++){
      const t=j/16,z=t<.26?.19*t/.26:t<.67?.19+.5*(t-.26)/.41:.69+.03*(t-.67)/.33;
      const r=t<.26?.27-.29*t:.183-.015*Math.sin(t*3);
      round(p,j%3?wood:0xad8046,0,h*t,z,r,.048,r*.98,8);
    }
    fan(group(p,0,h,.72),2.52,10,true);
    for(let k=0;k<4;k++)stone(p,0x9b782b,.21*Math.cos(k*1.6),h-.15,.72+.24*Math.sin(k*1.6),.204);
  }
  // Folded leaf sprays share one buffer. Use a separate deterministic phase
  // so detailing a crown never changes the placement of neighbouring trees.
  function spray(p,x,y,z,r,c,phase,flowers=false){
    const pts=[];
    for(let i=0;i<13;i++){
      const a=i*2.4+phase,t=Math.sqrt((i+.5)/13),u=Math.cos(a),v=Math.sin(a);
      const ox=x+u*t*r*1.12,oz=z+v*t*r*.91,oy=y+r*(.66-.41*t*t);
      const l=r*(flowers?.175:.34)*(1+.23*Math.cos(i*13)),w=l*.52;
      const base=[ox-u*l,oy,oz-v*l],tip=[ox+u*l,oy+l*(flowers?.42:-.25),oz+v*l];
      const mid=[ox,oy+l*.33,oz];
      for(const s of [-1,1]){
        const edge=[ox+s*v*w,oy,oz-s*u*w];
        pts.push(...base,...mid,...edge,...mid,...tip,...edge,...edge,...mid,...base,...edge,...tip,...mid);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    mesh(p,geo,c,0,0,0);
  }
  function canopy(p,h,rng,kind='green'){
    const big=kind==='banyan',fire=kind==='fire',r=big?1.39:.62;
    const trunk=big?r:r*.61;
    loft(p,wood,[[0,trunk],[h*.27,trunk*.59,trunk*.59,.15],[h*.56,trunk*.48,trunk*.48,-.12],[h*.88,trunk*.31]],8);
    for(let j=0;j<(big?13:7);j++){
      const b=group(p);b.rotation.y=j*2.4;
      const z=h*(.19+.23*rng()),y=h*(.73+rng()*.32);
      const root=trunk*(.78+.21*Math.cos(j*2.7));
      loft(b,j%2?teak:wood,[[0,.115,root*1.09,root*.98],[.15,.095,root*.86,root*.81],[root*1.38,.05,.13,root*.42]],5);
      const fork=[0,y*.68,z*.72];
      beam(b,wood,[0,h*.44,0],fork,trunk*.49);
      for(const s of sides)beam(b,teak,fork,[s*r*.78,y+.11,z+.11],r*.23);
      for(let k=0;k<3;k++){
        const x=(k-1)*r*.85,cy=y+k*r*(fire?.29:.45),cz=z+r*(k%2);
        const size=r*(1.46+rng()*.77);
        const crown=stone(b,green[(j%2)+k],x,cy,cz,size);
        crown.scale.set(1.12,fire?.39:.49,.94);
        crown.rotation.y=j*.74+k;
        if(fire)crown.position.y-=size*.13;
        if(k===1){
          const fringe=group(b,x,cy-.16*size,cz+.8*size);
          fringe.rotation.x=.83;
          spray(fringe,0,0,0,size*.58,fire?0xd33c17:green[2+j%2],j);
        }
        const tint=fire?[0xc8311d,0xf26922,0xff9836][k]:green[2+(j+k)%3];
        spray(b,x,cy-(fire?.21:.06)*size,cz,size,tint,j+k);
        if(fire)spray(b,x,cy-size*.13,cz,size,k%2?0xffb03e:0xf5471e,j+1.4,true);
        if(kind==='flower')for(let t=0;t<6;t++){
          const a=rng()*Math.PI*2,d=Math.sqrt(rng())*.94;
          const flower=group(b,x+Math.sin(a)*d*size,cy+size*(.65-.29*d*d),cz+Math.cos(a)*d*size);
          flower.rotation.y=a;flower.rotation.x=.72;
          for(let m=0;m<5;m++){
            const petal=group(flower);petal.rotation.y=m*1.257;
            leaf(petal,.185,.072,.054,ivory);
          }
          round(flower,0xffbe30,0,.053,0,.059,.068,.04,5);
        }
      }
      if(big||j%2===0)for(let k=0;k<3;k++){
        const d=z+rng()*.47,x=(k-1)*.32;
        if(big){
          const end=k===1?0:y*(.19+.13*((j+k)%4));
          loft(group(b,x,0,d),k===1?wood:teak,[[end,k===1?.26:.018],[end+.38,.083,.073,-.09],[y*.86,.062,.054,.06],[y,.118]],5);
        }else if(!fire&&kind!=='flower')beam(b,green[0],[x,y,d],[x+.11,y*(.21+.46*rng()),d-.18],.039);
        else rng();
      }
    }
  }
  function terrain(g,rng,id){
    if(id==='smJungle'){
      const tree=group(g,-.69,0,-.55);tree.rotation.y=rng()*6;
      canopy(tree,5.3+rng()*2,rng);fan(group(g,1.63,1.14,-.44),1.69);
      round(g,wood,1.63,.65,-.44,.14,1.3);
      for(let j=0;j<6;j++){
        const p=group(g,2.38*Math.sin(j),0,2.38*Math.cos(j));
        fan(p,.75+rng()*.77,6);
        for(let k=0;k<2;k++)stone(p,green[j%3],.38*k,.36,0,.49);
      }
    }
    if(id==='smPalms')for(const s of sides)palm(group(g,s*1.24,0,-s*.75),4.13+rng()*2.13);
    if(id==='smBanana')for(let j=0;j<4;j++){
      const p=group(g,1.63*Math.sin(j*1.57),0,1.63*Math.cos(j*1.57));
      round(p,green[1],0,.91,0,.23,1.82,.14);
      fan(group(p,0,1.8),1.49+rng()*.4);
      for(let k=0;k<8;k++)stone(p,0xdac441,.22,.93+k*.085,.15*(k%2),.118);
    }
    if(id==='smRice'){
      for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
        const x=j*.72,z=k*.72;if(Math.abs(z)+Math.abs(x)*.577>3.64)continue;
        for(const s of sides)round(g,k%2?green[3]:green[4],x,.21,z,.077,.42+rng()*.16,.01,4).rotation.z=s*.32;
      }
    }
    if(id==='smRock'){
      for(let j=0;j<6;j++){
        const p=group(g);p.rotation.y=j*2.4;
        const h=4.2+rng()*4+(j===0?2:0),z=j?1.8:0;
        loft(p,j%2?0x85867a:0xa69e82,[[0,1.85,1.66,z],[.36*h,1.56,1.33,z],[.84*h,1.18,1.14,z-.19],[h,.82,.77,z-.34]],7);
        stone(p,green[j%3],0,h,z-.3,1.26).scale.y=.54;
        fan(group(p,0,h+.25,z-.24),.83,6);
        for(let k=0;k<4;k++)stone(p,green[k],.49*k-.66,h*.56,2.92,.427);
      }
    }
    if(id==='smLotus')for(let j=0;j<28;j++){
      const r=rng()*3.05,p=group(g,r*Math.sin(j*2.4),.036+.002*j,r*Math.cos(j*2.4));
      const radius=.28+rng()*.28;
      p.rotation.y=j*1.47;
      mesh(p,new THREE.CylinderGeometry(radius,radius*.92,.038,13,1,false,.15,5.98),green[j%4],0,0,0);
      for(let v=1;v<=5;v++)beam(p,green[3],[0,.022,0],[Math.sin(v)*radius*.87,.022,Math.cos(v)*radius*.87],.012);
      if(j%4===0){
        for(let k=0;k<7;k++){
          const a=group(p);a.rotation.y=k*.898;
          stone(a,j%8?0xff8a9e:0xffced4,0,.14,.12,.128).scale.set(.62,1.46,1);
        }
        stone(p,gold,0,.235,0,.089);
      }
    }
    if(id==='smCourt'&&rng()>.63)for(let j=0;j<3;j++){
      const p=group(g);p.rotation.y=j*step;
      box(p,ivory,0,.011,0,width,.018,.043);
      round(g,j===1?gold:ivory,0,.026+j*.018,0,.81-j*.147,.02,undefined,6);
    }
    if(id==='smGrass'||id==='smClay')for(let j=0;j<14;j++){
      const r=rng()*3.25;
      stone(g,id==='smClay'?0xb06841:green[j%4],r*Math.sin(j),.02,r*Math.cos(j),.093+rng()*.09).scale.y=.47;
    }
  }
  function falls(g){
    for(const s of sides){
      const p=group(g,s*1.85);
      loft(p,0x807d73,[[0,1.73,2.28],[2.43,1.5,2],[5.91,1.38,1.74,-.34],[7.57,1.14,1.28,-.48]],7);
      fan(group(p,0,7.44),1.48);fan(group(p,s*.54,1.25,2.04),1.12);
    }
    loft(g,0x696959,[[0,2,2],[3,1.63,1.65],[6,1.68,1.43,-.58]],7);
    for(let j=0;j<9;j++){
      const x=(j-4)*.26;
      beam(g,j%2?0x86d7ce:0xb8ece0,[x,6.11,.65],[x,.13,2.94],.32,.32);
      const drop=group(g,x,6.11,.81);drop.userData.motion='smFlow';
      box(drop,ivory,0,0,0,.099,.78,.065).rotation.x=-.36;
      stone(g,0xe0fff0,x,.2,3.04,.34);
    }
    round(g,0x58bcb5,0,.067,2.74,1.84,.12,undefined,12).scale.z=.62;
  }
  return {fan,leaf,canopy,terrain,falls,green};
})();
