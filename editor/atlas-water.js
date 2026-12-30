// Drainage on the same odd-row hex grid used for continents and picking.
// Derived from the saved terrain, so snapshots don't need a second river graph.
function atlasDrainage(world){
  const {w,h,c,elevation:z,temperature,rainfall,regions}=world,n=z.length;
  const to=new Int32Array(n).fill(-2),basin=new Uint32Array(n);
  const surface=new Int16Array(n),flow=new Float32Array(n),kind=new Uint8Array(n);
  const order=new Int32Array(n),next=new Int32Array(n);
  const heads=new Int32Array(32768).fill(-1),tails=new Int32Array(32768);
  const ring=new Int32Array(6);
  function around(i){
    const y=(i/w)|0,x=i-y*w,odd=y&1;
    const a=x?i-1:c.wrap?i+w-1:-1,b=x<w-1?i+1:c.wrap?i-w+1:-1;
    const l=odd?i:a,r=odd?b:i;
    ring[0]=a;ring[1]=l<w?-1:l-w;ring[2]=r<w?-1:r-w;
    ring[3]=b;ring[4]=r<0||y===h-1?-1:r+w;ring[5]=l<0||y===h-1?-1:l+w;
  }
  function push(i,height){
    if(heads[height]<0)heads[height]=i;
    else next[tails[height]]=i;
    tails[height]=i;next[i]=-1;
  }
  // Existing small enclosed water bodies are terminal lakes, not ocean mouths.
  const bodies=new Map(),edges=new Set();
  let ocean=0,largest=0;
  for(let i=0;i<n;i++){
    if(z[i]>0)continue;
    to[i]=-1;
    const id=regions[i],size=(bodies.get(id)||0)+1;
    bodies.set(id,size);
    if(size>largest){largest=size;ocean=id}
    if(i<w||i>=n-w||!c.wrap&&(i%w===0||i%w===w-1))edges.add(id);
  }
  let lakes=0;
  for(const [id,size] of bodies){
    if(id!==ocean&&!edges.has(id)&&size<n*.025)lakes++;
    else bodies.delete(id);
  }
  for(let i=0;i<n;i++){
    if(z[i]<=0){
      if(bodies.has(regions[i])){kind[i]=2;basin[i]=n+regions[i]}
      continue;
    }
    around(i);
    for(let d=0;d<6;d++){
      const j=ring[d];
      if(j>=0&&z[j]<=0){
        to[i]=j;surface[i]=z[i];push(i,z[i]);break;
      }
    }
  }
  // Bucketed Priority-Flood. Empty a connected depression through the first
  // (lowest) spill before advancing to another saddle at the same elevation.
  let used=0;
  for(let level=1;level<heads.length;level++){
    while(heads[level]>=0){
      const first=heads[level];
      heads[level]=next[first];
      let tail=first;
      next[first]=-1;
      const start=used;
      let depth=0,precip=0;
      for(let i=first;i>=0;i=next[i]){
        order[used++]=i;
        around(i);
        // Where two downhill directions are nearly equivalent, let local
        // roughness break the grid alignment. Flat spill paths stay untouched.
        let j=to[i];
        if(i===first&&z[j]>0&&surface[j]<level){
          const best=level-surface[j];
          let score=0;
          for(let d=0;d<6;d++){
            const k=ring[d];
            if(k<0||!basin[k]||level-surface[k]<best*.58)continue;
            let bits=Math.imul(i+1,0x45d9f3b)^Math.imul(k+7,0x119de1f3);
            bits=Math.imul(bits^(bits>>>16),0x45d9f3b);
            const drop=(level-surface[k])*(1+.29*(bits/2147483648));
            if(drop>score){j=k;score=drop}
          }
          to[i]=j;
        }
        basin[i]=basin[j]||i+1;
        depth=Math.max(depth,level-z[i]);precip+=rainfall[i];
        // Relative annual runoff, not a physical discharge in cubic metres.
        const rain=rainfall[i];
        flow[i]=rain/1000*Math.min(1,.17+rain/1800+Math.max(0,170-temperature[i])/900);
        for(let d=0;d<6;d++){
          const k=ring[d];
          if(k<0||to[k]!==-2)continue;
          to[k]=i;
          if(z[k]>=level){
            surface[k]=z[k];push(k,z[k]);
          }else{
            surface[k]=level;
            next[tail]=k;tail=k;next[k]=-1;
          }
        }
      }
      const area=used-start-1;
      if(area>0){
        const lake=area>=Math.max(2,Math.round(w/330))&&depth>=8&&precip>260*(area+1);
        if(lake)lakes++;
        for(let k=start+1;k<used;k++){
          const i=order[k];
          if(lake)kind[i]=2;
          else if(rainfall[i]>630&&temperature[i]>-40)kind[i]=3;
        }
      }
    }
  }
  if(used!==world.land)throw Error('水系未覆盖全部陆地');
  // Parents always precede their tributaries. One reverse scan gives the
  // complete upstream contribution, even across a level lake or a map seam.
  for(let k=used-1;k>=0;k--){
    const i=order[k];flow[to[i]]+=flow[i];
  }
  const threshold=Math.max(4,w*.054),rivers=[],fans=[];
  let falls=0,deltas=0;
  for(let k=0;k<used;k++){
    const i=order[k],j=to[i],drop=surface[i]-surface[j];
    if(kind[i]===2)continue;
    if(flow[i]>=threshold){
      rivers.push(i);kind[i]=1;
      if(z[j]<=0&&!kind[j]&&flow[i]>threshold*3&&z[i]<145&&temperature[i]>-20){
        // Keep the main drainage tree acyclic. Secondary channels split
        // only at a coastal outlet, never across a neighbouring ridge.
        around(i);
        const start=fans.length;
        for(let d=0;d<6;d++){
          const mouth=ring[d];
          if(mouth<0||mouth===j||z[mouth]>0||regions[mouth]!==regions[j])continue;
          fans.push(i,mouth);
        }
        if(fans.length>start){kind[i]=5;deltas++}
      }else if(z[j]>0&&drop>Math.max(105,Math.min(300,76000/w))&&flow[i]>threshold*1.6&&kind[j]!==4){
        kind[i]=4;falls++;
      }
    }
  }
  for(let k=0;k<used;k++){
    const i=order[k];
    if(kind[i]||temperature[i]<-25||rainfall[i]<500||surface[i]>1800)continue;
    around(i);
    let marsh=false;
    for(let d=0;d<6;d++){
      const j=ring[d];
      if(j<0||Math.abs(surface[i]-surface[j])>Math.min(68,12+7300/w))continue;
      if(kind[j]===5||rainfall[i]>850&&(kind[j]===2||kind[j]===1&&flow[j]>threshold*1.4)){
        marsh=true;break;
      }
    }
    if(marsh)kind[i]=3;
  }
  world.water={to,basin,surface,flow,kind,threshold,channels:Int32Array.from(rivers),fans:Int32Array.from(fans),lakes,falls,deltas};
  return world;
}
if(typeof module!=='undefined')module.exports=atlasDrainage;
