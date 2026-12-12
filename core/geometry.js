function group(parent,x=0,y=0,z=0){
  const g = new THREE.Group();
  g.position.set(x,y,z);
  parent.add(g);
  return g;
}
const materials = new Map();
function mesh(parent,geometry,color,x,y,z){
  if(!materials.has(color)) materials.set(color,new THREE.MeshStandardMaterial({color,flatShading:true}));
  const m = new THREE.Mesh(geometry,materials.get(color));
  m.position.set(x,y,z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
function box(p,c,x,y,z,w,h,d){
  return mesh(p,new THREE.BoxGeometry(w,h,d),c,x,y,z);
}
function round(p,c,x,y,z,r,h,top=r,n=8){
  return mesh(p,new THREE.CylinderGeometry(top,r,h,n),c,x,y,z);
}
function stone(p,c,x,y,z,r){
  return mesh(p,new THREE.DodecahedronGeometry(r),c,x,y,z);
}

// Architectural trim shared by the two miniature collections.
function hedge(p,x,z,length,angle=0,h=.46){
  const row=group(p,x,0,z);
  row.rotation.y=angle;
  box(row,0x405737,0,h*.45,0,length,h*.88,.39);
  box(row,0x607841,0,h*.92,0,length+.025,h*.2,.42);
  const count=Math.ceil(length/.64);
  for(let n=0;n<count;n++){
    const leaf=stone(row,n%2?0x647b42:0x708849,(n+.5)*length/count-length/2,h,0,.2);
    leaf.scale.set(length/count*2.15,.66,1);
  }
}
function flowerBox(p,x,y,z,w){
  box(p,0x995638,x,y,z,w,.16,.22);
  box(p,0x593e32,x,y+.08,z,w+.05,.044,.25);
  for(let n=0;n<5;n++){
    const dx=x+(n-2)*w*.19;
    stone(p,0x4f693a,dx,y+.15,z,.116);
    stone(p,n%2?0xf0cd91:0xc95745,dx,y+.23,z+.044,.063);
  }
}
function roofCourses(p,width,length,y,angle,z,tone){
  const plane=group(p,0,y,z);
  plane.rotation.x=angle;
  const count=Math.ceil(length/.39);
  for(let n=1;n<count;n++){
    box(plane,tone,0,0,(n/count-.5)*length,width,.034,.038);
  }
}
function masonry(p,x,z,y,h,w=.18){
  const count=Math.ceil(h/.39);
  for(let i=0;i<count;i++){
    box(p,i%2?0xd4ba92:0xe6cfac,x,y+(i+.5)*h/count,z,
      w*(i%2?1:1.55),h/count-.02,.13);
  }
}
function lantern(p,x,y,z){
  box(p,0x293838,x,y+.14,z-.05,.055,.05,.22);
  box(p,0xfac36b,x,y,z,.135,.21,.135);
  round(p,0x293838,x,y+.14,z,.155,.095,.044,4).rotation.y=Math.PI/4;
  box(p,0x293838,x,y-.12,z,.17,.04,.17);
}

