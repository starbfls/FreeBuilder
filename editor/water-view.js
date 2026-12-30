// Water geometry is in the world axes, independent of the rotation of the soil.
const hydro=(()=>{
  const half=width/2,smooth=THREE.MathUtils.smoothstep,lerp=THREE.MathUtils.lerp;
  const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
  const cache=new assets.Pool('water',192);
  const chaoTint=new THREE.Color(0x398d84);
  const seaColors=[[-.61,0xe9cf98],[-.2,0xd4b17b],[-.06,0xf6ebc6],[.035,0xe2f3d9],
    [.19,0x88d5bf],[.85,0x52b9aa],[2.5,0x288e8a],[3.28,0x227e80]].map(([d,c])=>[d,new THREE.Color(c)]);
  function ocean(d){
    const c=seaColors[0][1].clone();
    for(let n=1;n<seaColors.length;n++)c.lerp(seaColors[n][1],smooth(d,seaColors[n-1][0],seaColors[n][0]));
    return c;
  }
  function paths(i,link){
    const {ports,radii}=link;
    const multi=ports.length>2,canal=i.type==='canal'||!!venicePack.channels[i.type];
    const end=d=>new THREE.Vector2(...axes[d]).multiplyScalar(half);
    const bend=((variantFor(i)%5)-2)*.24;
    return (multi?ports:[ports[0]]).map((d,j)=>{
      const a=end(d),b=multi?new THREE.Vector2():end(ports[1]);
      const arm=multi ? .45:mod6(d-ports[1])===3 ? .31:.33;
      const curve=new THREE.CubicBezierCurve(a,a.clone().multiplyScalar(arm),b.clone().multiplyScalar(arm),b);
      const points=[];
      for(let k=0;k<=24;k++){
        const t=k/24,p=curve.getPoint(t);
        if(!canal&&!multi){
          const wave=Math.sin(t*Math.PI)**2*(bend+.12*Math.sin(7*t));
          p.x+=wave*axes[d][1];p.y-=wave*axes[d][0];
        }
        const radius=waterRadius[i.type];
        const w=lerp(radii[j],radius,smooth(t,0,.39));
        points.push({x:p.x,z:p.y,w:multi?w:lerp(w,radii[1],smooth(t,.61,1))});
      }
      return points;
    });
  }
  function nearest(lines,x,z){
    let d=-20;
    for(const line of lines)for(let k=1;k<line.length;k++){
      const a=line[k-1],b=line[k],u=b.x-a.x,v=b.z-a.z;
      const t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)));
      const dx=x-a.x-u*t,dz=z-a.z-v*t;
      d=Math.max(d,lerp(a.w,b.w,t)-Math.sqrt(dx*dx+dz*dz));
    }
    return d;
  }
  function canalWalls(p,lines,depth,road){
    for(const line of lines)for(const sign of [-1,1]){
      const bank=line.map((a,n)=>{
        const b=line[Math.min(n+1,24)],c=line[Math.max(n-1,0)];
        const angle=Math.atan2(b.z-c.z,b.x-c.x);
        return [a.x-sign*Math.sin(angle)*(a.w+.09),a.z+sign*Math.cos(angle)*(a.w+.09)];
      });
      for(let j=0;j<24;j+=2){
        const a=bank[j],b=bank[j+2],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
        const len=Math.hypot(a[0]-b[0],a[1]-b[1]);
        if(len<.08||depth(x,z)>.09||road?.some(([u,v,w])=>Math.hypot(x-u,z-v)<w+.22))continue;
        const block=group(p,x,0,z);
        block.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
        box(block,j%4?0x918575:0x827565,0,.17,0,len+.035,.36,.38);
        box(block,0xbeb39b,0,.39,0,len+.014,.085,.45);
        if(j===6||j===16)round(block,0x303d3b,0,.51,0,.074,.21);
      }
    }
  }
  // Trace the zero contour of the actual channel triangles. Branches therefore
  // stop at the neighbouring bank even where three different widths meet.
  function quay(p,geo,depths,road){
    const a=geo.attributes.position,idx=geo.index.array;
    const trim=new THREE.Group();
    for(let j=0;j<idx.length;j+=3){
      const cuts=[];
      for(let k=0;k<3;k++){
        const u=idx[j+k],v=idx[j+(k+1)%3];
        if((depths[u]>0)===(depths[v]>0))continue;
        const t=depths[u]/(depths[u]-depths[v]);
        cuts.push([lerp(a.getX(u),a.getX(v),t),lerp(a.getZ(u),a.getZ(v),t)]);
      }
      if(cuts.length!==2)continue;
      const [[x,z],[b,c]]=cuts,dx=b-x,dz=c-z,len=Math.hypot(dx,dz);
      if(len<.001||road?.some(([u,v,w])=>Math.hypot(u-x,v-z)<w+.16))continue;
      const section=group(trim,x+dx/2,0,z+dz/2);
      section.rotation.y=-Math.atan2(dz,dx);
      box(section,0x927969,0,.097,0,len+.035,.29,.198);
      box(section,0xe3caa7,0,.253,0,len+.04,.063,.236);
    }
    batchScenery(trim);p.add(trim);
  }
  function surface(i,plan,resolution=26){
    const id=hexKey(i),type=i.type,sea=type==='sea',pure=type==='openWater';
    const link=plan.hydro.get(id),ground=groundAt(i,plan.bases);
    const base=bankTypes[ground.type]||ground.type;
    const route=plan.routes.get(id);
    const sides=axes.map(([u,v],d)=>{
      const key=neighbour(i,d),other=plan.bases.get(key),next=plan.hydro.get(key);
      const port=next?.ports.indexOf(mod6(d+3))??-1;
      const lakeDrop=landmarkWater.includes(type)&&landmarkWater.includes(other?.type)&&relief.height(i)!==relief.height(other);
      const mouth=lakeDrop?1.48:port>=0?next.radii[port]:(plan.outlets.get(id+':'+d)?.radius||0);
      const marsh=wetlandPair(type,other?.type)&&relief.height(i)===relief.height(other);
      const wet=marsh||landmarkWater.includes(other?.type)&&relief.height(i)===relief.height(other)||(!other&&sea);
      const corner=!!other&&relief.height(i)===relief.height(other)&&
        (landmarkWater.includes(other.type)||!!marshLinks[other.type]||other.type==='smRiver');
      const neutral=!!other&&landmarkWater.includes(other.type);
      return {u,v,d,mouth,wet,marsh,corner,neutral,salt:other?.type==='sea'||!other,fresh:other?.type==='openWater'};
    });
    // At a three-way wet corner keep the shared vertex underwater.
    // The same third cell is seen from both tiles with opposite handedness.
    const joined=s=>s.corner;
    for(const s of sides)if(s.marsh){
      s.left=joined(sides[mod6(s.d+1)]);
      s.right=joined(sides[mod6(s.d-1)]);
    }
    const winter=winterBank(i,plan,ground);
    const bank=(sea||type==='lake')&&shioCoast.field(i,plan.bases);
    const seed=variantFor(i);
    const key=JSON.stringify([type,seed,base,link,bank?.key,winter?.signature,sides.map(s=>[s.mouth,s.wet,s.salt,s.fresh,s.marsh,s.left,s.right,s.neutral]),route?.ports,route?.widths]);
    if(resolution===26&&cache.has(key))return cache.get(key);
    const lines=link?paths(i,link):[];
    const p=new THREE.Group(),rng=randomSource(seed+7);
    const grass=new THREE.Color(({...(relief.names[base]?{[base]:0x669561}:{}),...frost.colors,...pastoralForest.colors,...shoreSoils,suMoss:0x899257,suAutumn:0xc2b375,suPaving:0xbfb5a1,moor:0x75875e,turf:0x9faa55,sand:0xe9cf98,square:0x9b9180})[base]||0x94a95e);
    function depth(x,z){
      let d=link?nearest(lines,x,z):4,edge=half,limit=null;
      for(const s of sides){
        const a=half-x*s.u-z*s.v,b=Math.abs(x*s.v-z*s.u);
        if(!link&&!pure){
          if(s.mouth)d=Math.min(d,s.mouth-b+a*1.52);
          else if(!s.wet){
            const r=Math.hypot(a+half,b)-(sea?4.62:4.29);
            const h=Math.max(0,1-Math.abs(r-d)/1.14);
            d=Math.min(d,r)-.285*h*h;
          }
        }
        const across=x*s.v-z*s.u;
        const margin=1.52+(s.marsh&&(across>0?s.left:s.right)?1.05*smooth(b,0,1.56):0);
        if(s.marsh)d=Math.max(d,margin-b+.35*a-.51*a*a);
        if(a<edge){
          edge=a;
          const n=link?.ports.indexOf(s.d)??-1;
          limit=n>=0?link.radii[n]-b:s.mouth?s.mouth-b:null;
          if(s.marsh)limit=margin-b;
          else if(!link&&!s.mouth&&s.wet){
            // The same three cells determine either end of a shared edge.
            const bSigned=x*s.v-z*s.u;
            const left=sides[mod6(s.d+1)],right=sides[mod6(s.d-1)];
            const bank=sea&&s.salt?1.38:1.55;
            limit=pure||s.fresh?4:Math.min(left.wet||left.mouth>2?4:bank-bSigned,right.wet||right.mouth>2?4:bank+bSigned);
          }
        }
      }
      // Keep dry faces clear even at the inside of a tight urban bend.
      if(venicePack.channels[type]&&limit===null)d=Math.min(d,edge-.054);
      if(type==='smRiver'&&limit===null)d=Math.min(d,edge-.24);
      if(type!=='canal'&&!venicePack.channels[type]&&!pure){
        const noise=.14*Math.sin(x*2+z+seed)+.085*Math.sin(4*z-x);
        d+=noise*smooth(edge,0,.77);
      }
      if(limit!==null)d=lerp(limit,d,smooth(edge,0,.78));
      return d;
    }
    const transition=sides.filter(s=>s.neutral);
    const depths=[];
    const geo=waterGrid(axes,(x,z)=>{
      const d=depth(x,z);
      if(sea||venicePack.channels[type])depths.push(d);
      let color=shoreColor(d);
      if(type==='smRiver'||type==='smLotus'||type==='smMangrove'){
        let distance=1.32;
        for(const s of transition)distance=Math.min(distance,half-s.u*x-s.v*z);
        color.lerp(chaoTint,smooth(d,.05,1.51)*.65*smooth(distance,0,1.32));
      }
      if(d<0)color.lerp(grass,1-smooth(d,-.34,-.03));
      if(sea){
        let salt=1;
        for(const s of sides)if(s.mouth||s.wet&&!s.salt){
          salt=Math.min(salt,smooth(Math.hypot(x-width*s.u,z-width*s.v),4,7.85));
        }
        color.lerp(ocean(d),salt);
      }
      if(bank&&d<0){
        color.lerp(bank.sample(x,z),1-smooth(d,-.57,-.045));
        if(d<-.35)return [.006,color];
      }
      if(winter&&d>=-.35)return winter.shade(x,z,d,color,shoreHeight(d));
      return [d<-.35?-.025:shoreHeight(d),color];
    },resolution);
    geo.userData.detailGrid=resolution;
    if(sea)geo.setAttribute('shoreDistance',new THREE.Float32BufferAttribute(depths,1));
    const top=new THREE.Mesh(geo,bankMaterial);
    top.receiveShadow=true;top.renderOrder=2;p.add(top);
    if(resolution!==26){
      top.userData.bakedSurface=true;
      return {p,depth,key,lines};
    }
    const road=route?routeModel(route).userData.paths:null;
    if(type==='canal')canalWalls(p,lines,depth,road);
    if(venicePack.channels[type])quay(p,geo,depths,road);
    const waves=group(p);
    waves.name='lakeRipples';waves.userData.icy=!!winter;waves.userData.stream=!!link;
    for(let n=0;n<64&&waves.children.length<15;n++){
      const a=rng()*6.28,r=Math.sqrt(rng())*3.17,x=r*Math.cos(a),z=r*Math.sin(a);
      const d=depth(x,z);
      if(d>(winter?.strength(x,z)>.3?(link?.56:1):.41)){
        const glint=new THREE.Mesh(rippleGeometry,rippleMaterial);
        glint.position.set(x,.055,z);glint.scale.set(.07+rng()*.18,1,.014);waves.add(glint);
      }else if(!sea&&!pure&&type!=='canal'&&!venicePack.channels[type]&&Math.abs(d)<.15&&!road&&n<42){
        if(winter?.strength(x,z)>.33)stone(p,frost.snow,x,.173,z,.157).scale.y=.49;
        stone(p,n%2?0xa29378:0x887e6b,x,.071,z,.1+rng()*.16).scale.y=.61;
      }
    }
    // Scattered talus fans break up the grass rim of a mountain lake.
    if(type==='lake'&&base==='passMeadow'&&!road){
      const ledge=new THREE.Group(),roll=randomSource(seed+419);
      for(let j=0;j<31;j++){
        const a=roll()*Math.PI*2,r=2.19+roll()*1.08,x=r*Math.cos(a),z=r*Math.sin(a);
        const d=depth(x,z);
        if(d<-.72||d>.06||winter?.strength(x,z)>.35)continue;
        const size=.21+.38*roll();
        for(let k=0;k<5;k++){
          const t=k*.31,scale=size/(1+.53*k);
          const rock=stone(ledge,k%2?0x8c8173:0xa99d84,x-t*Math.sin(a),.045,z+t*Math.cos(a),scale);
          rock.scale.set(.84,.46+roll()*.52,1.31);
          rock.rotation.y=-a+roll()*.5;
        }
        if(d<-.25){
          const shrub=group(ledge,x,.02,z);
          shrub.scale.setScalar(.87+roll()*.5);
          pastoralForest.flora(shrub,roll,roll()<.3);
        }
      }
      if(ledge.children.length){batchScenery(ledge);p.add(ledge)}
    }
    const result={p,depth,key,lines};
    cache.set(key,result);
    return result;
  }
  // A buried vertical face can bleed into the water under multisampling.
  // Keep the ground cap, and emit side panels only along the map perimeter.
  const cap=new THREE.CircleGeometry(4,6,Math.PI/6).rotateX(-Math.PI/2);
  const mountainBank=cap.clone();
  mountainBank.setAttribute('snowLine',new THREE.BufferAttribute(new Float32Array(cap.attributes.position.count),1));
  const skirt=new THREE.PlaneGeometry(4,.79);
  const edgeMaterial=new THREE.MeshStandardMaterial({color:0x75634e,side:THREE.DoubleSide});
  function model(i,plan,resolution){
    const shape=surface(i,plan,resolution),base=groundAt(i,plan.bases);
    const field=briarFields.types.has(base.type);
    const land=(landforms.names[base.type]?modelFor({...base,type:"alpGrass"}):alpineTerrain.levels[base.type]?library.drift:field?briarFields.field(base,plan,shape):modelFor(base)).clone();
    land.rotation.y=field?0:base.rot*step;
    const route=plan.routes.get(hexKey(i));
    if(route)clearCorridor(land,base,route);
    const layer=base.type==='square'?land.children[0]:land;
    const count=base.type==='square'?2:3;
    snowSurface.apply(land,alpineTerrain.levels[base.type]?{...base,type:"drift"}:base,plan.bases);
    const groundTop=layer.children[count-1];
    layer.remove(...layer.children.slice(0,count));
    const snowy=groundTop.material===snowSurface.mat;
    const grassBank=alpineTerrain.rolling.has(base.type)&&!snowy;
    const soil=snowy?groundTop:grassBank?new THREE.Mesh(mountainBank,alpineTerrain.transition):new THREE.Mesh(cap,groundTop.material);
    if(snowy)soil.geometry.setDrawRange(soil.geometry.groups[1].start,soil.geometry.groups[1].count);
    soil.receiveShadow=true;
    layer.add(soil);
    if(!field&&base.type!=='square'){
      const c=Math.cos(land.rotation.y),s=Math.sin(land.rotation.y);
      for(const child of layer.children.slice(0,-1)){
        const {x,z}=child.position;
        if(shape.depth(x*c+z*s,z*c-x*s)>-(child.isGroup ? .53:.29))layer.remove(child);
      }
    }
    const p=new THREE.Group();
    p.add(land,shape.p.clone());
    venicePack.houses(p,i,plan);
    axes.forEach(([u,v],d)=>{
      if(plan.bases.has(neighbour(i,d)))return;
      const side=new THREE.Mesh(skirt,edgeMaterial);
      side.position.set(u*half,-.395,v*half);
      side.rotation.y=Math.atan2(u,v);
      p.add(side);
    });
    return p;
  }
  return {model,surface};
})();
