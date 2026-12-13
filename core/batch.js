// Collapse static masonry, trim and vegetation into a single draw call.
function batchScenery(p){
  p.updateMatrixWorld(true);
  // Lift moving parts out of nested groups before merging static trim.
  const moving=[];
  p.traverse(m=>{if(m.userData.motion)moving.push(m)});
  for(const part of moving){
    p.attach(part);
    p.remove(part);
  }
  const xyz=[],rgb=[],v=new THREE.Vector3();
  p.traverse(m=>{
    if(!m.isMesh)return;
    const {index,attributes}=m.geometry,c=m.material.color;
    for(let n=0;n<(index||attributes.position).count;n++){
      v.fromBufferAttribute(attributes.position,index?index.getX(n):n).applyMatrix4(m.matrixWorld);
      xyz.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
    }
  });
  p.clear();
  if(!xyz.length){p.add(...moving);return}
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  geo.computeVertexNormals();
  const m=new THREE.Mesh(geo,bankMaterial);
  m.castShadow=m.receiveShadow=true;p.add(m);
  for(const part of moving)p.add(part);
}
