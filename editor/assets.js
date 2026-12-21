// Asset IDs must exist before validating old maps. Only accessing their value
// constructs a template. A mounted clone keeps its geometry alive on eviction.
const assets=(()=>{
  const pools=new Map(),refs=new WeakMap(),retired=new WeakSet();
  let builds=0,evictions=0;
  function geometryEach(value,visit){
    const root=value?.p?.isObject3D?value.p:value;
    root?.traverse?.(m=>{if(m.geometry)visit(m.geometry)});
  }
  function retain(root){
    geometryEach(root,g=>refs.set(g,(refs.get(g)||0)+1));
  }
  function release(root){
    geometryEach(root,g=>{
      const left=(refs.get(g)||1)-1;
      if(left)refs.set(g,left);
      else{
        refs.delete(g);
        if(retired.delete(g))g.dispose();
      }
    });
  }
  class Pool extends Map{
    constructor(name,limit){
      super();this.limit=limit;pools.set(name,this);
    }
    get(key){
      const value=super.get(key);
      if(value!==undefined){super.delete(key);super.set(key,value)}
      return value;
    }
    set(key,value){
      super.delete(key);
      super.set(key,value);
      if(this.size>this.limit){
        const oldest=this.keys().next().value;
        const old=super.get(oldest);
        super.delete(oldest);evictions++;
        geometryEach(old,g=>{
          if(refs.has(g))retired.add(g);
          else g.dispose();
        });
      }
      return this;
    }
  }
  const models=new Pool('models',96);
  function register(id,factory){
    Object.defineProperty(library,id,{enumerable:true,configurable:true,get(){
      let value=models.get(id);
      if(!value){
        value=factory();models.set(id,value);builds++;
      }
      return value;
    }});
  }
  function build(id,make,seed=7){
    register(id,()=>{
      const g=new THREE.Group();
      make(g,randomSource(seed));
      return g;
    });
  }
  function stats(){
    return {builds,evictions,...Object.fromEntries([...pools].map(([key,p])=>[key,p.size]))};
  }
  return {register,build,retain,release,Pool,stats};
})();
