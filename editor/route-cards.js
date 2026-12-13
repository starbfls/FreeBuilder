// Use the same orthographic camera, tile geometry and lighting as the terrain library.

let roadSurface='stone';
const routeCards=new Map();
function renderRouteCards(){
  const anchor=buttons.office.previousElementSibling;
  const heading=document.createElement('h2');
  heading.dataset.group='routes';
  heading.dataset.source='shared';
  heading.textContent='道路与铁路';
  $('list').insertBefore(heading,anchor);
  for(const [surface,name] of Object.entries(surfaces)){
    const sample=new THREE.Group();
    const i=makePath(0,0,surface);
    const ports=forms.straight;
    const widths=Object.fromEntries(ports.map(d=>[d,pavement[surface]]));
    const base=library.grass.clone();
    base.remove(...base.children.slice(3));
    sample.add(base,routeModel({i,ports,widths,bridge:false}).clone());
    scene.add(sample);
    focus.set(0,.1,0);span=8.1;
    draw();
    const card=document.createElement('button');
    card.dataset.group='routes';
    card.dataset.source=surface==='suPath'?'gusu':'shared';
    card.dataset.surface=surface;
    card.innerHTML='<img alt="" src="'+canvas.toDataURL()+'">'+name;
    card.onclick=()=>selectSurface(surface);
    routeCards.set(surface,card);
    $('list').insertBefore(card,surface==='suPath'?buttons.rainGarden.previousElementSibling:anchor);
    scene.remove(sample);
  }
}
function selectSurface(surface){
  const current=items[selected];
  if(routeItem(current)){
    if(current.surface===surface){choose(null);return}
    const changed={...current,surface,shape:'auto',style:'auto'};
    commit(items.map(t=>t===current?changed:t),selected);
    return;
  }
  if(tool==='path'&&roadSurface===surface){choose(null);return}
  roadSurface=surface;
  if(tool!=='path')choose('path');
  else update();
}
function updateRoadCards(i){
  const current=routeItem(i)?i.surface:tool==='path'?roadSurface:null;
  for(const [surface,card] of routeCards){
    const active=current===surface;
    card.classList.toggle('active',active);
    card.setAttribute('aria-pressed',active);
  }
}
