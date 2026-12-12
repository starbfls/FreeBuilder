const {station,chapel,pub,florist}=londonArchitecture;
// Share the WebGL context. Only the view being manipulated needs a redraw.
const entries=[
  ['北岸车站','大型 · 玻璃拱窗',station,7.6],
  ['铜顶礼拜堂','中型 · 尖顶钟楼',chapel,6.35],
  ['铜狐酒馆','中型 · 红砖街角',pub,5.6],
  ['五月花店','小型 · 条纹雨篷',florist,4.55]
];
renderer.domElement.remove();
renderer.setSize(1100,600,false);
const resetViews=[];
for(const [i,[name,tag,build,width]] of entries.entries()){
  const article=document.createElement('article');
  article.innerHTML='<canvas width="1100" height="600" aria-label="'+name+'"></canvas><footer><div><b>0'+(i+1)+'</b><strong>'+name+'</strong></div><span>'+tag+'</span></footer>';
  document.querySelector('section').append(article);
  const img=article.querySelector('canvas');
  const model=new THREE.Group();
  build(model);
  const base=round(model,0x837665,0,-.116,0,width*.519,.22,width*.53,8);
  base.scale.z=.89; base.position.z=.42;
  const pavement=round(model,0xb7ad96,0,-.019,0,width*.529,.05,width*.529,8);
  pavement.scale.z=.89; pavement.position.z=.42;
  const bounds=new THREE.Box3().setFromObject(model);
  const target=bounds.getCenter(new THREE.Vector3());
  let yaw,pitch,zoom,span;
  function paint(){
    scene.add(model);
    camera.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(18).add(target);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    if(!span){
      let min=Infinity,max=-Infinity;
      model.traverse(m=>{
        if(!m.geometry)return;
        m.updateWorldMatrix(true,false);
        const pos=m.geometry.attributes.position;
        const v=new THREE.Vector3();
        for(let j=0;j<pos.count;j++){
          v.fromBufferAttribute(pos,j).applyMatrix4(m.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
          min=Math.min(min,v.y);max=Math.max(max,v.y);
        }
      });
      target.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1),(min+max)/2);
      camera.position.addScaledVector(new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld,1),(min+max)/2);
      span=Math.max((max-min)*1.12,width*.64);
    }
    camera.top=span/(2*zoom);camera.bottom=-camera.top;
    camera.right=camera.top*11/6;camera.left=-camera.right;
    camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    const ctx=img.getContext('2d');
    ctx.clearRect(0,0,img.width,img.height);
    ctx.drawImage(renderer.domElement,0,0);
    scene.remove(model);
  }
  function reset(){yaw=.46;pitch=.33;zoom=1;paint()}
  resetViews.push(reset);
  reset();
  img.onpointerdown=e=>img.setPointerCapture(e.pointerId);
  img.onpointermove=e=>{
    if(!img.hasPointerCapture(e.pointerId))return;
    yaw-=e.movementX*.01;
    pitch=THREE.MathUtils.clamp(pitch+e.movementY*.01,.05,1.35);
    paint();
  };
  img.onwheel=e=>{
    e.preventDefault();
    zoom=THREE.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.53,2.4);
    paint();
  };
}
document.querySelector('#reset').onclick=()=>resetViews.forEach(reset=>reset());
