// Dimensions are in editor world units. Roof rows follow the same curved profile as the gable infill.
const suCraft=(()=>{
  const ink=0x343a40,tileGrey=0x51575a,wood=0x633f30,cedar=0x976340,
    chalk=0xeee4cc,ash=0xb6ac98,amber=0xe5ae4e;
  function rod(p,c,a,b,r=.04){
    const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v);
    v.addScaledVector(d,.5);
    const m=box(p,c,v.x,v.y,v.z,2*r,d.length()+.015,2*r);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
  }
  function plate(p,c,points){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(points.flat(),3));
    geo.setIndex([0,1,2,0,2,3,2,1,0,3,2,0]);
    mesh(p,geo,c,0,0,0);
  }
  function roof(p,w,d,y){
    const n=Math.ceil(w/.194),rise=d*.29;
    for(const s of [-1,1]){
      const at=(i,t)=>[w*(i/n-.5),y+rise*(1-t)**2+.29*Math.abs(2*i/n-1)**5*(.5+t*.76),s*t*d/2];
      for(let i=0;i<=n;i++){
        for(let j=0;j<4;j++){
          const a=j/4,b=(j+1)/4;
          if(i<n)plate(p,ink,[at(i,a),at(i+1,a),at(i+1,b),at(i,b)]);
          rod(p,tileGrey,at(i,a),at(i,b),i===0||i===n?.072:.031);
          if((i===0||i===n)&&j<3){
            const u=at(i,a),v=at(i,b);
            plate(p,chalk,[u,v,[v[0],y-.04,v[2]],[u[0],y-.04,u[2]]]);
          }
        }
        const [x,yEdge,z]=at(i,1);
        round(p,0x64615c,x,yEdge,z+s*.075,.061,.092,.061,7).rotation.x=Math.PI/2;
        if(i<n){
          rod(p,ink,at(i,1),at(i+1,1),.072);
          if(s===1)rod(p,tileGrey,at(i,0),at(i+1,0),.105);
        }
      }
    }
  }
  function lantern(p,x,y,z){
    round(p,0xc53222,x,y,z,.185,.39,.185,10);
    for(const s of [-1,1])round(p,amber,x,y+s*.21,z,.128,.06);
    round(p,0xa82016,x,y-.34,z,.037,.24);
  }
  function screen(p,x,z,w){
    box(p,wood,x,1,z,w,1.88,.08);
    box(p,0xdaac72,x,1.27,z+.05,w-.14,1.13,.05);
    for(let i=-2;i<=2;i++)box(p,wood,x+i*w*.14,1.28,z+.09,.045,1.17,.04);
    for(const y of [.89,1.62])box(p,wood,x,y,z+.09,w,.052,.04);
    box(p,cedar,x,.42,z+.05,w-.18,.36,.06);
  }
  function hall(p,w,d,open=false){
    box(p,ash,0,.13,0,w+.48,.26,d+.55);
    if(!open){
      box(p,chalk,0,1.21,-.19,w,2,d-.38);
      const n=Math.max(3,Math.floor(w/1.1));
      for(let i=0;i<n;i++)screen(p,((i+.5)/n-.5)*w,d/2-.36,w/n-.04);
    }
    for(const s of [-1,1]){
      for(const x of [-w/2,w/2]){
        round(p,wood,x,1.29,s*d/2,.095,2.18);
        round(p,ash,x,.38,s*d/2,.16,.26);
        for(let j=0;j<3;j++)box(p,j%2?wood:cedar,x,2.06+j*.12,s*d/2,.3+j*.18,.12,.32+j*.1);
      }
      box(p,wood,0,2.21,s*d/2,w+.32,.23,.23);
      box(p,wood,s*w/2,2.21,0,.22,.26,d+.41);
      if(!open)lantern(p,s*(w/2-.38),1.83,d/2+.1);
    }
    roof(p,w+1,d+1,2.37);
  }
  function wall(p,w,gate=false){
    const shape=new THREE.Shape();
    shape.moveTo(-w/2,0);shape.lineTo(w/2,0);
    for(let i=0;i<=20;i++){
      const x=w*(.5-i/20),y=2+.23*Math.cos(x*1.7);
      shape.lineTo(x,y);
      if(i)rod(p,ink,[x,y,0],[x+w/20,2+.23*Math.cos((x+w/20)*1.7),0],.115);
    }
    const hole=new THREE.Path(),r=gate?.96:.44;
    hole.absarc(0,1.02,r,0,Math.PI*2,true);
    shape.holes.push(hole);
    mesh(p,new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}),chalk,0,0,-.075);
    mesh(p,new THREE.TorusGeometry(r,.086,5,24),tileGrey,0,1.02,0);
    for(let j=0;j<26;j++){
      const x=w*((j+.5)/26-.5);
      box(p,tileGrey,x,2.117+.23*Math.cos(x*1.7),0,.072,.054,.31);
    }
    if(!gate)for(const s of [-1,1])for(const x of [-.24,0,.24])
      box(p,wood,x,1.02,0,.042,.86,.06).rotation.z=s*.62;
  }
  return {ink,tileGrey,wood,cedar,chalk,ash,amber,rod,plate,roof,hall,wall,lantern};
})();
