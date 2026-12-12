const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-6,6,6,-6,.1,80);
const renderer = new THREE.WebGLRenderer({alpha:true,antialias:true});
document.body.prepend(renderer.domElement);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const sky = new THREE.HemisphereLight(0xfffaff,0xffddbc,1.8);
const sun = new THREE.DirectionalLight(0xffedcd,2.4);
sun.position.set(-5,9,5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.normalBias = .018;
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});
scene.add(sky,sun);

function mountGallery(layers, targetY=1.25, startYaw=.53, startPitch=.47){
let yaw,pitch,zoom;
function draw(){
  const span=Math.max(9.8,9.6*innerHeight/innerWidth)/zoom;
  camera.top=span/2;
  camera.bottom=-camera.top;
  camera.right=camera.top*innerWidth/innerHeight;
  camera.left=-camera.right;
  camera.updateProjectionMatrix();
  camera.position.set(18*Math.sin(yaw)*Math.cos(pitch),targetY+18*Math.sin(pitch),18*Math.cos(yaw)*Math.cos(pitch));
  camera.lookAt(0,targetY,0);
  renderer.render(scene,camera);
}
function resetView(){
  yaw=startYaw; pitch=startPitch; zoom=1;
  draw();
}
document.querySelector('#reset').onclick=resetView;
const canvas=renderer.domElement;
canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId);
canvas.onpointermove=e=>{
  if(!canvas.hasPointerCapture(e.pointerId)) return;
  yaw-=e.movementX*.009;
  pitch=THREE.MathUtils.clamp(pitch+e.movementY*.007,.12,1.42);
  draw();
};
canvas.onwheel=e=>{
  zoom=THREE.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.65,2.6);
  draw();
};
document.querySelectorAll('nav button').forEach((button,i)=>{
  const layer=layers[i];
  button.setAttribute('aria-pressed',true);
  button.onclick=()=>{
    layer.visible=!layer.visible;
    button.setAttribute('aria-pressed',layer.visible);
    draw();
  };
});
function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(innerWidth,innerHeight);
  draw();
}
window.onresize=resize;
resetView();
resize();


return draw;
}
