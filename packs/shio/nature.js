const shioNature=(()=>{
  const {beam,wood,ink,oak}=shioCraft;
  const colors={siMoss:0x829954,siCourt:0xbdb099,siPebble:0xb6aaa0,siAsh:0x655f60,
    siBasalt:0x626963,siBeach:0xe9cf98,siWood:0x637c46,siBamboo:0x819451,
    siGrove:0x839554,siCape:0x829354,siReeds:0x9ca159,siPaddy:0x84a890,siTeaField:0x81954b};
  const leaves={
    pine:[0x254837,0x356345,0x53743c],redpine:[0x3e613e,0x516e39,0x72873f],
    cherry:[0xe39caa,0xf6bec2,0xffd9cf],maple:[0x9e3626,0xc55826,0xdb812a],
    green:[0x45652f,0x739331,0x9bb143],spirit:[0xa977b2,0xd398ce,0xf0c7e2],
    willow:[0xca7890,0xe89fb0,0xf6c1c5],wisteria:[0x564f83,0x927cbd,0xb6a2dc]
  };
  // A spreading crown for mountain cherries, cascading sprays for the
  // weeping variety and a heavier, forked trunk for the sacred tree.
  function sakura(g,kind,rng){
    const sacred=kind==='spirit',droop=kind!=='cherry',palette=leaves[kind];
    const bark=sacred?0x503642:0x583931;
    const twig=(a,b,r,t)=>{
      const v=b.clone().sub(a),center=a.clone().lerp(b,.5);
      const m=round(g,bark,...center.toArray(),r,v.length()+.045,t,7);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
    };
    const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
    const trunk=[vec(0,-.04,0),vec(.1,.84,.07),vec(-.16,1.52,0),vec(.19,2.38,.1),vec(-.06,3.21,0)];
    for(let j=0;j<4;j++)twig(trunk[j],trunk[j+1],(sacred?.31:.21)-j*.042,.165-j*.034);
    const petals=[[],[],[]],centers=[];
    function flower(pos,a,size,tone){
      // Five cupped petals, oriented outwards around each spray.
      const normal=vec(Math.cos(a),.28+rng(),Math.sin(a)).normalize();
      const u=vec(-Math.sin(a),0,Math.cos(a)),v=normal.clone().cross(u);
      const point=(angle,r,h)=>pos.clone().addScaledVector(u,size*r*Math.cos(angle))
        .addScaledVector(v,size*r*Math.sin(angle)).addScaledVector(normal,h*size).toArray();
      for(let j=0;j<5;j++){
        const t=j*Math.PI*.4;
        const A=point(t-.57,.63,.1),B=point(t,1,.28),C=point(t+.57,.63,.1);
        petals[tone].push(...pos.toArray(),...A,...B,...pos.toArray(),...B,...C);
      }
      centers.push(...point(0,.23,.09),...point(2.1,.23,.09),...point(4.2,.23,.09));
    }
    for(let j=0;j<9;j++){
      const a=j*2.4+rng()*.39,dx=Math.cos(a),dz=Math.sin(a);
      const at=(r,y,w=0)=>vec(dx*r-dz*w,y,dz*r+dx*w);
      if(j<6)twig(trunk[0].clone().setY(.28),at(.49+rng()*.32,.015),.129,.026);
      const reach=(1.68+rng()*.32)*(1-.078*j),y=(droop?2.54:1.98)+j*.176;
      const fork=at(reach*.56,y-.56,.17);
      twig(trunk[1+Math.floor(j/3)],fork,.134,.077);
      for(const s of [-1,1]){
        const end=at(reach,y+.23*rng(),s*.35);
        twig(fork,end,.078,.031);
        for(let k=0;k<4;k++){
          const b=a+k*2.4,center=end.clone().add(vec(.32*Math.cos(b),k*.132-.11,.32*Math.sin(b)));
          const r=.33+rng()*.27;
          const ball=mesh(g,new THREE.IcosahedronGeometry(r),palette[k===0?0:k===3?2:1],...center.toArray());
          ball.scale.set(1.16,.71,.97);ball.rotation.y=b;
          for(let l=0;l<4;l++){
            const t=b+l*1.57;
            const tip=center.clone().add(vec(.95*r*Math.cos(t),r*(.18+rng()*.41),.89*r*Math.sin(t)));
            flower(tip,t,.103+rng()*.098,l%3);
          }
        }
        if(droop)for(let k=0;k<2;k++){
          const length=.79+rng()*1.34;
          let prev=end;
          for(let l=1;l<=6;l++){
            const f=l/6,next=at(reach+.55*Math.sin(f*2.1)+k*.26,y+.24-length*f,s*(.36+.19*f));
            twig(prev,next,.026,.015);prev=next;
            stone(g,palette[(l+k)%3],...next.toArray(),.205-.092*f).scale.y=1.28;
            flower(next.clone().add(at(.14,0)),a,.143-.043*f,2);
          }
        }
      }
    }
    for(const [j,coords] of [...petals,centers].entries()){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));geo.computeVertexNormals();
      mesh(g,geo,[palette[1],palette[2],0xffebeb,0xe6a24e][j],0,0,0);
    }
    if(sacred){
      const rope=mesh(g,new THREE.TorusGeometry(.343,.057,6,18),0xc79751,.09,.91,.08);
      rope.rotation.x=Math.PI/2;
      for(let j=0;j<7;j++)box(g,0xffefcf,.09+.35*Math.cos(j*.9),.77,.08+.35*Math.sin(j*.9),.085,.25,.034).rotation.z=.31;
    }
  }
  function plant(p,kind,rng){
    const g=group(p),s=.88+rng()*.22;
    g.scale.setScalar(s);g.rotation.y=rng()*6.28;
    if(kind==='cedar'||kind==='cypress'){
      const cedar=kind==='cedar',h=cedar?5.8:4.2,spray=foliageSpray(g);
      round(g,wood,0,h*.45,0,.2,h*.9,.069);
      const palette=cedar?[0x173f36,0x245841,0x38694c,0x587c49]:[0x264f37,0x42683c,0x60843e,0x839c4f];
      for(let j=0;j<7;j++){
        const w=(1.15-.12*j)*(cedar?1:1.26),y=h*(.25+.105*j);
        round(g,palette[Math.floor(j/2)],0,y+h*.109,0,w*.71,h*.256,.035,8).rotation.y=j*1.1;
        for(let l=0;l<9;l++){
          const a=j*1.71+l*2.4,r=w*(.83+.18*Math.cos(j+l*11));
          const dy=r*(cedar?-.39:-.12);
          for(const k of [-1,0,1]){
            spray.blade(palette[Math.min(3,Math.floor(j/3)+(l%2))],.25*r*Math.cos(a),y+.19,.25*r*Math.sin(a),
              a+k*.24,r*(k?.74:.96),dy-.14+.08*k,r*(cedar?.18:.23),cedar?.05:.14);
          }
        }
      }
      spray.finish();
      return;
    }
    if(kind==='bamboo'){suNature.bamboo(g,rng,true);return}
    if(['cherry','willow','spirit'].includes(kind))return sakura(g,kind,rng);
    const pine=kind.endsWith('pine'),flower=kind==='wisteria';
    const spray=foliageSpray(g),bark=kind==='redpine'?0x85482b:0x49352c;
    const trunk=[[0,0,0],[.13,.77,.1],[-.21,1.52,0],[.24,2.38,.14],[.1,3.25,0]];
    for(let j=0;j<4;j++)beam(g,bark,trunk[j],trunk[j+1],.36-.064*j);
    for(let j=0;j<7;j++){
      const a=2.4*j,x=Math.cos(a),z=Math.sin(a);
      beam(g,bark,[.05,.34,0],[x*.65,0,z*.65],.11);
      const r=j===6?.19:1.22+rng()*.38-j*.092,y=1.89+j*.263;
      const end=[x*r,y,z*r];
      const elbow=[x*r*.72,y-(pine?.22:.63),z*r*.72];
      beam(g,bark,trunk[1+Math.floor(j/3)],elbow,.154);
      beam(g,bark,elbow,end,.112);
      for(let k=0;k<4;k++){
        const t=k*2.4,u=x*r+Math.cos(t)*.43,v=z*r+Math.sin(t)*.43;
        const level=y+(k===0?.34:rng()*.18),tone=leaves[kind][(k+j)%3];
        const radius=.59+rng()*.26;
        const pad=stone(g,flower?0x405e39:tone,u,level,v,radius);
        pad.scale.set(.93,pine?.29:flower?.31:.49,.86);
        pad.rotation.y=t;
        beam(g,bark,end,[u,level-.08,v],.068);
        for(let m=0;m<10;m++){
          const a=m*2.4+t,d=radius*(.28+.072*m);
          const cx=u+d*Math.cos(a),cz=v+d*Math.sin(a),cy=level+radius*(pine||flower?.32:.51)*(1-.075*m);
          const color=flower?[0x557b40,0x88a74f][m%2]:leaves[kind][(j+m)%3];
          if(pine||flower){
            spray.blade(color,cx,cy,cz,a,radius*.62,.13+.07*Math.sin(a),radius*.18,.085);
          }else for(let b=-2;b<=2;b++){
            spray.blade(color,cx,cy,cz,a+b*.52,.38-.049*Math.abs(b),.12-.038*Math.abs(b)+.13*Math.sin(a*3),.062,.049);
          }
        }
        if(flower)for(let f=0;f<2;f++){
          const l=Math.min(level-.12,.87+rng()*1.46),dir=t+(f-.5)*1.12;
          const dx=u+.84*radius*Math.cos(dir),dz=v+.84*radius*Math.sin(dir);
          beam(g,0x537543,[u,level,v],[dx,level,dz],.052);
          beam(g,0x615439,[dx,level,dz],[dx+.07,level-l,dz],.024);
          for(let m=0;m<12;m++){
            const t=m/12,a=m*2.4,sz=.283*(1-.71*t);
            spray.blade(leaves.wisteria[2-Math.floor(t*3)],dx+.07*t,level-l*t,dz,a,sz,-.23,sz*.84,.034);
          }
        }
      }
    }
    spray.finish();
  }
  function bush(g,kind,rng){
    const spray=foliageSpray(g);
    for(let j=0;j<13;j++){
      const a=j*2.4,r=Math.sqrt(j)*.19;
      const p=group(g,r*Math.cos(a),0,r*Math.sin(a));
      if(kind==='grass'||kind==='fern'){
        p.rotation.y=a;
        const h=kind==='fern'?.44:.75+rng()*.36;
        beam(p,kind==='fern'?0x51813a:0x939a4b,[0,0,0],[.33,h,0],.036);
        if(kind==='grass'){
          for(let k=0;k<3;k++)spray.blade(k%2?0xa9a551:0x788f42,r*Math.cos(a),0,r*Math.sin(a),-a+k*.59,.52,h*.61,.049,.21);
          for(let k=0;k<8;k++)spray.blade(k%2?0xf4ddae:0xd9ba82,(r+.33)*Math.cos(a),h,(r-.33)*Math.sin(a),-a+.41*Math.sin(k*4),.15+.032*k,.08+.018*k,.028,.052);
        }else for(let k=1;k<=7;k++)for(const side of [-1,1]){
          const d=.33*k/7;
          spray.blade(k%2?0x588337:0x79a647,r*Math.cos(a)+d*Math.cos(a),h*k/7,(r-d)*Math.sin(a),-a+side*1.08,.24-.019*k,.07,.042,.024);
        }
      }else{
        const y=.56-r*.15,x=r*Math.cos(a),z=r*Math.sin(a);
        stone(p,0x416638,0,.23,0,.33);
        stone(p,[0x7687c6,0x9c81bc,0x819fda][j%3],0,y,0,.205);
        spray.blade(0x548442,x,.22,z,a,.47,.13,.166,.11);
        for(let k=0;k<8;k++){
          const b=k*2.4,d=.075*Math.sqrt(k);
          for(let n=0;n<4;n++)spray.blade([0xc3b9eb,0x92b5ec,0xa998dc][(j+k)%3],x+d*Math.cos(b),y+.219-.014*k,z+d*Math.sin(b),b+n*1.57,.087,.033,.049);
        }
      }
    }
    spray.finish();
  }
  function columns(g,rng,n=18){
    for(let j=0;j<n;j++){
      const a=j*2.4,r=Math.sqrt(j)*.63,h=(2.84-r*.72)*(.65+rng()*.56);
      const x=r*Math.cos(a),z=r*Math.sin(a);
      round(g,[0x484951,0x68676a,0x545863][j%3],x,h/2-.17,z,.59,h,.52,6);
      round(g,j%4?0x797876:0x718244,x,h-.14,z,.519,.084,.49,6);
    }
  }
  function plot(g,rng,id){
    round(g,0x655745,0,-.59,0,3.85,.4,4,6);
    round(g,0x817358,0,-.3,0,4,.2,4,6);
    round(g,colors[id],0,-.1,0,4,.2,4,6);
    const species={siWood:'cedar',siGrove:'cherry',siBamboo:'bamboo',siCape:'pine',siReeds:'grass'}[id];
    if(species)for(let j=0;j<(id==='siCape'?3:id==='siGrove'?4:6);j++){
      const a=j*2.4,r=Math.sqrt(j)*1.13;
      const m=new THREE.Group();
      if(id==='siReeds')bush(m,species,rng);else plant(m,species,rng);
      batchScenery(m);m.position.set(r*Math.cos(a),0,r*Math.sin(a));g.add(m);
    }
    if(id==='siBasalt'){
      const m=new THREE.Group();columns(m,rng);batchScenery(m);g.add(m);
    }else if(['siPaddy','siTeaField'].includes(id)){
      const field=new THREE.Group(),spray=foliageSpray(field);
      for(let j=-4;j<=4;j++){
        const p=group(field,0,0,j*.66),w=6.48-Math.max(0,Math.abs(j)-2)*1.06;
        if(id==='siTeaField'){
          box(p,0x4e762e,0,.21,0,w,.44,.49);
          for(let k=.22;k<w;k+=.43){
            const x=k-w/2;
            stone(p,0x779e39,x,.437,0,.292).scale.y=.69;
            for(let n=0;n<5;n++)spray.blade(n%2?0x608e39:0xa7c450,x,.54,j*.66,n*2.4,.235,.085,.081,.047);
          }
        }else{
          for(let k=.22-w/2;k<w/2;k+=.5)for(let n=0;n<6;n++)spray.blade(n%2?0x709a38:0xaac849,k,.015,j*.66,n*2.4,.195,.25+.14*Math.cos(k+n),.039,.098);
          for(const s of [-1,1])box(p,0x918653,s*w/2,.081,0,.22,.17,.7);
          if(Math.abs(j)===4)box(p,0x918653,0,.08,0,w,.17,.24);
        }
      }
      spray.finish();batchScenery(field);g.add(field);
    }else if(!species)for(let j=0;j<18;j++){
      const a=2.4*j,r=Math.sqrt(rng())*3.18;
      const c=new THREE.Color(colors[id]).multiplyScalar(.69+rng()*.57);
      stone(g,c.getHex(),r*Math.cos(a),.018,r*Math.sin(a),.074+rng()*.16).scale.y=id==='siPebble'?.58:.19;
    }
  }
  return {colors,plant,bush,columns,plot};
})();
