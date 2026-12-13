const londonBridge=(()=>{
const stoneGrey=0xb6ab97, trim=0xe6d6b7, marine=0x28434d, steel=0x407f98;
const copper=0x467369, gold=0xe0ae56, brick=0x9c503a;

function beam(p,c,a,b,size){
  const u=new THREE.Vector3(...a), v=new THREE.Vector3(...b);
  const mid=u.clone().lerp(v,.5);
  const m=box(p,c,...mid.toArray(),size,u.distanceTo(v),size);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.sub(u).normalize());
}
function tower(landmark,x){
  const p=group(landmark,x,0,0);
  round(p,marine,0,.14,0,1.02,.35,1,10).scale.x=.82;
  round(p,stoneGrey,0,.51,0,.94,.46,.88,10).scale.x=.8;
  box(p,trim,0,.77,0,1.41,.16,1.72);
  for(const z of [-.61,.61]){
    box(p,stoneGrey,0,1.53,z,1.15,1.48,.33);
  }
  {
    const opening=new THREE.Shape();
    opening.moveTo(-.55,0);
    opening.quadraticCurveTo(-.5,.57,0,.74);
    opening.quadraticCurveTo(.5,.57,.55,0);
    opening.lineTo(.55,.83);
    opening.lineTo(-.55,.83);
    const arch=mesh(p,new THREE.ExtrudeGeometry(opening,{depth:1.13,bevelEnabled:false}),
      stoneGrey,-.565,1.52,0);
    arch.rotation.y=Math.PI/2;

  }

  box(p,stoneGrey,0,3.05,0,1.16,1.76,1.42);
  for(const h of [2.26,3.2,3.86])box(p,trim,0,h,0,1.3,.105,1.55);
  for(const s of [-1,1]){
    for(const y of [1.01,1.27,1.53,1.79,2.05]){
      box(p,0xa09481,0,y,s*.779,1.08,.015,.013);
    }
    for(const x of [-.24,.24]){
      box(p,trim,x,1.62,s*.795,.25,.64,.06);
      box(p,marine,x,1.62,s*.83,.147,.51,.025);
      box(p,trim,x,1.61,s*.85,.18,.036,.024);
      box(p,trim,x,1.276,s*.82,.31,.06,.12);
    }
    for(const x of [-.27,0,.27]){
      for(const y of [2.72,3.52]){
        box(p,marine,x,y,.724*s,.13,.35,.038);
        box(p,trim,x,y-.2,.74*s,.19,.04,.05);
      }
    }
    for(const z of [-.64,.64]){
      const t=group(p,s*.55,0,z);
      round(t,trim,0,2.4,0,.157,3.24,.146,8);
      round(t,stoneGrey,0,4.06,0,.19,.23);
      round(t,marine,0,4.49,0,.226,.66,0);
      stone(t,gold,0,4.83,0,.046);
    }
    for(const z of [-.23,0,.23])box(p,marine,.591*s,2.77,z,.036,.5,.122);
  }
  round(p,copper,0,4.35,0,.87,.96,.29,4).rotation.y=Math.PI/4;
  for(const side of [-1,1]){
    for(let n=0;n<7;n++)box(p,trim,(n-3)*.153,3.747,side*.742,.068,.107,.079);
    for(const level of [1.01,1.38,1.74,2.13,2.87,3.51]){
      round(p,stoneGrey,side*.55,level,.64,.169,.054,.169,8);
      round(p,stoneGrey,side*.55,level,-.64,.169,.054,.169,8);
    }
    const crest=group(p,0,2.16,side*.81);
    crest.rotation.y=side<0?Math.PI:0;
    box(crest,marine,0,0,0,.253,.253,.055).rotation.z=Math.PI/4;
    stone(crest,gold,0,0,.053,.092);
  }
  round(p,gold,0,5.08,0,.019,.61);
  box(p,0xb74031,.18,5.28,0,.34,.18,.034);
}

function lodge(shore,x,z){
  const p=group(shore,x,.87,z);
  box(p,brick,0,.42,0,.92,.84,.71);
  for(const s of [-1,1]){
    box(p,trim,0,.44,s*.36,.64,.41,.035);
    box(p,marine,0,.44,s*.39,.56,.34,.028);
    box(p,trim,0,.44,s*.411,.033,.34,.02);
  }
  round(p,marine,0,1,0,.79,.43,.23,4).rotation.y=Math.PI/4;
  box(p,trim,0,.826,0,1,.082,.792);
  for(const s of [-1,1])box(p,trim,s*.414,.42,.36,.065,.84,.072);
  lantern(p,.35,.577,.566);
  box(p,brick,.28,1.21,0,.14,.45,.15);
  box(p,trim,.28,1.453,0,.194,.053,.204);
  for(const s of [-1,1]){
    const side=group(p,s*.468,.468,0);side.rotation.y=s*Math.PI/2;
    box(side,trim,0,0,0,.367,.427,.051);
    box(side,marine,0,0,.029,.279,.353,.034);
    box(side,trim,0,0,.057,.032,.376,.032);
  }
}
// The same section is used by straight streets, bends and the bridge abutments.
const avenueHalf=1.55;
const avenueProfile=[
  [0,2*avenueHalf,.045,0x505054],
  ...[-1,1].flatMap(s=>[[s*(avenueHalf-.09),.17,.076,0xcebea0],
    [s*(avenueHalf-.29),.076,.054,0x35373a],[s*.62,.14,.052,0x585759]])
];

function bridgeRoad(p,scale){
  const limit=width*1.5/scale;
  const start=2.67, finish=limit-.42;
  function profile(x){
    const t=THREE.MathUtils.smoothstep(Math.abs(x),start,finish);
    return {y:THREE.MathUtils.lerp(1.054,.045/scale,t),
      ratio:THREE.MathUtils.lerp(.485/avenueHalf,1/scale,t)};
  }
  const xs=[0,1.3,1.97,start];
  for(let n=1;n<=16;n++)xs.push(start+(finish-start)*n/16);
  xs.push(limit);
  const stations=xs.slice(1).reverse().map(x=>-x).concat(xs);
  function ribbon(color,a,b){
    const xyz=[],index=[];
    stations.forEach((x,n)=>{
      const {y,ratio}=profile(x);
      for(const [z,h] of [a,b])xyz.push(x,y+h/scale,z*ratio);
      if(n){
        const k=n*2;
        index.push(k-2,k-1,k,k,k-1,k+1);
      }
    });
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    g.setIndex(index);g.computeVertexNormals();
    mesh(p,g,color,0,0,0);
  }
  for(const [z,w,h,c] of avenueProfile)ribbon(c,[z-w/2,h-.045],[z+w/2,h-.045]);
  ribbon(steel,[-avenueHalf,-.29],[-avenueHalf,0]);
  ribbon(steel,[avenueHalf,0],[avenueHalf,-.29]);
  ribbon(marine,[avenueHalf,-.29],[-avenueHalf,-.29]);
  for(const s of [-1,1]){
    for(const side of [-1,1]){
      let last;
      for(let j=0;j<=32;j++){
        const x=s*j*(limit-.23)/32;
        const {y,ratio}=profile(x);
        const z=side*(avenueHalf-.075)*ratio;
        const top=[x,y+.226,z];
        box(p,trim,x,y+.11,z,.034,.23,.034);
        if(last)beam(p,trim,last,top,.046);
        last=top;
      }
      let prev;
      for(let j=0;j<=20;j++){
        const t=j/20, x=s*(2.5+t*2.85);
        const {y,ratio}=profile(x);
        const top=[x,y+.3+1.79*(1-t)**2,side*(avenueHalf-.075)*ratio];
        if(prev)beam(p,steel,prev,top,.103);
        if(j%2===0)beam(p,steel,[x,y+.21,top[2]],top,.035);
        prev=top;
      }
      for(const dx of [3.51,5.3,6.53]){
        const {y,ratio}=profile(dx);
        const z=side*(avenueHalf-.075)*ratio;
        round(p,marine,s*dx,y+.395,z,.034,.79);
        lantern(p,s*dx,y+.849,z);
      }
    }
    for(const dx of [3.14,4.29,5.39]){
      const {y,ratio}=profile(dx);
      box(p,stoneGrey,s*dx,(y-.18)/2,0,.51,y-.18,(2*avenueHalf-.15)*ratio);
      box(p,trim,s*dx,.075,0,.68,.15,(2*avenueHalf+.04)*ratio);
    }
    const pad=group(p,s*4.68,0,-s*1.53);
    box(pad,stoneGrey,0,.117,0,1.29,.234,1.02);
    box(pad,trim,0,.254,0,1.36,.096,1.11);
    lodge(group(pad,0,-.57,0),0,0);
  }
  streetClock(group(p,4.59,0,1.62));
}

function build(landmark,shore,scale=0){
  if(scale)bridgeRoad(landmark,scale);
  for(const s of [-1,1]){
    tower(landmark,s*1.97);
    const terrace=group(landmark,s*1.97,0,0);
    for(const side of [-1,1]){
      const front=group(terrace,0,0,side*.743);
      if(side<0)front.rotation.y=Math.PI;
      for(const x of [-.279,0,.279]){
        box(front,trim,x,2.966,0,.205,.048,.077);
        box(front,trim,x,2.746,.012,.023,.331,.033);
        box(front,trim,x,3.536,.012,.026,.316,.044);
        box(front,trim,x,3.636,.006,.173,.027,.059);
      }
      for(const x of [-.492,.492]){
        box(front,trim,x,3.039,.028,.071,1.379,.072);
        beam(terrace,gold,[x*1.219,3.951,side*.609],[x*.414,4.834,side*.204],.023);
      }
      box(front,copper,0,4.039,-.126,.428,.351,.193);
      box(front,marine,0,4.049,-.003,.264,.216,.041);
      round(front,copper,0,4.369,-.106,.379,.362,.014,4).rotation.y=Math.PI/4;
      for(const dx of [-.083,0,.083])box(front,trim,dx,4.046,.029,.022,.211,.024);
      round(front,gold,0,4.571,-.116,.032,.136);
    }
    for(let n=0;n<11;n++){
      const x=-1.42+n*.284;
      box(landmark,marine,x,3.371,s*.396,.044,.405,.064);
      for(const y of [3.19,3.55])stone(landmark,gold,x,y,s*.463,.033);
    }
    box(landmark,marine,0,3.652,s*.36,2.987,.076,.25);
    if(!scale){
      box(shore,stoneGrey,s*4.62,.42,0,.94,.84,3.27);
      box(shore,trim,s*4.62,.84,0,1,.08,3.26);
      lodge(shore,s*4.62,-1.03*s);
      box(landmark,steel,s*2.65,.91,0,5.27,.23,1.08);
      box(landmark,0x847b71,s*2.65,1.034,0,5.25,.04,1.03);
      for(const side of [-1,1]){
        const z=side*.51;
        for(let n=0;n<22;n++){
          box(landmark,trim,s*(.05+n*.242),1.16,z,.029,.23,.029);
        }
        box(landmark,trim,s*2.65,1.28,z,5.26,.048,.045);
        let prev;
        for(let i=0;i<=16;i++){
          const t=i/16, x=s*(2.5+t*2.71), y=1.36+1.79*(1-t)**2;
          if(prev)beam(landmark,steel,prev,[x,y,z],.112);
          if(i%2===0)box(landmark,steel,x,(1.27+y)/2,z,.046,y-1.27,.046);
          prev=[x,y,z];
        }
      }
    }
    const z=s*.36;
    for(const y of [3.19,3.55])box(landmark,trim,0,y,z,3.1,.088,.18);
    for(let i=0;i<10;i++){
      const x=-1.42+i*.284;
      for(const dir of [-1,1])beam(landmark,steel,[x,3.37+.16*dir,z],[x+.284,3.37-.16*dir,z],.041);
    }
  }
  if(!scale)streetClock(group(shore,4.59,.88,1.03));
}
function streetClock(clock){
  round(clock,marine,0,.14,0,.21,.28,.14);
  round(clock,marine,0,.71,0,.079,1.12,.05);
  round(clock,gold,0,1.34,0,.31,.16,.31,24).rotation.x=Math.PI/2;
  for(const s of [-1,1]){
    const face=group(clock,0,1.34,s*.087);
    if(s<0)face.rotation.y=Math.PI;
    round(face,trim,0,0,0,.26,.02,.26,24).rotation.x=Math.PI/2;
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(face,marine,.215*Math.sin(a),.215*Math.cos(a),.019,.022,.031,.011);
    }
    box(face,marine,-.052,.048,.03,.021,.154,.02).rotation.z=.82;
    box(face,marine,.073,.05,.03,.022,.193,.02).rotation.z=-.96;
  }
}
return {build,lodge,streetClock,avenueProfile,avenueHalf};
})();
