const suNature=(()=>{
  const {rod}=suCraft;
  const palettes={
    suOsmanthus:[0x365735,0x4c7137,0x678442],
    suMaple:[0x942d25,0xc43e26,0xde6331],suGinkgo:[0xbf8325,0xe6ac31,0xf8cf52],
    suMulberry:[0x525e34,0x74853b,0x97a04f],suPine:[0x274938,0x365a40,0x587543]
  };
  // Build folded leaf sprays in three shared buffers per tree.
  function tree(p,id,rng){
    const tall=id==='suGinkgo',pine=id==='suPine',maple=id==='suMaple';
    const bark=pine?0x503825:0x60422d,leaves=[[],[],[]];
    function limb(a,b,r,t){
      const v=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(v);
      v.addScaledVector(d,.5);
      const m=round(p,bark,v.x,v.y,v.z,r,d.length()+t*.69,t,6);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
    }
    const bend=pine?.71:.32;
    const trunk=[[0,0,0],[-bend,.86,.1],[.06,1.55,0],[-bend*.34,2.26,.14],[.24,tall?3.55:2.99,0]];
    for(let i=0;i<4;i++)limb(trunk[i],trunk[i+1],.278-i*.054,.216-i*.054);
    for(let i=0;i<5;i++)limb([0,.36,0],[.59*Math.cos(i*2.4),.03,.59*Math.sin(i*2.4)],.144,.034);
    for(let i=0;i<13;i++){
      const t=i/13,a=i*2.4+rng()*.57,r=(1-t*.63)*(pine?2.16:tall?1.44:1.88);
      const x=r*Math.cos(a),z=r*Math.sin(a),y=1.94+t*(tall?2.78:1.67)+rng()*.23;
      const elbow=[x*.59,y-.52,z*.62];
      limb(trunk[i<4?1:i<8?2:3],elbow,.101,.063);
      for(let j=0;j<3;j++){
        const angle=a+j*1.65;
        const u=x+.46*Math.cos(angle),v=z+.46*Math.sin(angle),h=y+rng()*(pine?.19:.51);
        limb(elbow,[u,h,v],.052,.017);
        const c=(i+j)%3;
        if(id==='suOsmanthus')for(let n=0;n<5;n++){
          const a=1.257*n+i;
          stone(p,n%2?0xffbe38:0xffdf7a,u+.49*Math.cos(a),h+.21,v+.43*Math.sin(a),.089);
        }
        stone(p,palettes[id][c],u,h,v,.34+rng()*.19).scale.set(1.22,pine?.36:.68,1);
        for(let k=0;k<16;k++){
          const b=k*2.4+rng(),dx=Math.cos(b),dz=Math.sin(b);
          const radius=.56*Math.sqrt(rng()),base=h+(1-radius)*.43-(pine?.13:0)+rng()*.14;
          const cx=u+radius*dx,cz=v+radius*dz;
          const w=pine?.063:maple?.114:.14,l=.19+rng()*.16;
          const start=[cx-dx*.09,base,cz-dz*.09],tip=[cx+dx*l,base-.12,cz+dz*l];
          const left=[cx-dz*w,base+.073,cz+dx*w],right=[cx+dz*w,base+.063,cz-dx*w];
          const out=leaves[rng()<.47?c:k%3];
          out.push(...start,...left,...tip,...start,...tip,...right);
        }
      }
    }
    leaves.forEach((xyz,i)=>{
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      geo.computeVertexNormals();
      mesh(p,geo,palettes[id][i],0,0,0);
    });
  }
  // Fold each lanceolate blade along its midrib. Upright stands have
  // longer internodes and a high crown, garden clumps fan out closer to ground.
  function bamboo(p,rng,upright=false){
    const tones=upright?[0x395b32,0x597c38,0x739741,0x99ac54]:[0x235b43,0x397d50,0x62a052,0x8cbb67];
    const leaves=tones.map(()=>[]);
    for(let i=0;i<(upright?5:7);i++){
      const a=i*2.4,r=Math.sqrt(rng())*(upright?.7:.84);
      const g=group(p,r*Math.cos(a),0,r*Math.sin(a));
      g.rotation.y=-a;g.rotation.z=-(.025+rng()*(upright?.11:.26));
      const h=upright?4.14+rng()*1.64:2.22+rng()*2.57;
      const radius=upright?.087:.059,n=upright?10:8;
      round(g,tones[i%2],0,h*.5,0,radius,h,radius*.46,7);
      g.updateMatrix();
      for(let j=1;j<=n;j++){
        const y=h*j/n,w=radius*(1-.54*j/n);
        round(g,upright?0xa4ad66:0x9eb872,0,y,0,w*1.27,.039,w*1.19,7);
        if(j<n*.5)continue;
        const angle=j*2.4+i,L=(.61+rng()*.49)*(1.36-j/n*.68);
        const point=(u,v,z)=>[u*Math.cos(angle)-z*Math.sin(angle),y+v,u*Math.sin(angle)+z*Math.cos(angle)];
        rod(g,tones[0],point(0,0,0),point(L,.38,0),.017);
        for(let k=0;k<8;k++){
          const f=.28+k*.094,side=k%2?1:-1;
          const len=.38+rng()*.35,spread=side*(.23+rng()*.28),sag=.18+rng()*.26;
          const blade=(t,b=0)=>{
            const pos=point(f*L+t*len,.38*f+.13*Math.sin(Math.PI*t)-sag*t-Math.abs(b)*.032,t*spread+.074*b);
            return new THREE.Vector3(...pos).applyMatrix4(g.matrix).toArray();
          };
          const base=blade(0),tip=blade(1),mid=blade(.43),left=blade(.43,-1),right=blade(.43,1);
          const out=leaves[(i+j+k)%4];
          for(const [a,b,c] of [[base,mid,left],[left,mid,tip],[base,right,mid],[right,tip,mid]])
            out.push(...a,...b,...c,...c,...b,...a);
        }
      }
    }
    leaves.forEach((v,j)=>{
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));
      geo.computeVertexNormals();mesh(p,geo,tones[j],0,0,0);
    });
  }
  function rock(p){
    for(let i=0;i<3;i++){
      const g=group(p,(i-1)*.62,i*.86,0);
      g.rotation.set(.25,i*.67,i%2?-.69:.43);
      mesh(g,new THREE.TorusGeometry(.59,.27,5,8),i%2?0x89887d:0xaaa99d,0,.73,0);
      stone(g,0x88877b,.46,.24,0,.46);
    }
    for(let i=-1;i<=1;i++)stone(p,0x6b7947,i*.59,.15,.21,.49).scale.y=.53;
  }
  const stands={bananaGrove:'banana',osmanthusGrove:'suOsmanthus',suBamboo:'bamboo',mapleGrove:'suMaple',goldGrove:'suGinkgo',silkGrove:'suMulberry'};
  function terrainModel(p,id,rng){
    round(p,0x645747,0,-.59,0,3.85,.4,4,6);
    round(p,0x917456,0,-.3,0,4,.2,4,6);
    round(p,id==='suPaving'?0xbfb5a1:['suMoss','bananaGrove','osmanthusGrove'].includes(id)?0x899257:0xc2b375,0,-.1,0,4,.2,4,6);
    if(id==='suPaving'){
      for(let j=-5;j<=5;j++){
        const z=j*.62,w=Math.min(width,2*(4-Math.abs(z)-.31)*Math.sqrt(3));
        const count=Math.ceil(w/1.53)+Math.abs(j%2);
        for(let i=0;i<count;i++)box(p,i%3?0xcfc5ae:0xc9bea8,((i+.5)/count-.5)*w,.012,z,w/count-.023,.025,.594);
      }
    }
    for(let i=0;i<24;i++){
      const a=i*2.4,r=3.25*Math.sqrt(rng());
      box(p,id==='suMoss'?0x707b45:i%3?0xde9d34:0xb6502d,r*Math.cos(a),.037,r*Math.sin(a),.14,.017,.087).rotation.y=a;
    }
    if(!stands[id])return;
    for(let i=0;i<4;i++){
      const a=i*1.57+rng()*.53,r=1.43+rng()*.81;
      const g=new THREE.Group();
      if(id==='bananaGrove')suGardens.banana(g,rng);
      else if(id==='suBamboo')bamboo(g,rng);
      else tree(g,stands[id],rng);
      briarStone.batch(g);
      g.position.set(r*Math.cos(a),0,r*Math.sin(a));g.scale.setScalar(.54+rng()*.55);p.add(g);
    }
  }
  return {tree,bamboo,rock,terrainModel};
})();
