// Created only on visible 8x8 patches, independent of tree and animal RNG.
function atlasVerge(world,heights,seed,x0,y0,patch){
  const {w,h,c,ecology:{biome,cover,snow,canopy},water:{kind}}=world;
  const hydro=atlasWaters(world);
  let state;
  function roll(){return ((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296}
  function place(id,u,v,size){
    if(c.wrap)u=(u+w)%w;
    if(u<0||u>=w||v<0||v>=h)return;
    const {gx,gy,z}=atlasGround(world,heights,u,v);
    if(Math.abs(gx)+Math.abs(gy)>.55)return;
    patch.push({id,u,v,gx,gy,z,size,contact:id==='bankStone'?.17:.28,angle:roll()*6.283,width:.72+roll()*.6,
      tone:.87+roll()*.24,warmth:.1*roll()-.05,onset:23+roll()*20});
  }
  for(let y=y0;y<Math.min(h,y0+8);y++)for(let x=x0;x<Math.min(w,x0+8);x++){
    const i=y*w+x,b=biome[i],k=kind[i],u=x+.5+(y&1)*.5,v=y+.5;
    state=Math.imul(seed^Math.imul(i+1,0x9e3779b1),0x45d9f3b);
    if(k===1||k===4){
      const a=hydro.channel(u,v);
      if(!a)continue;
      for(const sign of [-1,1]){
        if(roll()<.31)continue;
        const shift=roll()*.68-.34;
        const q=hydro.channel(a.x+shift*Math.cos(a.angle),a.y+shift*Math.sin(a.angle));
        if(!q)continue;
        const reed=roll()<.32&&world.temperature[i]>32&&cover[i]>17;
        const r=sign*(q.width*.5+(reed?.068:.022));
        const X=q.x-Math.sin(q.angle)*r,Y=q.y+Math.cos(q.angle)*r;
        const edge=hydro.channel(X,Y)?.edge;
        if(edge>-.015&&edge<.10)place(reed?'reedBed':'bankStone',X,Y,(.61+roll()**1.65*Math.min(1.95,q.width*2.35)));
      }
    }else if(k===2||(!b&&world.elevation[i]<=0&&(
      biome[i-1]||biome[i+1]||biome[i-w]||biome[i+w]))){
      for(const sign of [-1,1]){
        const a=roll()*Math.PI+sign*Math.PI*.5,dx=Math.cos(a),dy=Math.sin(a);
        if(hydro.query(u+dx*.83,v+dy*.83)?.type!=='land')continue;
        let lo=0,hi=.83;
        for(let j=0;j<5;j++){
          const mid=(lo+hi)*.5;
          if(hydro.query(u+dx*mid,v+dy*mid)?.type==='land')hi=mid;else lo=mid;
        }
        place(!b||roll()<.66||world.temperature[i]<32?'bankStone':'reedBed',u+dx*hi,v+dy*hi,.65+roll()**2*1.64);
      }
    }
    // Occasional grassy outcrops use a separate sample, keeping the seed
    // stream for the flower patches unchanged.
    const crag=(Math.imul(i^seed,0x27d4eb2d)>>>0)/4294967296;
    if(!k&&b&&b!==1&&b!==4&&crag<.042&&canopy[i]<54&&snow[i]<24){
      const saved=state;
      const X=u+.35*(roll()-.5),Y=v+.35*(roll()-.5);
      if(hydro.query(X,Y)?.type==='land'&&!(hydro.channel(X,Y)?.edge<.26))
        place('bankStone',X,Y,1.35+roll()*1.34);
      state=saved;
    }
    if(![3,6,7,9,10,11,12,16].includes(b)||snow[i]>22||cover[i]<14||canopy[i]>55)continue;
    const chance=(b===6||b===3?.89:.43)*(1-canopy[i]/90);
    if(roll()>chance)continue;
    const patchTone=Math.sin(u*.87+v*.63+seed%71)*Math.cos(v*.97-u*.32);
    const hue=.54*roll()+.46*(.5+.5*patchTone),id=hue<.46?'fieldStars':hue<.77?'buttercups':'pinkClover';
    const n=1+Math.floor(roll()*3),angle=roll()*6.283;
    for(let j=0;j<n;j++){
      const a=angle+j*2.4,r=.14+roll()*.24;
      const X=u+Math.cos(a)*r,Y=v+Math.sin(a)*r;
      if(hydro.query(X,Y)?.type!=='land'||hydro.channel(X,Y)?.edge<.087)continue;
      place(id,X,Y,.49+roll()*.61);
      if(j===0&&roll()<.67)place('grass',X,Y,.43+roll()*.32);
    }
  }
}
