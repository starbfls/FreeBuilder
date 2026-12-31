// Standalone snapshot, never routed through the item-array save APIs.
function atlasStore(core){
  const build=typeof atlasBuild==='function'?atlasBuild:require('./atlas-build.js');
  const maxBytes=32*1024*1024;
  function pack(world,state=world.construction){
    const snapshot=state&&build(core,{w:world.w,h:world.h,construction:state}).snapshot();
    const tail=snapshot&&snapshot.next>1?new TextEncoder().encode(JSON.stringify(snapshot)):new Uint8Array();
    const header=new TextEncoder().encode(JSON.stringify({
      format:'landscape-atlas',version:core.version,config:world.c,mode:world.mode,buildBytes:tail.length
    }));
    const end=4+header.length+world.field.length*10;
    if(end+tail.length>maxBytes)throw Error('世界文件超过 32 MiB');
    const bytes=new Uint8Array(end+tail.length);
    bytes.set(tail,end);
    const view=new DataView(bytes.buffer);
    view.setUint32(0,header.length,true);bytes.set(header,4);
    for(let i=0,p=4+header.length;i<world.field.length;i++,p+=10){
      view.setInt16(p,world.field[i],true);
      view.setInt16(p+2,world.elevation[i],true);
      view.setInt16(p+4,world.temperature[i],true);
      view.setUint16(p+6,world.rainfall[i],true);
      view.setUint8(p+8,world.zone[i]);
      view.setUint8(p+9,world.features.kind[i]);
    }
    return bytes;
  }
  function unpack(buffer){
    const view=new DataView(buffer);
    const fail=()=>{throw Error('无法识别这个世界文件，请打开完整的 .atlas 文件')};
    if(view.byteLength<5||view.byteLength>maxBytes)fail();
    const length=view.getUint32(0,true);
    if(length>4096||length+4>view.byteLength)fail();
    let header;
    try{header=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,4,length)))}catch{fail()}
    if(header?.format!=='landscape-atlas'||![1,2,3,core.version].includes(header.version)||
      typeof header.mode!=='string'||!Object.hasOwn(core.types,header.mode))fail();
    const [w,h]=core.validate(header.config);
    const old=header.version===1,stride=old?2:header.version===2?9:10;
    const end=4+length+stride*w*h,size=header.version===4?header.buildBytes:0;
    if(!Number.isInteger(size)||size<0||view.byteLength!==end+size)fail();
    let construction;
    if(size){
      try{
        const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(new Uint8Array(buffer,end,size)));
        if(!Array.isArray(data.items)||!Number.isSafeInteger(data.next)||data.next<=1)fail();
        construction=build(core,{w,h,construction:data}).snapshot();
      }catch{fail()}
    }
    const field=new Int16Array(w*h);
    for(let i=0,p=length+4;i<field.length;i++,p+=stride){
      field[i]=view.getInt16(p,true);
      if(!field[i])fail();
    }
    const world=core.describe(header.config,field,header.mode);
    if(construction)world.construction=construction;
    if(old)return core.geography(world,()=>{});
    const features=stride===10?core.formations(world):null;
    const elevation=new Int16Array(w*h),temperature=new Int16Array(w*h);
    const rainfall=new Uint16Array(w*h),zone=new Uint8Array(w*h);
    for(let i=0,p=length+4;i<field.length;i++,p+=stride){
      elevation[i]=view.getInt16(p+2,true);
      temperature[i]=view.getInt16(p+4,true);
      rainfall[i]=view.getUint16(p+6,true);
      zone[i]=view.getUint8(p+8);
      if(features){
        const feature=view.getUint8(p+9);
        if(feature>8||feature&&((feature<6)!==(field[i]>0)))fail();
        features.feature[i]=feature;
      }
      if(zone[i]>11||(field[i]>0)!==!!zone[i]||elevation[i]*field[i]<=0)fail();
    }
    return core.finish(Object.assign(world,{elevation,temperature,rainfall,zone}),undefined,features,!!features);
  }
  return {pack,unpack,maxBytes};
}
if(typeof module!=='undefined')module.exports=atlasStore;
