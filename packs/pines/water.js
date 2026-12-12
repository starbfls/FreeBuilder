// One depth scale for lakes, streams, bridge channels and the estate fountain.
const pineWater=0x527d82;
const shoreStops=[[-.36,0x94a95e],[-.18,0x8e995e],[-.045,0xc0ad83],
  [.08,0x9cad94],[.32,0x769990],[.68,pineWater]].map(([d,c])=>[d,new THREE.Color(c)]);
function shoreColor(depth){
  const tone=shoreStops[0][1].clone();
  for(let i=1;i<shoreStops.length;i++){
    tone.lerp(shoreStops[i][1],THREE.MathUtils.smoothstep(depth,shoreStops[i-1][0],shoreStops[i][0]));
  }
  return tone;
}
function shoreHeight(d){
  if(d>=.04)return .042;
  return .006+.036*THREE.MathUtils.smoothstep(d,-.36,0)
    +.046*Math.exp(-((d+.14)**2)/.012)*(1-THREE.MathUtils.smoothstep(d,-.1,.04));
}

const waters = ['lake','wide','openWater'];
const directions = [[1,0],[1,-1],[0,-1],[-1,0],[-1,1],[0,1]];
const hexKey = i => i.q+','+i.r;
const mod6 = n => ((n%6)+6)%6;
const waterModels = new Map();

function mouth(i,dir){
  if(!i)return 0;
  if(i.type==='openWater'||i.type==='sea')return 3;
  if(i.type==='lake')return 2;
  const local=mod6(dir-i.rot);
  if(i.type==='canal')return local%3===0?4:0;
  if(i.type==='wide')return local%3===0?2:0;
  if(streams.includes(i.type) && (local===0||local===(i.type==='bend'?2:3)))return 1;
  return 0;
}

function waterModel(i,map){
  if(i.type==='sea')return islandSea(i,map);
  const ports=directions.map((_,n)=>{
    const dir=mod6(n+i.rot);
    const [q,r]=directions[dir];
    const other=map.get(hexKey({q:i.q+q,r:i.r+r}));
    const incoming=mouth(other,mod6(dir+3));
    if(i.type==='openWater')return 3;
    if(other?.type==='sea'&&i.type==='canal')return n%3===0?4:0;
    if(i.type==='canal'){
      if(n%3!==0)return 0;
      return incoming||4;
    }
    if(incoming===4)return 4;
    if(incoming===3)return 3;
    if(incoming===1)return 1;
    if(i.type==='wide'&&n%3===0)return 2;
    return incoming===2?2:0;
  });
  const key=i.type+ports.join('');
  if(!waterModels.has(key))waterModels.set(key,basin(i.type,ports));
  return waterModels.get(key);
}

// Sample the shore as one continuous height field. Each shared edge uses
// the same profile independent of the interior noise or the tile rotation.
function basin(type,ports){
  const p=new THREE.Group();
  round(p,0x725743,0,-.59,0,3.85,.4,4,6);
  round(p,0xb47c55,0,-.3,0,4,.2,4,6);
  round(p,type==='openWater'?pineWater:0x94a95e,0,-.105,0,4,.19,4,6);
  const vectors=directions.map((_,n)=>[Math.cos(step*n),-Math.sin(step*n)]);
  const smooth=THREE.MathUtils.smoothstep;
  function depth(x,z){
    if(type==='openWater')return 2;
    if(type==='canal'){
      const exit=ports[x>0?0:3];
      const cross=Math.abs(z);
      const end=exit===3?2:(exit===1?1.02:exit===2?1.6:1.47)-cross;
      const mid=1.47-cross;
      return THREE.MathUtils.lerp(mid,end,smooth(Math.abs(x),2.02,width/2));
    }
    const noise=.15*Math.sin(3*x+z)+.11*Math.sin(4*z-x)+.09*Math.cos(5*x+3*z);
    // A shared water edge contributes no shore. Only dry edges and
    // stream banks influence depth, including at a three-way junction.
    let depth=2;
    for(let n=0;n<6;n++){
      const [u,v]=vectors[n];
      const along=x*u+z*v, across=Math.abs(x*v-z*u);
      const distance=width/2-along;
      if(ports[n]===0){
        const inset=type==='wide'?1.26:.73;
        depth=Math.min(depth,distance-inset+noise);
      }else if(ports[n]===1||ports[n]===4){
        depth=Math.min(depth,(ports[n]===4?1.47:1.02)-across+distance*1.6);
      }
    }
    // Ease corners between two dry shores. Pin the mouth and full-water
    // profiles at shared boundaries to match their neighbours exactly.
    let wet=0, dry=0, stream=0, mouthDepth=0;
    for(let n=0;n<6;n++){
      const [u,v]=vectors[n];
      const a=smooth(x*u+z*v,2.38,width/2);
      if(ports[n]===3)wet=Math.max(wet,a);
      if(ports[n]===0)dry=Math.max(dry,a);
      if((ports[n]===1||ports[n]===4) && a>stream){
        stream=a;
        mouthDepth=(ports[n]===4?1.47:1.02)-Math.abs(x*v-z*u);
      }
    }
    for(let n=0;n<6;n++){
      if(ports[n]!==2)continue;
      const [u,v]=vectors[n], b=x*v-z*u;
      const side=ports[mod6(n+(b>0?1:-1))];
      const edge=side>=2?2:1.6-Math.abs(b);
      depth=THREE.MathUtils.lerp(depth,edge,smooth(x*u+z*v,2.65,width/2));
    }
    depth=THREE.MathUtils.lerp(depth,-1,dry);
    depth=THREE.MathUtils.lerp(depth,mouthDepth,stream);
    return THREE.MathUtils.lerp(depth,2,wet);
  }
  const geo=waterGrid(vectors,(x,z)=>{
    const d=depth(x,z);
    return [shoreHeight(d),shoreColor(d)];
  });
  const surface=new THREE.Mesh(geo,bankMaterial);
  surface.receiveShadow=true;
  p.add(surface);
  const rng=randomSource(ports.reduce((sum,n,j)=>sum+n*(j+1),31));
  const ripples=group(p);
  if(type==='canal')canalBanks(p,ports);
  if(type==='wide'||type==='canal')ripples.userData.flow=true;
  ripples.name='lakeRipples';
  let stones=0;
  for(let n=0;n<90;n++){
    const a=6.28*rng(),r=3.12*Math.sqrt(rng()),x=r*Math.cos(a),z=r*Math.sin(a);
    const d=depth(x,z);
    if(d>.32&&ripples.children.length<13){
      const line=new THREE.Mesh(rippleGeometry,rippleMaterial);
      line.position.set(x,.054,z);
      line.scale.set(.07+rng()*.19,1,.014);
      ripples.add(line);
    }
    if(type!=='canal'&&Math.abs(d)<.28&&stones<4){
      stones++;
      for(let j=0;j<3;j++){
        const rock=stone(p,[0x948f79,0xbab49e,0x797e66][j],x+j*.17,.108,z+.08*j,.31-j*.069);
        rock.scale.y=.68;
      }
      for(let j=0;j<4;j++) round(p,0x788749,x-.08*j,.19,z-.1,.043,.31+rng()*.25,0,5);
    }
  }
  return p;
}

function canalBanks(p,ports){
  const pitch=width/14;
  for(const s of [-1,1]){
    for(let n=0;n<14;n++){
      const x=(n-6.5)*pitch;
      const edge=ports[x>0?0:3];
      const end=Math.min(n,13-n);
      if(edge!==4 && end<2)continue;
      const h=edge!==4&&end===2?.18:.37;
      const tone=[0x978977,0x897f72,0xa29580][n%3];
      box(p,tone,x,h/2,s*1.52,pitch-.012,h,.43);
      box(p,0xc3b59d,x,h+.037,s*1.52,pitch-.009,.078,.515);
      if(end>1)box(p,0xb4a58c,x,.059,s*2.013,pitch-.016,.117,.49);
      if(end===2 || end===5){
        stone(p,0x6f8349,x,.121,s*2.36,.19);
        stone(p,0x84934a,x+.17,.128,s*2.43,.144);
      }
    }
    for(const x of [-1.6,1.6]){
      round(p,0x343936,x,.53,s*1.52,.083,.24);
      round(p,0x343936,x,.666,s*1.52,.13,.06);
    }
  }
}

function waterGrid(vectors,sample){
  const vertices=[],colors=[],faces=[];
  function vertex(x,z){
    const [y,tone]=sample(x,z);
    vertices.push(x,y,z);
    colors.push(...tone.toArray());
  }
  const N=26;
  for(const [u,v] of vectors){
    let prev;
    for(let j=0;j<=N;j++){
      const start=vertices.length/3;
      for(let k=0;k<=j;k++){
        const a=width*j/(2*N), b=(2*k-j)*2/N;
        vertex(a*u-b*v,a*v+b*u);
        if(k<j)faces.push(prev+k,start+k+1,start+k);
        if(k<j-1)faces.push(prev+k,prev+k+1,start+k+1);
      }
      prev=start;
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(faces);
  geo.computeVertexNormals();
  return geo;
}
