const pastoralWater=(()=>{
  const oak=0x724121,iron=0x383c37,wood=0xb8793c,rock=0x898273;
  function spray(g,x,y,z,w,rng){
    for(let n=0;n<19;n++){
      const m=stone(g,n%3?0xc1e4d7:0xf5ffff,x+w*(rng()-.5),y,z+rng()*.52,.14+rng()*.21);
      m.scale.set(1.37,.54,1);
      m.userData.motion='spray';
    }
  }
  function spill(g,x,y,z,w,h,rng){
    const count=Math.ceil(w*6);
    for(let n=0;n<count;n++){
      const u=x+w*((n+.5)/count-.5),offset=rng()*.14;
      const start=[u,y,z],bend=[u,y-.34,z+.29+offset],end=[u,y-h,z+.6+offset];
      const tone=[0x76bdbe,0x93d0ce,0xaddddb,0x639fa9][n%4];
      link(g,tone,start,bend,w/count+.061);
      link(g,tone,bend,end,w/count+.061);
      const streak=box(g,0xe3fbef,u,y-.62,z+.55,.034,.32+rng()*.46,.033);
      Object.assign(streak.userData,{motion:'pfFlow',y,h,z:z+offset});
    }
    spray(g,x,y-h+.09,z+.43,w,rng);
  }
  function wheel(g){
    const spinner=group(g,0,1.66,0);
    spinner.userData.motion='pfWheel';
    for(let j=0;j<20;j++){
      const paddle=group(spinner);paddle.rotation.z=j*Math.PI/10;
      box(paddle,wood,1.61,0,0,.32,.115,1.31);
      for(const s of [-1,1]){
        box(paddle,j%2?oak:0x84542c,1.49,0,s*.627,.28,.503,.133);
        box(paddle,iron,1.622,0,s*.637,.041,.533,.16);
        stone(paddle,iron,1.48,0,s*.715,.049);
        if(j%2===0)box(paddle,wood,.75,0,s*.57,1.44,.129,.125);
      }
    }
    for(const s of [-1,1]){
      round(spinner,iron,0,0,s*.62,.381,.24,.38,16).rotation.x=Math.PI/2;
      for(let j=0;j<6;j++)stone(spinner,0xc3a77d,Math.cos(j*step)*.271,Math.sin(j*step)*.271,s*.761,.044);
      for(let j=0;j<5;j++)box(g,j%2?rock:0xb8a581,0,.17+j*.326,s*1.12,1.08-j*.097,.311,.531);
    }
    round(spinner,iron,0,0,0,.155,3.04).rotation.x=Math.PI/2;
    const rig=group(g,-1.16,0,0);
    for(const s of [-1,1]){
      box(rig,oak,-1.11,3.89,s*.624,2.52,.41,.13);
      box(rig,oak,-1.98,1.89,s*.588,.154,3.78,.154);
      link(rig,wood,[-1.98,2.49,s*.588],[-.64,3.72,s*.588],.133);
    }
    box(rig,wood,-1.13,3.687,0,2.47,.122,1.26);
    box(rig,0x80b9bb,-1.13,3.81,0,2.45,.108,1.137);
    const pour=group(rig,.077,0,0);pour.rotation.y=Math.PI/2;
    spill(pour,0,3.86,0,1.01,1.09,randomSource(12));
    spray(g,-.62,.12,-.091,1.85,randomSource(5));
  }
  function mill(g){
    const shed=group(g,-.88,0,-6.27);
    for(const s of [-1,1]){
      for(let n=-2;n<=2;n++){
        const x=n*1.93;
        for(let k=0;k<4;k++)box(shed,k%2?rock:0xa1987e,x,.148+k*.283,s*1.93,.84-k*.055,.28,.79);
        box(shed,oak,x,2.95,s*1.93,.246,3.69,.251);
        for(const a of [-1,1])link(shed,wood,[x,3.53,s*1.93],[x+a*.93,4.52,s*1.93],.145);
      }
      box(shed,oak,0,4.49,s*1.93,8.52,.277,.28);
      box(shed,wood,0,1.14,s*1.93,8.63,.244,.24);
    }
    for(let j=-11;j<=11;j++)box(shed,j%3?0xab7040:wood,j*.37,1.29,0,.36,.176,4.41);
    const roof=group(shed);roof.rotation.y=Math.PI/2;
    pastoralHouses.roof(roof,4.55,8.91,4.52,1.68,0x735640);
    for(let j=-2;j<=2;j++){
      const truss=group(shed,j*1.92,4.55,0);
      box(truss,oak,0,0,0,.212,.178,4.41);
      box(truss,wood,0,.74,0,.16,1.48,.16);
      for(const s of [-1,1])link(truss,wood,[0,1.54,0],[0,0,s*2.15],.18);
    }
    const saw=group(shed,-.35,1.4,.74);
    for(const z of [-.61,.61])box(saw,iron,0,.21,z,5.32,.132,.11);
    for(const x of [-.7,.7])box(saw,oak,x,1.42,-.57,.14,2.84,.147);
    box(saw,iron,0,1.54,-.34,.274,2.51,.062);
    round(saw,iron,0,2.73,-.22,.433,.12,.43,14).rotation.x=Math.PI/2;
    const log=group(saw,0,.76,0);log.rotation.y=1.57;pastoralForest.log(log,0,0,0,4.83,.41);
    for(let j=0;j<9;j++)for(let n=0;n<3;n++)box(shed,j%2?0xd89a51:0xf2bc74,2.78,1.52+j*.132,-1.28+n*.43,1.94,.118,.41);
    const ramp=group(g,4.04,.63,-4.75);ramp.rotation.x=.214;
    for(let j=-3;j<=3;j++)box(ramp,oak,j*.413,0,0,.39,.14,4.56);
    for(const x of [-.76,0,.76])pastoralForest.log(ramp,x,.414,0,3.59,.357);
    for(const s of [-1,1]){
      const stack=group(g,s*1.27,0,-11.76);stack.scale.setScalar(1.18);pastoralForest.pile(stack);
    }
    batchScenery(g);
    const unit=new THREE.Group();wheel(unit);
    const spinner=unit.children.find(m=>m.userData.motion==='pfWheel');
    spinner.userData.motion=null;spinner.position.y=0;batchScenery(spinner);
    spinner.position.y=1.66;spinner.userData.motion='pfWheel';
    batchScenery(unit);unit.name='millRig';g.add(unit);
    // A rotating shaft and service beams span the bank even on a bend.
    for(const [name,radius,color] of [['shaft',.118,iron],['leftBrace',.088,oak],['rightBrace',.088,oak]]){
      const rod=round(g,color,0,1.66,-2.61,radius,1,radius,9);
      rod.name=name;rod.rotation.x=1.57;rod.scale.y=3;
    }
  }
  function fit(g,i,plan){
    const key=hexKey(i),stream=plan.hydro.get(key),cell=plan.bases.get(key);
    if(!stream)return;
    const lines=hydro.surface(cell,plan).lines;
    const line=lines[0],centre=line[12],a=line[9],b=line[15];
    const unit=g.getObjectByName('millRig'),angle=i.rot*step;
    unit.position.set(centre.x*Math.cos(angle)-centre.z*Math.sin(angle),0,centre.z*Math.cos(angle)+centre.x*Math.sin(angle));
    unit.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x)-angle+(stream.sign<0?Math.PI:0);
    const inner=Math.cos(unit.rotation.y)>0?-1:1;
    for(const [name,dx] of [['shaft',0],['leftBrace',-.44],['rightBrace',.44]]){
      const rod=g.getObjectByName(name);
      const start=new THREE.Vector3(dx,dx?1.13:1.66,inner*1.1).applyQuaternion(unit.quaternion).add(unit.position);
      const finish=new THREE.Vector3(dx-.49,dx?1.15:1.66,-4.26);
      rod.position.lerpVectors(start,finish,.5);
      rod.scale.y=start.distanceTo(finish);
      rod.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),finish.sub(start).normalize());
    }
  }
  // Local coordinates keep both front mouths aligned when a district rotates.
  const pools=new Map();
  function basinGeometry(radii){
    const key=radii.join(',');
    if(pools.has(key))return pools.get(key);
    const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
    const geo=waterGrid(axes,(x,z)=>{
      let depth=1.77-Math.hypot(x*.65,z-1.11)+.09*Math.sin(x*3+z);
      for(const [d,radius] of radii.entries()){
        const [u,v]=axes[d+4],a=width/2-x*u-z*v;
        const mouth=radius-Math.abs(x*v-z*u);
        if(radius)depth=Math.max(depth,mouth-Math.max(0,a-1.28));
        depth=THREE.MathUtils.lerp(radius?mouth:-.42,depth,THREE.MathUtils.smoothstep(a,0,.62));
      }
      return [depth<-.35?-.035:shoreHeight(depth),shoreColor(depth)];
    });
    pools.set(key,geo);
    return geo;
  }
  function fitBasin(g,i,plan){
    const pool=g.getObjectByName('plungePool');
    if(!pool)return;
    const mouths=alpineTerrain.connections(i,plan.bases);
    pool.geometry=basinGeometry([4,5].map(d=>mouths.find(o=>o.target===neighbour(i,i.rot+d))?.radius||0));
  }
  // One folded cliff face rises behind the curtain. A sheltered spillway
  // keeps the stream above the lip until it breaks into falling strands.
  function escarpment(g,rng){
    const xyz=[],colors=[],faces=[],cols=108;
    const profile=[[-3.04,0],[-2.65,.42],[-2.32,.81],[-1.95,.96],[-1.45,1],
      [-.96,.97],[-.65,.94],[-.41,.84],[-.19,.79],[.14,.73],[.22,.64],[.47,.56],
      [.84,.54],[.97,.41],[1.22,.32],[1.61,.29],[1.79,.21],[2.12,.16],[2.57,.06],[3.07,0]];
    const smooth=THREE.MathUtils.smoothstep;
    const crown=x=>Math.max(0,1-Math.abs(x-3.52)/2.52)*3.11+
      Math.max(0,1-Math.abs(x+4.41)/2.94)*2.65+Math.max(0,1-Math.abs(x+6.97)/1.44)*1.13;
    for(const [row,[z,t]] of profile.entries())for(let j=0;j<=cols;j++){
      const x=(j/cols-.5)*19.82;
      const r=Math.abs(x),channel=1-smooth(r,1.81,3.04);
      const rib=Math.sin(x*3.23+t*.89)+.42*Math.sin(x*6.37-t*1.56);
      const seam=.37*Math.sin(x*.99+t)+.26*Math.sin(x*1.51-t*3.12);
      const side=smooth(9.91-r,0,4.87);
      const ridge=(9.27+crown(x)+1.08*Math.sin(x*.784)+.32*rib)*side;
      const flow=row<3?[0,5.67,9.12][row]:row<=6?9.53:9.53*(1-smooth(row,6,14));
      const ledge=[4,5,11,12,15,16,18].includes(row);
      const height=THREE.MathUtils.lerp(Math.max(0,ridge*t+seam*t),flow,channel);
      const depth=z+(.31*rib+.52*Math.sin(x*.78)+.52*(1-t))*(1-channel)*(t>.01?1:.4);
      xyz.push(x+.126*t*seam,height-.036,depth);
      const c=new THREE.Color(row%4===2?0x766f64:0x918b7f);
      const shade=.74+.086*rib+.079*seam+.098*rng()+.19*t;
      c.multiplyScalar(shade);
      if(ledge||row===3)c.lerp(new THREE.Color(0x697f38),smooth(rib+.57*seam,-.94,.76)*(1-channel));
      if(height<.52)c.lerp(new THREE.Color(0x718347),1-channel);
      colors.push(c.r,c.g,c.b);
      if(j&&row){
        const k=row*(cols+1)+j;
        faces.push(k-cols-2,k-1,k-cols-1,k-1,k,k-cols-1);
      }
    }
    forestLandmarks.surface(g,xyz,faces,colors);
    const plants=group(g);
    for(const [row,j,size] of [[4,15,.54],[5,19,.49],[4,24,.29],[4,72,.54],[4,82,.39],
      [5,89,.54],[11,85,.33],[12,26,.36],[15,17,.42],[16,79,.28],[16,31,.27],[15,96,.31]]){
      const k=(row*(cols+1)+j)*3;
      forestLandmarks.pine(plants,xyz[k],xyz[k+1]-.12,xyz[k+2],size,rng);
    }
    for(let n=0;n<34;n++){
      const j=n%2?7+Math.floor(rng()*29):72+Math.floor(rng()*29);
      const k=([4,12,15,18][n%4]*(cols+1)+j)*3;
      forestLandmarks.fern(plants,xyz[k],xyz[k+1]-.09,xyz[k+2],.54+rng()*.49,rng);
    }
    batchScenery(plants);
    for(const [x,z,w,h,d] of [[3.46,-5.24,2.77,11.43,2.44],[2.41,-4.41,1.89,8.52,1.81],
      [-6.29,-1.47,2.79,7.27,1.91],[7.25,-1.51,2.19,7.31,1.73],
      [-3.61,1.21,1.44,3.56,1.42],[3.71,1.62,1.91,2.87,1.25],
      [6.24,1.63,1.51,1.41,1.38],[-7.1,1.37,1.58,1.67,1.14]])
      forestLandmarks.slab(g,x,0,z,w,h,d,rng);
  }
  // The mesh follows flight time rather than height. Equal UV steps accelerate
  // under gravity and the foam strands stretch as they approach the pool.
  const fallsTime={value:0};
  function curtain(g,x,w,h,reach,seed){
    const geo=new THREE.PlaneGeometry(1,1,36,32);
    const {position,uv}=geo.attributes;
    for(let n=0;n<position.count;n++){
      const u=uv.getX(n)*2-1,t=1-uv.getY(n);
      const rib=Math.sin(11*u+seed)+.5*Math.sin(28*u+3*t);
      const spread=1-.12*Math.sin(t*3.14)+.24*t**4;
      position.setXYZ(n,x+u*w*.5*spread+.15*t*Math.sin(seed+t*4),
        .042+h*(1-t*t),-.47+reach*t+.12*rib+.36*t*(1-u*u));
    }
    const mat=new THREE.ShaderMaterial({
      uniforms:{time:fallsTime,seed:{value:seed}},transparent:true,side:THREE.DoubleSide,depthWrite:false,
      vertexShader:`
        uniform float time,seed;
        varying vec2 flow;
        void main(){
          flow=vec2(uv.x,1.-uv.y);
          vec3 p=position;
          float wave=sin(14.*flow.y-10.*time+seed+flow.x*5.);
          p.z+=flow.y*.11*wave;
          p.x+=.066*flow.y*sin(23.*flow.y-15.*time+seed);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying vec2 flow;
        uniform float time,seed;
        float hash(vec2 p){return fract(sin(dot(mod(p,512.),vec2(47.3,91.7)))*1642.33);}
        float noise(vec2 p){
          vec2 b=floor(p),f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(hash(b),hash(b+vec2(1,0)),f.x),
            mix(hash(b+vec2(0,1)),hash(b+1.),f.x),f.y);
        }
        void main(){
          float t=flow.y;
          float x=flow.x+.014*sin(12.*t-5.*time+seed);
          vec2 q=vec2(x*19.+seed,(t-time*.67)*9.);
          float ribbons=noise(q*vec2(.52,.38));
          float foam=.55*noise(q*vec2(2.7,.74))+.45*noise(q*vec2(5.,2.2));
          float froth=smoothstep(.43,.92,foam*.75+ribbons*.38+.21*t*t);
          vec3 tint=mix(vec3(.26,.59,.63),vec3(.69,.91,.9),ribbons+.28*t);
          tint=mix(tint,vec3(.96,1.,1.),froth+.16*smoothstep(.78,1.,t));
          float edge=smoothstep(.0,.08, min(flow.x,1.-flow.x)+.13*(foam-.5));
          gl_FragColor=vec4(tint,edge*(.69+.29*foam)*(1.-.52*smoothstep(.88,1.,t)));
        }`
    });
    const m=new THREE.Mesh(geo,mat);m.renderOrder=3;g.add(m);
  }
  // One camera-facing particle batch for rising clouds and impact spray.
  function vapour(g,rng){
    const xyz=[],uv=[],phase=[],index=[];
    for(let j=0;j<168;j++){
      const drop=j>=55,x=rng()*4.57-2.28,z=1.2+rng()*1.34;
      const a=rng(),b=rng(),r=drop?.021+rng()*.042:.68+rng()*.9;
      for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        xyz.push(x,.14,z);uv.push(u,v);phase.push(a,b,r);
      }
      const k=j*4;index.push(k,k+1,k+2,k,k+2,k+3);
    }
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
    geo.setAttribute('phase',new THREE.Float32BufferAttribute(phase,3));
    geo.setIndex(index);
    const mat=new THREE.ShaderMaterial({
      uniforms:{time:fallsTime},transparent:true,depthWrite:false,
      vertexShader:`
        uniform float time;
        attribute vec3 phase;
        varying float opacity;
        varying vec2 local;
        void main(){
          bool drop=phase.z<.1;
          float f=fract(phase.x+time*(drop?1.31:.33+.21*phase.y));
          vec3 p=position;
          p.y+=drop?f*(1.-f)*(1.2+phase.y*4.):f*(1.1+phase.y*2.35);
          p.x+=f*(.36*p.x+.54*sin(3.*f+phase.x*17.));
          p.z+=f*(drop?1.44:.67);
          vec4 view=modelViewMatrix*vec4(p,1.);
          view.xy+=uv*phase.z*(drop?1.:.65+.78*f);
          gl_Position=projectionMatrix*view;
          opacity=sin(3.14159*f)*(drop?.91:.31);
          local=uv;
        }`,
      fragmentShader:`
        varying vec2 local;
        varying float opacity;
        void main(){gl_FragColor=vec4(.9,.985,1.,opacity*(1.-smoothstep(.0,1.,length(local))));}`
    });
    const fog=new THREE.Mesh(geo,mat);fog.renderOrder=4;g.add(fog);
  }
  function falls(g,rng){
    for(const s of [-1,1]){
      for(let n=0;n<16;n++){
        const x=2.7+rng()*5.6;
        stone(g,n%3?rock:0x727968,s*x,.11,1.4+rng()*1.45,.31+rng()*.52);
      }
      for(let j=0;j<4;j++)forestLandmarks.pine(g,s*(5.1+j*1.14),0,2.02+rng()*.64,.32+rng()*.36,rng);
    }
    for(let k=0;k<14;k++)round(g,0xbcebe0,rng()*3.5-1.75,.057,.69+rng()*1.13,.09+rng()*.25,.014).scale.z=.26;
    round(g,pineWater,0,9.58,-1.23,1.32,.16,1.32,24).scale.x=1.57;
    for(let j=-2;j<=2;j++)forestLandmarks.pine(g,3.54+j*1.1,0,-7.12,.58+rng()*.32,rng);
    for(let n=0;n<16;n++){
      const a=.1+n*.197;
      stone(g,0x737464,2.04*Math.cos(a),9.62,-1.19-1.11*Math.sin(a),.34+rng()*.49).scale.y=.86;
    }
    batchScenery(g);
    escarpment(g,rng);
    const pool=new THREE.Mesh(basinGeometry([0,0]),bankMaterial);
    pool.name='plungePool';pool.receiveShadow=true;g.add(pool);
    curtain(g,0,3.98,9.64,2.13,1.3);
    curtain(g,-1.92,.98,9.42,2.02,4.7);
    curtain(g,1.83,.81,9.58,2.24,6.2);
    vapour(g,rng);
    const arc=group(g,0,.59,2.75);
    arc.userData.motion='pfRainbow';arc.visible=daylight(new Date().getHours());
    for(const [j,color] of [0xe06d60,0xf6af53,0xffef98,0x96edab,0x85e2ef,0x998de5].entries()){
      const strip=new THREE.Mesh(new THREE.RingGeometry(3.21-j*.093,3.31-j*.093,56,1,.08,2.98),
        new THREE.MeshBasicMaterial({color,transparent:true,opacity:.31,side:THREE.DoubleSide,depthWrite:false}));
      strip.renderOrder=5;arc.add(strip);
    }
  }
  const daylight=h=>h>=6&&h<18;
  return {mill,fit,falls,fitBasin,daylight,fallsTime};
})();