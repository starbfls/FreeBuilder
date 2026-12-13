// In local coordinates +X points downstream, Z runs along the shared edge.
function cascade(root,i,plan){
  const key=hexKey(i),up=plan.hydro.get(key);
  for(let d=0;d<6;d++){
    const id=neighbour(i,d),other=plan.bases.get(id);
    if(!other||!isWater(other.type))continue;
    const drop=relief.height(i)-relief.height(other);
    if(drop<=0)continue;
    const down=plan.hydro.get(id),a=up?.ports.indexOf(d),b=down?.ports.indexOf(mod6(d+3));
    if(a===-1||b===-1)continue;
    const radius=up?.radii[a]??down?.radii[b]??1.48;
    const pivot=group(root);pivot.rotation.y=d*step;
    const lip=group(pivot,width/2,.042,0);
    lip.name='cascade';
    const short=drop<2,reach=short?1.34:.65+Math.sqrt(drop)*.15;
    function point(t,s){
      const f=Math.max(0,t),foam=Math.sin(f*Math.PI);
      const x=t<0?t:reach*(short?f:Math.sqrt(f)*.84+f*.16);
      const y=t<0?.008:-(short?THREE.MathUtils.smoothstep(f,0,1):f)*drop+.009;
      return [x+.068*foam*Math.sin(s*14),y,s*radius*(.984-.103*foam)];
    }
    const coords=[],colors=[],faces=[];
    const rng=randomSource(variantFor(i)+d);
    for(let k=0;k<=24;k++){
      const s=k/12-1,c=new THREE.Color(k%5===1?0x97cfca:0x5698a0);
      for(let j=-1;j<=20;j++){
        const t=j<0?-.19:j/20;
        coords.push(...point(t,s));
        const ice=Math.max(0,1-Math.abs(t-.09)*7,t*6-5);
        const color=c.clone().lerp(new THREE.Color(0xe4faf2),ice*.69+rng()*.095);
        if(t<0)color.copy(shoreColor(radius*(1-Math.abs(s))));
        colors.push(...color.toArray());
        const n=coords.length/3-1;
        if(k&&j>=0)faces.push(n-23,n-1,n,n-23,n,n-22);
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const sheet=new THREE.Mesh(geo,cascade.material);
    sheet.userData.bakedSurface=true;lip.add(sheet);
    for(const s of [-1,1])for(let n=0;n<5;n++){
      const t=n/5;
      const [x,y,z]=point(t,s);
      stone(lip,n%2?0x696e61:0x858678,x,y-.21,z+s*.14,.31+rng()*.18).scale.y=1+drop*.27;
    }
    for(let n=0;n<22;n++){
      const s=rng()*1.9-.95;
      const puff=stone(lip,n%3?0xb7e5df:0xe6f8ef,reach+rng()*.48,-drop+.027,s*radius,.105+rng()*.13);
      puff.scale.set(1.38,.42,.88);
      puff.userData.motion='spray';
      const glint=box(lip,0xd4f8ef,0,0,0,.026,.034,.047);
      glint.userData.motion='cascade';
      glint.userData.track=Array.from({length:25},(_,j)=>point(j/24,s));
      glint.position.fromArray(glint.userData.track[n]);
    }
  }
}
cascade.material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.65});

