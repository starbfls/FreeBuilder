// Masonry, soot and roof courses in building coordinates so that rotating
// an asset never changes its brick bond. Small trim retains solid colours.
const londonFinish=(()=>{
  const surface=bankMaterial.clone();
  surface.customProgramCacheKey=()=> 'london-courses-v1';
  surface.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 wallPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nwallPoint=position;');
    s.fragmentShader=`
      varying vec3 wallPoint;
      float blockHash(vec2 q){
        vec3 p=fract(q.xyx*vec3(.1031,.11369,.13787));
        p+=dot(p,p.yzx+19.19);
        return fract((p.x+p.y)*p.z);
      }
    `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=wallPoint;
      vec3 n=abs(normalize(cross(dFdx(p),dFdy(p))));
      vec3 tone=diffuseColor.rgb;
      bool brick=tone.r>.21&&tone.r<.71&&tone.g<tone.r*.59&&tone.b<tone.g*.94;
      bool stoneWall=tone.r>.34&&tone.r<.69&&tone.g>tone.r*.59&&tone.b<tone.g;
      bool slate=n.y>.29&&tone.b>tone.r*1.28&&tone.b<.19;
      vec2 uv=vec2(n.x>n.z?p.z:p.x,p.y);
      if(slate)uv=vec2(n.x>n.z?p.z:p.x,p.y+.32*(n.x>n.z?p.x:p.z));
      vec2 grid=uv/(slate?vec2(.26,.143):brick?vec2(.335,.142):vec2(.57,.264));
      grid.x+=.5*mod(floor(grid.y),2.);
      vec2 f=abs(fract(grid)-.5);
      vec2 aa=clamp(fwidth(grid)*.48,.01,.46);
      float detail=1.-smoothstep(.42,1.52,max(fwidth(grid.x),fwidth(grid.y)));
      vec2 joint=smoothstep(vec2(.478,.451)-aa,vec2(.478,.451)+aa,f);
      if(slate||((brick||stoneWall)&&n.y<.11)){
        float grain=blockHash(floor(grid));
        tone*=1.+detail*(grain-.5)*(brick?.31:.19);
        tone=mix(tone,brick?vec3(.48,.35,.27):tone*.43,max(joint.x,joint.y)*detail*(brick?.41:.62));
        tone*=.81+.19*smoothstep(.03,.78,p.y);
        diffuseColor.rgb=tone;
      }`);
  };
  function bake(root){
    // Retain texture signs, transparent panes and animated clock hands.
    const live=[];
    root.traverse(m=>{
      if(m.isMesh&&(m.material.map||m.material.transparent)&&!m.userData.motion){
        live.push(m);m.userData.motion='retain';
      }
    });
    batchScenery(root);
    for(const m of live)delete m.userData.motion;
    for(const m of root.children)if(m.material===bankMaterial)m.material=surface;
  }
  function bar(p,c,a,b,r){
    const from=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(from);
    const m=box(p,c,...from.addScaledVector(d,.5).toArray(),2*r,d.length()+.01,2*r);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  }
  const ivory=0xdec8a4,iron=0x293939,brass=0xc8994b,copper=0x40746d,wood=0x6a392a;
  function clocktower(p){
    for(let n=0;n<4;n++){
      const side=group(p,-2.62,0,0);side.rotation.y=n*Math.PI/2;
      for(let j=0;j<60;j++){
        const a=j*Math.PI/30;
        box(side,0x423629,.754*Math.sin(a),6.46+.754*Math.cos(a),1.519,.017,.052,.016).rotation.z=-a;
      }
      for(const s of [-1,1]){
        for(const y of [5.66,7.218]){
          box(side,brass,s*.921,y,1.368,.29,.29,.045).rotation.z=.785;
          stone(side,iron,s*.921,y,1.413,.094);
        }
        for(const y of [1.29,4.87,5.57,7.35])box(side,ivory,s*1.206,y,1.36,.259,.175,.237);
        bar(side,brass,[s*1.481,7.956,1.487],[s*.54,9.48,.547],.035);
        for(let j=0;j<4;j++)bar(side,brass,[s*(.22+j*.308),7.915,1.531],[s*(.076+j*.122),9.44,.563],.016);
      }
      for(let j=-5;j<=5;j++)box(side,brass,j*.239,7.716,1.376,.124,.172,.158);
    }
    for(const s of [-1,1]){
      const facade=group(p,0,0,1.255*s);
      for(let j=0;j<7;j++){
        const x=-.941+j*.64;
        box(facade,ivory,x,3.98,0,.158,.594,.142);
        round(facade,brass,x,4.418,0,.109,.352,0,4);
        for(const y of [1.24,2.52])box(facade,brass,x+.32,y,0,.353,.054,.041);
        box(facade,0x916337,x+.32,.42,0,.341,.479,.054);
      }
      for(let j=0;j<4;j++){
        const x=-.435+j*1.116;
        box(p,0xcca368,x,4.318,s*.887,.455,.659,.373);
        box(p,iron,x,4.313,s*1.093,.257,.368,.055);
        londonArchitecture.hip(p,x,4.62,s*.91,.552,.516,.296,copper);
      }
    }
  }
  function bank(p){
    for(const s of [-1,1]){
      masonry(p,s*2.206,1.462,.1,2.773,.172);
      lantern(p,s*1.984,1.944,1.665);
      box(p,wood,s*.179,1.103,1.562,.314,1.761,.072);
      box(p,brass,s*.047,1.146,1.611,.025,.366,.029);
      for(let j=0;j<10;j++)box(p,0xd1ae7c,s*(.184+j*.236),4.203-j*.096,2.258,.132,.093,.132);
      bar(p,iron,[s*2.301,.768,2.16],[s*2.301,.471,2.703],.028);
      for(const z of [2.171,2.652])round(p,iron,s*2.301,.393,z,.038,z>2.3?.83:1.161);
    }
    for(const x of [-1.62,-.54,.54,1.62]){
      for(let k=0;k<12;k++){
        const a=k*Math.PI/6;
        round(p,0xd8bf98,x+.16*Math.cos(a),1.56,1.88+.16*Math.sin(a),.018,2.243,.016,5);
      }
      for(const y of [.507,2.751])round(p,ivory,x,y,1.88,.218,.088,.218,16);
    }
    const rear=group(p,0,0,-1.443);rear.rotation.y=Math.PI;
    for(let j=-2;j<=2;j++)londonArchitecture.windowAt(rear,j*.836,1.66,0,.523,1.61);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      box(p,brass,.41*Math.cos(a),3.736+.248*Math.sin(a),2.264,.131,.054,.064).rotation.z=a;
    }
  }
  function shops(p,id){
    const tea=id==='tea',w=tea?1.8:2.24,h=tea?2.91:3.3;
    const awning=tea?0x73383b:0x235342;
    for(let j=-3;j<=3;j++){
      const c=j%2?awning:ivory;
      box(p,c,j*w/7,1.248,1.524,w/7,.042,.551).rotation.x=.21;
      box(p,c,j*w/7,1.139,1.786,w/7,.11,.034);
    }
    for(const s of [-1,1]){
      box(p,iron,s*(w/2-.051),h/2,-1.045,.074,h,.063);
      box(p,ivory,s*w*.233,h-.21,1.063,.71,.073,.164);
    }
    const back=group(p,0,0,-1.029);back.rotation.y=Math.PI;
    for(const y of [.838,h-.731])for(const x of [-.411,.411])londonArchitecture.windowAt(back,x,y,0,.43,.796);
    for(let j=0;j<5;j++){
      const x=w*.15+(j-2)*.152;
      if(tea){
        round(p,ivory,x,.518,1.359,.055,.158,.071);
        round(p,0x4b2e23,x,.598,1.359,.053,.012);
        round(p,ivory,x,.443,1.359,.081,.017);
      }else box(p,[wood,iron,brass][j%3],w*.25,.042+j*.066,1.624,.467,.062,.28).rotation.y=.087*j;
    }
    const placard=group(p,-w*.31,.31,1.89);
    placard.rotation.x=-.174;
    box(placard,wood,0,0,0,.571,.639,.069);
    box(placard,iron,0,0,.046,.483,.559,.034);
    for(let j=-2;j<=2;j++)box(placard,ivory,0,j*.083,.069,j%2?.28:.346,.014,.014);
  }
  function detail(id,p){
    if(id==='bigBen')clocktower(p);
    if(id==='bank')bank(p);
    if(id==='tea'||id==='bookshop')shops(p,id);
    if(id==='bakery'){
      for(const s of [-1,1]){
        round(p,wood,s*1.38,.833,2.041,.039,1.666);
        lantern(p,s*1.355,1.54,2.197);
      }
      for(let i=-5;i<=5;i++)box(p,i%2?ivory:0xc08231,i*.29,1.657,2.082,.29,.184,.044);
      for(let n=0;n<5;n++)for(const dz of [-.116,.047,.193])
        box(p,0xf2ce89,.61+(n-2)*.3,.877,dz+1.75,.147,.037,.053).rotation.y=.39;
      for(const y of [.307,.53])box(p,wood,.61,y,1.75,1.763,.085,.768);
      for(let j=-5;j<=5;j++)box(p,brass,.61+j*.139,.422,2.101,.033,.22,.031);
      box(p,0xffd185,-.87,1.174,1.34,.503,.596,.039);
      box(p,iron,-.87,1.174,1.371,.034,.596,.041);
      stone(p,brass,-.629,.71,1.344,.042);
      const back=group(p,0,0,-1.203);back.rotation.y=Math.PI;
      for(const x of [-.762,.762])londonArchitecture.windowAt(back,x,1.364,0,.81,.993);
    }
  }
  return {bake,detail,bar};
})();
