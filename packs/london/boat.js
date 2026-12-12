// Local waterline y=0, bow toward +X.
function steamPacket(parent) {
  const hull=0x172b32, brass=0xe0aa51, ivory=0xf5dfaa, ox=0x93352b;
  const sections=[[-2.25,.04,.32],[-2.05,.29,.26],[-1.77,.36,.23],
    [1.52,.36,.23],[1.92,.26,.29],[2.28,.025,.4]];
  function strake(bottom,top,color) {
    const points=[];
    for(const [x,w,h] of sections){
      for(const [scale,dy] of [bottom,top]){
        const y = dy < -.4 ? -.195 : h+dy;
        points.push(x,y,-w*scale,x,y,w*scale);
      }
    }
    const ids=[];
    for(let i=0;i<20;i+=4){
      for(const [a,b] of [[0,2],[2,3],[3,1],[1,0]]){
        ids.push(i+a,i+b,i+b+4,i+a,i+b+4,i+a+4);
      }
    }
    ids.push(0,1,2,1,3,2,20,22,21,21,22,23);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    geo.setIndex(ids);
    geo.computeVertexNormals();
    const m=mesh(parent,geo,color,0,0,0);
    m.material.side=THREE.DoubleSide;
  }
  strake([.72,-.44],[1,-.05],hull);
  strake([1,-.05],[1.02,-.023],ox);
  strake([1.02,-.023],[1.04,0],ivory);
  // Stern cabin and boiler room
  box(parent,ox,-.94,.486,0,1.53,.52,.62);
  box(parent,ivory,-.94,.76,0,1.61,.055,.7);
  box(parent,0x44615d,-.94,.801,0,1.56,.035,.61);
  for(const s of [-1,1]){
    const wall=group(parent,-.94,.485,s*.318);
    wall.rotation.y=s<0?Math.PI:0;
    for(const y of [-.21,.21])box(wall,brass,0,y,0,1.49,.018,.02);
    for(const x of [-.22*s,.16*s,.54*s]){
      round(wall,brass,x,0,.02,.122,.034,.122,16).rotation.x=Math.PI/2;
      round(wall,0x23434c,x,0,.042,.092,.02,.092,16).rotation.x=Math.PI/2;
      box(wall,0x90b4b1,x-.03,.031,.055,.056,.021,.01);
    }
    box(parent,brass,-.96,.852,s*.268,1.4,.022,.021);
    for(const x of [-1.57,-.39])round(parent,brass,x,.834,s*.268,.014,.078);
    const ring=mesh(parent,new THREE.TorusGeometry(.125,.033,6,20),ox,-1.47,.473,s*.391);
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      box(ring,ivory,.125*Math.cos(a),.125*Math.sin(a),0,.074,.054,.072).rotation.z=a;
    }
  }
  for(const [y,r,h,c] of [[.85,.16,.09,brass],[1.12,.106,.5,hull],
    [1.2,.111,.105,ox],[1.28,.114,.032,brass],[1.39,.136,.065,hull]]){
    round(parent,c,-.49,y,0,r,h,r,16);
  }
  for(const x of [-1.31,-.99]){
    round(parent,brass,x,.865,0,.042,.14);
    round(parent,brass,x,.94,0,.09,.055,.04);
  }
  // Pitched cloth over the hold, tied down over timber coamings.
  box(parent,0x674832,.77,.329,0,1.62,.2,.6);
  for(const s of [-1,1]){
    const slope=group(parent,.77,.509,s*.16);
    slope.rotation.x=s*.51;
    box(slope,0x486465,0,0,0,1.69,.06,.381);
    for(const x of [-.72,-.37,0,.37,.72]){
      box(slope,0xc3a372,x,.037,0,.027,.02,.39);
      box(parent,0xc3a372,x+.77,.331,s*.33,.026,.226,.025);
    }
  }
  for(const x of [-.065,1.61]){
    const panel=new THREE.Shape();
    panel.moveTo(-.32,0);panel.lineTo(.32,0);panel.lineTo(0,.19);
    const end=mesh(parent,new THREE.ShapeGeometry(panel),0x486465,x,.418,0);
    end.rotation.y=Math.PI/2;
    end.material.side=THREE.DoubleSide;
  }
  round(parent,brass,-2,.47,0,.028,.44);
  box(parent,brass,-1.85,.682,0,.36,.045,.045);
  round(parent,hull,1.91,.37,0,.055,.19);
  round(parent,hull,1.91,.47,0,.083,.045);
  for(let n=0;n<3;n++)mesh(parent,new THREE.TorusGeometry(.095+n*.014,.015,5,16),
    0xd5b587,1.77,.31+n*.025,.055).rotation.x=Math.PI/2;
}
