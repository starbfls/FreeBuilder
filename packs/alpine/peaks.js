const alpinePeaks=(()=>{
  const {snow,rod}=frost;
  const rock=[0x495367,0x697384,0x808a97,0x566070],ice=[0x73c2d7,0xa0e3ed,0x5ca8c6,0xc0e8ed];
  function fir(g,x,z,h,rng){
    const t=group(g,x,0,z);t.scale.setScalar(h/5);
    frost.tree(t,rng,'winterFir');
  }
  // An irregular ring of long spurs produces exposed rock faces, sheltered
  // snow gullies and a broken cornice. All faces are merged once at build.
  function peak(p,x,z,r,h,lean,rng){
    const g=group(p,x,0,z),rings=[],count=26;
    const ridges=Array.from({length:count},(_,j)=>.76+rng()*.16+(j%2)*.14);
    for(const t of [0,.16,.34,.62,.84,.96,1]){
      const ring=[];
      for(let j=0;j<count;j++){
        const a=j*2*Math.PI/count+.19*t;
        const radius=r*ridges[j]*[1,.89,.65,.43,.24,.14,.012][rings.length]*(1+.14*rng());
        const y=t===0?-.12:h*(t+Math.sin(j*1.7+t*3)*.094*Math.sin(t*3.14));
        ring.push([radius*Math.cos(a)+lean*t,y,radius*Math.sin(a)*.89-.51*t]);
      }
      rings.push(ring);
    }
    const faces=new Map();
    function triangle(c,a,b,d){
      if(!faces.has(c))faces.set(c,[]);
      faces.get(c).push(...a,...b,...d);
    }
    for(let n=0;n<rings.length-1;n++)for(let j=0;j<count;j++){
      const k=(j+1)%count,a=rings[n][j],b=rings[n+1][j],c=rings[n+1][k],d=rings[n][k];
      const snowy=n>=4||n===0||n===1&&j%3||n===3&&j%4===0;
      const shade=rock[(j+n%2)%4];
      triangle(snowy?snow:shade,a,b,d);
      triangle(snowy||n===3&&j%2?0xd4e1ec:shade,b,c,d);
      // Wind-packed snow tapers down individual gullies.
      if(!snowy&&(n===2||n===3)&&j%3!==1){
        const reach=.26+.68*rng();
        const lift=v=>[v[0]*1.009,v[1]+.029,v[2]*1.009];
        const point=b.map((v,k)=>v+(a[k]-v)*reach);
        triangle(0xd6e5f1,lift(point),lift(b),lift(d.map((v,k)=>b[k]*.78+v*.22)));
      }
    }
    for(const [color,points] of faces){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      mesh(g,geo,color,0,0,0);
    }
  }
  function summits(g,rng){
    peak(g,-2.16,-1.28,7.44,14.4,1.31,rng);
    peak(g,3.54,.12,6.21,10.87,-.84,rng);
    peak(g,-5.24,2.52,4.27,6.92,1,rng);
    peak(g,.28,4.06,4.45,5.63,-1.27,rng);
    for(let j=0;j<13;j++){
      const a=.063+j*.248;
      fir(g,8.48*Math.cos(a),8.06*Math.sin(a),1.4+rng()*1.97,rng);
    }
    round(g,0x514644,-.85,14.85,-1.79,.047,1.65);
    box(g,0xb3372c,-.28,15.43,-1.79,1.15,.59,.049);
  }
  function icicles(g,x,y,z,len,rng){
    for(let j=-1;j<=1;j++){
      const h=len*(.54+rng()*.46);
      round(g,ice[j+1],x+j*.19,y-h/2,z,.009,h,.157,6);
    }
  }
  function cave(p,rng){
    const g=group(p,width*.75,0,2.5);
    peak(g,-.9,-2.34,3.54,5.62,1.19,rng);
    for(const s of [-1,1])peak(g,s*3.68,0,2.85,4.11,-s*.78,rng);
    for(let k=0;k<5;k++){
      const r=1.94+.28*k;
      for(let j=0;j<=16;j++){
        const a=j*Math.PI/16,x=r*Math.cos(a),y=.32+r*Math.sin(a);
        const block=stone(g,k===0?0x184668:ice[(k+j)%4],x,y,k*.61,.97);
        block.scale.set(.95,.91,1.33);block.rotation.z=a;
        if(k===4){
          stone(g,snow,x,y+.66,k*.61,.91).scale.set(1,.55,1.13);
          if(j%2===0)icicles(g,x,y-.25,3.02,1.52,rng);
        }
      }
    }
    for(let j=0;j<3;j++)round(g,[0x123850,0x15577a,0x19a6c8][j],0,.56,1.18+j*.09,1.99-j*.45,.09,1.99-j*.45,18).rotation.x=Math.PI/2;
    round(g,0x87c9dd,0,.088,3.01,2.81,.16,2.75,16).scale.z=.84;
    for(let j=0;j<7;j++){
      const a=j*.91+rng()*.52;
      const at=(r,t)=>[r*Math.cos(t),.177,3.01+.83*r*Math.sin(t)];
      let last=at(2.64,a);
      for(let k=1;k<=4;k++){
        const point=at(2.64-k*(.33+.18*rng()),a+.39*(rng()-.5));
        rod(g,0xd4f2fb,last,point,.014);
        if(k===2)rod(g,0xbbebf4,point,at(1.43,a+.39),.01);
        last=point;
      }
    }
    for(const s of [-1,1])for(let n=0;n<6;n++){
      const h=.55+1.23*rng(),x=s*(1.46+.47*rng());
      round(g,ice[n%4],x,h/2,1.98+n*.27,.21,h,.012,5).rotation.z=-s*.32;
    }
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const x=s*(2.37+.27*j),z=3.1+rng();
      stone(g,rock[j%4],x,.34,z,.58);
      stone(g,snow,x,.71,z,.51).scale.y=.45;
    }
  }
  function fall(g,rng){
    for(const s of [-1,1])peak(g,3.53*s,-.39,3.21,5.37,-s*.94,rng);
    for(let j=-9;j<=9;j++){
      const h=4.75+.37*Math.cos(j*.46),x=j*.27,z=.64+rng()*.42;
      round(g,ice[(j+10)%4],x,h/2,z,.29,h,.23,6).rotation.x=-.14;
      stone(g,snow,x,h,z-.41,.46);
      if(j%2)icicles(g,x,h,.97,2.68,rng);
      if(Math.abs(j)>5)stone(g,ice[1],x,.22,1.55+rng()*.57,.36+rng()*.23);
      else stone(g,ice[3],x,.147,1.37+rng()*.14,.22).scale.y=.58;
      if(j%3===0)icicles(g,x,4.05,1.31,1.92,rng);
    }

  }
  return {summits,cave,fall,fir};
})();
