// Canopies use individual tapered boughs, merged once per seeded variant.
const pastoralForest=(()=>{
  function bakeLocal(p){
    const matrix=p.matrixAutoUpdate;p.matrixAutoUpdate=false;p.matrix.identity();
    batchScenery(p);p.matrixAutoUpdate=matrix;p.updateMatrix();
  }
  const bark=0x66442d;
  function log(p,x,y,z,len,r=.22){
    round(p,bark,x,y,z,r,len,r*.96,10).rotation.x=Math.PI/2;
    for(const s of [-1,1]){
      const end=z+s*len*.502;
      round(p,0xe6b66e,x,y,end,r*.86,.019,r*.86,10).rotation.x=Math.PI/2;
      round(p,0xb57740,x,y,end+s*.014,r*.38,.015,r*.38,8).rotation.x=Math.PI/2;
    }
  }
  function pile(g){
    for(let j=0;j<3;j++)for(let n=0;n<4-j;n++)log(g,(n-(3-j)/2)*.48,.24+j*.412,.056*Math.sin(n+j),2.32);
    for(const z of [-.72,.72])for(const x of [-1,1])box(g,bark,x,.41,z,.12,.87,.13);
  }
  function conifer(p,rng,larch){
    const tones=larch?[0x937021,0xc38b20,0xe8a933,0xffcb50]:[0x183f33,0x235340,0x336347,0x588055];
    const h=larch?5.8:6.25;
    round(p,bark,0,h*.48,0,.159,h*.96,.029,7);
    const pts=[],colors=[];
    for(let k=0;k<8;k++){
      const count=larch?5:7;
      for(let j=0;j<count;j++){
        const a=j*6.283/count+k*2.39+rng()*.39,y=h*(.22+.1*k)+rng()*.23;
        const len=(1.68-.164*k)*(.74+rng()*.38),w=len*(larch?.21:.35);
        const fall=len*(larch?.08:.36);
        const pt=(t,off,dy)=>[Math.cos(a)*len*t-Math.sin(a)*off,y-fall*t+dy,Math.sin(a)*len*t+Math.cos(a)*off];
        const triangle=(a,b,c,n)=>{
          const color=new THREE.Color(tones[n]).toArray();
          pts.push(...a,...b,...c);colors.push(...color,...color,...color);
        };
        if(larch||k<2)link(p,bark,pt(0,0,0),pt(.89,0,-.05),.044);
        for(const s of [-1,1])for(let n=0;n<5;n++){
          const t=n*.19,breadth=w*(1-.64*t)*(.77+rng()*.43);
          const base=pt(t,0,.19*(1-t)),tip=pt(t+.31,s*breadth,-.17-rng()*.13);
          const next=pt(t+.245,0,.19*(.75-t));
          const tone=Math.min(3,Math.floor(k*.27+rng()*1.7));
          triangle(base,tip,next,tone);
          triangle(base,pt(t+.13,s*breadth*.68,-.08),tip,Math.min(3,tone+1));
          if(!larch)triangle(base,pt(t+.18,0,-.28),tip,tone);
        }
      }
    }
    const geo=new THREE.BufferGeometry();
    geo.userData.needleFaces=larch?2:3;
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
    // batchScenery merges solid parts separately, retain needle colours.
    const leaves=new THREE.Mesh(geo,needleMat);leaves.castShadow=leaves.receiveShadow=true;
    leaves.userData.motion='needles';p.add(leaves);
  }
  const needleMat=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true});
  function beech(p,rng){
    const wood=0x91816a;
    round(p,wood,0,1.32,0,.35,2.64,.169);
    for(let j=0;j<8;j++){
      const a=j*2.4,x=Math.cos(a),z=Math.sin(a);
      link(p,wood,[0,.36,0],[x*.65,.05,z*.65],.176);
      const joint=[x*.77,2.51+rng()*.82,z*.77];
      link(p,wood,[0,1.34+j*.12,0],joint,.211);
      for(const s of [-1,1]){
        const end=[x*1.41+s*z*.47,joint[1]+rng()*.81,z*1.41-s*x*.47];
        link(p,wood,joint,end,.115);
        for(let n=0;n<4;n++){
          stone(p,[0x485b25,0x728133,0x8e9c41,0xa9b54b][n],end[0]+rng()*.81-.45,end[1]+n*.22,end[2]+rng()*.76-.38,.69-n*.049).scale.set(1.23,.69,1);
        }
      }
    }
    stone(p,0x8c9d38,0,4.12,0,1.32).scale.y=.69;
  }
  function sapling(p,id,rng){
    p.rotation.y=rng()*6.28;p.rotation.z=(rng()-.5)*.136;
    if(id==='pfBeech')beech(p,rng);else conifer(p,rng,id==='pfLarch');
  }
  function flora(g,rng,bloom){
    for(let j=0;j<5;j++){
      const a=j*2.4;
      const blade=round(g,j%2?0x729344:0x9ca747,Math.sin(a)*.09,.138,Math.cos(a)*.09,.055,.33,0,4);
      blade.rotation.order='YXZ';blade.rotation.y=a;blade.rotation.x=.64;
      if(bloom&&j<3)stone(g,[0xf3da74,0xfff1d0,0x9e85be][j],.17*Math.sin(a),.31+rng()*.14,.17*Math.cos(a),.078);
    }
  }
  const colors={pfMeadow:0x91aa52,pfSpruces:0x536d39,pfLarches:0x898e3f,pfBeeches:0x71813a,pfClearing:0x7d913f,pfLogging:0x99884e,pfFlowers:0xa2b458,pfPasture:0x93aa4d};
  function plot(g,rng,id){
    round(g,0x604832,0,-.49,0,3.98,.59,4,6);
    round(g,0x74623f,0,-.155,0,4,.119,4,6);
    round(g,colors[id],0,-.05,0,4,.1,4,6);
    const species={pfSpruces:'pfSpruce',pfLarches:'pfLarch',pfBeeches:'pfBeech',pfLogging:'pfSpruce'}[id];
    const angle=rng()*6;
    if(species){
      const count=id==='pfLogging'?2:id==='pfBeeches'?3:4+Math.floor(rng()*2);
      for(let n=0;n<count;n++){
        const a=angle+n*6.28/count,r=1.46+rng()*.81;
        const t=group(g,Math.cos(a)*r,0,Math.sin(a)*r);
        t.scale.setScalar((id==='pfLogging'?.27:.64)+rng()*.36);sapling(t,species,rng);bakeLocal(t);
      }
    }
    // Batch small undergrowth into sectors to keep corridor clipping local.
    const patches=Array.from({length:6},(_,n)=>group(g,1.96*Math.cos(n*step),0,1.96*Math.sin(n*step)));
    for(let j=0;j<(id==='pfFlowers'?47:17);j++){
      const a=angle+j*2.4,r=Math.sqrt(rng())*3.23;
      const patch=patches[mod6(Math.round(a/step))];
      const tuft=group(patch,Math.cos(a)*r-patch.position.x,0,Math.sin(a)*r-patch.position.z);
      if(j%4===0)stone(tuft,species?0x535f32:0x809342,0,.021,0,.34).scale.set(1,.27,.68);
      else flora(tuft,rng,id==='pfFlowers'||j%5===1);
      if(id==='pfLogging'&&j%3===0){
        round(tuft,bark,0,.21,0,.31,.42,.26);
        round(tuft,0xdfb67b,0,.43,0,.222,.026);
      }
    }
    for(const patch of patches)bakeLocal(patch);
    if(id==='pfLogging'||id==='pfClearing'||id==='pfSpruces'){
      const dead=group(g,0,0,.61);dead.rotation.y=angle;
      log(dead,0,.18,0,2.72,.19);bakeLocal(dead);
    }
  }
  function fence(g,len=3.9){
    for(const x of [-len/2,0,len/2])box(g,bark,x,.51,0,.13,1.02,.133);
    for(const y of [.35,.76])box(g,0xaa7943,0,y,0,len+.11,.12,.095);
  }
  function perimeter(g,i,bases,route){
    for(let d=0;d<6;d++){
      if(route?.ports.includes(d)||bases.get(neighbour(i,d))?.type==='pfPasture')continue;
      const row=group(g);row.rotation.y=d*step;
      const panel=group(row,3.38,0,0);panel.rotation.y=Math.PI/2;
      fence(panel);
    }
  }
  return {plot,colors,sapling,flora,log,pile,fence,perimeter};
})();
