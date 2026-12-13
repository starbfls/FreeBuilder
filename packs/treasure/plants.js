const islandNature=(()=>{
  const sand=0xe9cf98, grass=0x9faa55;
  function palm(p,rng){
    const lean=.45+rng()*.86;
    for(let n=0;n<9;n++){
      const t=n/9;
      const trunk=round(p,n%3?0x94613c:0x725037,lean*t*t,.22+n*.42,0,.24-.09*t,.49,.204-.09*t,7);
      trunk.rotation.z=-Math.atan(lean*(2*n+1)/81/.42);
    }
    const crown=group(p,lean*.89,3.8,0);
    for(let n=0;n<12;n++){
      const leaf=group(crown);
      leaf.rotation.y=n*2.4;
      leaf.rotation.z=n<7?-.32+rng()*.35:.27+rng()*.5;
      const length=1.65+rng()*.82;
      const pts=[],faces=[];
      for(let j=0;j<=14;j++){
        const t=j/14,x=length*t,y=2.9*t-3.1*t*t;
        const w=Math.sin(Math.PI*t)*.41*(j%2?.68:1);
        pts.push(x,y,0,x-.1,y-w*.47,w,x-.1,y-w*.47,-w);
        if(j){
          const k=j*3;
          faces.push(k-3,k,k-2,k-3,k-1,k);
          if(j%3!==0)faces.push(k,k+1,k-2,k,k-1,k+2);
        }
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
      geo.setIndex(faces);geo.computeVertexNormals();
      const m=mesh(leaf,geo,[0x41733b,0x679332,0x90a73a,0x527d31][n%4],0,0,0);
      m.material.side=THREE.DoubleSide;
    }
    for(let n=0;n<3;n++)stone(crown,0x86602b,.18*Math.sin(n*2),-.21,.19*Math.cos(n*2),.2);
  }
  function banyan(p,rng){
    round(p,0x775135,0,1.42,0,.47,2.85,.19);
    for(let j=0;j<7;j++){
      const b=group(p);b.rotation.y=j*2.4;
      round(b,0x70472e,.39,1.7,0,.14,2,.08).rotation.z=-.49;
      const y=2.35+rng();
      stone(b,j%2?0x356736:0x547b35,.91,y,0,1.13).scale.y=.77;
      stone(b,j%2?0x68913b:0x829e42,.86,y+.55,0,.84).scale.y=.68;
      if(j%2)round(b,0x755537,1.13,1.25,0,.045,2.5);
    }
    stone(p,0x648735,0,3.65,0,1.13);
  }
  function reef(p,rng){
    const cluster=group(p);
    cluster.rotation.y=rng()*Math.PI*2;
    const size=.76+rng()*.24;
    cluster.scale.setScalar(size);
    const palette=rng()<.5?[0x766e63,0x948979,0xb6ab93]:[0x606666,0x818584,0xa7a698];
    const kind=Math.floor(rng()*3);
    function rock(x,z,r,h){
      const tone=palette[Math.floor(rng()*palette.length)];
      const b=stone(cluster,tone,x,h*.23,z,r);
      b.scale.set(1,h/r,.64+.32*rng());
      b.rotation.set((rng()-.5)*.45,rng()*Math.PI,(rng()-.5)*.38);
    }
    if(kind===0){
      rock(0,0,1.08+rng()*.32,1.45+rng()*.79);
    }else if(kind===1){
      for(let j=-1;j<=1;j++)rock(j*1.35,rng()*.6-.3,.81+rng()*.35,.46+rng()*.62);
    }else{
      rock(-.82,0,.92,1.25+rng()*.41);
      rock(.88,.21,1.04,.87+rng()*.48);
    }
    const count=3+Math.floor(rng()*5);
    for(let n=0;n<count;n++){
      const a=(n+rng()*.6)*Math.PI*2/count;
      const r=1.38+rng()*1.04;
      rock(r*Math.cos(a),r*Math.sin(a),.28+rng()*.44,.2+rng()*.56);
    }
  }
  function rocks(p,rng){
    for(let j=0;j<7;j++){
      const r=j*.39,a=j*2.41;
      const b=stone(p,[0x786f62,0xa09279,0xb4a58c][j%3],r*Math.cos(a),.11,r*Math.sin(a),1.31-j*.13);
      b.scale.set(1,.65+rng()*.76,.82);b.rotation.y=a;
    }
  }
  function plot(type,p,rng){
    const beach=['sand','shells','palms'].includes(type);
    round(p,0x725743,0,-.59,0,3.85,.4,4,6);
    round(p,0xb99065,0,-.3,0,4,.2,4,6);
    round(p,beach?sand:grass,0,-.1,0,4,.2,4,6);
    for(const base of p.children)base.castShadow=false;
    for(let n=0;n<(type==='shells'?26:10);n++){
      const a=n*2.4,r=1.8+rng()*1.42;
      const g=group(p,r*Math.cos(a),0,r*Math.sin(a));
      if(beach){
        stone(g,n%3===0?0xd89a70:0xffe6bd,0,.04,0,.07+rng()*.1).scale.y=.55;
        if(type==='shells'&&n%7===0)for(let k=0;k<5;k++){
          const ray=group(g);ray.rotation.y=k*1.257;
          box(ray,0xca6544,.12,.045,0,.27,.07,.092);
        }
      }else{
        for(let k=-1;k<=1;k++)round(g,k?0x628535:0x799439,k*.1,.16,0,.1,.39,0,4).rotation.z=-k*.6;
      }
    }
    if(type==='jungle'||type==='palms'){
      const count=type==='jungle'?5:2+Math.floor(rng()*2);
      for(let n=0;n<count;n++){
        const a=6.28*n/count+rng()*.56,r=1.16+rng()*.94;
        const t=group(p,r*Math.cos(a),0,r*Math.sin(a));
        t.scale.setScalar(.66+rng()*.31);
        treeSpecies.get(type==='jungle'&&n%3?'banyan':'palm')(t,rng);
      }
    }
  }
  return {palm,banyan,plot,reef,rocks};
})();
