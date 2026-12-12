const briarStone=(()=>{
  const ash=0xac9f87,pale=0xd4c4a3,shadow=0x665f59,slate=0x35485a,red=0x882c37;
  // Collapse static masonry, trim and vegetation into a single draw call.
  function batch(p){
    p.updateMatrixWorld(true);
    const xyz=[],rgb=[],v=new THREE.Vector3();
    p.traverse(m=>{
      if(!m.isMesh)return;
      const {index,attributes}=m.geometry,c=m.material.color;
      for(let n=0;n<(index||attributes.position).count;n++){
        v.fromBufferAttribute(attributes.position,index?index.getX(n):n).applyMatrix4(m.matrixWorld);
        xyz.push(v.x,v.y,v.z);rgb.push(c.r,c.g,c.b);
      }
    });
    p.clear();
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,bankMaterial);
    m.castShadow=m.receiveShadow=true;p.add(m);
  }
  function arch(p,x,y,z,w,h,color,depth=.07){
    const s=new THREE.Shape(),a=w/2;
    s.moveTo(-a,0);s.lineTo(-a,h*.63);
    s.quadraticCurveTo(-a,h*.86,0,h);
    s.quadraticCurveTo(a,h*.86,a,h*.63);s.lineTo(a,0);
    mesh(p,new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:5}),color,x,y,z);
  }
  function windowAt(p,x,y,z,w=.56,h=1.29){
    arch(p,x,y-.06,z,w+.2,h+.21,pale);
    arch(p,x,y,z+.08,w,h,0x243039);
    box(p,ash,x,y+h*.41,z+.17,.054,h*.82,.065);
    box(p,pale,x,y-.04,z+.12,w+.31,.12,.32);
  }
  function banner(p,x,y,z){
    box(p,0x604330,x,y+.82,z,1.42,.09,.09);
    box(p,red,x,y,z,1.08,1.68,.065);
    round(p,red,x,y-.83,z,.02,.69,.74,4).scale.z=.08;
    box(p,0xe9b654,x,y,z+.06,.57,.09,.05);
    box(p,0xe9b654,x,y,z+.06,.09,.92,.05);
    mesh(p,new THREE.TorusGeometry(.23,.04,5,16),0xe9b654,x,y,z+.08);
  }
  function tower(p,x,z,h,r,cap){
    const t=group(p,x,0,z);
    round(t,ash,0,h/2,0,r,h,r,12);
    for(const y of [.21,h*.61,h-.5,h-.23])round(t,pale,0,y,0,r+.12,.17,r+.13,12);
    for(let n=0;n<8;n++){
      const side=group(t);side.rotation.y=n*Math.PI/4;
      box(side,ash,0,h+.16,r-.06,.46,.58,.34);
      if(n%2===0)windowAt(side,0,h-2.11,r-.04,.31,.93);
    }
    if(cap){
      for(let n=0;n<4;n++)round(t,n%2?slate:0x435c70,0,h+.39+n*.53,0,(r+.19)*(1-n/4),.63,(r+.15)*(.75-n/4),12);
      round(t,0x624638,0,h+2.55,0,.044,1.15);
      box(t,red,.41,h+2.87,0,.83,.4,.052);
    }
  }
  function wall(p,a,b,h){
    const dx=b[0]-a[0],dz=b[1]-a[1],w=Math.hypot(dx,dz);
    const g=group(p,(a[0]+b[0])/2,0,(a[1]+b[1])/2);
    g.rotation.y=-Math.atan2(dz,dx);
    box(g,ash,0,h/2,0,w,h,.55);
    box(g,pale,0,h-.19,0,w,.17,.72);
    const count=Math.ceil(w/.94);
    for(let n=0;n<count;n++)box(g,ash,w*((n+.5)/count-.5),h+.21,0,.51,.5,.56);
    for(let n=0;n<2*count;n++)box(g,n%2?0x918573:0xbeb098,w*((n+.5)/(2*count)-.5),.26+(n*7%11)*.126,0,.32,.16,.57);
  }
  const summit=3.72;
  function hill(p){
    // Each spoke has its own rock shoulder and grass toe. Only the inner
    // courtyard is level; the east face is cut back for the descending road.
    const rng=randomSource(67),count=64;
    const cliffs=[0x69695d,0x787468,0x918772,0x827d70];
    const turf=[0x5f733f,0x788749,0x6a8044,0x899455];
    const spokes=[];
    for(let n=0;n<count;n++){
      const a=2*Math.PI*n/count;
      const u=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.63);
      const v=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),.72);
      const x=u*6.67+v*.99-.53,z=v*3.94;
      const ridge=.48+.31*Math.sin(4*a+.7)+.21*Math.cos(9*a);
      const footX=u*(9.36+rng()*.71)+1.55*v;
      const footZ=v*(6.01+rng()*.65);
      const row=[[x,summit,z]];
      for(const [t,h] of [[.23,3.01+ridge*.53],[.5,.85+ridge*2.07],[.77,.27+ridge*1.14],[1,-.06]]){
        const X=x+(footX-x)*t,Z=z+(footZ-z)*t;
        let y=h+(t===1?0:(rng()-.5)*.49);
        if(X>5&&Z>.1)y=Math.min(y,Math.max(.05,summit-(X-5)*.65));
        row.push([X,y,Z]);
      }
      spokes.push(row);
    }
    const surfaces=new Map();
    function face(a,b,c,shade){
      if(!surfaces.has(shade))surfaces.set(shade,[]);
      surfaces.get(shade).push(...a,...b,...c);
    }
    function pick(colors){return colors[Math.floor(rng()*colors.length)]}
    for(let n=0;n<count;n++){
      const row=spokes[n],next=spokes[(n+1)%count];
      face([0,summit,0],next[0],row[0],0x75864c);
      for(let k=0;k<4;k++){
        const colors=k!==3&&row[k][1]-row[k+1][1]>1.03?cliffs:turf;
        face(row[k+1],row[k],next[k],pick(colors));
        face(row[k+1],next[k],next[k+1],pick(colors));
      }
      const [x,y,z]=row[2];
      if(x>4.5&&z>-.5)continue;
      if(n%7<4){
        const r=.55+rng()*.65;
        const rock=stone(p,pick(cliffs),x,y*.62,z,r);
        rock.scale.set(.84,Math.min(1.86,(y*.57+.61)/r),.89);
        rock.rotation.set(.16,rng()*3,.23);
      }
      if(n%3===0){
        const [a,b,c]=row[3];
        stone(p,0x697b43,a,b*.61,c,1.02).scale.y=.58+b*.31;
        for(let j=0;j<5;j++){
          const dx=(rng()-.5)*1.58,dz=(rng()-.5)*1.08;
          stone(p,j%2?0x435934:0x5b7237,a+dx,b+.06,c+dz,.26+rng()*.31);
          if(j%2)stone(p,0xab6986,a+dx,b+.41,c+dz,.16);
        }
      }
    }
    for(const [color,pts] of surfaces){
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
      mesh(p,geo,color,0,0,0);
    }
    // Uneven outcrops below the front curtain, with a low saddle in the middle.
    for(const [x,z,r,h] of [[-5.3,3.87,1.31,2.38],[-4.24,4.14,.91,2.87],[-3.1,4.87,.98,1.5],[1.68,4.63,1.12,2.17],[2.86,4.54,.91,2.62],[3.56,5.42,.84,.83]]){
      const b=stone(p,pick(cliffs),x,h*.44,z,r);
      b.scale.set(1,h*.69/r,.76);b.rotation.z=-.22;
      stone(p,pick(turf),x-.12,h*1.04,z,r*.77).scale.y=.38;
    }
  }
  function castle(p){
    const mount=group(p,width/4,0,3);
    hill(mount);
    const g=group(mount,0,summit,0);
    const points=[[-6.33,-2.36],[4.18,-2.55],[5.5,.1],[5.5,2.96],[-.37,3.22],[-4.31,2.53],[-6.18,1.08]];
    for(let j=0;j<points.length;j++){
      if(j!==2)wall(g,points[j],points[(j+1)%points.length],2.08);
      tower(g,...points[j],[5.86,5.68,3.61,3.61,2.69,4.59,3.11][j],j===2||j===3 ? .86 : 1.01,[0,1,5].includes(j));
    }
    banner(g,2.42,1.31,3.52);
    for(let n=0;n<6;n++)stone(mount,0x476334,-2.61+n*.36,2.84-n*.21,4.14+n*.21,.46);
    const keep=group(g,-2.46,0,-.52);
    box(keep,ash,0,3.33,0,4.24,6.66,3.56);
    for(let j=0;j<4;j++){
      const side=group(keep);side.rotation.y=j*Math.PI/2;
      const z=j%2?2.12:1.78;
      for(const x of [-1,0,1])for(const y of [2.41,4.72])windowAt(side,x,y,z);
      for(const x of [-1.59,1.59])for(let n=0;n<10;n++)box(side,pale,x,.32+n*.64,z,.32,.56,.19);
      for(let n=-2;n<=2;n++)box(side,ash,n*.8,6.91,z,.44,.74,.43);
    }
    for(const y of [.22,2.1,4.35,6.48])box(keep,pale,0,y,0,4.56,.21,3.85);
    for(const s of [-1,1])box(keep,slate,0,7.23,s*.81,3.74,.22,2.32).rotation.x=s*.72;
    box(keep,0x263646,0,8.05,0,3.87,.17,.2);
    banner(keep,0,4.62,2.05);
    const hall=group(g,1.84,0,-1.47);
    box(hall,ash,0,1.95,0,4.54,3.9,2.66);
    for(let n=-1;n<=1;n++)windowAt(hall,n*1.28,1.43,1.34,.66,1.97);
    for(const s of [-1,1])box(hall,0x465f73,0,4.6,s*.74,4.91,.24,2.27).rotation.x=s*.77;
    for(const s of [-1,1]){
      const end=group(hall,s*2.23,3.86,0);
      for(let j=0;j<10;j++)box(end,ash,0,j*.146,0,.1,.16,2.79-j*.28);
      for(let j=0;j<5;j++){
        const a=j*.29;
        box(hall,0x364b5c,0,5.34-a,s*(.12+a),4.94,.054,.084);
        box(keep,0x293d53,0,8.02-a,s*(.13+a*1.12),3.81,.049,.074);
      }
    }
    // The local +Z axis of the gatehouse points east.
    const gate=group(g,5.5,0,1.53);
    gate.rotation.y=Math.PI/2;
    for(let n=0;n<9;n++)box(g,0xb6ab8d,5.28-n*.57,.034,1.53,.55,.08,1.76);
    box(g,0x586938,-1.23,.1,1.52,2.07,.23,1.25);
    for(const x of [-1.84,-1.21,-.58])stone(g,0x3f582b,x,.39,1.5,.36);
    box(gate,ash,0,1.54,0,2.84,3.08,.72);
    arch(gate,0,0,.37,2.23,2.8,pale);
    arch(gate,0,0,.46,1.89,2.51,0x503428);
    for(const y of [.37,1.53])box(gate,0x272927,0,y,.55,1.79,.112,.07);
    for(const s of [-1,1])banner(gate,s*1.42,2.51,.91);
    for(let j=-1;j<=1;j++)box(gate,ash,j*.79,3.26,0,.46,.41,.69);
    // Two flights, a landing and a gradual turn to the outer hex edge.
    const approach=group(mount,5.5,0,1.53);
    approach.rotation.y=Math.PI/2;
    box(approach,ash,0,summit-.12,.41,1.98,.25,.58);
    for(let n=0;n<24;n++){
      const t=n/23,z=.61+n*.255;
      const x=-1.47*THREE.MathUtils.smoothstep(t,.13,.86);
      const h=.085+(summit-.085)*(1-(n<11?n:Math.max(10,n-2))/21);
      box(approach,n%2?0xafa083:0xbeb092,x,h/2,z,1.89,h,.275);
      for(const s of [-1,1]){
        const edge=x+s*1.01;
        box(approach,shadow,edge,h/2,z,.24,h+.29,.3);
        box(approach,ash,edge,h+.19,z,.31,.112,.31);
        if(n%6===0)box(approach,pale,edge,h+.37,z,.36,.41,.37);
        if(n>4&&n<21&&n%2===0){
          const rock=stone(approach,n%4?0x778451:0x787464,x+s*1.36,h*.34,z,.65);
          rock.scale.y=h*.85;
        }
      }
    }
  }
  return {batch,castle,arch,windowAt,banner};
})();
