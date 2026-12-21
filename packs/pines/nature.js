// Stable variants keep existing maps and previews identical on reload.
function randomSource(seed) {
  let state = 173 + seed * 7919;
  state = state * 16807 % 2147483647;
  return () => (state = state * 16807 % 2147483647) / 2147483647;
}

function tree(parent, x, z, height, rng = randomSource(3)) {
  const shape = Math.floor(rng() * 4);
  const palette = [
    [0x214842, 0x346655, 0x548561],
    [0x294839, 0x497445, 0x779755],
    [0x24494c, 0x396965, 0x60917b],
    [0x35543e, 0x588047, 0x86a456]
  ][shape];
  const trunk = group(parent, x, 0, z);
  trunk.rotation.y = rng() * 6;
  trunk.rotation.z = (rng() - .5) * .14;
  round(trunk, wood, 0, height*.22, 0, height*.042, height*.44, height*.024);
  const count = [4, 3, 5, 3][shape];
  const base = [.15, .12, .23, .28][shape];
  const radius = [.21, .265, .155, .22][shape] * height;
  for (let n=0; n<count; n++) {
    const t = n/(count-1);
    const y = height * (base + (.62-base)*t);
    const h = height * (.38 + (.5-rng())*.08);
    // Draw the same random numbers as before so existing forests keep their layout.
    const r=radius*(1-.46*t),countTips=7+shape;
    const detail=randomSource(Math.floor(height*1291)+n*31+shape);
    const points=[],rim=[];
    for(let j=0;j<countTips;j++){
      const angle=Math.PI*2*j/countTips;
      const point=(a,d,y)=>[Math.cos(a)*d,y,Math.sin(a)*d];
      const valley=point(angle,r*(.62+detail()*.13),h*(detail()*.08-.39));
      const tip=point(angle+Math.PI/countTips,r*(.92+detail()*.19),-h*(.47+detail()*.14));
      rim.push(valley,tip);
    }
    const peak=[r*.035,h*.5,0],basePoint=[0,-h*.29,0];
    for(let j=0;j<rim.length;j++){
      const a=rim[j],b=rim[(j+1)%rim.length];
      points.push(...peak,...b,...a,...basePoint,...a,...b);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.computeVertexNormals();
    const crown=mesh(trunk,geo,palette[Math.round(t*2)],0,y+h/2,0);
    crown.rotation.y = rng();
  }
}

function forest(parent, seed) {
  const rng = randomSource(seed);
  const count = 5 + Math.floor(rng()*4);
  const positions = [];
  for (let attempt=0; attempt<100 && positions.length<count; attempt++) {
    const a = rng()*Math.PI*2;
    const r = Math.sqrt(rng())*2.7;
    const x = r*Math.cos(a), z = r*Math.sin(a);
    const h = 2.1 + rng()*2.6;
    if (positions.some(p=>Math.hypot(p.x-x,p.z-z)<(h+p.h)*.22)) continue;
    positions.push({x,z,h});
    tree(parent,x,z,h,rng);
  }
}

const streams = ['river','bend','bridge'];
const variants = new assets.Pool('variants',224);
// Tree species share size variation and a persistent seed by default.
const treeSpecies=new Map();
const variedPlots=new Map();
const variedProps=new Set();
function registerProp(id,build){
  variedProps.add(id);
  variedPlots.set(id,build);
}
function registerTree(type,make){
  treeSpecies.set(type,(parent,rng)=>{
    const g=group(parent);
    const h=.78+rng()*.66;
    const spread=h*(.84+rng()*.32);
    g.scale.set(spread,h,spread);
    g.rotation.y=rng()*Math.PI*2;
    g.rotation.z=(rng()-.5)*.117;
    make(g,rng);
  });
}
treeSpecies.set('pine',(p,rng)=>tree(p,0,0,2.4+rng()*2.1,rng));
function variantFor(i){
  const hash = Math.imul(i.q,73856093) ^ Math.imul(i.r,19349663)
    ^ Math.round(i.x*137) ^ Math.round(i.z*313);
  return i.variant ?? (Math.abs(hash)%24);
}
function modelFor(i) {
  if (!treeSpecies.has(i.type)&&!variedPlots.has(i.type)&&!['forest',...streams].includes(i.type)) return library[i.type];
  const seed=variantFor(i);
  const key = i.type + ':' + seed;
  if (!variants.has(key)) {
    const model = new THREE.Group();
    const build=treeSpecies.get(i.type)||variedPlots.get(i.type);
    if(build)build(model,randomSource(seed));
    else buildTerrain(model,i.type,seed);
    variants.set(key,model);
  }
  return variants.get(key);
}

// All mouths meet the hex edge at right angles with equal width.
function channel(type,seed) {
  const end = new THREE.Vector2(width/2,0);
  const start = end.clone().rotateAround(new THREE.Vector2(),type==='bend'?-2*step:-Math.PI);
  const curve = new THREE.CubicBezierCurve(start,start.clone().multiplyScalar(.32),
    end.clone().multiplyScalar(.32),end);
  const phase = seed*1.73;
  function point(t) {
    const p = curve.getPoint(t);
    const envelope = Math.sin(Math.PI*t)**2;
    const offset = (type==='bridge'?.12:type==='bend'?.18:.52) *
      Math.sin(2*Math.PI*t+phase)*envelope;
    p.y += offset;
    return p;
  }
  return t=>{
    const p = point(t);
    const d = point(t+.0001).sub(point(t-.0001)).normalize();
    // Keep cross-sections ordered even through the tightest inside bends.
    const axis = curve.getTangent(t);
    const normal = new THREE.Vector2(-axis.y,axis.x);
    const radius = 1.02 + Math.sin(Math.PI*t)**2 *
      (.125*Math.sin(t*12+phase)+.055*Math.cos(t*23+phase));
    return {p,d,radius,at:distance=>p.clone().addScaledVector(normal,distance)};
  };
}

function river(parent,type,seed) {
  const sample = channel(type,seed);
  const rng = randomSource(seed+64);
  const vertices=[], colors=[], indices=[];
  const stride=27;
  for(let k=0;k<=48;k++){
    const t=k/48;
    const {at,radius:r}=sample(t);
    // Use the same 26 intervals as the receiving edge at each mouth.
    const blend=THREE.MathUtils.smoothstep(Math.min(t,1-t),0,.15);
    for(let j=0;j<stride;j++){
      const offset=(j-13)/13*THREE.MathUtils.lerp(2,r+.38,blend);
      const v=at(offset);
      const d=r-Math.abs(offset);
      vertices.push(v.x,shoreHeight(d),v.y);
      colors.push(...shoreColor(d).toArray());
      if(k && j) {
        const a=k*stride+j;
        indices.push(a-stride-1,a-stride,a,a-stride-1,a,a-1);
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const surface=new THREE.Mesh(geo,bankMaterial);
  surface.receiveShadow=true;
  parent.add(surface);
  for(const side of [-1,1]) {
    for(let n=0;n<5;n++) {
      const t=.1+.8*rng();
      const {at,radius}=sample(t);
      const v=at(side*(radius+.1+rng()*.18));
      if(type==='bridge' && Math.abs(v.x*.866-v.y*.5)<1.12) continue;
      if(n%2===0) {
        for(let j=0;j<3;j++){
          const rock=stone(parent,[0x948e72,0xc9bb94,0x828669][j],
            v.x+j*.14,.065,v.y+rng()*.14,.09+.17*rng());
          rock.scale.y=.48+rng()*.4;
        }
      } else {
        for(let j=-2;j<=2;j++){
          const h=.25+.42*rng();
          const reed=round(parent,j%2?0x78914c:0x9ba644,v.x+j*.085,h*.5,v.y,.055,h,0,5);
          reed.rotation.z=-j*.18;
        }
      }
    }
  }
  const glints=group(parent);
  glints.name='current';
  glints.userData={type,seed};
  for(let n=0;n<8;n++){
    const line=new THREE.Mesh(rippleGeometry,rippleMaterial);
    line.userData={delay:rng(),lane:rng()*1.28-.64,size:.18+rng()*.48};
    glints.add(line);
  }
  animateStream(glints,sample,0);
}
const bankMaterial=new THREE.MeshStandardMaterial({vertexColors:true});
const rippleGeometry=new THREE.CircleGeometry(1,8).rotateX(-Math.PI/2);
const rippleMaterial=new THREE.MeshBasicMaterial({color:0xc9f3dd,transparent:true,opacity:.68,depthWrite:false});

function animateStream(group,sample,time) {
  for(const line of group.children) {
    const {delay,lane,size}=line.userData;
    const t=(delay+time+1)%1;
    const {d,at}=sample(t);
    const v=at(lane+.058*Math.sin(t*12+delay));
    line.position.set(v.x,.052,v.y);
    line.rotation.y=-Math.atan2(d.y,d.x);
    line.scale.set(size*.5*Math.sin(Math.PI*t),1,.023);
  }
}

