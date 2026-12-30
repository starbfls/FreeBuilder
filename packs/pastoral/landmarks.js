// Irregular, split rock shelves and spring-fed pools in the timberline belt.
const forestLandmarks=(()=>{
  const {sapling,flora,log}=pastoralForest;
  const smooth=THREE.MathUtils.smoothstep;
  const granite=new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.96});
  function surface(g,xyz,faces,colors,material=granite){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,material);m.castShadow=m.receiveShadow=true;g.add(m);
    return m;
  }
  function pine(g,x,y,z,size,rng,larch=false){
    const p=group(g,x,y-.062,z);p.scale.setScalar(size);
    sapling(p,larch?'pfLarch':'pfSpruce',rng);
  }
  function fern(g,x,y,z,size,rng){
    const a=group(g,x,y,z);a.scale.setScalar(size);
    for(let n=0;n<8;n++){
      const stem=group(a);stem.rotation.y=n*2.39;
      const h=.24+rng()*.49;
      for(let j=0;j<4;j++){
        const f=stone(stem,[0x476037,0x617b31,0x819a42,0x95ac41][j],.092+j*.14,h*Math.sin(.51+j*.64),0,.153-j*.016);
        f.scale.set(1.13,.29,.69);f.rotation.z=.92-j*.54;
      }
    }
  }
  // Polygon rings lean along the bedding plane. Lichen stays on the sheltered ledges.
  function slab(g,x,y,z,w,h,d,rng,moss=true){
    const xyz=[],faces=[],colors=[],n=12,phase=rng()*6.28,tilt=rng()*.32-.16;
    const profile=[[-.16,.83],[.11,1],[.48,.93],[.53,.81],[.81,.76],[.91,.61],[.99,.26],[1,.001]];
    for(const [j,[t,r]] of profile.entries())for(let k=0;k<n;k++){
      const a=6.283185307*k/n,s=Math.sin(3*a+phase),b=Math.cos(5*a+phase);
      const u=r*Math.cos(a)*(1+.18*s+.083*b),v=r*Math.sin(a)*(1+.13*b-.08*s);
      const lichen=moss?smooth(t+.162*s+.097*b+.16*v,.68,.94):0;
      const tone=new THREE.Color(j===3?0x5c5b52:0x847e73).multiplyScalar(.82+.21*t+.105*s+.06*b);
      tone.lerp(new THREE.Color(k%3?0x758139:0x909a45),lichen);
      colors.push(tone.r,tone.g,tone.b);
      xyz.push(x+w*(u+.19*t),y+h*(t+tilt*u+.087*v+.034*s*r),z+d*(v-.092*t));
      if(j){
        const i=j*n+k,l=j*n+(k+1)%n;
        faces.push(i-n,i,l-n,l-n,i,l);
      }
    }
    surface(g,xyz,faces,colors);
  }
  function outcrop(g,rng){
    const details=group(g);
    for(const [x,z,w,h,d] of [[.28,-.85,2.1,2.29,1.51],[2.39,-.54,1.78,3.54,1.64],
      [4.23,-.83,1.39,3.19,1.41],[6.38,-.08,2.15,2.17,1.86],[8.11,.25,1.56,1.11,1.23],
      [1.71,1.02,1.44,.95,.89],[4.29,.87,1.73,1.42,1.08]])slab(g,x,0,z,w,h,d,rng);
    pine(details,7.89,0,-1.69,.99,rng);pine(details,-1.47,0,.51,.63,rng);
    for(let j=0;j<26;j++){
      const x=rng()*9.85-1.6,z=1.54+.68*rng()-.43*Math.cos(x*1.6);
      if(j%3)fern(details,x,0,z,.42+.45*rng(),rng);
      else stone(details,j%2?0x9d9584:0x727263,x,.094,z,.14+rng()*.36).scale.y=.68;
    }
    for(const [x,y,z] of [[2.74,3.49,-.41],[4.61,3.1,-.82],[6.58,2.05,.17],[1.84,.9,1.12]])fern(details,x,y,z,.82,rng);
    batchScenery(details);
  }
  function spring(g,rng){
    const details=group(g),xyz=[],colors=[],faces=[],N=54;
    const shore=(t,r)=>[3.46+r*(4.4*Math.cos(t)+.36*Math.sin(3*t)),r*(1.71*Math.sin(t)+.34*Math.sin(4*t)+.21*Math.cos(2*t))];
    for(let j=0;j<=7;j++)for(let n=0;n<N;n++){
      const a=n*2*Math.PI/N,r=j/7;
      const [x,z]=shore(a,r);
      xyz.push(x,.056+.034*smooth(r,.75,1),z);
      const c=new THREE.Color(0x285e63).lerp(new THREE.Color(0x64b9ac),r**1.57);
      c.lerp(new THREE.Color(0xb9c898),smooth(r,.79,1));
      colors.push(c.r,c.g,c.b);
      if(j){
        const i=j*N+n,l=j*N+(n+1)%N;
        faces.push(i-N,l-N,i,i,l-N,l);
      }
    }
    surface(g,xyz,faces,colors,bankMaterial).castShadow=false;
    for(let j=0;j<34;j++){
      const a=j*6.28/34,[x,z]=shore(a,1.024);
      if(j%4===0||j>19&&j<24)slab(g,x,0,z,.54+rng()*.61,.42+rng()*(j>19?1.38:.44),.52+rng()*.44,rng);
      else{
        stone(details,0x8e866c,x,.13,z,.25+rng()*.35).scale.y=.7;
        for(let n=0;n<5;n++)round(details,n%2?0x77873e:0x9da24d,x+rng()*.23,.26,z+rng()*.21,.034,.46+rng()*.47,.004,4).rotation.z=rng()*.54;
      }
      if(j%3===0)fern(details,x,0,z,.74,rng);
    }
    for(let j=0;j<21;j++){
      const [x,z]=shore(rng()*6.28,.9*Math.sqrt(rng()));
      stone(details,0xaeede3,x,.083,z,.097).scale.set(.91+rng()*1.7,.054,.22);
    }
    pine(details,-1.13,0,-1.11,.98,rng);pine(details,7.94,0,-.6,.81,rng,true);
    pine(details,8.77,0,.71,.56,rng);
    batchScenery(details);
  }
  function woods(g,rng,deer){
    for(let j=0;j<(deer?12:19);j++){
      const x=deer?(j%2?1:-1)*(4.57+rng()*3.84):(j%9-4)*2+rng()-.5;
      const z=deer?rng()*3.92-1.95:j<9?-1.31-rng()*.42:1.04+rng()*.72;
      pine(g,x,0,z,(deer?.47:.79)+rng()*(deer?.59:.88),rng,j%7===2);
    }
    if(deer)for(let j=-1;j<=1;j++){
      const animal=group(g,j*2.43,0,.74*Math.cos(j*2));animal.rotation.y=j*.69;
      pastoralLife.creature(animal,'pfHart',rng);
    }
    const fallen=group(g,-3.86,.19,1.48);fallen.rotation.y=1.1;log(fallen,0,0,0,2.93,.155);
    for(let j=0;j<46;j++){
      const x=rng()*16.86-8.43,z=(rng()-.5)*4.59;
      if(j%5===0)fern(g,x,0,z,.72,rng);else flora(group(g,x,0,z),rng,j%3===0);
    }
  }
  return {pine,fern,slab,spring,outcrop,woods,surface};
})();
