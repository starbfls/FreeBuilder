// Local +Z is the facade. Hip roofs have swept corners and a raised ridge.
const shioCraft=(()=>{
  const ink=0x292d34,tile=0x384554,red=0xb73621,wood=0x57362b,white=0xf3e6ca,
    oak=0x9e6241,gilt=0xe6b550,stoneGrey=0x827e73;
  function beam(g,c,a,b,w,d=w){
    const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b);
    const m=box(g,c,...u.clone().lerp(v,.5).toArray(),w,d,u.distanceTo(v));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),v.sub(u).normalize());
    return m;
  }
  function roof(g,y,w,d,h,c=tile,ridge=.48){
    const W=w/2,D=d/2,R=W*ridge;
    for(const s of [-1,1]){
      const e=(x,t)=>[x*(W*(1-t)+R*t),y+h*(t*t*.36+.64*t+.22*x**4*(1-t)),s*D*(1-t)];
      const side=(x,t)=>[s*(W*(1-t)+R*t),e(x,t)[1],x*D*(1-t)];
      for(const point of [e,side]){
        const coords=[];
        for(let j=0;j<12;j++){
          const a=j/6-1,b=(j+1)/6-1;
          for(let k=0;k<3;k++){
            const l=k/3,r=(k+1)/3,A=point(a,l),B=point(b,l),C=point(b,r),F=point(a,r);
            if((point===e)===(s===1))coords.push(...A,...B,...F,...B,...C,...F);
            else coords.push(...A,...F,...B,...B,...F,...C);
          }
          beam(g,ink,point(a,0),point(b,0),.105,.13);
          if(c!==0x9e7945){
            for(let k=0;k<3;k++){
              const u=point(a,k/3),v=point(a,(k+1)/3);
              u[1]+=.019;v[1]+=.019;
              beam(g,c===tile?0x57616b:0x577071,u,v,.041);
            }
            round(g,0x647078,...point(a,0),.062,.105,.062,6).rotation[point===e?'x':'z']=Math.PI/2;
          }
        }
        const geom=new THREE.BufferGeometry();
        geom.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
        geom.computeVertexNormals();mesh(g,geom,c,0,0,0);
      }
      for(const t of [-1,1])beam(g,ink,e(t,0),e(t,1),.115);
    }
    if(R)box(g,ink,0,y+h,0,2*R+.3,.17,.19);
    box(g,wood,0,y-.045,0,w*.84,.14,d*.83);
  }
  function rail(g,w,c=red){
    for(const y of [.23,.5])box(g,c,0,y,0,w,.073,.075);
    const n=Math.ceil(w/.6);
    for(let i=0;i<=n;i++)box(g,c,w*(i/n-.5),.28,0,.082,.56,.082);
  }
  function lantern(g,x,y,z,r=.22){
    const p=group(g,x,y,z);
    round(p,0xd94728,0,0,0,r,r*1.9,r,12);
    for(const s of [-1,1]){
      round(p,red,0,s*r,0,r,.5*r,r*.75,12);
      round(p,ink,0,s*r*1.32,0,r*.68,.24*r);
      for(let j=1;j<=3;j++)round(p,0xa12f1c,0,s*r*j*.25,0,r*1.01,.04*r,r*1.01,12);
    }
    for(let j=-1;j<2;j++)box(p,ink,0,j*r*.47,r,.23*r,.35*r,.05);
  }
  function torii(g,r=1){
    const p=group(g);p.scale.setScalar(r);
    for(const s of [-1,1]){
      const post=group(p,s*1.22,0,0);post.rotation.z=s*.054;
      round(post,red,0,1.53,0,.15,3.14,.127,12);
      round(post,ink,0,.31,0,.177,.65);
      round(post,stoneGrey,0,.06,0,.24,.14);
      round(post,ink,0,2.95,0,.22,.11);
      for(const [dy,col] of [[0,red],[.13,ink]])
        beam(p,col,[s*1.36,3.11+dy,0],[s*2.08,3.24+dy,0],.16,.27);
    }
    box(p,red,0,2.41,0,3.56,.16,.15);
    box(p,red,0,3.1,0,2.77,.2,.26);box(p,ink,0,3.25,0,2.77,.13,.31);
    box(p,gilt,0,2.76,.04,.39,.68,.18);box(p,ink,0,2.76,.08,.32,.6,.14);
  }
  function footing(g,w,d,h){
    const n=Math.ceil(h/.39);
    for(let j=0;j<n;j++){
      const y=(j+.5)*h/n,a=w-.65*y,b=d-.65*y;
      box(g,0x666560,0,y,0,a,h/n,b);
      for(const s of [-1,1])for(const axis of [0,1]){
        const f=group(g,0,y);f.rotation.y=axis*Math.PI/2+(s<0?Math.PI:0);
        const length=axis?b:a,m=Math.ceil(length/.83)+j%2;
        for(let k=0;k<m;k++){
          box(f,[0x948e80,0x787777,0x858279,0xaaa18b][(j*7+k*3+axis)%4],
            length*((k+.5)/m-.5),0,(axis?a:b)/2,length/m-.026,h/n-.025,.1).rotation.x=-.3;
        }
      }
    }
  }
  function crest(p,x,y,z,r){
    round(p,gilt,x,y,z,r,.048,r,12).rotation.x=Math.PI/2;
    for(let n=0;n<3;n++)round(p,ink,x+r*.49*Math.cos(n*2.094),y+r*.49*Math.sin(n*2.094),z+.026,r*.248,.026,r*.248,7).rotation.x=Math.PI/2;
  }
  function bracket(p,x,y,z,c){
    for(let j=0;j<3;j++){
      box(p,c,x,y+j*.114,z+j*.092,.25+j*.147,.087,.17);
      box(p,j===2?gilt:wood,x,y+j*.114+.04,z+j*.092,.126,.082,.29);
    }
  }
  function tower(g,w,d,n,pagoda=false){
    let y=0;
    for(let j=0;j<n;j++){
      const a=w*(1-(pagoda?.064:.115)*j),b=d*a/w,h=pagoda?1.27:n===5?1.84:1.43;
      const top=j===n-1,trim=pagoda?red:top&&n===5?ink:white;
      box(g,trim,0,y+h/2,0,a,h,b);
      for(let k=0;k<4;k++){
        const f=group(g,0,y);f.rotation.y=k*Math.PI/2;
        const L=k%2?b:a,z=(k%2?a:b)/2;
        box(f,pagoda?red:ink,0,.17,z,L+.12,.33,.13);
        const m=Math.max(2,Math.floor(L/1.05));
        for(let l=0;l<m;l++){
          const x=((l+.5)/m-.5)*L;
          box(f,pagoda?white:0x282425,x,h*.55,z,.49,h*.34,.08);
          for(const s of [-1,1])box(f,pagoda?red:top?gilt:wood,x+s*.125,h*.55,z+.05,.045,h*.38,.055);
          if(pagoda||n===5)bracket(f,x,h-.38,z+.087,pagoda?red:wood);
          else box(f,wood,x,h-.14,z+.09,.15,.13,.33);
          if(top&&n===5)crest(f,x,h*.54,z+.117,.125);
        }
        if(pagoda||top&&n===5)rail(group(f,0,0,z+.19),L+.45,pagoda?red:gilt);
        if(!pagoda&&(j===0||j===2||top)&&k%2===j%2){
          const half=L*(n===5?.29:.25);
          const face=new THREE.Shape();face.moveTo(-half,0);face.lineTo(half,0);face.lineTo(0,.92);
          mesh(f,new THREE.ExtrudeGeometry(face,{depth:.54,bevelEnabled:false}),white,0,h-.19,z+.31);
          for(const s of [-1,1]){
            const angle=-s*Math.atan2(1.02,half+.13);
            box(f,ink,s*(half+.13)/2,h+.31,z+.46,Math.hypot(half+.13,1.02)+.13,.14,1.04).rotation.z=angle;
            box(f,top?gilt:0x795335,s*(half+.13)/2,h+.31,z+.994,Math.hypot(half+.13,1.02),.059,.073).rotation.z=angle;
          }
          for(let l=-2;l<=2;l++)box(f,wood,l*.116,h+.037,z+.866,.056,.36-.055*Math.abs(l),.043);
          crest(f,0,h+.4,z+.9,.131);
        }
      }
      const rise=pagoda?.97:top?1.31:1.03;
      roof(g,y+h,a+1.6,b+1.6,rise,pagoda?tile:0x34535a,pagoda?0:.49);
      y+=h+(top?rise:rise*.64);
    }
    if(pagoda){
      round(g,ink,0,y+.95,0,.1,2.25,.04);
      for(let j=0;j<9;j++)round(g,gilt,0,y+.24+j*.172,0,.28-.014*j,.074);
      stone(g,gilt,0,y+2.09,0,.14);
    }else for(const s of [-1,1]){
      const x=s*(w*(1-.115*(n-1))+1.6)*.245;
      stone(g,gilt,x,y+.21,0,.191);
      for(let j=0;j<4;j++)box(g,gilt,x+s*(.06+j*.038),y+.283+j*.087,0,.127,.069,.28-j*.033);
      box(g,gilt,x+s*.23,y+.65,0,.21,.091,.33).rotation.z=.34*s;
      beam(g,gilt,[x,y+.16,0],[x+s*.2,y+.57,0],.145);
      box(g,gilt,x+s*.21,y+.61,0,.13,.16,.34);
    }
  }
  function gate(g,temple){
    const c=temple?red:wood;
    for(const s of [-1,1]){
      for(const z of [-.85,.85]){
        round(g,c,s*1.35,1.23,z,.19,2.47);
        round(g,stoneGrey,s*1.35,.13,z,.28,.28);
      }
      box(g,c,s*1.91,1.16,0,1,2.3,1.63);
      for(let j=0;j<7;j++)box(g,ink,s*(1.54+j*.123),1.21,.84,.06,1.68,.06);
    }
    box(g,c,0,2.35,0,5.1,.35,2.17);
    roof(g,2.55,5.84,3.68,1.26);
    for(let j=-2;j<=2;j++)bracket(g,j*1.04,2.14,1.12,c);
    for(const s of [-1,1]){
      box(g,ink,s*1.91,.37,.87,.94,.13,.16);
      box(g,c,s*1.91,1.87,.87,.98,.14,.18);
      for(let j=0;j<4;j++)stone(g,gilt,s*1.39,.51+j*.42,1.04,.054);
    }
    if(temple)lantern(g,0,1.34,.66,.636);
    else box(g,white,0,2.13,.97,2.48,.29,.12);
  }
  return {bracket,crest,ink,tile,red,wood,white,oak,gilt,stoneGrey,beam,roof,rail,lantern,torii,footing,tower,gate};
})();
