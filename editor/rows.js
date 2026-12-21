// A row grows along local X. Only explicitly registered, compatible ends
// may touch. End walls belong to the render clone, never to the save.
const buildingRows=(()=>{
  const families=new Map();
  function register(type,length,build,family=type){
    families.set(type,family);
    footprints[type]=Array.from({length},(_,q)=>[q,0]);
    registerProp(type,(root,rng)=>{
      const body=group(root),left=group(root),right=group(root);
      left.userData.rowEnd=-1;right.userData.rowEnd=1;
      build({body,left,right,length},rng);
    });
    assets.register(type,()=>modelFor({type,variant:7,q:0,r:0,x:0,z:0}));
  }
  function index(data){
    const map=new Map();
    for(const i of data)if(families.has(i.type)){
      for(const cell of occupied(i))map.set(hexKey(cell),i);
    }
    return map;
  }
  function join(model,i,map,ignore){
    if(!families.has(i.type))return;
    const cells=occupied(i);
    for(const part of model.children.slice()){
      const side=part.userData.rowEnd;
      if(!side)continue;
      const end=side<0?cells[0]:cells[cells.length-1];
      const next=map.get(neighbour(end,i.rot+(side<0?3:0)));
      if(next&&next!==ignore&&mod6(i.rot-next.rot)===0&&families.get(i.type)===families.get(next.type))
        model.remove(part);
    }
  }
  return {register,index,join,has:type=>families.has(type)};
})();
