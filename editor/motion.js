// The six half planes of the pointy hex, inset by the animal's swept radius.
// Only the render clone moves. Saves always contain the original placement.
function bindWildlife(root,i,phase,add){
  const radius={snowDeer:2.55,snowHares:1.69,beachTurtle:1.65,arcticFox:1.78,snowOwl:.78,redFox:1.71,sheep:1.41,swans:2.24,suKoi:1.89,mountedKnight:1.92,crows:1.98}[i.type];
  if(!radius)return;
  const centrePoint=centre(i.q,i.r),limit=width/2-radius;
  const start=root.rotation.y;
  const aquatic=i.type==='swans'||i.type==='suKoi';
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
  const boats=new Set(['barge','tug','rowboat','wupeng','steamer','schooner','dinghy']);
  const stacks={gasWorks:[4.73,8.1,-.92],tug:[-1.16,2.56,0],hunterCabin:[-1.34,5.46,-1.11],toyLodge:[width/2-1.34,7.36,-1.11],heating:[5.51,9.74,0],keeper:[-1.51,3.98,-.65],logHome:[-1.51,3.98,-.65],office:[1.08,3.94,-.42],engine:[1.45,3.15,0],steamer:[-.49,1.48,0],
    smithy:[1.36,4.52,-.86],crofter:[1.36,4.52,-.86]};
  const jobs=[];
  function shaderMaterial(base,mode){
    const key=mode+base.uuid;
    if(materials.has(key))return materials.get(key);
    const mat=base.clone();
    mat.customProgramCacheKey=()=>mode;
    mat.onBeforeCompile=shader=>{
      shader.uniforms.sceneTime=clock;
      const sea=mode==='sea';
      const header='uniform float sceneTime;\n';
      shader.vertexShader=header+(sea?'attribute float shoreDistance; varying vec3 oceanPos;\n':'')+
        shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n'+(sea?
          'oceanPos=vec3(position.x,position.z,shoreDistance);':
          `vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
           float gust=sin(sceneTime*1.35+wp.x*.44+wp.z*.24)+.36*sin(sceneTime*2.7+wp.z*.75);
           float sway=gust*${mode==='reeds'?'smoothstep(.05,1.35,wp.y)*.112':'smoothstep(.22,4.7,wp.y)*.095'};
           transformed+=inverse(mat3(modelMatrix))*vec3(sway,0.,sway*.46);`));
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
  // One shared flake geometry and shader, instanced by the existing tile clones.
  function flurries(root,i){
    const cloud=effect('snowfall',root,g=>{
      const geo=new THREE.BufferGeometry(),points=[],rng=randomSource(63);
      for(let j=0;j<21;j++){
        const a=j*2.4,r=Math.sqrt(rng())*3.23;
        points.push(r*Math.cos(a),rng()*10,r*Math.sin(a));
      }
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      const mat=new THREE.ShaderMaterial({
        uniforms:{time:clock},transparent:true,depthWrite:false,
        vertexShader:`
          uniform float time;
          varying float alpha;
          void main(){
            vec3 p=position;
            float seed=modelMatrix[3].x*.58+modelMatrix[3].z*.27;
            p.y=mod(p.y+seed-time*(.46+.05*p.x),10.);
            p.x+=.21*sin(time+seed+p.y);
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
            gl_PointSize=clamp(42.*projectionMatrix[1][1],1.2,3.8);
            alpha=.73*smoothstep(0.,1.,p.y)*(1.-smoothstep(8.,10.,p.y));
          }`,
        fragmentShader:`
          varying float alpha;
          void main(){gl_FragColor=vec4(1.,1.,1.,alpha*(1.-smoothstep(.2,.5,length(gl_PointCoord-.5))));}`
      });
      g.add(new THREE.Points(geo,mat));
    });
    cloud.name='winterFlurries';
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
  function bind(root,i,n){
    const type=i.type,phase=(Math.abs(i.q*73+i.r*29+n*7)%41)*.153;
    const add=fn=>jobs.push({fn,n});
    const snowTile=Object.hasOwn(frost.colors,type);
    if(snowTile)flurries(root,i);
    const wind=['pfSpruces','pfLarches','pfBeeches','pfLarch','pfBeech','pfSpruce','pfAncient'].includes(type)||treeSpecies.has(type)||woods.has(type)||type==='reedBed';
    if(boats.has(type)||type==='lilies'){
      const y=root.position.y;
      add(t=>{
        root.position.y=y+.018+.031*Math.sin(t*1.42+phase);
        root.rotation.z=.017*Math.sin(t*1.21+phase);
        root.rotation.x=.034*Math.sin(t*1.81+phase);
      });
    }
    let part=0;
    root.traverse(m=>{
      if(m.isMesh&&m.material!==snowSurface.mat&&(wind||m.geometry.attributes.shoreDistance)){
        m.material=shaderMaterial(m.material,wind?(type==='reedBed'?'reeds':'wind'):'sea');
      }
      const mode=m.userData.motion;
      if(!mode)return;
      const a=phase+part++*1.41,base=m.rotation.clone();
      if(mode==='pfWheel')add(t=>m.rotation.z=base.z+t*.53);
      if(mode==='pfGraze')add(t=>m.rotation.z=base.z-.81*Math.max(0,Math.sin(.78*t+a)));
      if(mode==='pfRainbow')add((t,h)=>m.visible=pastoralWater.daylight(h));
      if(mode==='pfMist'){
        const x=m.position.x;
        add(t=>{const f=(t*.42+a)%1;m.position.y=.32+f*2.35;m.position.x=x+.34*Math.sin(t+a);m.scale.setScalar(Math.sin(Math.PI*f))});
      }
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
    bindWildlife(root,i,phase,add);
    special(root,type,phase,add);
    return wind||snowTile||type==='sea';
  }
  function reset(){jobs.length=0}
  function sync(){
    jobs.length=0;
    let shader=false;
    items.forEach((i,n)=>{if(bind(world.children[n],i,n))shader=true});
    return shader||jobs.length>0;
  }
  function tick(t){
    clock.value=t;
    const now=new Date(),h=now.getHours()+now.getMinutes()/60+now.getSeconds()/3600;
    for(const {fn,n} of jobs)if(n!==selected)fn(t,h);
  }
  return {sync,tick,reset};
})();
