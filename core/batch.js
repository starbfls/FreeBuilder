// Collapse static masonry, trim and vegetation into a single draw call.
const detailRanges=new WeakMap();
function batchScenery(p){
  p.updateMatrixWorld(true);
  // Lift moving parts out of nested groups before merging static trim.
  const moving=[];
  p.traverse(m=>{if(m.userData.motion)moving.push(m)});
  for(const part of moving){
    p.attach(part);
    p.remove(part);
  }
  const ends=[],xyz=[],rgb=[],v=new THREE.Vector3();
  p.traverse(m=>{
    if(!m.isMesh)return;
    const {index,attributes}=m.geometry,c=m.material.color;
    for(let n=0;n<(index||attributes.position).count;n++){
      v.fromBufferAttribute(attributes.position,index?index.getX(n):n).applyMatrix4(m.matrixWorld);
      xyz.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
    }
    ends.push(xyz.length/3);
  });
  p.clear();
  if(!xyz.length){p.add(...moving);return}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  detailRanges.set(geo,ends);
  const m=new THREE.Mesh(geo,bankMaterial);
  m.castShadow=m.receiveShadow=true;p.add(m);
  for(const part of moving)p.add(part);
}

// Folded, double-sided blades. Accumulate by colour before static batching.
function foliageSpray(parent){
  const layers=new Map();
  function blade(color,x,y,z,angle,length,rise,width,bow=0){
    const c=Math.cos(angle),s=Math.sin(angle);
    const mid=[x+.46*length*c,y+.46*rise+bow,z+.46*length*s];
    const end=[x+length*c,y+rise,z+length*s];
    if(!layers.has(color))layers.set(color,[]);
    const v=layers.get(color);
    for(const k of [-width,width]){
      const edge=[mid[0]-s*k,mid[1]-.43*width,mid[2]+c*k];
      v.push(x,y,z,...edge,...mid,...mid,...edge,...end,
        x,y,z,...mid,...edge,...mid,...end,...edge);
    }
  }
  function finish(){
    for(const [color,pts] of layers){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
      geo.computeVertexNormals();
      mesh(parent,geo,color,0,0,0);
    }
  }
  return {blade,finish};
}
