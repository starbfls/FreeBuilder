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
  function coupling(p,s,x){
    const gap=width/2-x;
    const bar=group(p,s*x,.73,0);
    bar.name='drawbar'+s;
    box(bar,iron,s*gap/2,0,0,gap,.13,.16);
    for(const k of [-1,1]){
      box(p,iron,s*(x+gap*.39),.78,k*.45,gap*.78,.116,.105);
      round(p,iron,s*(x+gap*.79),.78,k*.45,.129,.072).rotation.z=Math.PI/2;
    }
  }
  function passengerCoach(root){
    const p=group(root,0,.14,0);
    const cream=0xedd2a0,glass=0x2d4349;
    box(p,iron,0,.69,0,6.18,.19,1.53);
    box(p,green,0,1.52,0,5.83,1.56,1.52);
    box(p,cream,0,1.78,0,5.85,.88,1.55);
    for(const s of [-1,1]){
      for(const x of [1.73,2.47])wheel(p,s*x,.372,.58);
      box(p,iron,s*2.1,.42,0,1.31,.16,1.25);
      coupling(p,s,3.08);
      box(p,iron,s*3,1.55,0,.19,1.57,.91);
      const side=group(p);
      if(s<0)side.rotation.y=Math.PI;
      for(let i=-4;i<=4;i++){
        const x=i*.639;
        if(Math.abs(i)===4){
          box(side,oak,x,1.52,.79,.53,1.47,.05);
          box(side,iron,x,.68,.85,.58,.087,.19);
        }
        box(side,gold,x,1.79,.823,.488,.665,.038);
        box(side,glass,x,1.79,.846,.425,.608,.025);
        box(side,cream,x,1.93,.865,.43,.037,.023);
      }
      for(const y of [.91,1.29])box(side,gold,0,y,.775,4.49,.043,.028);
      londonStreet.sign(side,'NORTH   •   2',0,1.09,.79,1.31,.29,'#193d35');
    }
    for(let i=-4;i<=4;i++){
      const a=i*.174;
      box(p,0x384343,0,1.41+1.23*Math.cos(a),1.23*Math.sin(a),6.17,.094,.223).rotation.x=a;
    }
    for(let j=-2;j<=2;j++)round(p,iron,j,2.727,0,.117,.127,.146);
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
    box(p,green,-2.61,1.11,0,1.01,.71,1.26);
    box(p,red,-2.64,.78,0,1.04,.21,1.36);
    wheel(p,-2.69,.314,.58);
    for(let i=0;i<9;i++)stone(p,0x323132,-2.91+i%3*.29,1.47,Math.floor(i/3)*.32-.32,.21);
    coupling(p,-1,3.14);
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
    const neck=group(horse,.48,1.29,0);neck.userData.motion='horseHead';
    const face=group(neck,-.48,-1.29,0);
    round(face,oak,.56,1.43,0,.274,.99,.19).rotation.z=-.42;
    stone(face,oak,.94,1.83,0,.31).scale.set(1.42,.84,.68);
    for(const s of [-1,1]){
      round(face,oak,.74,2.09,s*.116,.073,.22,0);
      stone(face,iron,.99,1.92,s*.195,.046);
    }
    const tail=group(horse,-.68,1.24,0);tail.userData.motion='tail';
    round(tail,iron,-.13,-.39,0,.092,.82,.055).rotation.z=-.34;
    box(horse,iron,0,1.22,0,.126,.583,.741);
  }
  function cultureBus(root){
    const p=group(root,0,.054,0),scarlet=0xce3026,glass=0x30454d,cream=0xffe6b2;
    box(p,iron,0,.38,0,4.14,.18,1.43);
    box(p,scarlet,-.04,1.48,0,4.16,2.18,1.48);
    box(p,cream,-.04,1.65,0,4.2,.09,1.51);
    box(p,scarlet,-.04,2.62,0,4.23,.14,1.56);
    box(p,0xe34a36,-.04,2.71,0,4.06,.08,1.39);
    for(const s of [-1,1]){
      const side=group(p);
      if(s<0)side.rotation.y=Math.PI;
      for(const x of [-1.34,1.34]){
        for(const [z,r,c] of [[.725,.36,0x202126],[.805,.215,red],[.828,.095,gold]])
          round(side,c,x,.36,z,r,z===.725?.19:.05,r,16).rotation.x=Math.PI/2;
      }
      for(const y of [1.14,2.25])for(let n=-2;n<=2;n++){
        const x=n*.79;
        box(side,glass,x,y,.75,.7,.54,.035);
        box(side,0x68828a,x,y+.18,.772,.67,.12,.02);
      }
      londonStreet.sign(side,'C U L T U R E   •   L O N D O N',0,1.695,.78,3.54,.4,'#193d3b');
      box(p,iron,2.05,1.15,s*.35,.045,.58,.63);
      box(p,glass,2.05,2.25,s*.35,.045,.52,.63);
      round(p,cream,2.085,.61,s*.54,.105,.08).rotation.z=Math.PI/2;
      box(p,iron,s*2.1,.37,0,.17,.12,1.56);
      box(p,glass,-2.13,2.24,s*.34,.04,.5,.61);
    }
    const front=group(p,2.08,0,0);
    front.rotation.y=Math.PI/2;
    londonStreet.sign(front,'15   MUSEUM',0,1.705,0,1.4,.36,'#202625');
    box(front,iron,0,.62,0,.69,.36,.07);
    for(let n=-2;n<=2;n++)box(front,gold,n*.12,.62,.045,.024,.31,.02);
  }
  return {route,engine,passengerCoach,carriage,cultureBus};
})();

