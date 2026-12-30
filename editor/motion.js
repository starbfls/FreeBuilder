// The six half planes of the pointy hex, inset by the animal's swept radius.
// Only the render clone moves. Saves always contain the original placement.
function bindWildlife(root,i,phase,add,network){
  const radius={snowDeer:2.55,snowHares:1.69,beachTurtle:1.65,arcticFox:1.78,snowOwl:.78,redFox:1.71,sheep:1.41,pineDucks:1.75,swans:2.24,suKoi:1.89,mountedKnight:1.92,crows:1.98}[i.type];
  if(!radius)return;
  const centrePoint=centre(i.q,i.r),limit=width/2-radius;
  const start=root.rotation.y;
  const aquatic=i.type==='pineDucks'||i.type==='swans'||i.type==='suKoi';
  const base=network.bases.get(hexKey(i));
  const depth=aquatic&&isWater(base.type)?hydro.surface(base,network).depth:null;
  function fit(x,z){
    const support=Math.max(Math.abs(x),.5*Math.abs(x)+Math.sqrt(3)*.5*Math.abs(z));
    const k=limit/Math.max(limit,support);
    return [x*k,z*k];
  }
  const [x,z]=fit(i.x,i.z);
  const reach=depth?Math.min(.46,Math.max(0,depth(x,z)-.58)):0;
  const hoof=root.getObjectByProperty('name','sheepLeg');
  const yaw=hoof?start+hoof.rotation.y:0;
  function move(t){
    const a=phase+t*(i.type==='suKoi'?.61:.32);
    const stride=hoof ? .29*Math.tanh(3*Math.sin(t*.48+phase)):0;
    const [u,v]=fit(x+reach*Math.sin(a)+stride*Math.cos(yaw),z+reach*.67*Math.sin(2*a)-stride*Math.sin(yaw));
    root.position.x=centrePoint.x+u;root.position.z=centrePoint.z+v;
    if(alpineTerrain.levels[base.type])root.position.y=relief.surface({...i,x:u,z:v},network);
    if(aquatic)root.rotation.y=start+.21*Math.sin(a);
  }
  move(0);add(move);
}
// Bind animations to rendered clones, never to the catalogue or saved coordinates.
const sceneryMotion=(()=>{
  const clock={value:0},materials=new Map(),templates=new Map();
  const woods=new Set(['alpForest','rimeWood','ancientFir','pineClearing','winterFir','birches','rowanWood','deadGrove','lostTree','forest','park','palms','jungle','oakwood','deadwood','elderOak',
    'oldMaple','oldOsmanthus','suBamboo','goldGrove','mapleGrove','silkGrove','bananaGrove','osmanthusGrove']);
  const boats=new Set(['veTaxi','smLongtail','smKratong','smFerry','smCanoe','smBarge','smFruit','veGondola','veRoyal','veVaporetto','veFruit','veFisher','veSail','pineBuoy','pineCanoe','egBarge','egReedBoat','egCroc','egLotus','siFerry','siSkiff','siSail','barge','tug','rowboat','wupeng','steamer','schooner','dinghy']);
  const stacks={gasWorks:[4.73,8.1,-.92],tug:[-1.16,2.56,0],hunterCabin:[-1.34,5.46,-1.11],toyLodge:[width/2-1.34,7.36,-1.11],heating:[5.51,9.74,0],keeper:[-1.51,3.98,-.65],logHome:[-1.51,3.98,-.65],office:[1.08,3.94,-.42],engine:[1.45,3.15,0],steamer:[-.49,1.48,0],
    smithy:[1.36,4.52,-.86],crofter:[1.36,4.52,-.86]};
  function shaderMaterial(base,mode){
    const key=mode+base.uuid;
    if(materials.has(key))return materials.get(key);
    const mat=base.clone();
    mat.userData.instanceWind=mode==='wind'||mode==='reeds'||mode==='shioWind';
    mat.customProgramCacheKey=()=>mode;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.sceneTime=clock;
      const sea=mode==='sea';
      const header='uniform float sceneTime;\n';
      shader.vertexShader=header+(sea?'attribute float shoreDistance; varying vec3 oceanPos;\n':'')+
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n'+(sea?
          'oceanPos=vec3(position.x,position.z,shoreDistance);':
          `mat4 windMatrix=modelMatrix;
           #ifdef USE_INSTANCING
             windMatrix=modelMatrix*instanceMatrix;
           #endif
           vec3 wp=(windMatrix*vec4(transformed,1.)).xyz;
           float gust=sin(sceneTime*1.35+wp.x*.44+wp.z*.24)+.36*sin(sceneTime*2.7+wp.z*.75);
           float sway=gust*${mode==='shioWind'?'smoothstep(.28,3.8,position.y)*.154':mode==='reeds'?'smoothstep(.05,1.35,wp.y)*.112':'smoothstep(.22,4.7,wp.y)*.095'};
           transformed+=inverse(mat3(windMatrix))*vec3(sway,0.,sway*.46);`));
      if(sea)shader.fragmentShader=header+'varying vec3 oceanPos;\n'+
        shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec2 uvSea=oceanPos.xy;
          float d=oceanPos.z;
          float crest=sin(uvSea.x*2.+uvSea.y*3.-sceneTime*1.5+sin(uvSea.x*1.5));
          float swell=sin(sceneTime*1.14+uvSea.x*.51+uvSea.y*.36);
          float foam=1.-smoothstep(.0,.115,abs(d-.11-.105*swell-.025*crest));
          diffuseColor.rgb*=1.+(.05*swell+.08*crest)*smoothstep(.06,.68,d);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.99,.96),foam*(.44+.13*crest));`);
    };
    materials.set(key,mat);
    return mat;
  }
  // Shared geometry keeps refresh/undo from allocating new GPU buffers.
  function effect(key,parent,build){
    if(!templates.has(key)){
      const g=new THREE.Group();
      build(g);
      templates.set(key,g);
    }
    const copy=templates.get(key).clone();
    copy.traverse(m=>{m.castShadow=false;m.raycast=()=>{}});
    parent.add(copy);
    return copy;
  }
  function bat(g){
    const dark=new THREE.MeshBasicMaterial({color:0x24182c,side:THREE.DoubleSide});
    const wing=new THREE.Shape();
    wing.moveTo(0,.08);
    wing.quadraticCurveTo(.26,.39,.66,.23);
    wing.quadraticCurveTo(.45,.12,.48,-.12);
    wing.quadraticCurveTo(.31,.015,.24,-.22);
    wing.quadraticCurveTo(.13,-.11,0,-.23);
    const geo=new THREE.ShapeGeometry(wing).rotateX(-Math.PI/2);
    for(const s of [-1,1]){
      const m=new THREE.Mesh(geo,dark);
      m.scale.x=s;g.add(m);
    }
    stone(g,0x21172c,0,0,0,.117).scale.set(.79,.8,1.56);
    for(const s of [-1,1])round(g,0x21172c,s*.052,.09,-.103,.042,.14,0,4);
  }
  // Shared point clouds for snowfall and ground-level sand drift.
  function flurries(root,i,dust=false){
    const cloud=effect(dust?'sandDrift':'snowfall',root,g=>{
      const geo=new THREE.BufferGeometry(),points=[],rng=randomSource(63);
      for(let j=0;j<21;j++){
        const a=j*2.4,r=Math.sqrt(rng())*3.23;
        points.push(r*Math.cos(a),rng()*10,r*Math.sin(a));
      }
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      const mat=new THREE.ShaderMaterial({
        defines:dust?{NILE_DUST:1}:{},uniforms:{time:clock},transparent:true,depthWrite:false,
        vertexShader:`
          uniform float time;
          varying float alpha;
          void main(){
            vec3 p=position;
            float seed=modelMatrix[3].x*.58+modelMatrix[3].z*.27;
            #ifdef NILE_DUST
            float u=fract(time*(.31+.07*sin(p.y))+p.y+seed);
            p.x=6.6*u-3.3;
            p.y=.19+.12*p.y+.24*sin(seed+u*5.+p.z);
            alpha=.74*sin(3.14159*u);
            #else
            p.y=mod(p.y+seed-time*(.46+.05*p.x),10.);
            p.x+=.21*sin(time+seed+p.y);
            alpha=.73*smoothstep(0.,1.,p.y)*(1.-smoothstep(8.,10.,p.y));
            #endif
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
            gl_PointSize=clamp(42.*projectionMatrix[1][1],1.2,3.8);
          }`,
        fragmentShader:`
          varying float alpha;
          void main(){
            #ifdef NILE_DUST
            vec3 tint=vec3(1.,.87,.52);
            #else
            vec3 tint=vec3(1.);
            #endif
            gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.2,.5,length(gl_PointCoord-.5))));}`
      });

      g.add(new THREE.Points(geo,mat));
    });
    cloud.name=dust?'sandDrift':'winterFlurries';
    if(dust)cloud.rotation.y=-i.rot*step;
  }
  function special(root,type,phase,add){
    if(type==='apiary'){
      for(let j=0;j<7;j++){
        const bee=effect('honeyBee',root,g=>{
          box(g,0xffbb27,0,0,0,.17,.091,.09);
          box(g,0x352016,0,0,0,.048,.095,.095);
          for(const s of [-1,1])box(g,0xfff8d7,0,.057,s*.064,.09,.019,.108).rotation.x=-s*.45;
        });
        add(t=>{
          const a=phase+j*2.4+t*(1.34+j*.12);
          bee.position.set(1.52*Math.cos(a),1.42+.45*Math.sin(a*2.5+j)+.11*Math.sin(t*9+j),.39+Math.sin(a)*(.72+j*.09));
          bee.rotation.y=-a-1.57;
        });
      }
    }
    if(type==='darkManor'){
      for(let j=0;j<5;j++){
        const b=effect('bat',root,bat);
        b.scale.setScalar(.68+j*.066);
        add(t=>{
          const a=phase+j*1.257+t*(.74+.05*j)+.16*Math.sin(t+j);
          const r=1.84+.53*Math.cos(a*2+j);
          b.position.set(r*Math.cos(a),8.36+j*.21+.37*Math.sin(2*a+j),r*Math.sin(a));
          b.rotation.set(.14,Math.PI-a,.25);
          const flap=.85*Math.sin(t*(13+j)+j)+.17;
          b.children[0].rotation.z=-flap;b.children[1].rotation.z=flap;
        });
      }
    }
    if(type==='lighthouse'){
      const light=effect('light',root,g=>{
        const geo=new THREE.CylinderGeometry(.13,1.18,7.8,24,1,true).rotateZ(Math.PI/2);
        const mat=new THREE.MeshBasicMaterial({color:0xffe399,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide});
        const beam=new THREE.Mesh(geo,mat);
        beam.position.x=4.46;g.add(beam);
        const lens=new THREE.Mesh(new THREE.SphereGeometry(.31,10,8),new THREE.MeshBasicMaterial({color:0xfff9ad}));
        lens.position.x=.85;g.add(lens);
      });
      light.position.y=7.11;
      add(t=>light.rotation.y=phase+t*.54);
    }
    if(type==='alpineSpa'){
      const vapor=effect('springMist',root,g=>{
        const geo=new THREE.IcosahedronGeometry(1,1);
        for(let j=0;j<12;j++)g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({
          color:0xf5ffff,transparent:true,opacity:.115,depthWrite:false})));
      });
      add(t=>vapor.children.forEach((m,j)=>{
        const u=(t*.21+j*.417+phase)%1;
        m.position.set(3.47*Math.sin(j*2.39)+u*.93,.24+u*2.27,1.07*Math.cos(j*2.39));
        const r=.82*Math.sin(Math.PI*u);
        m.scale.set(r*1.49,r*.87,r);
      }));
    }
    if(stacks[type]){
      const smoke=effect('smoke',root,g=>{
        const geo=new THREE.DodecahedronGeometry(1);
        for(let j=0;j<5;j++)g.add(new THREE.Mesh(geo,new THREE.MeshBasicMaterial({
          color:0xd9d3c7,transparent:true,opacity:.39-j*.07,depthWrite:false})));
      });
      smoke.position.set(...stacks[type]);
      smoke.scale.setScalar(type==='steamer'?.56:type==='engine'?1.17:.83);
      add(t=>smoke.children.forEach((m,j)=>{
        const u=(t*.27+phase+j/5)%1;
        m.position.set(u*u*1.42+.084*Math.sin(t*2+j),u*2.23,.16*Math.cos(j+t));
        m.scale.setScalar((.11+u*.36)*Math.sin(u*Math.PI));
        m.material=templates.get('smoke').children[Math.floor(u*5)].material;
      }));
    }
  }
  const shioWind=new Set(['smOrchard','smMangrove','smPark','veWalkPark','veLemon','vePine','veCypress','veGarden','veMarsh','egPalm','egAcacia','egPapyrus','egRush','egFarm','egPalms','siWood','siBamboo','siGrove','siCape','siReeds','siPine','siRedpine',
    'siCedar','siCypress','siCherry','siWillow','siMaple','siGreen','siWisteria','siBambooClump','siGrass','siFern','siHydrangea','siSacred']);
  // One shared mesh per canopy type. Keep petals outside the pickable model.
  function blossomDrift(root,type){
    const grove=type==='siGrove',sacred=type==='siSacred';
    if(grove&&!root.children.some(c=>c.isGroup))return;
    const spray=effect('petals-'+type,root,p=>{
      const pos=[],seeds=[],count=sacred?30:grove?18:10;
      for(let j=0;j<count;j++){
        const a=j*2.4,r=(grove?2.36:sacred?4.3:1.75)*Math.sqrt((j+.5)/count);
        const x=Math.cos(a)*r,z=Math.sin(a)*r;
        const y=(sacred?6.6:3.26)+.55*Math.cos(a);
        for(const [u,v] of [[0,-1],[.75,.4],[0,1],[0,-1],[0,1],[-.75,.4]]){
          pos.push(x,y,z);seeds.push(u,v,j*.618);
        }
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      geo.setAttribute('seed',new THREE.Float32BufferAttribute(seeds,3));
      geo.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,3,0),9);
      const mat=new THREE.ShaderMaterial({
        uniforms:{sceneTime:clock},side:THREE.DoubleSide,
        vertexShader:`attribute vec3 seed;
          uniform float sceneTime;
          void main(){
            float a=seed.z*6.283+modelMatrix[3].x*.19+modelMatrix[3].z*.14;
            float t=sceneTime*(.125+.042*fract(seed.z*7.))+a;
            float f=fract(t),spin=t*15.;
            vec3 p=position;
            p.y*=1.-f;
            p.x+=1.38*f-.47+.43*sin(spin*.56);
            p.z+=.45*cos(spin*.74);
            float size=.106*smoothstep(0.,.11,f)*(1.-smoothstep(.85,1.,f));
            vec2 uv=seed.xy*vec2(.65+.35*sin(spin),1.);
            vec4 mv=modelViewMatrix*vec4(p,1.);
            mv.xy+=size*mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*uv;
            gl_Position=projectionMatrix*mv;
          }`,
        fragmentShader:`void main(){gl_FragColor=vec4(1.,.72,.81,1.);}`
      });
      const m=new THREE.Mesh(geo,mat);m.name='shioPetals';p.add(m);
    });
    if(sacred)spray.position.set(width/2,0,1.47);
  }
  function bind(root,i,n,plan=network){
    const type=i.type,phase=(Math.abs(i.q*73+i.r*29+n*7)%41)*.153;
    const jobs=[],add=fn=>jobs.push(fn);
    const snowTile=Object.hasOwn(frost.colors,type);
    if(snowTile)flurries(root,i);
    const dust=type==='egSand'||type==='egDune';
    if(dust)flurries(root,i,true);
    const breeze=shioWind.has(type);
    const wind=breeze||siamPack.wind.has(type)||['pfSpruces','pfLarches','pfBeeches','pfLarch','pfBeech','pfSpruce','pfAncient'].includes(type)||treeSpecies.has(type)||woods.has(type)||type==='reedBed';
    if(boats.has(type)||type==='lilies'){
      const y=root.position.y;
      add(t=>{
        root.position.y=y+.018+.031*Math.sin(t*1.42+phase);
        root.rotation.z=.017*Math.sin(t*1.21+phase);
        root.rotation.x=.034*Math.sin(t*1.81+phase);
      });
    }
    if(type==='siKoi'){
      const start=root.rotation.y;add(t=>root.rotation.y=start-.49*t-.14*Math.sin(t+phase));
    }
    let part=0;
    root.traverse(m=>{
      // Wind must never replace the cliff shader or move the elevated tile base.
      const sway=wind&&!(breeze&&isTile(i)&&m.parent===root)&&!m.userData.bakedSurface&&!(isTile(i)&&m.parent===root&&root.children.indexOf(m)<3);
      if(m.isMesh&&m.material!==snowSurface.mat&&(sway||m.geometry.attributes.shoreDistance)){
        m.material=shaderMaterial(m.material,breeze?'shioWind':wind?(type==='reedBed'?'reeds':'wind'):'sea');
      }
      const mode=m.userData.motion;
      if(!mode)return;
      const a=phase+part++*1.41,base=m.rotation.clone();
      if(mode==='veCloth'||mode==='veOar')add(t=>m.rotation.x=base.x+.29*Math.sin(1.81*t+a));
      if(mode==='vePeck')add(t=>m.rotation.z=base.z-1.16*Math.max(0,Math.sin(t*2.7+a))**4);
      if(mode==='smTrunk')add(t=>{m.rotation.z=base.z+.32*Math.sin(t*1.52+a);m.rotation.x=base.x-.29*Math.sin(t*1.17+a)});
      if(mode==='smEar')add(t=>m.rotation.y=base.y+Math.sign(m.position.x)*.34*Math.sin(2.56*t+phase));
      if(mode==='graze')add(t=>m.rotation.z=base.z-.61*Math.max(0,Math.sin(.73*t+a))**2);
      if(mode==='glide'){const y=m.position.y;add(t=>m.position.y=y+.104*Math.sin(1.71*t+a))}
      if(mode==='smBird')add(t=>m.rotation.x=base.x+1.41*Math.max(0,Math.sin(.96*t+a))**3);
      if(mode==='smApe')add(t=>m.rotation.z=base.z+.37*Math.sin(t*1.86+a));
      if(mode==='smPlume')add(t=>{const f=.5+.5*Math.sin(t*.72+a);m.scale.x=.22+.78*f;m.rotation.x=base.x-1.12*(1-f)});
      if(mode==='smFlow'){
        const {y,z}=m.position;
        add(t=>{const u=(t*1.22+a)%1;m.position.y=y-5.91*u;m.position.z=z+2.29*u});
      }
      if(mode==='egLever'||mode==='egCamel')add(t=>m.rotation.z=base.z+.26*Math.sin(t*1.41+a));
      if(mode==='siMist'){
        const {x,z}=m.position;
        add(t=>{
          const u=(t*.36+a)%1;
          m.position.set(x+.17*Math.sin(a+u*3),.69+u*1.35,z+.14*u);
          m.scale.setScalar(Math.sin(Math.PI*u)*1.32);
        });
      }
      if(mode==='siTail')add(t=>m.rotation.y=base.y+.37*Math.sin(2.4*t+a));
      if(mode==='siHead')add(t=>{
        m.rotation.y=base.y+.39*Math.sin(t*1.35+a);
        m.rotation.z=base.z-.43*Math.max(0,Math.sin(.83*t+a))**4;
      });
      if(mode==='siFire'){
        const {x,y,z}=m.position;
        add(t=>m.position.set(x+.28*Math.sin(t+a),y+.29*Math.sin(t*1.4+a),z+.25*Math.cos(.82*t+a)));
      }
      if(mode==='pfWheel')add(t=>m.rotation.z=base.z+t*.53);
      if(mode==='pfGraze')add(t=>m.rotation.z=base.z-.81*Math.max(0,Math.sin(.78*t+a)));
      if(mode==='pfRainbow')add((t,h)=>m.visible=pastoralWater.daylight(h));
      if(mode==='pfFlow'){
        const {y,h,z}=m.userData;
        add(t=>{
          const f=(t*1.14+a)%1;
          m.position.y=y-.34-f*(h-.34);m.position.z=z+.406+f*.31;
          m.scale.y=Math.sin(f*Math.PI)*Math.min(1.7,h*.52);
        });
      }
      if(mode==='spray')add(t=>m.scale.y=.39+.21*Math.sin(t*5+a));
      if(mode==='cascade'){
        const target=new THREE.Vector3();
        const track=m.userData.track;
        add(t=>{
          const u=((t*.93+a)%1)*24,k=Math.floor(u);
          const p=track[k],q=track[k+1];
          m.position.fromArray(p).lerp(target.fromArray(q),u-k);
          m.position.x+=.018;m.position.y+=.018;
          m.rotation.z=Math.atan2(q[1]-p[1],q[0]-p[0]);
          m.scale.x=7*Math.sin(u*Math.PI/24);
        });
      }
      if(mode==='roundabout')add(t=>m.rotation.y=base.y+t*.31);
      if(mode==='owlLook')add(t=>m.rotation.y=base.y+1.16*Math.tanh(3*Math.sin(.63*t+a)));
      if(mode==='mineWheel')add(t=>m.rotation.z=base.z-.35*t);
      if(mode==='mill'||mode==='reel')add(t=>m.rotation.z=base.z+t*(mode==='mill'?.39:-.84));
      if(mode==='flag')add(t=>m.rotation.y=base.y+.24*Math.sin(t*2.43+a)+.09*Math.sin(t*4.2+a));
      if(mode==='silk'||mode==='banner')add(t=>m.rotation.x=base.x+.093*Math.sin(t*1.94+a));
      if(mode==='hoof')add(t=>{
        const weight=1-Math.tanh(3*Math.sin(t*.48+phase))**2;
        m.rotation.z=base.z+m.userData.stride*.48*Math.sin(t*7.7+phase)*weight;
      });
      if(mode==='graze')add(t=>{
        const grazing=THREE.MathUtils.smoothstep(Math.sin(t*.79+a),-.55,.29);
        m.rotation.z=.06-grazing*(1.18+.055*Math.sin(t*5));
        m.rotation.y=base.y+.19*Math.sin(t*.96+a);
      });
      if(mode==='horseHead')add(t=>m.rotation.z=base.z-.14*Math.max(0,Math.sin(t*1.21+a)));
      if(mode==='tail')add(t=>m.rotation.x=base.x+.51*Math.sin(t*4+a)*Math.max(0,Math.sin(t*1.14+a)));
      if(mode==='swan'||mode==='fish'||mode==='crow'){
        const origin=m.position.clone(),fish=mode==='fish',crow=mode==='crow';
        add(t=>{
          const u=t*(fish?3.7:1.72)+a;
          m.position.y=origin.y+(crow?.21:fish?.019:.031)*Math.sin(u);
          m.rotation.y=base.y+(fish?.31:.12)*Math.sin(u);
          m.rotation.z=base.z+(fish?.036:.087)*Math.sin(u*.73);
          if(crow)m.position.x=origin.x+.26*Math.cos(u);
        });
      }
      if(mode==='flame')add(t=>m.scale.y=.98+.16*Math.sin(t*9+a)+.09*Math.cos(t*14+a));
      if(mode==='minute'||mode==='hour')add((t,h)=>m.rotation.z=-Math.PI*2*h/(mode==='minute'?1:12));
    });
    if(['siCherry','siWillow','siSacred','siGrove'].includes(type))blossomDrift(root,type);
    bindWildlife(root,i,phase,add,plan);
    special(root,type,phase,add);
    return {jobs,shader:dust||wind||snowTile||type==='sea'};
  }
  function tick(t){
    clock.value=t;
    pastoralWater.fallsTime.value=t;
    const now=new Date(),h=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;
    return h;
  }
  return {bind,tick};
})();
