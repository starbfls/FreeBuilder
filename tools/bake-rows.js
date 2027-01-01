// Runs in the legacy editor, offline. Export geometry only, never terrain.
if(window.buildingAtlas){
  try{
    cancelAnimationFrame(frameId);
    const rows={};
    const assets=window.atlasImport;
    const entries=assets?assets.map(id=>[id.toLowerCase(),id,1]):[['victorian','victorianRow',1],['edward','edwardFlats',1],['arcade','fogArcade',2]];
    for(const [kind,id,span] of entries){
      for(const variant of assets?[7]:[7,31]){
      const root=modelFor({type:id,variant,q:0,r:0,x:0,z:0}),data=[],bounds=new THREE.Box3();
      const push=(rgb,tag,points)=>data.push((rgb>>9&31744)|(rgb>>6&992)|(rgb>>3&31),tag,
        ...points.flatMap(p=>p.toArray().map(v=>Math.round(v*4096))));
      root.updateMatrixWorld(true);
      root.traverse(m=>{
        if(!m.isMesh||!m.visible)return;
        let side=0;
        for(let node=m;node;node=node.parent)side||=node.userData.rowEnd||0;
        const {position,color}=m.geometry.attributes,idx=m.geometry.index;
        // Compress the old shop sign canvas into small horizontal strokes.
        const sign=m.material.map?.image;
        if(sign?.width===768&&sign.height===144){
          const canvas=document.createElement('canvas');
          canvas.width=64;canvas.height=10;
          const ctx=canvas.getContext('2d');
          ctx.drawImage(sign,0,0,64,10);
          const pixels=ctx.getImageData(0,0,64,10).data;
          const point=(x,y,z)=>{const p=new THREE.Vector3(x/64-.5,.5-y/10,z).applyMatrix4(m.matrixWorld);
            p.divideScalar(width);p.x-=(span-1)/2;return p};
          const rect=(x,y,X,Y,z,rgb,t)=>{
            const a=point(x,y,z),b=point(X,y,z),c=point(X,Y,z),d=point(x,Y,z);
            push(rgb,t,[a,b,c]);push(rgb,t,[a,c,d]);
          };
          rect(0,0,64,10,0,0x353934,1);
          for(let y=0;y<10;y++)for(let x=0;x<64;x++){
            if(pixels[(y*64+x)*4]<155)continue;
            let end=x+1;
            while(end<64&&pixels[(y*64+end)*4]>=155)end++;
            rect(x,y,end,y+1,.012,0xf5d697,2);x=end-1;
          }
          return;
        }
        const count=idx?idx.count:position.count;
        for(let i=0;i<count;i+=3){
          const indices=[0,1,2].map(j=>idx?idx.getX(i+j):i+j);
          const points=indices.map(index=>{
            const p=new THREE.Vector3().fromBufferAttribute(position,index).applyMatrix4(m.matrixWorld);
            p.divideScalar(width);p.x-=(span-1)/2;
            bounds.expandByPoint(p);
            return p;
          });
          const [a,b,c]=points,area=b.clone().sub(a).cross(c.clone().sub(a)).length();
          if(area<.000003)continue;
          const tint=m.material.color.clone();
          if(color)tint.multiply(new THREE.Color().fromBufferAttribute(color,indices[0]));
          // Keep the triangle stride and old row tags. Transparent materials
          // use the spare tag range above 32, with 8-bit opacity.
          const alpha=m.material.transparent&&m.material.opacity<1?32+16*Math.round(m.material.opacity*255):0;
          push(tint.getHex(),alpha+side*4+(area>.008?0:area>.0007?1:2),points);
        }
      });
      if(!data.length)throw Error(id);
      rows[kind+(variant===7?0:1)]={name:catalog[id]||id,extent:[...bounds.min.toArray(),...bounds.max.toArray()],data};
      }
    }
    const pre=document.createElement('pre');
    pre.id='atlas';pre.textContent=JSON.stringify(rows);document.body.replaceChildren(pre);
  }catch(error){document.body.dataset.bakeError=String(error)}
}