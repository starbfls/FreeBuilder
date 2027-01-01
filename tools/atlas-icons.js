// Offline only. Render the same WebGL meshes and lighting as the world.
(async()=>{
  for(const name of new Set(Object.values(atlasImports).map(a=>a.group)))loadCulture(name);
  for(let n=0;n<200&&Object.keys(atlasImports).some(k=>!atlasModels[k]);n++)await new Promise(r=>setTimeout(r,50));
  atlasPlantPatch=()=>[];atlasLifePatch=atlasVerge=()=>{};
  // Hide the buried parts of foundations without modifying the source meshes.
  const buildMesh=atlasArchitecture;
  atlasArchitecture=(kind,variant)=>{
    const mesh=buildMesh(kind,variant),asset=atlasCatalogue.get(kind);
    if(asset&&!asset.span&&!['vehicles','vessels'].includes(asset.group)){
      for(let j=1;j<mesh.vertices.length;j+=13)mesh.vertices[j]=Math.max(0,mesh.vertices[j]);
    }
    return mesh;
  };
  const canvas=document.createElement('canvas'),sheet=document.createElement('canvas');
  const N=512;
  canvas.width=canvas.height=N;
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true});
  gl.enable(gl.DEPTH_TEST);
  const scene=atlasForest(gl,core.ecology,core.hash),sun=atlasSun(gl);
  const env={w:8,h:8,c:{seed:'preview'}};
  scene.reset(env);
  const keys=Array.from($('tool').options).map(o=>o.value).filter(k=>atlasPaths.has(k)||atlasCatalogue.has(k)||atlasGroups.has(k));
  sheet.width=160*10;sheet.height=128*Math.ceil(keys.length/10);
  const ctx=sheet.getContext('2d');ctx.imageSmoothingQuality='high';
  for(const [index,key] of keys.entries()){
    const kinds=atlasGroups.get(key)?.kinds||[key];
    const objects=kinds.map((kind,j)=>{
      const item=atlasCatalogue.get(kind);
      return {id:j+1,kind,x:4+j-(kinds.length-1)/2,y:4+(j===2?-.8:0),z:0,depth:0,angle:0,row:item?.row,road:atlasPaths.get(kind),vehicle:['vehicles','vessels'].includes(item?.group)};
    });
    const lots={revision:index,visible:()=>objects,joins:()=>0,observe(){},roads:{segments:p=>[0,Math.PI].map(angle=>({angle,length:.55,z:0,rise:0,width:1,style:'land'}))}};
    const height=Math.max(...kinds.map(k=>atlasCatalogue.get(k)?.height||.1));
    const sx=410/Math.max(1.7,height*1.35,kinds.length*1.35,...kinds.map(k=>2.8*(atlasCatalogue.get(k)?.a||0)));
    const sy=sx*.866*Math.sin(.63);
    const frame={W:N,H:N,sx,sy,x:N/2-4*sx,y:N/2-4*sy+height*sx*.36,lots};
    Object.assign(frame,atlasCamera(frame,.46,.63));sun(frame);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    scene.prepare(env,null,frame,N,N,{},()=>0)();
    const buf=new Uint8Array(N*N*4);gl.readPixels(0,0,N,N,gl.RGBA,gl.UNSIGNED_BYTE,buf);
    let l=N,r=0,t=N,b=0;
    for(let i=0;i<N*N;i++)if(buf[i*4+3]>16){
      const x=i%N,y=N-1-(i/N|0);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    }
    if(l>=r||t>=b||gl.getError())throw Error('empty '+key);
    const w=r-l+1,h=b-t+1,s=Math.min(150/w,120/h);
    ctx.drawImage(canvas,l,t,w,h,index%10*160+(160-w*s)/2,(index/10|0)*128+(128-h*s)/2,w*s,h*s);
  }
  return {keys,image:sheet.toDataURL('image/webp',.94)};
})()
