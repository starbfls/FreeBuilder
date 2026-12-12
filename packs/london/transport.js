const londonTransport=(()=>{
  const iron=0x253337, gold=0xcf9d49, red=0x9d3828, oak=0x6a4832, green=0x205245;
  function route(p,rail,bend=false,station=false){
    const end=width/2*(station?3:1);
    const start=new THREE.Vector2(-end*(bend?.5:1),bend?-3:0);
    const curve=new THREE.CubicBezierCurve(start,start.clone().multiplyScalar(.34),
      new THREE.Vector2(end*.34,0),new THREE.Vector2(end,0));
    const segments=bend?22:1;
    function strip(offset,w,h,c){
      const vertices=[],faces=[];
      for(let j=0;j<=segments;j++){
        const t=j/segments, v=curve.getPoint(t),d=curve.getTangent(t);
        if(!j)d.copy(start).normalize().negate();
        if(j===segments)d.set(1,0);
        for(const k of [offset-w/2,offset+w/2])vertices.push(v.x-d.y*k,h,v.y+d.x*k);
        const a=j*2;
        if(j)faces.push(a-2,a-1,a,a,a-1,a+1);
      }
      const g=new THREE.BufferGeometry();
      g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      g.setIndex(faces);g.computeVertexNormals();
      mesh(p,g,c,0,0,0);
    }
    if(rail){
      strip(0,2.36,.045,0x746e64);
      for(const s of [-1,1]){
        strip(s*.58,.15,.122,iron);
        strip(s*.58,.086,.137,0xb7b7ab);
      }
    }else{
      for(const section of londonBridge.avenueProfile)strip(...section);
    }
    const count=Math.round(curve.getLength()/(rail?.4:.63));
    for(let n=0;n<count;n++){
      const t=(n+.5)/count,v=curve.getPointAt(t),d=curve.getTangentAt(t);
      const row=group(p,v.x,0,v.y);
      row.rotation.y=-Math.atan2(d.y,d.x);
      if(rail)box(row,oak,0,.074,0,.167,.074,1.79);
      else for(const s of [-1,1])box(row,0x827969,0,.08,s*(londonBridge.avenueHalf-.09),.024,.016,.17);
    }
  }

  function wheel(p,x,r,z){
    for(const s of [-1,1]){
      const axle=group(p,x,r,z*s);
      mesh(axle,new THREE.TorusGeometry(r*.91,r*.095,6,20),iron,0,0,0);
      for(let i=0;i<5;i++)box(axle,oak,0,0,0,r*.091,r*1.76,.05).rotation.z=i*Math.PI/5;
      round(axle,gold,0,0,0,r*.24,.19).rotation.x=Math.PI/2;
    }
  }
  function engine(root){
    const p=group(root,0,.14,0);
    for(const x of [-1.52,-.62,.28])wheel(p,x,.434,.58);
    wheel(p,1.47,.31,.58);
    box(p,red,0,.79,0,4.52,.23,1.35);
    round(p,green,.48,1.46,0,.581,2.95,.581,20).rotation.z=Math.PI/2;
    for(const x of [-.69,.13,.98,1.91])round(p,gold,x,1.46,0,.596,.07,.596,20).rotation.z=Math.PI/2;
    round(p,iron,2,1.46,0,.58,.15,.58,20).rotation.z=Math.PI/2;
    round(p,gold,2.09,1.46,0,.166,.054).rotation.z=Math.PI/2;
    round(p,iron,1.45,2.42,0,.177,.94,.278);
    round(p,gold,1.45,2.89,0,.32,.11);
    round(p,gold,.15,2.12,0,.23,.38);
    stone(p,gold,.15,2.33,0,.23);
    box(p,green,-1.47,1.67,0,1.31,1.6,1.33);
    box(p,iron,-1.47,2.55,0,1.61,.17,1.65);
    for(const s of [-1,1]){
      box(p,gold,-1.45,1.96,s*.68,.83,.72,.055);
      box(p,0x283b40,-1.45,1.96,s*.72,.7,.59,.05);
      box(p,gold,-1.45,1.96,s*.76,.043,.6,.038);
      box(p,0xbfb698,-.61,.4,s*.71,2.12,.1,.064);
      round(p,iron,2.29,.79,s*.44,.123,.22).rotation.z=Math.PI/2;
    }
    lantern(p,2.14,1.94,.035);
  }
  function carriage(root){
    const p=group(root,0,.054,0);
    wheel(p,-1.74,.52,.73);wheel(p,-.13,.38,.73);
    box(p,iron,-.91,.73,0,2.56,.19,1.27);
    box(p,red,-1.14,1.43,0,1.73,1.39,1.22);
    box(p,iron,-1.14,2.16,0,2,.19,1.49);
    for(const s of [-1,1]){
      for(const x of [-1.56,-.74]){
        box(p,gold,x,1.63,s*.619,.72,.69,.038);
        box(p,0x273b40,x,1.63,s*.647,.61,.58,.027);
      }
      box(p,oak,.77,.85,s*.39,2.35,.077,.068);
    }
    const horse=group(p,1.65,0,0);
    stone(horse,oak,0,1.03,0,.52).scale.set(1.63,.88,.68);
    for(const s of [-1,1])for(const a of [-1,1]){
      round(horse,oak,s*.49,.48,a*.187,.067,.88,.122).rotation.z=-s*.12;
      box(horse,iron,s*.54,.075,a*.187,.19,.144,.158);
    }
    round(horse,oak,.56,1.43,0,.274,.99,.19).rotation.z=-.42;
    stone(horse,oak,.94,1.83,0,.31).scale.set(1.42,.84,.68);
    for(const s of [-1,1]){
      round(horse,oak,.74,2.09,s*.116,.073,.22,0);
      stone(horse,iron,.99,1.92,s*.195,.046);
    }
    round(horse,iron,-.81,.85,0,.092,.82,.055).rotation.z=-.34;
    box(horse,iron,0,1.22,0,.126,.583,.741);
  }
  return {route,engine,carriage};
})();

