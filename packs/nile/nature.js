const nileNature=(()=>{
  const {beam,wood,ochre,rock,sand,lime}=nileCraft;
  const colors={egSand:0xe9bc77,egDune:0xf2c57c,egGravel:0xcc965c,egMesa:0xca8b54,egSalt:0xedd7aa,
    egBank:0xa7a653,egPalms:0x929744,egRush:0x98a762,egFarm:0xb8a34c,egPlaza:0xd9b57e};
  function palm(g,rng){
    const h=3.45+rng()*1.94;
    const trunk=t=>[.36*t*t,h*t,0];
    for(let i=0;i<16;i++){
      const t=(i+.5)/16,r=.154+.046*Math.cos(t*6.28);
      round(g,i%2?wood:0x986039,...trunk(t),r,h/16+.032,r+.028,8).rotation.z=-.72*t/h;
    }
    const crown=group(g,...trunk(1)),spray=foliageSpray(crown);
    for(let j=0;j<14;j++){
      const a=2.4*j,l=1.35+.81*Math.sin(j*.165),rise=1.41-j*.185;
      const at=t=>[l*t*Math.cos(a),rise*t+2.18*t*(1-t),l*t*Math.sin(a)];
      const tones=[0x395e39,0x537737,0x799040,0x9dab48];
      for(let k=0;k<6;k++)beam(crown,0x9c9949,at(k/6),at((k+1)/6),.065-.006*k);
      for(let k=1;k<=10;k++){
        const t=k/11,w=.26+.33*Math.sin(t*3.14);
        for(const s of [-1,1])spray.blade(tones[(j<5?2:j<10?1:0)+k%2],
          ...at(t),a+s*(1.22-.68*t),w,.14-.47*t+.1*Math.sin(j),.082,.065);
      }
    }
    spray.finish();
    for(let j=0;j<4;j++){
      const bunch=group(crown);bunch.rotation.y=j*1.57;
      beam(bunch,0xb28b32,[0,0,0],[.35,-.32,0],.052);
      for(let k=0;k<12;k++){
        const r=.135-.006*k;
        const fruit=mesh(bunch,new THREE.IcosahedronGeometry(.088),[0xcf7524,0x9f421f,0xe29b2f][k%3],
          .35+r*Math.cos(k*2.4),-.27-k*.037,r*Math.sin(k*2.4));
        fruit.scale.y=1.47;
      }
    }
  }
  function rush(g,rng){
    const spray=foliageSpray(g);
    for(let j=0;j<12;j++){
      const a=j*2.4,h=.52+rng()*.91,r=.39+.19*Math.sin(j*4);
      const x=r*Math.cos(a),z=r*Math.sin(a);
      beam(g,0x597335,[x*.26,0,z*.26],[x,h,z],.033);
      spray.blade(0x77943e,0,.01,0,a,.74,h*.42,.072,.16);
      for(let k=0;k<12;k++){
        const len=.12+.15*(k%4)/3;
        spray.blade([0x789036,0xabb440,0xd3c753][k%3],x,h,z,k*2.4+a,len,.29-len,.027,.079);
      }
    }
    spray.finish();
  }
  function lotus(g){
    for(let j=0;j<11;j++){
      const r=.66*Math.sqrt(j),a=2.4*j,p=group(g,r*Math.cos(a),.059+.004*j,r*Math.sin(a));
      p.rotation.y=a;
      const radius=.37+.13*Math.cos(j*2.1);
      mesh(p,new THREE.CylinderGeometry(radius,radius*.92,.026,16,1,false,.22,5.84),
        [0x466948,0x648741,0x74974d][j%3],0,0,0);
      const spray=foliageSpray(p);
      for(let k=1;k<9;k++)spray.blade(0x92a753,0,.015,0,k*.687-1.57,radius*.87,0,.012);
      if(j%3===0){
        round(p,0xe8a328,0,.09,0,.078,.147,.097,9);
        for(let k=0;k<24;k++){
          const tier=Math.floor(k/8);
          spray.blade([0x5366bb,0x859cf4,0xc0d5ff][tier],0,.036,0,k*2.4,.36-.091*tier,.12+.084*tier,.088,-.024);
        }
      }
      spray.finish();
    }
  }
  function plot(g,rng,id){
    round(g,rock,0,-.59,0,3.85,.4,4,6);
    round(g,ochre,0,-.3,0,4,.2,4,6);
    round(g,colors[id],0,-.1,0,4,.2,4,6);
    if(id==='egDune'){
      const preview=stone(g,colors[id],0,.09,0,2.7);preview.scale.set(1.13,.46,.74);return;
    }
    const p=group(g);
    if(id==='egFarm'){
      for(let j=-4;j<=4;j++){
        const d=6.9-Math.abs(j)*.86;
        box(p,0x936335,j*.64,.034,0,.58,.11,d);
        const crop=foliageSpray(p);
        for(let k=0;k<8;k++){
          const h=.34+rng()*.18,z=d*((k+.5)/8-.5);
          for(let n=0;n<9;n++){
            const x=j*.64+(n%3-1)*.153,v=z+(Math.floor(n/3)-1)*d/24,a=n*2.4+k;
            crop.blade(j%2?0xb69b31:0x92a339,x,.08,v,a,.14,h,.062,.047);
            crop.blade(j%2?0xf6ce64:0xd9c549,x+.14*Math.cos(a),h+.08,v+.14*Math.sin(a),a,.094,.155,.047);
          }
        }
        crop.finish();
      }
    }else if(id==='egPlaza'){
      for(let j=-3;j<=3;j++)for(let k=-2;k<=2;k++)
        if(Math.abs(k)+Math.abs(j)*.6<3.6)box(p,rng()<.5?0xd5ad71:0xe3be84,k*1.17,.003,j*.81,1.15,.016,.79);
    }else for(let j=0;j<13;j++){
      const a=j*2.4,r=Math.sqrt(j)*.81,x=Math.cos(a)*r,z=Math.sin(a)*r;
      if(id==='egPalms'&&[2,5,8].includes(j))palm(group(p,x,0,z),rng);
      else if(id==='egRush'&&j%2)rush(group(p,x,0,z),rng);
      else if(id==='egMesa'&&j<7){
        const h=3.36-.4*j+rng()*.54;
        for(let k=0;k<4;k++)round(p,[rock,0xb77546,ochre,0xda9d62][k],x,h*(k+.5)/4,z,1.25-.125*k,h/4,1.11-.125*k,7);
      }else if(id==='egBank'||id==='egPalms'){
        for(let k=-1;k<=1;k++)round(p,0x75852b,x+k*.09,.18,z,.09,.38,0,4).rotation.z=-.48*k;
      }else stone(p,id==='egSalt'?0xffedcc:rng()<.5?ochre:sand,x,.016,z,(.07+rng()*.15)*(id==='egGravel'?2:1)).scale.y=.39;
    }
    batchScenery(p);
  }
  const axes=directions.map(([q,r])=>[q+r/2,r*6/width]);
  const cache=new assets.Pool('nileDunes',160);
  function dunes(model,i,plan){
    if(i.type!=='egDune')return;
    model.remove(...model.children.slice(3));
    const active=t=>t?.type==='egDune'&&relief.level(i)===relief.level(t)&&!plan.blocked.has(hexKey(t))&&!plan.routes.has(hexKey(t));
    if(!active(i))return;
    const ring=directions.map((_,d)=>plan.bases.get(neighbour(i,d)));
    const bank=shioCoast.field(i,plan.bases);
    const edges=ring.map(active),key=[i.q,i.r,bank?.key,...edges].join(',');
    if(!cache.has(key)){
      const center=centre(i.q,i.r);
      const geo=waterGrid(axes,(x,z)=>{
        let edge=4;
        for(let d=0;d<6;d++)if(!edges[d])edge=Math.min(edge,width/2-x*axes[d][0]-z*axes[d][1]);
        const X=center.x+x,Z=center.z+z;
        const u=.53*X+.31*Z+1.6*Math.sin(.28*Z)+.58*Math.sin(.34*X);
        const ridge=Math.pow(.5+.5*Math.sin(u+.52*Math.cos(u)),1.6);
        const y=THREE.MathUtils.smoothstep(edge,0,1.91)*(.13+ridge*(1.14+.43*Math.cos(.36*Z))+.048*Math.sin(9*u));
        const tint=new THREE.Color(0xe9b264).lerp(new THREE.Color(0xffdf96),.17+.54*ridge+.08*Math.sin(u*11));
        if(edge<1.85)tint.lerp(bank?.sample(x,z)||new THREE.Color(colors.egDune),1-THREE.MathUtils.smoothstep(edge,0,1.85));
        return [.006+y,tint];
      },14);
      const m=new THREE.Mesh(geo,bankMaterial);m.receiveShadow=true;cache.set(key,m);
    }
    const cap=cache.get(key).clone();cap.rotation.y=-i.rot*step;cap.name='nileRidge';model.add(cap);
  }
  return {colors,plot,dunes,palm,rush,lotus};
})();
const shoreSoils={...shioNature.colors,...nileNature.colors};
