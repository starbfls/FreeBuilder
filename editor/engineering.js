// Derive engineering works from connected paths; no extra map records.
function mountainWorks(routes,bases){
  const straight=p=>p?.ports.length===2&&mod6(p.ports[0]-p.ports[1])===3;
  const floor=p=>relief.height(bases.get(hexKey(p.i)));
  for(const [key,p] of routes){
    const base=bases.get(key);
    if(alpineTerrain.levels[base.type]){
      if(p.crossing||p.i.surface!=='rail'||!straight(p))return '山体铁路请沿直线穿山，转弯和岔口请放在山外';
      p.tunnel=alpineTerrain.levels[base.type]>3?'bore':'cut';
    }
    if(p.i.surface==='ledge'&&p.ports.length!==1){
      if(p.crossing||p.ports.length!==2)return '悬崖栈道只支持连续的两端通路';
      const sides=directions.map((_,d)=>({d,drop:floor(p)-relief.height(bases.get(neighbour(p.i,d)))}))
        .filter(s=>!p.ports.includes(s.d)).sort((a,b)=>b.drop-a.drop);
      if(sides[0].drop>0){
        const axis=directionVector(p.ports[0]);
        const normal=new THREE.Vector2(-axis.y,axis.x);
        if(normal.dot(directionVector(sides[0].d))<0)normal.negate();
        p.ledge={...sides[0],x:normal.x*3.59,z:normal.y*3.59};
      }
    }
  }
  for(const p of routes.values())if(p.ledge){
    p.ledge.ends=p.ports.map(d=>{
      const other=routes.get(neighbour(p.i,d))?.ledge;
      return other?[(p.ledge.x+other.x)/2,(p.ledge.z+other.z)/2]:[0,0];
    });
  }
  // Sweep from a high abutment to the next equally high abutment.
  for(const [key,p] of routes){
    if(p.i.surface==='ledge'||p.crossing||p.bridge||floor(p)<1.5)continue;
    for(const d of p.ports){
      const valley=[];
      let next=routes.get(neighbour(p.i,d));
      while(next&&next.ports.includes(mod6(d+3))&&rails(next.i.surface)===rails(p.i.surface)){
        if(floor(next)>=floor(p)){
          if(floor(next)===floor(p)&&valley.length&&valley.some(v=>floor(p)-floor(v)>=3||landforms.canyon(bases.get(hexKey(v.i))))){
            for(const v of valley){
              v.lift=floor(p)-floor(v);
              v.style=v.i.surface==='board'?'timber':v.i.surface==='asphalt'||v.i.surface==='tram'?'steel':'masonry';
              v.bridge=false;v.channel=null;
            }
          }
          break;
        }
        if(!straight(next)||next.crossing||next.tunnel||next.i.surface==='ledge')break;
        valley.push(next);
        next=routes.get(neighbour(next.i,d));
      }
    }
  }
  for(const p of routes.values())if(p.tunnel){
    p.mouths=p.ports.filter(d=>{
      const next=routes.get(neighbour(p.i,d));
      return next?.tunnel!=='bore'||!next.ports.includes(mod6(d+3))||floor(p)!==floor(next);
    });
    p.ice=['snowRange','snowHill','knifeRidge','windSlope','snowLip'].includes(bases.get(hexKey(p.i)).type);
  }
  return '';
}

const engineering=(()=>{
  const limestone=0xc4b49a,stoneGrey=0x938776,shade=0x695f55,iron=0x3c4744;
  function prism(p,points,z,depth,color){
    const shape=new THREE.Shape();
    points.forEach(([x,y],j)=>j?shape.lineTo(x,y):shape.moveTo(x,y));
    shape.closePath();
    mesh(p,new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false}),color,0,0,z);
  }
  function arch(p,r,spring,top,w,blocks){
    const pt=(a,radius)=>[Math.cos(a)*radius,spring+Math.sin(a)*radius];
    const angles=Array.from({length:blocks+1},(_,n)=>n*Math.PI/blocks);
    prism(p,[[halfHex,top],[-halfHex,top],[-halfHex,spring],...angles.map(a=>pt(a,r)).reverse(),[halfHex,spring]],-w,2*w,stoneGrey);
    for(const s of [-1,1]){
      const z=s*w;
      for(let j=0;j<blocks;j++){
        const a=angles[j]+.007,b=angles[j+1]-.007;
        const key=j===(blocks-1)/2;
        const outer=r+(key?.44:.29);
        prism(p,[pt(a,r-.018),pt(b,r-.018),pt(b,outer),pt(a,outer)],z-(s<0?.12:.025),key?.23:.145,key?0xe0cfab:j%3?limestone:0xa99b86);
      }
    }
  }
  function viaduct(g,p){
    const root=group(g);root.rotation.y=(p.ports[0]%3)*step;
    const h=p.lift+.13,w=pavement[p.i.surface]+.31;
    const r=Math.min(2.94,h*.62,h-.65),spring=-r-.61;
    const stoneDeck=p.style==='masonry';
    box(root,shade,0,-.139,0,width,.272,w*2);
    if(stoneDeck)arch(root,r,spring,-.22,w,19);
    for(const s of [-1,1]){
      const x=s*(halfHex-.23);
      box(root,stoneGrey,x,-h/2,0,.46,h,w*1.98);
      box(root,shade,s*(halfHex-.37),-h+.18,0,.74,.39,w*2.35);
      box(root,limestone,s*(halfHex-.29),spring,0,.58,.21,w*2.21);
      for(const side of [-1,1]){
        for(let j=0;j<Math.floor((h-.32)/.39);j++){
          box(root,j%3?0xab9f8c:0x988d7b,x,-.49-j*.39,side*w,.448,.368,.22);
        }
      }
      const z=s*w;
      box(root,limestone,0,-.12,z,width,.18,.21);
      box(root,shade,0,.08,z,width,.23,.17);
      box(root,iron,0,.57,z,width,.062,.07);
      for(let j=0;j<14;j++)box(root,iron,(j-6.5)*width/14,.34,z,.047,.45,.047);
      if(stoneDeck){
        for(let j=0;j<15;j++){
          const x=(j-7)*.423;
          for(let k=0;k<6;k++){
            const y=-.46-k*.267;
            if(Math.hypot(x,y-spring)<r+.51||y<spring)break;
            box(root,(j+k)%3?0xa29785:0xb1a38c,x,y,z,.411,.254,.049);
          }
        }
      }else{
        const tone=p.style==='steel'?0x3b584e:0x805034;
        const depth=Math.min(1.34,h*.68);
        box(root,tone,0,-depth,z,width,.12,.12);
        for(let j=0;j<8;j++){
          const x=-halfHex+j*width/8;
          link(root,tone,[x,j%2?-.18:-depth,z],[x+width/8,j%2?-depth:-.18,z],.115);
        }
      }
    }
  }
  function portal(root,d,snow){
    const end=group(root);end.rotation.y=d*step;
    const face=group(end,2.52,0,0);face.rotation.y=step*1.5;
    const cap=snow?0xe8edee:0x817b65;
    const r=1.28;
    // Horseshoe lining, shadowed bore and dressed radial voussoirs.
    const points=[[r,0],[-r,0]];
    for(let n=0;n<=18;n++)points.push([-r*Math.cos(n*Math.PI/18),1.39+r*Math.sin(n*Math.PI/18)]);
    prism(face,points,-.27,.06,0x101419);
    for(let n=0;n<3;n++){
      const depth=-.72+n*.31;
      for(const s of [-1,1])box(face,[0x262524,0x383531,0x504a42][n],s*1.272,.69,depth,.07,1.38,.29);
      for(let j=0;j<16;j++){
        const a=(j+.5)*Math.PI/16;
        const segment=box(face,[0x25231f,0x393633,0x504c44][n],1.27*Math.cos(a),1.39+1.27*Math.sin(a),depth,.085,.258,.31);
        segment.rotation.z=a;
      }
    }
    const top=[[2.12,3.21],[-2.12,3.21],[-2.12,0],...points.slice(1),[r,0],[2.12,0]];
    prism(face,top,-.84,.93,shade);
    for(let n=0;n<15;n++){
      const a=(n+.5)*Math.PI/15;
      const b=group(face,1.455*Math.cos(a),1.39+1.455*Math.sin(a),.16);
      b.rotation.z=a;
      box(b,n===7?0xe4d5ae:n%3?limestone:stoneGrey,0,0,0,n===7?.49:.36,.297,.25);
    }
    for(const s of [-1,1]){
      for(let j=0;j<5;j++)box(face,j%2?stoneGrey:limestone,s*1.47,.14+j*.28,.165,.39,.268,.258);
      for(let j=0;j<9;j++)box(face,0x93897b,s*1.93,.164+j*.328,.135,.38,.31,.23);
      box(face,iron,s*1.86,1.38,.33,.19,.38,.18);
      box(face,0xffbb60,s*1.86,1.4,.43,.128,.21,.062);
      for(let j=0;j<6;j++){
        const rock=stone(face,snow?0xa6a7ab:j%2?0x72765d:0x838071,s*(2.17+.29*Math.sin(j*3.67)),.43+j*.417,-.64-.12*j,.89);
        rock.scale.set(.93,1.24,1.24);rock.rotation.y=j*.63;
      }
    }
    box(face,cap,0,3.22,0,4.52,.23,.72);
    box(face,iron,0,2.997,.193,.84,.21,.1);
  }
  function build(root,p){
    const trim=new THREE.Group();
    if(p.lift)viaduct(trim,p);
    if(p.tunnel==='bore'){
      const d=p.ports[0],core=group(trim);
      core.rotation.y=d*step+Math.PI/2;
      const start=p.mouths.includes(p.ports[1])?-1.98:-halfHex;
      const end=p.mouths.includes(d)?1.98:halfHex;
      prism(core,[[-2.75,0],[-2.61,1.56],[-2.18,2.95],[-1.42,3.54],[0,3.82],[1.68,3.53],[2.37,2.75],[2.79,0]],start,end-start,p.ice?0x9296a0:0x787263);
      for(const side of [-1,1])for(let n=0;n<6;n++){
        const rock=stone(core,n%2?0x787669:0x88816f,side*(2.25+.13*Math.cos(n)),1.39,start+(end-start)*(n+.5)/6,.69);
        rock.scale.set(.84,2+.4*Math.sin(n*2),1.26);
      }
      for(const port of p.mouths)portal(trim,port,p.ice);
    }
    if(trim.children.length){batchScenery(trim);root.add(trim)}
  }
  return {build};
})();
