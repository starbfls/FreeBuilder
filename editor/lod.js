// Orthographic projection gives every chunk the same pixel scale. Keep the
// source meshes intact for editing, bounds, raycasting and close-up rendering.
const sceneDetail=(()=>{
  const cache=new WeakMap(),materials=new WeakMap(),swapped=[];
  const level={value:0};
  function collect(root){
    const list=[];
    // A previously culled chunk can still be edited while out of view.
    for(const child of root.children)child.traverseVisible(mesh=>{
      if(!mesh.isMesh||mesh.material.transparent||!mesh.material.isMeshStandardMaterial||
          mesh.morphTargetInfluences)return;
      const g=mesh.geometry;
      if(g.userData.detailGrid){list.push({mesh,source:g});return}
      if(g.index||g.groups.length||mesh.userData.bakedSurface)return;
      if(detailRanges.has(g)||g.userData.needleFaces||
          (g.type==='DodecahedronGeometry'&&g.parameters.radius<=.32&&!g.attributes.position.version)){
        list.push({mesh,source:g});
      }
    });
    return list;
  }
  function material(base){
    if(materials.has(base))return materials.get(base);
    const mat=base.clone();
    mat.customProgramCacheKey=()=>base.customProgramCacheKey()+'-landscape-detail';
    mat.onBeforeCompile=(shader,renderer)=>{
      base.onBeforeCompile.call(base,shader,renderer);
      shader.uniforms.sceneDetailLevel=level;
      const begin='#include <begin_vertex>';
      shader.vertexShader='uniform float sceneDetailLevel; attribute vec4 detailTarget;\n'+
        shader.vertexShader.replace(begin,begin+`
          if(detailTarget.w>0.0){
            float weight=smoothstep(detailTarget.w-1.0,detailTarget.w,sceneDetailLevel);
            transformed=mix(position,detailTarget.xyz,weight);
          }`);
    };
    base.addEventListener('dispose',function release(){
      base.removeEventListener('dispose',release);
      mat.dispose();materials.delete(base);
    });
    materials.set(base,mat);
    return mat;
  }
  // A hex consists of six triangular fans. Keep their rims, radial seams,
  // breaks in height and changes of colour. Collapse alternate interior edges.
  function grid(source,target,keep,middle,fine){
    const n=source.userData.detailGrid;
    const {position:p,color,shoreDistance}=source.attributes;
    const dest=new Uint32Array(p.count);
    for(let i=0;i<p.count;i++)dest[i]=i;
    let start=0;
    for(let fan=0;fan<6;fan++)for(let row=0;row<=n;row++){
      if(row<n)for(let k=1;k<row;k+=2){
        const i=start+k,j=i-1;
        if(shoreDistance&&shoreDistance.getX(i)<1.1)continue;
        if(color){
          if(p.getY(i)!==p.getY(j)||p.getY(i)!==p.getY(i+1))continue;
          const c=color.array;
          if([0,1,2].some(d=>c[i*3+d]!==c[j*3+d]||c[i*3+d]!==c[(i+1)*3+d]))continue;
        }else{
          const y=p.getY(i);
          if(Math.abs(y-p.getY(j))>.18||Math.abs(y-p.getY(i+1))>.18)continue;
        }
        dest[i]=j;
        target.set([p.getX(j),p.getY(j),p.getZ(j),color?1:2],4*i);
      }
      start+=row+1;
    }
    const idx=source.index.array,drop=color?fine:middle;
    for(let i=0;i<idx.length;i+=3){
      const a=idx[i],b=idx[i+1],c=idx[i+2];
      const list=dest[a]===dest[b]||dest[b]===dest[c]||dest[a]===dest[c]?drop:keep;
      list.push(a,b,c);
    }
  }
  function build(source){
    const pos=source.attributes.position,a=pos.array;
    const target=new Float32Array(pos.count*4);
    const keep=[],middle=[],fine=[];
    function collapse(start,end,x,y,z,stage){
      const bucket=stage===1?fine:middle;
      for(let i=start;i<end;i++){
        const j=i*4;
        target[j]=x;target[j+1]=y;target[j+2]=z;target[j+3]=stage;
        bucket.push(i);
      }
    }
    const needles=source.userData.needleFaces,ends=detailRanges.get(source);
    if(source.userData.detailGrid){
      grid(source,target,keep,middle,fine);
    }else if(needles){
      // Keep the main blade of every twig. Fold the side blades into its base.
      for(let i=0;i<pos.count;i+=3){
        const side=i/3%needles;
        if(!side)keep.push(i,i+1,i+2);
        else collapse(i,i+3,a[i*3],a[i*3+1],a[i*3+2],side===2?1:2);
      }
    }else if(ends){
      // Only whole, disconnected pieces of trim can disappear. Never
      // decimate arbitrary faces on roofs, walls or terrain boundaries.
      const bounds=new THREE.Box3(),point=new THREE.Vector3();
      let start=0;
      for(const end of ends){
        bounds.makeEmpty();
        for(let i=start;i<end;i++)bounds.expandByPoint(point.fromBufferAttribute(pos,i));
        bounds.getSize(point);
        const size=Math.max(point.x,point.y,point.z);
        if(size<=.52){
          bounds.getCenter(point);
          collapse(start,end,point.x,point.y,point.z,size<=.26?1:2);
        }else for(let i=start;i<end;i++)keep.push(i);
        start=end;
      }
    }else{
      // Round flower heads and pebbles retain their colour and volume.
      const radius=source.parameters.radius,extent=radius*.69;
      const corner=i=>(a[i*3]>=0?1:0)|(a[i*3+1]>=0?2:0)|(a[i*3+2]>=0?4:0);
      for(let i=0;i<pos.count;i++){
        const j=i*4;
        for(let k=0;k<3;k++)target[j+k]=a[3*i+k]>=0?extent:-extent;
        target[j+3]=radius<=.16?1:2;
        if(i%3)continue;
        const x=corner(i),y=corner(i+1),z=corner(i+2);
        const bucket=x===y||x===z||y===z?(radius<=.16?fine:middle):keep;
        bucket.push(i,i+1,i+2);
      }
    }
    if(!fine.length&&!middle.length)return null;
    const geo=new THREE.BufferGeometry();
    for(const [key,value] of Object.entries(source.attributes))geo.setAttribute(key,value);
    geo.setAttribute('detailTarget',new THREE.BufferAttribute(target,4));
    geo.setIndex(keep.concat(middle,fine));
    if(!source.boundingSphere)source.computeBoundingSphere();
    geo.boundingSphere=source.boundingSphere;
    source.addEventListener('dispose',function release(){
      source.removeEventListener('dispose',release);
      cache.delete(source);geo.dispose();
    });
    return {geo,counts:[source.index?.count??pos.count,keep.length+middle.length,keep.length]};
  }
  // Warm only the current view, in short slices. The active array is
  // maintained in place, so an edit or a pan cannot pin discarded chunks.
  let pending=false;
  function warm(chunks){
    if(pending||!window.requestIdleCallback)return;
    pending=true;
    function slice(deadline){
      pending=false;
      const end=performance.now()+3;
      for(const chunk of chunks){
        while(chunk.nextDetail<chunk.detail.length){
          if(performance.now()>=end||deadline.timeRemaining()<1){
            warm(chunks);
            return;
          }
          const {source}=chunk.detail[chunk.nextDetail++];
          if(!cache.has(source))cache.set(source,build(source));
        }
      }
    }
    requestIdleCallback(slice);
  }
  function prepare(chunks,height,span,stats){
    // Drop indices only after the corresponding
    // triangles have reached zero area. No rebuilding or uploads during zoom.
    level.value=THREE.MathUtils.clamp((14-THREE.MathUtils.clamp(height,700,1000)/span)/2.5,0,2);
    stats.lod=level.value;
    if(!level.value)return;
    const stage=Math.floor(level.value);
    for(const chunk of chunks)for(const record of chunk.detail){
      const {mesh,source}=record;
      if(!mesh.visible||mesh.geometry!==source||mesh.count===0)continue;
      if(!cache.has(source))cache.set(source,build(source));
      const entry=cache.get(source);
      if(!entry)continue;
      record.base=mesh.material;
      swapped.push(record);
      const count=entry.counts[stage];
      if(!count){mesh.visible=false;continue}
      entry.geo.setDrawRange(0,count);
      mesh.geometry=entry.geo;
      mesh.material=material(record.base);
    }
  }
  function restore(){
    for(const record of swapped){
      const {mesh,source,base}=record;
      mesh.visible=true;mesh.geometry=source;mesh.material=base;
    }
    swapped.length=0;
  }
  return {collect,prepare,restore,warm};
})();
