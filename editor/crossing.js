// Both paths keep their own saved record. Track is the primary entry.
function routeFor(plan,i){
  const main=plan?.routes.get(hexKey(i));
  return main?.crossing&&(roadVehicles.has(i.type)||routeItem(i)&&!rails(i.surface))?main.crossing:main;
}
function crossingModel(plan){
  const root=routeModel(plan).clone();
  if(!plan.crossing)return root;
  const road=plan.crossing;
  // Mark both approaches with striped posts, crossed boards and signal lamps.
  for(const d of road.ports){
    const approach=group(root);
    approach.rotation.y=d*step;
    const sign=group(approach,2.7,0,road.widths[d]+.25);
    for(let n=0;n<6;n++)round(sign,n%2?0xf8e8ce:0xa8392b,0,.127+n*.25,0,.073,.255,.073,8);
    for(const s of [-1,1]){
      const arm=group(sign,0,1.56,0);
      arm.rotation.x=s*.77;
      box(arm,0xf6edd0,0,0,0,.085,.12,1.01);
      for(const end of [-1,1])box(arm,0xb63125,.005,0,end*.417,.096,.126,.133);
      round(sign,0x29302e,0,1.06,s*.143,.15,.13,.15,12).rotation.z=step*1.5;
      stone(sign,0xe34928,.083,1.06,s*.143,.082);
    }
  }
  return root;
}
function routePreview(main){
  const model=crossingModel(main);
  if(main.crossing)model.add(routeModel(main.crossing).clone());
  return model;
}
