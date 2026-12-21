if(window.buildingAtlas){
  try{
    cancelAnimationFrame(frameId);
    const ids={},sheets={};
    for(const button of document.querySelectorAll('#list button')){
      const {source,type,surface}=button.dataset;
      (ids[surface?'routes':source]??=[]).push(surface?'route-'+surface:type);
    }
    for(const [pack,entries] of Object.entries(ids)){
      const sheet=document.createElement('canvas');
      sheet.width=150*8;sheet.height=110*Math.ceil(entries.length/8);
      const ctx=sheet.getContext('2d',{willReadFrequently:true});
      entries.forEach((id,n)=>{
        const x=(n%8)*150,y=Math.floor(n/8)*110;
        ctx.drawImage(paletteIcons.paint(id),x,y);
        const pixels=ctx.getImageData(x,y,150,110).data;
        if(!pixels.some((v,i)=>i%4===3&&v>50))throw Error('Empty icon '+id);
      });
      sheets[pack]=sheet.toDataURL('image/webp',.94).split(',')[1];
    }
    const output=document.createElement('pre');
    output.id='atlas';output.textContent=JSON.stringify({sheets,ids});
    document.body.replaceChildren(output);
  }catch(error){document.body.dataset.bakeError=String(error)}
}
