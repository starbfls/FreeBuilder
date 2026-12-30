// Every pass uses an independent seed so it cannot change continental outlines.
function atlasFeatures(world,{hash,noise,index}){
  const {w,h,c,regions,field}=world,n=w*h;
  const seed=hash(c.seed+'|formations');
  function mix(i){
    let x=(i^seed)>>>0;
    x=Math.imul(x^(x>>>16),0x7feb352d);
    x=Math.imul(x^(x>>>15),0x846ca68b);
    return (x^(x>>>16))>>>0;
  }
  const feature=new Uint8Array(n);
  const sizes=new Uint32Array(world.bodies+world.seas+1);
  const preference=new Uint8Array(sizes.length);
  for(let i=0;i<n;i++)sizes[regions[i]]++;
  const continents=[];
  for(let i=0;i<n;i++){
    const id=regions[i];
    if(field[i]<0||preference[id])continue;
    preference[id]=sizes[id]>=n*.015?1:2;
    if(sizes[id]>=n*.015)continents.push(id);
  }
  // A preference is only a ranking bonus; it cannot bypass local requirements.
  continents.sort((a,b)=>sizes[b]-sizes[a]);
  const eligible=c.climate==='polar'?[1,5]:c.climate==='boreal'?[1,4,5]:[1,3,4,5];
  const prefs=eligible.sort((a,b)=>mix(a+91)-mix(b+91));
  continents.forEach((id,j)=>preference[id]=prefs[j%prefs.length]);
  const scale=Math.max(1,w/320);
  const D=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
  function at(i,q,r){
    const y=(i/w)|0;
    return index(w,h,c.wrap,i%w+q+Math.floor(((y&1)+r)/2),y+r);
  }
  function disk(i,radius,callback){
    for(let r=-radius;r<=radius;r++){
      for(let q=Math.max(-radius,-r-radius);q<=Math.min(radius,-r+radius);q++){
        const j=at(i,q,r);
        if(j>=0)callback(j,Math.sqrt(q*q+q*r+r*r),q,r);
      }
    }
  }
  // Keep the best candidate per coarse cell, then rank them by suitability.
  // This bounds both sort time and the number of landmarks in a dense biome.
  const span=Math.max(10,Math.round(14*scale)),cols=Math.ceil(w/span);
  const bins=Array.from({length:9},()=>new Map());
  function nominate(type,i,score){
    if(preference[regions[i]]===type)score+=.16;
    const slot=Math.floor(i%w/span)+cols*Math.floor(i/w/span);
    const prev=bins[type].get(slot);
    if(!prev||score>prev.score)bins[type].set(slot,{i,score});
  }
  function scatter(type,limit,place){
    const list=Array.from(bins[type].values());
    list.sort((a,b)=>b.score-a.score);
    const used=[];
    for(const {i} of list){
      if(used.length>=limit)break;
      if(feature[i])continue;
      if(used.some(j=>{
        const d=Math.abs(i%w-j%w);
        return (c.wrap?Math.min(d,w-d):d)**2+(((i/w)|0)-((j/w)|0))**2<span*span;
      }))continue;
      if(place(i))used.push(i);
    }
  }
  // Bounds grow slowly with resolution: a bigger map gives each formation
  // more space as well as a few more landmarks.
  const landBudget=Math.max(1,Math.round(Math.sqrt(world.land)/38));
  const seaBudget=Math.max(1,Math.round(Math.sqrt(n-world.land)/74));
  let fresh=false;
  function prepare(z,sculpt=true){
    fresh=sculpt;
    const fault=noise(mix(38),10,6,c.wrap);
    for(let i=0;i<n;i++){
      const id=regions[i];
      if(z[i]<80||sizes[id]<3||mix(i)%13>2)continue;
      const island=sizes[id]<n*.015;
      if(!island&&z[i]<680)continue;
      if(!sculpt&&z[i]<480)continue;
      const belt=fault((i%w+.5)/w,(((i/w)|0)+.5)/h);
      const score=1-Math.abs(belt)+Math.min(1,z[i]/2400)+mix(~i)/4294967296;
      nominate(island?2:1,i,score);
    }
    function cone(i){
      const island=sizes[regions[i]]<n*.015;
      const radius=Math.min(Math.round((1.45+mix(i+380)%110*.01)*scale),island?Math.max(1,Math.floor(Math.sqrt(sizes[regions[i]])*.45)):10);
      let summit=z[i];
      disk(i,radius,j=>{if(regions[j]===regions[i])summit=Math.max(summit,z[j])});
      const peak=Math.min(8300,summit+700+mix(i+79)%930);
      const azimuth=mix(i+156)%360*Math.PI/180;
      const a=Math.sin(azimuth),b=Math.cos(azimuth);
      disk(i,radius,(j,d,q,r)=>{
        if(regions[j]!==regions[i])return;
        const across=(q+.5*r)*a+.866*r*b;
        const distance=d+.26*Math.abs(across)+d*.075*Math.sin(q*.83+r*1.73);
        if(sculpt){
          const slope=Math.max(0,1-distance/(radius+.4));
          z[j]=Math.round(z[j]+(peak-z[j])*slope*slope*(2-slope));
        }
        if(distance<=radius*.86)feature[j]=island?2:1;
      });
      return true;
    }
    scatter(1,landBudget,cone);
    scatter(2,Math.ceil(landBudget*.65),cone);
  }
  function complete(){
    const {elevation:z,rainfall:rain,temperature:t,water,landform:{form}}=world;
    const {kind,to,flow,threshold}=water;
    const near=Math.max(2,Math.round(2*scale));
    const warm=c.climate!=='polar'&&c.climate!=='boreal';
    // Delta mouths and turbid river plumes exclude coral.
    const plume=new Uint8Array(n);
    for(const i of water.channels){
      if(z[to[i]]<0&&flow[i]>threshold*2)disk(i,near,j=>plume[j]=1);
    }
    function marine(i){
      return i>=0&&z[i]<0&&kind[i]!==2&&sizes[regions[i]]>n*.015;
    }
    function tropical(i){
      return warm&&marine(i)&&t[i]>=204&&!plume[i];
    }
    for(let i=0;i<n;i++){
      if(feature[i]){
        if(!form[i]||kind[i])feature[i]=0;
        continue;
      }
      const m=mix(i+177),score=m/4294967296;
      if(z[i]<0){
        if(!marine(i))continue;
        if(warm&&t[i]>=204){
          if(tropical(i)&&z[i]>-60)nominate(7,i,score);
          if(fresh&&z[i]>-1750&&m%37===0)nominate(8,i,score+z[i]/3500);
        }else if(t[i]<70&&m%5===0){
          // A cold inlet must have opposing high shores and open sea along its axis.
          for(let d=0;d<3;d++){
            const [a,b]=D[d],left=at(i,a*near,b*near),right=at(i,-a*near,-b*near);
            if(z[left]>180&&z[right]>180){
              nominate(6,i,score+Math.min(z[left],z[right])/2300);break;
            }
          }
        }
        continue;
      }
      if(!form[i]||form[i]===1)continue;
      if(!kind[i]&&t[i]>82&&rain[i]>920&&warm&&m%7===0)nominate(3,i,score+.3*Math.min(1,rain[i]/2300));
      if((kind[i]===1||kind[i]===4)&&t[i]>0&&rain[i]<1550)
        nominate(4,i,score+Math.min(1,flow[i]/(threshold*7)));
      if(t[i]<-48&&z[i]>980&&rain[i]>325&&form[i]===3&&m%9===0)
        nominate(5,i,score+z[i]/6000);
    }
    // Even in a very wet mountain world, retain ordinary hills around the outcrops.
    let karstRoom=Math.floor((world.landform.counts[2]+world.landform.counts[3])*.035);
    scatter(3,landBudget*2,i=>{
      if(!karstRoom)return false;
      let count=0;
      disk(i,near,(j,d)=>{
        if(feature[j]||kind[j]||form[j]<2||rain[j]<790||t[j]<65)return;
        if(d>near*.48&&mix(j+120)%5<2)return;
        if(karstRoom){feature[j]=3;count++;karstRoom--}
      });
      return count>0;
    });
    // Follow actual thalwegs rather than cutting a second drainage graph.
    function valley(i,type){
      let count=0;
      for(let k=0;k<Math.round(5*scale);k++,i=to[i]){
        if(i<0||!form[i]||feature[i]&&feature[i]!==type)break;
        if(type===4&&(!kind[i]||kind[i]===5||t[i]<0))break;
        if(type===5&&(t[i]>12||rain[i]<200||form[i]<2))break;
        feature[i]=type;count++;
        if(scale>1.3)disk(i,1,j=>{
          if(!feature[j]&&form[j]>=2&&!kind[j]&&(type===4?z[j]>z[i]:t[j]<0&&rain[j]>200))
            feature[j]=type;
        });
      }
      return count>0;
    }
    scatter(4,landBudget*2,i=>valley(i,4));
    scatter(5,landBudget*2,i=>valley(i,5));
    scatter(6,seaBudget*2,i=>{
      const inlet=[];
      disk(i,near*2,(j,d)=>{
        if(!marine(j)||t[j]>=80||feature[j])return;
        for(let k=0;k<3;k++){
          const [a,b]=D[k];
          if(z[at(j,a*near,b*near)]>85&&z[at(j,-a*near,-b*near)]>85){
            inlet.push(j);break;
          }
        }
      });
      if(inlet.length<3)return false;
      for(const j of inlet)feature[j]=6;
      return true;
    });
    // Atolls are shallow, submerged rings with a clear central lagoon.
    scatter(8,seaBudget,i=>{
      const radius=Math.max(2,Math.round(scale*(.98+mix(i+23)%5*.17)));
      const cells=[];
      let clear=true;
      disk(i,radius+near+1,(j,d,q,r)=>{
        if(!marine(j)||d<=radius+1&&(t[j]<204||feature[j]))clear=false;
        const edge=radius*(1+.095*Math.sin(q*.9+r*1.1+mix(i)%17)+.06*Math.sin(q*.42-r*.63));
        if(d>edge-.65&&d<edge+.65)cells.push(j);
      });
      const y=(i/w)|0,x=i%w;
      if(!clear||y<=radius||y>=h-radius-1||!c.wrap&&(x<=radius||x>=w-radius-1))return false;
      // Only change submerged relief, keeping the lagoon below sea level.
      disk(i,radius+1,(j,d)=>{
        if(d<=radius)z[j]=-Math.round(11+23*(1-d/radius));
      });
      for(const j of cells){feature[j]=8;z[j]=-1-mix(j)%5}
      return true;
    });
    scatter(7,seaBudget*3,i=>{
      let count=0;
      disk(i,near+1,j=>{
        if(!feature[j]&&tropical(j)&&z[j]>-60){
          feature[j]=7;count++;
        }
      });
      return count>0;
    });
  }
  function attach(){
    const counts=new Uint32Array(9);
    for(let i=0;i<n;i++)counts[feature[i]]++;
    world.features={kind:feature,preference,counts};
    return world;
  }
  return {prepare,complete,attach,feature};
}
if(typeof module!=='undefined')module.exports=atlasFeatures;
