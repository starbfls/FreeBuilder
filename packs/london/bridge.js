const landmark=group(scene), shore=group(scene), vessels=group(scene);
const marine=0x28434d;
function bridgeScene(){
  round(scene,marine,0,-.32,0,5.7,.45,5.7,6).rotation.y=Math.PI/6;
  round(scene,0x416e75,0,-.06,0,5.7,.12,5.7,6).rotation.y=Math.PI/6;
  for(let n=0;n<68;n++){
    const z=Math.sin(n*37)*4.71;
    const x=(5.28-Math.abs(z)*.58)*Math.cos(n*16);
    box(shore,n%3?0x71a1a1:0xadc6b9,x,.008,z,.18+(n%7)*.09,.009,.038);
  }
  londonBridge.build(landmark,shore);
  const boat=group(vessels,.28,0,2.47);
  boat.scale.setScalar(.66);
  steamPacket(boat);
}
if(location.hash==='#boat'){
  document.querySelector('h1').textContent='蒸汽窄船';
  document.querySelector('#caption').textContent='货运船样本 · 约 1909 年风格';
  document.querySelector('nav').hidden=true;
  const boat=group(scene);
  steamPacket(boat);
  boat.scale.setScalar(2.35);
  mountGallery([landmark,shore,vessels],1.1,.39,.33);
}else{
  bridgeScene();
  mountGallery([landmark,shore,vessels],1.77,.35,.37);
}
window.onhashchange=()=>location.reload();
