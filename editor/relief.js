// Elevation is independent of the surface brush. One step = 1.5 scene units.
const relief=(()=>{
  const defaults={upland:1,tableland:2,headland:3};
  const green=new Set(['firHill','greenRange']);
  const names={alpGrass:'冷翠草甸',alpForest:'山麓针叶林',upland:'缓升台地',tableland:'连片高原',headland:'岩顶高台',firHill:'青翠丘陵',greenRange:'苍绿山脊'};
  const level=i=>i?.altitude??defaults[i?.type]??0;
  const height=i=>1.5*level(i);
  function meadow(p,rng,forest=false){
    round(p,0x64584a,0,-.52,0,3.98,.54,4,6);
    round(p,0x58654a,0,-.205,0,4,.15,4,6);
    round(p,0x669561,0,-.07,0,4,.14,4,6);
    for(let n=0;n<16;n++){
      const a=n*2.4,r=Math.sqrt(rng())*3,x=r*Math.cos(a),z=r*Math.sin(a);
      const tuft=group(p,x,0,z);
      stone(tuft,n%2?0x789f58:0x507e52,0,.013,0,.2+rng()*.16).scale.set(1,.17,.62);
      if(n%3===0)for(let k=-1;k<=1;k++){
        round(tuft,0x99b45b,k*.077,.105,0,.047,.22,0,4).rotation.z=-k*.32;
        if(!k)stone(tuft,n%2?0xffefb5:0xb4a1db,0,.21,0,.07);
      }
    }
    if(forest)for(let n=0;n<5;n++){
      const a=n*2.4+rng()*.5,r=n?1.7+rng()*.75:0;
      tree(p,r*Math.cos(a),r*Math.sin(a),2.6+rng()*2.9,rng);
    }
  }
  // Sample strata in world space so the grain continues around hex corners.
  const rockMaterial=new THREE.MeshStandardMaterial({roughness:.96});
  rockMaterial.customProgramCacheKey=()=> 'relief-rock-v2';
  rockMaterial.onBeforeCompile=shader=>{
    const vary='varying vec3 rockWorld; varying vec3 rockEdge;\n';
    shader.vertexShader=vary+'attribute vec3 rimInfo;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',`#include <begin_vertex>
      rockWorld=(modelMatrix*vec4(position,1.)).xyz;
      rockEdge=rimInfo;`);
    shader.fragmentShader=vary+`
      float strataHash(vec2 q){
        vec3 p=fract(q.xyx*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float strataNoise(vec2 p){
        vec2 i=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(strataHash(i),strataHash(i+vec2(1,0)),f.x),
                   mix(strataHash(i+vec2(0,1)),strataHash(i+1.),f.x),f.y);
      }
      float fissure(float x){
        float w=max(.006,fwidth(x));
        return (1.-smoothstep(.002,.013+w*.59,abs(x)))*min(1.,.026/w);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 rp=rockWorld;
      vec2 uvRock=vec2(dot(rp.xz,vec2(.86,.43)),rp.y);
      vec2 grainUV=rp.xz+rp.y*vec2(.43,-.92);
      float roughRock=strataNoise(grainUV*9.4);
      float grit=strataNoise(grainUV*28.)-.5;
      float joint=strataNoise(rp.xz*1.65+rp.y*vec2(.21,-.12));
      float warp=strataNoise(grainUV*1.31)+.22*roughRock+.047*grit;
      float bed=rp.y+.14*rp.x-.083*rp.z+.25*warp;
      float bedding=strataNoise(vec2(bed*12.7,uvRock.x*.89));
      float chips=strataNoise(vec2(bed*4.2,uvRock.x*2.7));
      float layers=strataNoise(vec2(bed*2.7,uvRock.x*.28));
      float ledge=strataNoise(vec2(bed*1.14,uvRock.x*.16));
      float fracture=joint-.46+.145*(warp-.5)+.058*(chips-.5);
      float dark=max(fissure(fracture)*smoothstep(.19,.62,ledge),
                     fissure(ledge-.55)*smoothstep(.23,.66,joint));
      float lightEdge=fissure(fracture-.052)*.095;
      float value=clamp(.14+.34*layers+.32*joint+.22*warp+.15*grit+.18*(bedding-.5)+.19*(chips-.5)+lightEdge,0.,1.);
      vec3 stoneTint=mix(vec3(.092,.083,.073),vec3(.365,.327,.258),value);
      vec3 planeNormal=normalize(cross(dFdx(rp),dFdy(rp)));
      stoneTint*=1.+.21*planeNormal.y+.068*planeNormal.x;
      stoneTint*=1.-.38*dark-.12*(1.-smoothstep(.18,.26,bedding));
      stoneTint*=.71+.29*smoothstep(0.,1.15,rockEdge.y);
      float mossEdge=.16+.5*joint*joint+.22*roughRock+.06*grit;
      float moss=1.-smoothstep(mossEdge-.07,mossEdge+.085,rockEdge.x);
      moss=max(moss,.63*smoothstep(.72,.93,warp)*smoothstep(.37,.78,joint));
      vec3 turf=mix(vec3(.24,.34,.087),vec3(.075,.118,.039),smoothstep(.0,.32,rockEdge.x));
      diffuseColor.rgb=mix(stoneTint,turf*(.74+.65*roughRock),moss*rockEdge.z);`);
  };
  function cliffs(g,i,bases,routes){
    const y=height(i);
    if(!y)return;
    const bank=new THREE.Group(),debris=new THREE.Group();
    const rng=randomSource(variantFor(i)+137);
    const xyz=[],rim=[],faces=[];
    const soil=i.ground?.type||i.type;
    const grassy=!!shioNature.colors[soil]||Object.hasOwn(names,soil)||Object.hasOwn(pastoralForest.colors,soil)||i.type==='lake'||['grass','meadow','forest','moor','heath','oakwood'].includes(i.type);
    for(let d=0;d<6;d++){
      const next=bases?.get(neighbour(i,d)),drop=y-height(next);
      if(drop<=0)continue;
      const wet=next&&isWater(i.type)&&isWater(next.type);
      const approach=routes?.get(neighbour(i,d)),port=mod6(d+3);
      const clear=approach?.rises?.[port]?approach.widths[port]+.24:0;
      const soft=grassy&&!wet;
      const depth=drop+(next?0:.78),rows=Math.ceil(depth/.235)+(soft?3:0),cols=20;
      const c=Math.cos(d*step),s=Math.sin(d*step);
      const phase=rng()*6.28,tilt=(rng()-.5)*.49;
      for(let j=0;j<=rows;j++)for(let k=0;k<=cols;k++){
        const inner=k>0&&k<cols;
        const z=4*(k+(inner&&j?(rng()-.5)*.55:0))/cols-2;
        // Round the grassy lip outwards without shifting the playable grid.
        const level=j+(j&&j<rows&&inner?(rng()-.5)*.55:0);
        const h=soft&&j<4?[0,.026,.097,.225][j]:
          soft?.225+(depth-.225)*(level-3)/(rows-3):depth*level/rows;
        const u=z+tilt*h+.074*Math.sin(h*3+phase);
        const ridge=Math.min(1,.26+Math.abs(Math.sin(2.54*u+phase+.31*Math.cos(u*3.1))));
        const crack=Math.abs(Math.sin(u*3.86+phase+.16*Math.sin(6*h)));
        const shelf=Math.tanh(7*Math.sin(h*5.2+z*.97+phase+.32*Math.sin(2.6*z)));
        const taper=Math.min(1,(2-Math.abs(z))*1.78,h*3.1);
        const extent=.095+.29*ridge+.17*crack+.092*shelf+.061*(rng()-.5);
        const turf=soft?Math.min(1,(2-Math.abs(z))*1.56)*
          (.36+.12*Math.sin(2.4*z+phase)+.083*Math.sin(5.2*z-phase)):0;
        const lip=turf*Math.min(1,Math.sqrt(h/.16))*Math.max(0,1-h/.89);
        const margin=clear?THREE.MathUtils.smoothstep(Math.abs(z),clear,clear+.48):1;
        const x=width/2+(wet?0:(taper*extent+lip)*margin);
        xyz.push(x*c+z*s,-h,z*c-x*s);
        rim.push(h,depth-h,grassy&&!wet?1:0);
        const n=xyz.length/3-1;
        if(j&&k){
          const a=n-cols-2,b=a+1;
          if(rng()<.5)faces.push(a,b,n-1,n-1,b,n);
          else faces.push(a,b,n,a,n,n-1);
        }
      }
      if(wet)continue;
      const side=group(debris);side.rotation.y=d*step;
      for(let n=0;n<9;n++){
        const size=.08+.51*rng()**2;
        const block=stone(side,n%3?0x827967:0x746e5f,width/2+.38+rng()*.34,-drop+size*.24,(rng()-.5)*3.58,size);
        block.scale.set(.84,.59+rng()*.57,1.32);
        block.rotation.y=rng()*3;
      }
      if(grassy)for(let n=0;n<8;n++){
        const z=(rng()-.5)*3.67;
        if(clear&&Math.abs(z)<clear+.22)continue;
        const tuft=stone(side,n%3?0x627941:0x7d8d4e,width/2+.08,-.061,z,.132+rng()*.23);
        tuft.scale.set(.87,.41,1.19);
      }
    }
    if(!xyz.length)return;
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    geo.setAttribute('rimInfo',new THREE.Float32BufferAttribute(rim,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const rock=new THREE.Mesh(geo,rockMaterial);
    rock.castShadow=rock.receiveShadow=rock.userData.bakedSurface=true;
    bank.add(rock);
    if(debris.children.length){
      batchScenery(debris);debris.children[0].userData.bakedSurface=true;
      bank.add(debris);
    }
    bank.rotation.y=-g.rotation.y;g.add(bank);
  }
  function surface(i,plan){
    const base=plan?.bases.get(hexKey(i));
    if(!base)return 0;
    let y=height(base);
    if(shioTown.profiles[i.type])return y+shioTown.pad(base,i.type,0);
    if(routeItem(i)||railVehicles.has(i.type)||roadVehicles.has(i.type))return y+(routeFor(plan,i)?.lift||0);
    if(!isTile(i)&&!footprints[i.type]&&(alpineTerrain.levels[base.type]||landforms.field(base))){
      const slope=plan.slopeMap?.get(hexKey(i));
      if(slope){
        const origin=centre(i.q,i.r);
        origin.set(origin.x+i.x,40,origin.z+i.z);
        const hit=new THREE.Raycaster(origin,new THREE.Vector3(0,-1,0)).intersectObject(slope,false)[0];
        if(hit)return hit.point.y;
      }
      y+=landforms.field(base)?landforms.sampler(base,plan.bases)(i.x,i.z)[0]:alpineTerrain.sampler(base,plan)(i.x,i.z);
    }
    return y;
  }
  for(const [type,name] of Object.entries(names)){
    terrain.push(type);catalog[type]=name;
    if(green.has(type)){assets.register(type,()=>alpineTerrain.range({type,q:0,r:0}));continue}
    const make=(g,rng)=>meadow(g,rng,type==='alpForest');
    variedPlots.set(type,make);
    assets.register(type,()=>{
      const g=new THREE.Group();
      make(g,randomSource(4));
      if(!defaults[type])return g;
      const cap=new THREE.Group();cap.add(g);cap.position.y=height({type});
      cliffs(cap,{type,q:0,r:0,x:0,z:0});
      return cap;
    });
  }
  return {names,level,height,cliffs,surface};
})();

// The high lake drains east through two drops into the forest basin.
function plateauDistrict(){
  const data=[],rng=randomSource(581);
  for(let r=-6;r<=5;r++)for(let q=-10;q<=10;q++){
    const x=q+r*.5;
    if(Math.abs(x)>8-Math.max(0,Math.abs(r)-3)*.95)continue;
    const west=x<-.7;
    const terrace=west?3:x<1.6?1:0;
    let altitude=terrace,type='alpGrass';
    if(r<=-4){
      type=r===-6||r===-5&&x<2?'snowRange':'greenRange';
      altitude=1;
    }else if(r===-3||Math.abs(x)>6.7){
      type='firHill';
      altitude=r===-3?1:terrace;
    }else if(r===0&&q>=-5&&q<=4){
      type=q<-1||q>1?'lake':'river';
    }else if((r===-1||r===-2)&&((q>=-4&&q<=-1)||(q>=3&&q<=5))){
      type='lake';
    }else if(r===1&&q>=-5&&q<=4){
      type='alpGrass';
    }else{
      if(r>=3)altitude=Math.max(0,terrace-(r-2));
      if(x<-5&&r<0)altitude=4;
      type=rng()<(r>=3?.56:.35)?'alpForest':['alpGrass','upland','tableland','headland'][Math.min(3,altitude)];
    }
    // A straight alpine line crosses the ravine between two rock spurs.
    const railway=r===3&&q>=-8&&q<=4;
    const walk=r===2&&q>=-7&&q<=-4;
    if(railway){
      altitude=q>=-5&&q<=-1?0:4;
      type=altitude===0?(q<-3?'stoneGorge':'greenGorge'):
        q===-8||q===3||q===4?'greenRange':q===-7?'firHill':'alpGrass';
    }else if(walk){
      altitude=4;type='headland';
    }else if(r===4&&q>=-5&&q<=-1){
      altitude=0;type=q===-4||q===-2?'greenGorge':'alpGrass';
    }else if(r===5&&q>=-5&&q<=-2){
      altitude=0;type='alpGrass';
    }else if(r>=4&&x>1&&x<6){
      type=x<3?'ryeSteps':x<4.8?'teaSteps':'riceSteps';
      altitude=0;
    }
    if(q===-3&&r>=1){type='river';altitude=r<=2?3:0}
    if(r===2&&q>=-2&&q<=-1){type='headland';altitude=3}
    if(r===-1&&q===2||r===4&&q===-6)type='alpGrass';
    const base={...tile(q,r,type),altitude};
    if(isWater(type))base.ground={type:r>=3?'greenGorge':'alpGrass',rot:0};
    data.push(base);
    if(railway)data.push(makePath(q,r,'rail'));
    else if(walk)data.push(makePath(q,r,'ledge','straight'));
    else if(r===1&&q>=-5&&q<=4){
      data.push(makePath(q,r,'stone'));
      if(q===-4||q===3)data.push({...tile(q,r,'bench',3),z:-2.1});
    }else if(type==='firHill'||type==='alpGrass'&&rng()<.28&&!(r===-1&&q===2||r===4&&q===-6)){
      for(let k=0;k<(type==='firHill'?2:1);k++){
        const a=k*3+rng()*.65;
        data.push({...tile(q,r,'pine'),x:Math.cos(a)*1.61,z:Math.sin(a)*1.61});
      }
    }
  }
  // Replace the planting as well as the ground when repurposing existing cells.
  function reshape(q,r,type,altitude){
    const base=data.find(t=>isTile(t)&&t.q===q&&t.r===r);
    if(!base){data.push({...tile(q,r,type),altitude});return}
    Object.assign(base,{type,altitude});
    for(let n=data.length-1;n>=0;n--){
      const t=data[n];
      if(t.q===q&&t.r===r&&t.type==='pine')data.splice(n,1);
    }
  }
  // Descend west of the tunnel. Level landings separate the four grades.
  for(let n=1;n<=9;n++){
    const q=-8-n,altitude=4-Math.floor(n/2);
    reshape(q,3,'pfMeadow',altitude);
    data.push(makePath(q,3,'rail'));
    for(const r of [2,4,5,1]){
      const x=q+(r<3?1:0);
      if(data.some(t=>isTile(t)&&t.q===x&&t.r===r))continue;
      const ridge=r<3;
      const type=r===1?'firHill':r===2?(n===5?'pfLarches':'pfSpruces'):
        r===4?'pfFlowers':n===6||n===8?'pfMeadow':n===3?'pfBeeches':'pfLarches';
      data.push({...tile(x,r,type),altitude:Math.max(0,altitude+(ridge?1:-1))});
      if(r===1&&n%3!==2)data.push({...tile(x,r,n%4?'pfSpruce':'pfLarch'),x:rng()*2.4-1.2,z:rng()*2-1});
    }
  }
  data.push(tile(-11,4,'pfLookout'),tile(-14,4,'pfFarm'),tile(-16,4,'pfHorse'));
  // East path meets the station's rear steps on the upper landing.
  for(const [q,r,h] of [[6,2,4],[6,1,3],[5,1,2],[4,1,1]]){
    reshape(q,r,'pfMeadow',h);
    if(q!==4)data.push(makePath(q,r,'dirt'));
  }
  for(const [q,r,h,type] of [[5,2,4,'pfSign'],[6,0,2,'pfShrine']]){
    reshape(q,r,'pfFlowers',h);
    data.push(tile(q,r,type));
  }
  reshape(5,3,'alpGrass',4);
  data.push(tile(5,3,'summitTerminus'));
  data.push(tile(-3,-1,'rowboat',1),tile(3,0,'rowboat',4),
    tile(2,-1,'apiary',2),tile(-6,4,'camp'),
    tile(-2,3,'engine'),tile(-3,3,'passengerCoach'));
  return data;
}
