// Shared by the offline atlas builder and the fallback for new catalogue items.
const paletteIcons=(()=>{
  let painter;
  const atlas=new Map();
  for(const [sheet,ids] of Object.entries(typeof iconSheets==='undefined'?{}:iconSheets)){
    const rows=Math.ceil(ids.length/8);
    ids.forEach((id,n)=>atlas.set(id,{sheet,rows,col:n%8,row:Math.floor(n/8)}));
  }
  function paint(id){
    if(!painter){
      painter=new THREE.WebGLRenderer({alpha:true,antialias:true});
      painter.setSize(150,110);
    }
    const scene=new THREE.Scene(),sun=new THREE.DirectionalLight(0xffedcd,2.4);
    scene.add(new THREE.HemisphereLight(0xfffaff,0xffddbc,1.8),sun,sun.target);
    let model,size;
    const target=new THREE.Vector3();
    if(id.startsWith('route-')){
      const surface=id.slice(6),i=makePath(0,0,surface),ports=forms.straight;
      const widths=Object.fromEntries(ports.map(d=>[d,pavement[surface]]));
      model=library.grass.clone();
      model.remove(...model.children.slice(3));
      model.add(routeModel({i,ports,widths,bridge:false}).clone());
      target.y=.1;size=8.1;
    }else{
      model=library[id].clone();
      if(marshLinks[id]){
        const i=tile(0,0,id);
        fitWetland(model,i,planRoads([i]),id==='veShoal'?id:'smGrass');
      }
      if(terrain.includes(id))snowSurface.apply(model,{type:id,q:0,r:0,rot:0},new Map());
      const bounds=new THREE.Box3().setFromObject(model);
      bounds.getCenter(target);
      size=Math.max(...bounds.getSize(new THREE.Vector3()).toArray())*1.08;
    }
    const h=size/2,w=h*150/110;
    const cam=new THREE.OrthographicCamera(-w,w,h,-h,.1,500);
    cam.position.set(Math.sin(.38)*Math.cos(.71),Math.sin(.71),Math.cos(.38)*Math.cos(.71)).multiplyScalar(180).add(target);
    cam.lookAt(target);
    if(siamPack.ids.has(id)||venicePack.ids.has(id)||nilePack.ids.has(id)||shioPack.ids.has(id)||id==='suBamboo'){
      // Fit the projected silhouette, including the raised eaves and tree canopy.
      cam.updateMatrixWorld();model.updateMatrixWorld(true);
      const bounds=new THREE.Box3(),point=new THREE.Vector3(),matrix=new THREE.Matrix4();
      model.traverse(m=>{
        if(!m.isMesh)return;
        matrix.multiplyMatrices(cam.matrixWorldInverse,m.matrixWorld);
        const pos=m.geometry.attributes.position;
        for(let j=0;j<pos.count;j++)bounds.expandByPoint(point.fromBufferAttribute(pos,j).applyMatrix4(matrix));
      });
      const center=bounds.getCenter(point),dim=bounds.getSize(new THREE.Vector3());
      const radius=.56*Math.max(dim.y,dim.x*110/150),side=radius*150/110;
      Object.assign(cam,{left:center.x-side,right:center.x+side,bottom:center.y-radius,top:center.y+radius});
      cam.updateProjectionMatrix();
    }
    sun.target.position.copy(target);
    sun.position.set(-20,36,20).add(target);
    scene.add(model);painter.render(scene,cam);
    return painter.domElement;
  }
  function card(button,id,name){
    const frame=document.createElement('span');
    frame.className='icon-frame';
    const img=document.createElement('img');
    img.alt='';
    const entry=atlas.get(id);
    function fallback(){
      img.onerror=null;
      img.removeAttribute('style');
      img.src=paint(id).toDataURL();
    }
    if(entry){
      const {sheet,rows,col,row}=entry;
      img.style.cssText='width:800%;height:'+rows*100+'%;left:-'+col*100+'%;top:-'+row*100+'%';
      img.onerror=fallback;
      img.src='editor/icons/'+sheet+'.webp';
    }else if(!window.buildingAtlas)fallback();
    frame.append(img);
    const outer=document.createElement('span');
    outer.className='icon-slot';outer.append(frame);
    button.append(outer,name);
  }
  return {card,paint};
})();
