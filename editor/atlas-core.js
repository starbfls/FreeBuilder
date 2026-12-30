// Pure geography. Also serialized into a Blob worker for file:// installations.
function createAtlasCore(drain=typeof atlasDrainage==='function'?atlasDrainage:require('./atlas-water.js')){
  const ecology=(typeof atlasEcology==='function'?atlasEcology:require('./atlas-ecology.js'))();
  const version=3, side=32;
  const sizes=[[64,48],[128,80],[192,128],[320,192],[512,320],[768,512],[1024,640]];
  // water %, land nuclei, small-island noise, coastal roughness
  const types={
    continents:[62,5,36,55], single:[58,1,16,43], islands:[78,14,95,72],
    small:[67,10,49,60], inland:[22,4,22,44], broken:[60,6,68,95],
    earth:[70,6,35,48], random:[60,5,40,55]
  };
  function validate(c){
    if(!c||!Object.hasOwn(types,c.type)||typeof c.type!=='string'||
      typeof c.name!=='string'||c.name.length>64||typeof c.seed!=='string'||!c.seed.trim()||c.seed.length>80||
      typeof c.wrap!=='boolean')throw Error('世界设置不完整');
    for(const [key,min,max] of [['size',0,sizes.length-1],['water',10,90],['cores',1,20],['islands',0,100],['rough',0,100]]){
      if(!Number.isInteger(c[key])||c[key]<min||c[key]>max)throw Error('世界参数超出范围');
    }
    for(const [key,allowed] of Object.entries(options)){
      if(c[key]!==undefined&&!allowed.includes(c[key]))throw Error('世界设置不受支持');
    }
    return sizes[c.size];
  }
  function hash(text){
    let h=2166136261;
    for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
    return h>>>0;
  }
  function random(h){
    return ()=>{
      h=(h+0x6d2b79f5)|0;
      let t=Math.imul(h^(h>>>15),1|h);
      t^=t+Math.imul(t^(t>>>7),61|t);
      return ((t^(t>>>14))>>>0)/4294967296;
    };
  }
  // Periodic value noise. Each octave has its own stream, independent of job order.
  function noise(seed,nx,ny,wrap){
    const rng=random(seed),pitch=nx+1,grid=new Float32Array(pitch*(ny+1));
    for(let i=0;i<grid.length;i++)grid[i]=rng()*2-1;
    if(wrap)for(let y=0;y<=ny;y++)grid[y*pitch+nx]=grid[y*pitch];
    return (u,v)=>{
      const x=u*nx,y=v*ny,i=x|0,j=y|0,k=j*pitch+i;
      const a=x-i,b=y-j,s=a*a*(3-2*a),t=b*b*(3-2*b);
      return (grid[k]*(1-s)+grid[k+1]*s)*(1-t)+(grid[k+pitch]*(1-s)+grid[k+pitch+1]*s)*t;
    };
  }
  function style(type,seed){
    return type==='random'?Object.keys(types)[Math.floor(random(hash(seed+'|style'))()*(Object.keys(types).length-1))]:type;
  }
  // Random streams for coastlines and inland relief stay independent.
  const options={
    ratio:['80','70','60','45','30','random','legacy'],
    terrain:['gentle','normal','mountains'],rain:['dry','normal','wet'],
    climate:['global','tropical','subtropical','mediterranean','temperate','boreal','polar'],
    age:['young','mature','old']
  };
  function resolve(input){
    const c={...input};
    const preset=types[style(c.type,c.seed)];
    if(!preset)throw Error('未知地图风格');
    const roll=random(hash(c.seed+'|layout'));
    if(c.ratio!=='legacy'){
      c.water=c.ratio==='random'?30+Math.floor(random(hash(c.seed+'|water'))()*51):Number(c.ratio);
      c.cores=preset[1]===1?1:Math.min(20,Math.max(2,Math.round(preset[1]*(.67+.66*roll()))));
      c.islands=Math.min(100,Math.round(preset[2]*(.75+.5*roll())));
      c.rough=Math.min(100,Math.round(preset[3]*(.76+.48*roll())));
    }
    validate(c);
    return c;
  }
  function formations(world){
    const create=typeof atlasFeatures==='function'?atlasFeatures:require('./atlas-features.js');
    return create(world,{hash,noise,index});
  }
  function geography(world,progress=()=>{}){
    const {w,h,c,field}=world,n=w*h;
    const elevation=new Int16Array(n),temperature=new Int16Array(n);
    const rainfall=new Uint16Array(n),zone=new Uint8Array(n);
    const landNoise=new Float32Array(n),moisture=new Float32Array(n);
    const layer=k=>noise(hash(c.seed+'|relief'+k),Math.round(k*w/(h*.866)),k,c.wrap);
    const [basin,plate,warp,fold,crags,detail,grain]=[4,6,9,16,36,72,148].map(layer);
    const mountain={gentle:.58,normal:1,mountains:1.55}[c.terrain]||1;
    const erosion={young:1.23,mature:1,old:.63}[c.age]||1;
    const intensity={dry:.48,normal:1,wet:1.68}[c.rain]||1;
    const center={tropical:10,subtropical:26,mediterranean:37,temperate:47,boreal:60,polar:79}[c.climate];
    const latitude=y=>center===undefined?90-180*(y+.5)/h:center+(1-2*(y+.5)/h)*10;
    const clamp=v=>Math.min(1,Math.max(0,v));
    progress('山脉与海拔');
    for(let y=0;y<h;y++){
      const v=(y+.5)/h;
      for(let x=0;x<w;x++){
        const u=(x+.25+.5*(y&1))/w,i=y*w+x;
        const continent=basin(u,v),b=plate(u,v),twist=warp(u,v),f=fold(u,v);
        const rock=crags(u,v),ripple=detail(u,v),fine=grain(u,v);
        landNoise[i]=.6*twist+.28*f+.12*rock;
        if(field[i]<0){
          elevation[i]=-Math.round(1+(1-Math.exp(field[i]/3500))*(3940+1160*continent+530*twist+210*f));
          continue;
        }
        // Warped ridges branch away from long, broken belts. Keep a low coastal shelf.
        const belt=clamp(1-Math.abs(b+.27*twist+.14*f+.044*rock)/(.29*mountain));
        const branch=clamp(1-Math.abs(f+.34*rock+.15*ripple)/.45);
        const flank=clamp(.49+.76*continent+.36*twist+.24*f);
        const rib=1-Math.abs(rock+.29*ripple+.13*fine);
        const relief=belt*belt*(.33+.67*flank)+branch*branch*(.09+.39*belt)*flank;
        const foothills=clamp(.36+.48*continent+.25*f+.16*rock);
        const coast=1-Math.exp(-field[i]/960);
        const summit=relief*(2400+2040*rib+570*ripple+290*fine)*erosion*Math.sqrt(mountain);
        elevation[i]=Math.round(1+coast*Math.min(8350,65+foothills*foothills*1040+summit));
      }
    }
    progress('定位火山和岛链');
    const features=formations(world);
    features.prepare(elevation);
    progress('计算气候与降水');
    // Advect moist air downwind. One extra circuit warms up wrapped rows.
    // Vary the wind mix continuously at the boundaries of the trade winds.
    for(let y=0;y<h;y++){
      const lat=Math.abs(latitude(y));
      const west=clamp((lat-22)/16)*clamp((76-lat)/18);
      const equator=Math.exp(-((lat/16)**2)),desert=Math.exp(-(((lat-28)/10)**2));
      const wetBand=.91+1.18*equator-.62*desert+.23*Math.exp(-(((lat-49)/10)**2));
      const airLoss=Math.exp(-8/w),recharge=1-Math.exp(-34/w);
      for(const dir of [-1,1]){
        const weight=dir>0?.12+.76*west:.88-.76*west;
        let vapor=.68,prev=0;
        for(let j=c.wrap?-w:0;j<w;j++){
          const x=j<0?j+w:j,i=y*w+(dir>0?x:w-1-x);
          const z=Math.max(0,elevation[i]);
          const rise=Math.max(0,z-prev);
          if(!z)vapor+=(1-vapor)*recharge;
          else vapor*=airLoss*Math.exp(-rise/3700);
          if(j>=0){
            moisture[i]+=weight*vapor;
            rainfall[i]+=Math.round(1000*weight*vapor*(1+Math.min(1.7,rise*w/145000)));
          }
          prev=z;
        }
      }
      const heat=28-51*Math.pow(lat/90,1.92);
      for(let x=0;x<w;x++){
        const i=y*w+x;
        temperature[i]=Math.round(10*(heat+3.75*landNoise[i]+(14-heat)*.12*moisture[i]-.006*Math.max(0,elevation[i])));
        const local=(.27+rainfall[i]/860)*(1+.39*landNoise[i]);
        rainfall[i]=Math.round(Math.min(8000,intensity*1080*wetBand*local*clamp((heat+31)/32)));
      }
    }
    // A narrow crosswind blur prevents artificial stripes in the lee of peaks.
    const raw=rainfall.slice();
    for(let i=0;i<n;i++){
      const rain=rainfall[i]=Math.round((2*raw[i]+(raw[i-w]??raw[i])+(raw[i+w]??raw[i]))/4);
      if(field[i]<0)continue;
      const t=temperature[i]/10;
      const lat=Math.abs(latitude(Math.floor(i/w)));
      const med=c.climate==='mediterranean'||lat>=30&&lat<43&&moisture[i]>.38&&rain<1090;
      zone[i]=elevation[i]>2550&&t<9?3:t<-8?1:t<0?2:rain<230?4:rain<445?5:
        t<8?6:med&&t<23?8:t<16?7:t<23?9:rain<1160?10:11;
      zone[i]=ecology.climateZone(c.climate,zone[i]);
    }
    progress('汇集河流与湖泊');
    return finish(Object.assign(world,{elevation,temperature,rainfall,zone}),progress,features);
  }
  function generate(c,progress=()=>{}){
    if(c.ratio)c=resolve(c);
    const [w,h]=validate(c),n=w*h;
    const seed=tag=>hash(c.seed+'|'+tag),rng=random(seed('centres'));
    const mode=style(c.type,c.seed);
    const count=c.cores,aspect=w/(h*.866);
    const dx=d=>c.wrap?d-Math.round(d):d;
    const nuclei=[];
    // Best-candidate spacing avoids putting every continent in the same hemisphere.
    for(let k=0;k<count;k++){
      let best=-1,point;
      for(let j=0;j<28;j++){
        const x=count===1?.5:(c.wrap?rng():.11+.78*rng()),y=count===1?.5:.16+.68*rng();
        let gap=1;
        for(const p of nuclei)gap=Math.min(gap,(dx(x-p.x)*aspect)**2+(y-p.y)**2);
        if(gap>best){best=gap;point={x,y}}
      }
      const theta=(rng()-.5)*2.5;
      nuclei.push({...point,cos:Math.cos(theta),sin:Math.sin(theta),
        scale:count===1?1:(.83+.34*rng())*(mode==='earth'?(k%3===0?.73:1.28):1)});
    }
    const rough=c.rough/100,islands=c.islands/100;
    const layers=[3,4,5,10,20,40,80,160].map((s,i)=>noise(seed('field'+i),Math.round(s*aspect),s,c.wrap));
    const scores=new Int16Array(n),bins=new Uint32Array(65536);
    const freq=Math.sqrt(count/aspect),warp=(.052+.115*rough)/Math.sqrt(freq);
    progress('描绘大陆');
    for(let y=0;y<h;y++){
      const v=(y+.5)/h;
      for(let x=0;x<w;x++){
        const u=(x+.25+.5*(y&1))/w;
        const a=layers[2](u,v),b=layers[3](u,v),d=layers[4](u,v),detail=layers[5](u,v);
        const X=u+warp*(layers[0](u,v)+.36*b),Y=v+warp*(layers[1](u,v)+.34*d);
        let near=Infinity,next=Infinity;
        for(let k=0;k<count;k++){
          const p=nuclei[k],xx=dx(X-p.x)*aspect,yy=Y-p.y;
          const long=xx*p.cos+yy*p.sin,short=yy*p.cos-xx*p.sin;
          const dist=(long*long*.67+short*short*1.52)*p.scale;
          if(dist<near){next=near;near=dist}else if(dist<next)next=dist;
        }
        const coast=.55*b+.28*d+.15*detail+.08*layers[6](u,v)+.045*layers[7](u,v);
        const edge=Math.min(v,1-v,c.wrap?1:u,c.wrap?1:1-u);
        const split=count===1?0:Math.max(0,1-(Math.sqrt(next)-Math.sqrt(near))*freq*5);
        let s=-Math.sqrt(near)*freq-.28*split+.19*a+(.14+.46*rough+.26*islands)*coast;
        if(mode==='single')s+=.24*(.5-Math.hypot(dx(u-.5),v-.5));
        if(mode==='inland')s=.48*s+.36*a-.13*Math.abs(b);
        if(mode==='earth')s+=.085*Math.cos(8*v+1);
        if(mode==='small')s-=.15*split;
        if(mode==='broken')s-=.21*(1-Math.abs(d));
        if(mode==='islands')s=.42*s+.22*d+.18*detail;
        s+=islands*islands*(.19*d+.16*detail);
        s-=Math.max(0,1-edge/.115)**2*(mode==='inland'?.17:1.14);
        const value=Math.max(-32768,Math.min(32767,Math.round(s*10500)));
        scores[y*w+x]=value;bins[value+32768]++;
      }
    }
    // Linear-time order statistic. Resolve ties in scan order for exact coverage.
    let remaining=Math.round(n*c.water/100),cut=0;
    while(remaining>bins[cut])remaining-=bins[cut++];
    cut-=32768;
    for(let i=0;i<n;i++){
      const diff=scores[i]-cut;
      scores[i]=diff===0?(remaining-- > 0?-1:1):Math.max(-32767,Math.min(32767,diff));
    }
    progress('识别海陆与分区');
    return geography(describe(c,scores,mode),progress);
  }
  // Odd rows are offset east by half a cell. Axial q = x - floor(y/2), r = y.
  function index(w,h,wrap,x,y){
    if(y<0||y>=h)return -1;
    if(wrap)x=((x%w)+w)%w;
    return x<0||x>=w?-1:y*w+x;
  }
  function describe(c,field,mode){
    const [w,h]=validate(c),n=w*h;
    if(!(field instanceof Int16Array)||field.length!==n)throw Error('地图尺寸不符');
    const regions=new Uint32Array(n),queue=new Int32Array(n);
    const columns=Math.ceil(w/side),chunks=new Uint16Array(columns*Math.ceil(h/side));
    let land=0,largest=0,bodies=0,continents=0,seas=0;
    function visit(x,y,positive){
      const p=index(w,h,c.wrap,x,y);
      if(p>=0&&!regions[p]&&(field[p]>0)===positive){
        regions[p]=id;queue[end++]=p;
      }
    }
    let id=0,end=0;
    for(let i=0;i<n;i++){
      if(regions[i])continue;
      id++;end=0;
      const positive=field[i]>0;
      visit(i%w,(i/w)|0,positive);
      for(let j=0;j<end;j++){
        const p=queue[j],x=p%w,y=(p/w)|0,l=x+(y&1)-1;
        if(positive)chunks[Math.floor(y/side)*columns+Math.floor(x/side)]++;
        visit(x-1,y,positive);visit(x+1,y,positive);
        visit(l,y-1,positive);visit(l+1,y-1,positive);
        visit(l,y+1,positive);visit(l+1,y+1,positive);
      }
      if(positive){
        land+=end;bodies++;largest=Math.max(largest,end);
        if(end>=n*.015)continents++;
      }else seas++;
    }
    if(n-land!==Math.round(n*c.water/100))throw Error('海陆数据已损坏');
    return {version,c:{...c},mode,w,h,field,regions,chunks,land,bodies,largest,continents,seas};
  }
  // Landform is a terrain class, not an altitude band. Water has no buildable
  // surface. A level plateau remains plain even several kilometres above sea level.
  function classify(world){
    const {w,h,c,elevation:z,water:{kind,surface}}=world,n=w*h;
    const form=new Uint8Array(n),blend=new Uint8Array(n),raw=new Uint8Array(n);
    const counts=new Uint32Array(4);
    const radius=Math.max(1,Math.round(w/192));
    // Precompute odd-row offsets once per scale. Horizontal edges wrap, poles do not.
    function stencil(r){
      return [0,1].map(parity=>{
        const left=Math.floor((parity-r)/2),right=left+r;
        return [[-r,0],[r,0],[left,-r],[right,-r],[left,r],[right,r]];
      });
    }
    const local=stencil(1),outer=stencil(radius);
    function sample(x,y){
      if(y<0||y>=h)return -1;
      if(x<0||x>=w){
        if(!c.wrap)return -1;
        x+=x<0?w:-w;
      }
      return y*w+x;
    }
    // Local relief and prominence identify slopes and crests without turning
    // the ocean depth into a fictitious cliff. Correct the footprint at small sizes.
    const scale=Math.max(.55,Math.min(1.13,Math.pow(w/(192*radius),.71)));
    for(let y=0;y<h;y++){
      const ring=outer[y&1];
      for(let x=0,i=y*w;x<w;x++,i++){
        if(z[i]<=0||kind[i]===2)continue;
        let lo=z[i],hi=z[i],sum=0,weight=0;
        for(let d=0;d<6;d++){
          const j=sample(x+ring[d][0],y+ring[d][1]);
          if(j<0||z[j]<=0)continue;
          const v=kind[j]===2?surface[j]:z[j];
          lo=Math.min(lo,v);hi=Math.max(hi,v);sum+=v;weight++;
        }
        const prominence=weight?z[i]-sum/weight:0;
        const relief=Math.max(0,(.58*(hi-lo)+.42*(z[i]-lo)+.53*prominence)*scale);
        raw[i]=Math.round(255*relief/(relief+430));
      }
    }
    for(let y=0;y<h;y++){
      const ring=local[y&1];
      for(let x=0,i=y*w;x<w;x++,i++){
        if(z[i]<=0||kind[i]===2)continue;
        let sum=raw[i]*4,weight=4;
        for(let d=0;d<6;d++){
          const j=sample(x+ring[d][0],y+ring[d][1]);
          if(j<0||z[j]<=0||kind[j]===2)continue;
          sum+=raw[j];weight++;
        }
        // Keep a sharply isolated summit from disappearing in the neighbour average.
        const v=blend[i]=Math.round(Math.max(sum/weight,raw[i]*.78));
        form[i]=v<77?1:v<155?2:3;
      }
    }
    // A one-cell shoulder at abrupt transitions. Only promote plain to hill,
    // so the result is independent of traversal order and never spreads further.
    for(let y=0;y<h;y++){
      const ring=local[y&1];
      for(let x=0,i=y*w;x<w;x++,i++){
        if(form[i]===3){
          for(let d=0;d<6;d++){
            const j=sample(x+ring[d][0],y+ring[d][1]);
            if(j>=0&&form[j]===1){form[j]=2;blend[j]=77}
          }
        }
      }
    }
    for(let i=0;i<n;i++)counts[form[i]]++;
    world.landform={form,blend,counts};
    return world;
  }
  function finish(world,progress=()=>{},features=null,saved=false){
    drain(world);
    progress('划分平原、丘陵和山地');
    classify(world);
    progress('生成特殊地貌');
    if(!features){
      features=formations(world);
      features.prepare(world.elevation,false);
    }
    if(!saved)features.complete();
    features.attach();
    progress('生成生态群落');
    return ecology.populate(world,{hash,noise});
  }
  // No per-cell objects or persistent duplicate chunks. Rows are views of the snapshot.
  function partition(world){
    const {w,h,c,field,regions,chunks}=world,cols=Math.ceil(w/side),rows=Math.ceil(h/side);
    function get(cx,cy){
      if(c.wrap)cx=(cx%cols+cols)%cols;
      if(cx<0||cy<0||cx>=cols||cy>=rows)return null;
      const x=cx*side,y=cy*side,width=Math.min(side,w-x),height=Math.min(side,h-y);
      return {id:cy*cols+cx,x,y,width,height,land:chunks[cy*cols+cx],
        row(r,layer=field){
          if(r<0||r>=height)return null;
          const i=(r+y)*w+x;return layer.subarray(i,i+width);
        }};
    }
    function visible(x,y,width,height){
      const result=[];
      const first=Math.floor(x/side),last=Math.min(first+cols,Math.ceil((x+width)/side));
      for(let j=Math.max(0,Math.floor(y/side));j<Math.min(rows,Math.ceil((y+height)/side));j++)
        for(let i=c.wrap?first:Math.max(0,first);i<last;i++){
          const chunk=get(i,j);if(chunk)result.push(chunk);
        }
      return result;
    }
    // Ground suitability for ordinary buildings and props, in axial coordinates.
    // Test the whole footprint; local height differences never block a hill.
    function supports(p){
      const form=world.landform?.form[p];
      if(form!==1&&form!==2)return false;
      const water=world.water.kind[p];
      return water===0||water===3;
    }
    function canPlace(q,r,offsets){
      if(!Number.isInteger(q)||!Number.isInteger(r))return false;
      if(!offsets)return supports(index(w,h,c.wrap,q+Math.floor(r/2),r));
      if(!offsets.length)return false;
      for(const [dq,dr] of offsets){
        const y=r+dr;
        if(!supports(index(w,h,c.wrap,q+dq+Math.floor(y/2),y)))return false;
      }
      return true;
    }
    function materials(q,r){
      const p=index(w,h,c.wrap,q+Math.floor(r/2),r);
      if(p<0||!world.ecology)return {tiles:[],plants:[]};
      const [tiles,plants]=ecology.materials(world,p);
      return {tiles,plants};
    }
    return {cols,rows,get,visible,canPlace,materials,cell(x,y){
      const p=index(w,h,c.wrap,x,y);
      return p<0?null:{id:p,q:p%w-Math.floor(y/2),r:y,region:regions[p],land:field[p]>0,form:world.landform?.form[p],buildable:supports(p),biome:world.ecology?.biome[p],cover:world.ecology?.cover[p],canopy:world.ecology?.canopy[p]};
    }};
  }
  return {version,side,sizes,types,ecology,style,resolve,geography,formations,drain,finish,classify,generate,validate,describe,partition,hash};
}
if(typeof module!=='undefined')module.exports=createAtlasCore();

