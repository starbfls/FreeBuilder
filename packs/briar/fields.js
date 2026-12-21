// Field rows run in world space. Each hex owns a half-open patch of the
// same planting lattice, so rotating one tile never breaks a neighbour's rows.
const briarFields=(()=>{
  const grass=0x75875e;
  const time={value:0};
  const cropMaterial=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true});
  const wheatMaterial=cropMaterial.clone();
  wheatMaterial.onBeforeCompile=shader=>{
    shader.uniforms.briarTime=time;
    shader.vertexShader='uniform float briarTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      vec3 fieldPoint=(modelMatrix*vec4(position,1.0)).xyz;
      float breeze=sin(fieldPoint.x*.78+fieldPoint.z*.45-briarTime*1.72)
                  +.46*sin(fieldPoint.z*1.19-briarTime*2.35);
      transformed.x+=.105*breeze*position.y*position.y;
      transformed.z+=.039*breeze*position.y;
    `);
  };
  const types=new Set(['wheat','vegetables','plough']);
  function ground(p){
    round(p,0x645747,0,-.59,0,3.85,.4,4,6);
    round(p,0x917456,0,-.3,0,4,.2,4,6);
    round(p,grass,0,-.1,0,4,.2,4,6);
  }
  const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
  const cache=new assets.Pool('fields',96);
  function field(i,plan,water){
    const wheat=i.type==='wheat',veg=i.type==='vegetables';
    const dry=directions.map(([q,r])=>{
      const tile=plan?.bases.get((i.q+q)+','+(i.r+r));
      return (tile?.ground?.type||tile?.type)!==i.type;
    });
    const route=plan?.routes.get(hexKey(i));
    const road=route?routeModel(route).userData.paths:null;
    const oak=plan?.oaks?.has(hexKey(i))||false;
    const key=[water?.key,i.type,dry.map(Number).join(''),oak,route?.ports.join('.'),route?.i.surface,route?.i.shape,JSON.stringify(route?.widths)].join(':');
    if(cache.has(key))return cache.get(key);
    const p=new THREE.Group();
    ground(p);
    const banks=axes.filter((v,n)=>dry[n]);
    const rng=randomSource(41);
    // Periods divide the axial centre spacing; samples agree at shared edges.
    function margin(x,z){
      let d=4;
      for(const [u,v] of banks)d=Math.min(d,Math.hypot(x-u*width,z-v*width)-4.34);
      if(road)for(const [a,b,w] of road)d=Math.min(d,Math.hypot(x-a,z-b)-w-.28);
      if(water)d=Math.min(d,-water.depth(x,z)-.63);
      if(oak)d=Math.min(d,Math.hypot(x,z)-1.94);
      return d+.14*Math.sin(x*4*Math.PI/width+z*Math.PI)+.08*Math.sin(z*5*Math.PI/3);
    }
    const soil=new THREE.Color(wheat?0xbf8e3b:0x705038),edge=new THREE.Color(grass);
    const bed=waterGrid(axes,(x,z)=>{
      const t=THREE.MathUtils.smoothstep(margin(x,z),-.31,.27);
      const ridge=.5+.5*Math.cos((z-.08)*Math.PI*8/3);
      return [.009+(wheat?0:.051*t*ridge),edge.clone().lerp(soil,t).multiplyScalar(wheat?1:1-.26*t*(1-ridge))];
    });
    const earth=new THREE.Mesh(bed,bankMaterial);
    earth.receiveShadow=true;p.add(earth);
    const positions=[],colors=[];
    const shades=(wheat?[0xe5ae42,0xffcf61,0xd39832,0xf5c458]:[0x97aa52,0x628440,0x859e49,0xadc267]).map(n=>new THREE.Color(n));
    function tri(a,b,c,tone){
      positions.push(...a,...b,...c);
      for(const k of [.63,.86,1.12])colors.push(tone.r*k,tone.g*k,tone.b*k);
    }
    const dx=width/(wheat?32:14),dz=wheat ? .1875:.75;
    if(wheat||veg)for(let row=-22;row<=22;row++){
      const z0=row*dz+.08;
      if(Math.abs(z0)>=4)continue;
      for(let col=-16;col<16;col++){
        const x0=dx*(col+.23+.5*(row&1));
        if(Math.max(Math.abs(x0),Math.abs(x0)*.5+Math.abs(z0)*Math.sqrt(.75))>=width/2)continue;
        const x=x0+(rng()-.5)*dx*.68,z=z0+(rng()-.5)*dz*(wheat ? .85:.19);
        const h=.63+rng()*.33,a=rng()*6.28,tone=shades[Math.floor(rng()*4)];
        if(margin(x,z)<0)continue;
        if(wheat){
          const tip=[x+.09,h,z+.04];
          tri([x-.102,0,z],[x+.084,0,z],tip,tone);
          tri([x,0,z-.1],[x,0,z+.1],tip,tone);
          tri([x+.02,h*.68,z],[x+.137,h*.8,z],[x+.13,h+.04,z],tone);
        }else for(let j=0;j<7;j++){
          const u=Math.cos(a+j*2.4),v=Math.sin(a+j*2.4),r=j<4 ? .27:.14;
          const top=[x+r*u,.51-r,z+r*v];
          tri([x,.04,z],[x+u*r*.64-.14*v,.24,z+v*r*.64+.14*u],top,tone);
          tri([x,.04,z],top,[x+u*r*.64+.14*v,.24,z+v*r*.64-.14*u],tone);
        }
      }
    }
    if(positions.length){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const plants=new THREE.Mesh(geo,wheat?wheatMaterial:cropMaterial);
      plants.receiveShadow=true;
      p.add(plants);
    }
    cache.set(key,p);
    return p;
  }
  return {types,field,ground,time};
})();
