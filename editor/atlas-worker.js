// The worker is self-contained so opening the project directly does not require CORS.
function runWorker(){
  const core=createAtlasCore();
  self.onmessage=({data})=>{
    try{
      const progress=message=>self.postMessage({message});
      const world=data instanceof ArrayBuffer?atlasStore(core).unpack(data):core.generate(data,progress);
      const transfers=[world,world.landform,world.ecology,world.features,world.water]
        .flatMap(layer=>Object.values(layer).filter(ArrayBuffer.isView).map(a=>a.buffer));
      self.postMessage({world},transfers);
    }catch(error){self.postMessage({error:error.message})}
  };
}
const workerURL=URL.createObjectURL(new Blob([atlasEcology.toString(),'\n',atlasFeatures.toString(),'\n',atlasDrainage.toString(),'\n',createAtlasCore.toString(),'\n',atlasBuild.toString(),'\n',atlasStore.toString(),'\n(',runWorker.toString(),')()'],{type:'text/javascript'}));
