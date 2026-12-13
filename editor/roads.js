const routeModels=new Map();
const roadTones={suPath:0x697843,stone:0xab987c,dirt:0xb78a58,cobble:0x857a70,asphalt:0x505054,ledge:0x6a4832,board:0x775039,snow:0xd9e1df,rail:0x746e64,tram:0x56595a};
const directionVector=d=>new THREE.Vector2(Math.cos(d*step),-Math.sin(d*step));
const halfHex=width/2;
function routeModel(plan){
  const {i,ports,widths,bridge,channel,transitions}=plan;
  const key=JSON.stringify([i.surface,i.shape==='circle',ports,widths,bridge,channel,transitions,plan.rises,plan.lift,plan.style,plan.tunnel,plan.mouths,plan.ice,plan.ledge,!!plan.crossing,!!plan.isCrossing,i.style]);
  if(routeModels.has(key))return routeModels.get(key);
  const root=new THREE.Group(), kind=i.surface, railway=rails(kind);
  const tone=roadTones[kind], span=pavement[kind];
  const deck=bridge&&bridgeKind(i);
  const clearance=channel==='wide'||channel==='canal'?.74:.53;
  const multi=ports.length!==2;
  const paths=[];
  function lane(a,b){
    const from=directionVector(a).multiplyScalar(halfHex);
    const to=b==null?new THREE.Vector2():directionVector(b).multiplyScalar(halfHex);
    const tight=b!=null&&[1,5].includes(mod6(b-a));
    const control=channel&&!bridge?.82:tight?.57:.34;
    const curve=new THREE.CubicBezierCurve(from,from.clone().multiplyScalar(control),to.clone().multiplyScalar(control),to);
    if(plan.ledge){
      const offset=new THREE.Vector2(plan.ledge.x,plan.ledge.z);
      curve.v0.add(new THREE.Vector2(...plan.ledge.ends[0]));
      curve.v3.add(new THREE.Vector2(...plan.ledge.ends[1]));
      curve.v1.add(offset);curve.v2.add(offset);
    }
    const length=curve.getLength(),n=Math.ceil(length/.24);
    function frame(t){
      const point=curve.getPointAt(t);
      const dir=curve.getTangentAt(t);
      if(t===0)dir.copy(directionVector(a)).negate();
      if(t===1)dir.copy(directionVector(b??a)).multiplyScalar(b==null?-1:1);
      const normal=new THREE.Vector2(-dir.y,dir.x);
      const edge=t<.5?a:b;
      const distance=Math.min(t,1-t)*length;
      const ease=THREE.MathUtils.smoothstep(distance,0,1.58);
      let w=THREE.MathUtils.lerp(widths[edge]??span,span,ease);
      if(tight)w*=1-.49*Math.sin(Math.PI*t)**2;
      if(channel&&!bridge)w*=1-.57*Math.sin(Math.PI*t)**2;
      const rise=THREE.MathUtils.lerp(plan.rises?.[a]||0,plan.rises?.[b]||0,THREE.MathUtils.smoothstep(t,0,1));
      // Raise the road flush with the rail heads, leaving the steel visible.
      const slab=['stone','cobble','board','suPath'].includes(kind)?.055:0;
      const crossing=plan.isCrossing?(.095-slab)*THREE.MathUtils.smoothstep(distance,0,1.56):
        plan.crossing?.024*THREE.MathUtils.smoothstep(distance,0,1.22):0;
      const timberLift=kind==='ledge'?.19*(transitions?.[edge]&&transitions[edge]!=='ledge'?ease:1):0;
      const h=.045+timberLift+crossing+rise+(bridge?clearance*THREE.MathUtils.smoothstep(distance,0,1.47):0);
      return {point,dir,normal,w,h,edge,ease,at:(off,y)=>[point.x+normal.x*off,h+y,point.y+normal.y*off]};
    }
    if(!multi){
      const f=frame(.5);
      const axle=frame(.23).point.clone().lerp(frame(.77).point,.5);
      root.userData.midpoint={axleX:axle.x,axleZ:axle.y,x:f.point.x,z:f.point.y,y:f.h,grade:Math.atan2(frame(.51).h-frame(.49).h,length*.02),angle:-Math.atan2(f.dir.y,f.dir.x),width:f.w};
    }
    const frames=Array.from({length:n+1},(_,j)=>frame(j/n));
    paths.push(...frames.map(f=>[f.point.x,f.point.y,f.w]));
    function ribbon(c,left,right,dy,other=dy,gradient=false){
      const coords=[],faces=[],colors=[];
      for(const [j,f] of frames.entries()){
        coords.push(...f.at(f.w*left,dy),...f.at(f.w*right,other));
        if(gradient){
          const mix=new THREE.Color(c);
          if(transitions?.[f.edge])mix.lerp(new THREE.Color(roadTones[transitions[f.edge]]),.5*(1-f.ease));
          colors.push(...mix.toArray(),...mix.toArray());
        }
        const k=2*j;
        if(j)faces.push(k-2,k-1,k,k,k-1,k+1);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
      g.setIndex(faces);g.computeVertexNormals();
      if(gradient){
        g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
        const surface=new THREE.Mesh(g,bankMaterial);surface.receiveShadow=true;root.add(surface);
      }else mesh(root,g,c,0,0,0);
    }
    ribbon(tone,-1,1,0,0,true);
    if(plan.rises&&kind!=='ledge'){
      // Embankment follows both variable-width edges including bends.
      for(const side of [-1,1]){
        const coords=[],faces=[];
        for(const [j,f] of frames.entries()){
          const top=f.at(side*f.w,0);
          const foot=f.at(side*(f.w+Math.min(.46,f.h*.21)),.002-f.h);
          coords.push(...(side>0?[...top,...foot]:[...foot,...top]));
          const n=j*2;
          if(j)faces.push(n-2,n-1,n,n,n-1,n+1);
        }
        const g=new THREE.BufferGeometry();
        g.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
        g.setIndex(faces);g.computeVertexNormals();
        mesh(root,g,railway?0x696560:0x817561,0,0,0);
      }
    }
    for(const s of [-1,1]){
      if(railway){
        const k=.58/span;
        ribbon(0x282e2d,s*k-.063,s*k+.063,.077);
        ribbon(0xb7b7ab,s*k-.036,s*k+.036,.092);
      }else if(kind==='asphalt'){
        for(const [offset,w,y,c] of londonBridge.avenueProfile.slice(1,4)){
          const d=s*Math.abs(offset);
          ribbon(c,(d-w/2)/span,(d+w/2)/span,plan.isCrossing?.003:y-.045);
        }
      }else if(['dirt','snow'].includes(kind)){
        ribbon(kind==='dirt'?0x996c49:0xbecbc8,s*.49-.058,s*.49+.058,.009);
      }
    }
    const count=Math.ceil(length/(railway?.4:['ledge','board'].includes(kind)?.32:.43));
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,f=frame(t);
      if(multi&&t>.68)continue;
      const unit=group(root,...f.at(0,0));
      unit.rotation.y=-Math.atan2(f.dir.y,f.dir.x);
      const row=group(unit);
      row.rotation.z=Math.atan2(frame(t+.01).h-frame(t-.01).h,length*.02);
      if(railway)box(row,0x563d2a,0,.03,0,.158,.074,1.54*f.w);
      if(kind==='suPath'){
        const d=length/count,split=.27*Math.sin(j*2.35);
        for(const side of [-1,1]){
          const size=(1-side*split)*f.w;
          const slab=box(row,[0xa7a894,0xc0bca8,0x93968a][(j+side+1)%3],0,.024,(side+split)*f.w/2,d*.88,.06,size*.87);
          slab.rotation.y=.076*Math.sin(j+side);
          if(j%3)stone(row,0x81904c,side*d*.24,.048,side*f.w*.86,.115).scale.set(1.14,.28,.8);
        }
      }
      if(['stone','cobble','board'].includes(kind)){
        const cols=kind==='board'?1:kind==='stone'?2:5;
        for(let l=0;l<cols;l++){
          const color=kind==='board'?0xaf7a4d:kind==='stone'?[0xdbc69e,0xcab896,0xe3caa5][(j+l)%3]:[0xad9e8c,0xafa99d,0x998e81][(j+l)%3];
          box(row,color,0,.024,((l+.5)*2/cols-1)*f.w,length/count*.92,.062,f.w*1.86/cols);
        }
      }
    }
    if(kind==='ledge'){
      const wood=0x775034;
      for(let j=0;j<count;j++){
        const f=frame((j+.5)/count);
        const plank=group(root,...f.at(0,.026));
        plank.rotation.y=-Math.atan2(f.dir.y,f.dir.x);
        const dy=frame((j+1)/count).h-frame(j/count).h;
        plank.rotation.order='YXZ';
        plank.rotation.z=Math.atan2(dy,length/count);
        box(plank,j%3?0xab7747:0xc39157,0,0,0,Math.hypot(length/count,dy)*.978,.097,2*f.w+.11);
      }
      for(const side of [-1,1]){
        let last;
        for(let j=0;j<=12;j++){
          const f=frame(j/12),off=side*f.w;
          const rail=f.at(off,.74),beam=f.at(off,-.12);
          if(last){
            link(root,wood,last.rail,rail,.064);
            link(root,wood,last.beam,beam,.133);
          }
          if(j%2===0){
            link(root,wood,beam,rail,.094);
            const rise=f.h-.045;
            if(rise>.29)link(root,wood,beam,f.at(off,-rise-.08),.135);
            if(plan.ledge){
              // Brace the outside rail back into solid rock, not out into the air.
              const {x,z,drop}=plan.ledge;
              if(side*(x*f.normal.x+z*f.normal.y)>0){
                const foot=[beam[0]-.53*x,beam[1]-Math.min(1.34,drop),beam[2]-.53*z];
                link(root,wood,beam,foot,.132);
                link(root,wood,beam,f.at(-off,-.12),.137);
              }
            }else if(rise>.29)link(root,wood,beam,f.at(-off,-rise),.127);
          }
          last={beam,rail};
        }
      }
    }
    if(!deck)return;
    if(deck==='wood'&&!railway){
      for(let j=0;j<20;j++){
        const t=.1+.8*(j+.5)/20, f=frame(t);
        const unit=group(root,...f.at(0,.065));
        unit.rotation.y=-Math.atan2(f.dir.y,f.dir.x);
        const plank=box(unit,j%3?0xb67c48:0xcb9158,0,0,0,length*.039,.071,f.w*1.94);
        plank.rotation.z=Math.atan2(frame(t+.01).h-frame(t-.01).h,length*.02);
      }
    }
    const structure=deck==='wood'?0x795037:deck==='steel'?0x315662:0x998770;
    const cap=deck==='wood'?0xb48552:deck==='steel'?0x456f7c:0xd5c4a4;
    for(const s of [-1,1]){
      ribbon(structure,s<0?-1:1,s<0?-1:1,s<0?-.19:0,s<0?0:-.19);
      const count=deck==='stone'?16:8;
      let previous;
      for(let j=0;j<=count;j++){
        const f=frame(.09+j*.82/count);
        const off=f.w*.94*s;
        const top=deck==='steel'?.93:deck==='stone'?.37:.56;
        const a=f.at(off,.015),b=f.at(off,top);
        if(previous){
          link(root,cap,previous.b,b,.092);
          if(deck==='steel')link(root,structure,j%2?previous.a:previous.b,j%2?b:a,.075);
          if(deck==='stone'){
            link(root,structure,previous.mid,f.at(off,.15),.29);
            const v=j/count;
            const arch=f.at(off,-.46+.34*Math.sin(v*Math.PI));
            link(root,cap,previous.arch,arch,.13);
            link(root,structure,arch,a,.118);
          }
        }
        link(root,structure,a,b,.084);
        previous={a,b,mid:f.at(off,.15),arch:f.at(off,-.46+.34*Math.sin(j/count*Math.PI))};
        if(j===1||j===count-1)round(root,structure,a[0],a[1]/2,a[2],.122,a[1]);
      }
    }
  }
  if(multi){
    for(const d of ports)lane(d,null);
    const radius=ports.length===1?span:span*1.19;
    round(root,tone,0,.053,0,radius,.056,radius,24);
    if(railway&&ports.length===1){
      box(root,0x762f24,0,.41,0,.165,.22,1.97).rotation.y=ports[0]*step;
      for(const side of [-1,1]){
        const end=group(root);end.rotation.y=ports[0]*step;
        box(end,0x343936,0,.25,side*.56,.19,.5,.18);
      }
    }
    if(i.shape==='circle'){
      round(root,0xc7b99b,0,.1,0,span*.7,.16,span*.7,16);
      round(root,0x7d9956,0,.19,0,span*.61,.066,span*.61,16);
    }
  }else lane(...ports);
  engineering.build(root,plan);
  root.userData.paths=paths;
  routeModels.set(key,root);
  return root;
}
function link(p,c,a,b,size){
  const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b);
  const mid=u.clone().lerp(v,.5);
  const part=box(p,c,...mid.toArray(),size,size,u.distanceTo(v));
  part.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),v.sub(u).normalize());
}
// Cut a corridor only in the rendered copy. Removing the road restores the seeded plot.
function clearCorridor(model,base,plan){
  if(!pastoralPack.woods[base.type]&&!Object.hasOwn(frost.colors,base.type)&&!['upland','tableland','headland','alpGrass','alpForest','suAutumn','suMoss','suBamboo','osmanthusGrove','bananaGrove','goldGrove','mapleGrove','silkGrove','grass','meadow','moor','heath','oakwood','deadwood','forest','park','sand','shells','turf','palms','jungle'].includes(base.type))return;
  const points=routeModel(plan).userData.paths;
  const a=base.rot*step;
  for(const child of model.children.slice(3)){
    if(child.userData.slope)continue;
    const {x,z}=child.position;
    const u=x*Math.cos(a)+z*Math.sin(a),v=z*Math.cos(a)-x*Math.sin(a);
    if(points.some(([px,pz,w])=>Math.hypot(u-px,v-pz)<w+(child.isGroup?.53:.2)))model.remove(child);
  }
}
