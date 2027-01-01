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
    routeControl.crossbuck({
      post:(c,y,r,h)=>round(sign,c,0,y,0,r,h,r,8),
      board(angle,c,x,y,z,w,h,d){
        const arm=group(sign,0,y,0);arm.rotation.x=angle;
        box(arm,c,x,0,z,w,h,d);
      },
      light(y,z,r,d,lens){
        round(sign,0x29302e,0,y,z,r,d,r,12).rotation.z=step*1.5;
        stone(sign,0xe34928,.083,y,z,lens);
      }
    });
  }
  return root;
}
function routePreview(main){
  const model=crossingModel(main);
  if(main.crossing)model.add(routeModel(main.crossing).clone());
  return model;
}
