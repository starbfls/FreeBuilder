const pastoralHouses=(()=>{
  const oak=0x663b22,beam=0x402c20,plaster=0xe6d5aa,honey=0xb2763e,brass=0xc58a44,slate=0x374940;
  const pick=(rng,arr)=>arr[Math.floor(rng()*arr.length)];
  // Ridge runs front to back. Staggered courses and individual exposed rafters.
  function roof(p,w,d,h,rise,tone,weighted=false){
    const run=w/2+.24,len=Math.hypot(run,rise),pitch=Math.atan2(rise,run);
    for(const s of [-1,1]){
      const plane=group(p,s*run/2,h+rise/2,0);
      plane.rotation.z=-s*pitch;
      box(plane,beam,0,0,0,len+.15,.15,d+.56);
      const rows=Math.ceil(len/.34),cols=Math.ceil((d+.52)/.56);
      for(let j=0;j<rows;j++){
        const count=cols+j%2,stepZ=(d+.55)/count;
        for(let n=0;n<count;n++){
          const color=new THREE.Color(tone).multiplyScalar(.78+.076*((n*13+j*3)%6));
          box(plane,color.getHex(),s*((j+.5)*len/rows-len/2),.098,(n+.5-count/2)*stepZ,len/rows-.009,.073,stepZ-.017);
        }
      }
      for(const z of [-1,1])box(plane,honey,0,-.045,z*(d/2+.313),len+.18,.176,.082);
      for(let j=-2;j<=2;j++)box(plane,oak,0,-.137,j*d*.21,len+.34,.162,.148);
      if(weighted)for(const k of [-1,1]){
        box(plane,oak,len*.253*k,.18,0,.098,.103,d+.34);
        for(let j=-2;j<=2;j++)stone(plane,j%2?0xa89878:0x887965,len*.253*k,.275,j*d*.21,.156).scale.set(1.32,.68,.94);
      }
    }
    box(p,beam,0,h+rise+.12,0,.257,.16,d+.69);
  }
  function windowBay(p,x,y,z,tone){
    const f=group(p,x,y,z);
    box(f,beam,0,0,0,.736,.916,.118);
    box(f,0xffc578,0,0,.068,.594,.771,.055);
    box(f,oak,0,0,.102,.049,.79,.055);
    box(f,oak,0,.077,.102,.63,.055,.06);
    for(const s of [-1,1]){
      box(f,tone,s*.494,0,.052,.23,.862,.091);
      for(const h of [-.31,.31])box(f,beam,s*.494,h,.109,.22,.047,.044);
    }
    box(f,honey,0,-.461,.083,.941,.086,.18);return f;
  }
  function house(p,rng,kind){
    const villa=kind==='lodge',inn=kind==='inn',small=kind==='farm';
    const w=villa?6.62:inn?5.61:3.98,d=villa?4.8:3.16;
    const h=villa?4.95:inn?4.36:3.51+rng()*.49;
    const tone=pick(rng,[0x3e644d,0x71412e,0x365961,0x874432]);
    const wall=pick(rng,[plaster,0xf0e3c2,0xcdab80,0xe3c7a6]);
    const roofTone=villa?slate:pick(rng,[0x745440,0x926546,0x67493c,0x886f57]);
    const top=pick(rng,[oak,0x815130,0x543225]);
    const rise=villa?3.12:inn?1.98:1.04+rng()*.53;
    const z=d/2;
    box(p,wall,0,1.08,0,w,2.16,d);
    box(p,top,0,(h+2)/2,0,w+.12,h-2,d+.15);
    for(let n=0;n<11;n++)box(p,n%2?top:oak,0,h+(n+.5)*rise/11,0,w*(1-n/11),rise/11+.012,d+.083);
    for(const s of [-1,1]){
      for(let k=0;k<6;k++)box(p,k%2?0x9b8669:0xb09d7c,s*(w/2-.095),.18+.32*k,0,.235,.303,d+.056);
      const side=group(p,s*w/2,0,0);side.rotation.y=s*Math.PI/2;
      for(let j of [-1,1])for(const y of [1.18,h-.88])windowBay(side,j*d*.239,y,.08,tone);
      for(let n=0;n<8;n++)box(p,beam,0,2+n*(h-2)/8,s*(z+.082),w+.18,.032,.048);
      for(const x of [-1,1])link(p,honey,[x*w*.47,h+.02,s*(z+.111)],[0,h+rise-.09,s*(z+.111)],.105);
    }
    const bays=villa||inn?5:3;
    for(let j=0;j<bays;j++){
      const x=(j-(bays-1)/2)*(w-.94)/(bays-1);
      if(Math.abs(x)>.1)windowBay(p,x,1.21,z+.047,tone);
      windowBay(p,x,h-.878,z+.14,tone);
      windowBay(p,x,h-.878,-z-.153,tone).rotation.y=Math.PI;
    }
    box(p,beam,0,.94,z+.086,1.02,1.89,.16);
    for(let k=-2;k<=2;k++)box(p,oak,k*.17,.89,z+.193,.162,1.73,.11);
    stone(p,brass,.28,.96,z+.27,.061);
    for(let j=0;j<3;j++)box(p,0xb6a48b,0,.057+j*.11,z+.59-j*.178,1.47,.113,.351);
    const balcony=small?w*(.71+.28*rng()):w;
    box(p,oak,0,2.077,z+.366,balcony,.16,.792);
    for(let j=0;j<=Math.floor(balcony/.18);j++){
      const x=(j/Math.floor(balcony/.18)-.5)*balcony;
      box(p,honey,x,2.446,z+.714,.071,.68,.09);
      box(p,oak,x,2.45,z+.714,.115,.115,.115).rotation.z=.785;
    }
    box(p,beam,0,2.806,z+.72,balcony+.13,.088,.146);
    for(const s of [-1,1]){
      flowerBox(p,s*balcony*.32,2.759,z+.86,.81);
      link(p,oak,[s*balcony*.43,1.575,z],[s*balcony*.43,2.04,z+.68],.118);
    }
    roof(p,w,d,h,rise,roofTone,small);
    const side=rng()<.5?-1:1;
    box(p,0xa08c73,w*.294*side,h+rise*.66,-.81,.53,rise+.33,.52);
    box(p,beam,w*.294*side,h+rise*1.16+.2,-.81,.67,.155,.66);
    if(small){
      const stack=group(p,-side*1.33,0,z+.41);stack.scale.set(.49,.69,.32);pastoralForest.pile(stack);
      p.scale.setScalar(.87+rng()*.069);
    }
    if(villa){
      const turret=group(p,-3.65,0,1.26);
      for(let j=0;j<18;j++)round(turret,j%3?0xa4947d:0xbba98a,0,.163+j*.326,0,1.32,.32,1.32,14);
      for(let j=0;j<7;j++){
        const bay=group(turret);bay.rotation.y=j*6.283/7;
        for(const y of [1.33,4.52])windowBay(bay,0,y,1.293,beam);
      }
      const radii=[1.57,1.38,1.26,1.18,.92,.44,.17,.052];
      for(let j=0;j<7;j++)round(turret,j%2?0x985132:0xad633b,0,5.972+j*.323,0,radii[j],.327,radii[j+1],14);
      stone(turret,brass,0,8.36,0,.17);
      const crest=group(p,0,h+.76,z+.24);
      stone(crest,brass,0,0,0,.34).scale.set(.7,1.32,.61);
      for(const s of [-1,1]){
        link(crest,brass,[0,0,0],[s*.76,.82,0],.086);
        for(let j=1;j<=3;j++)link(crest,brass,[s*.18*j,.19*j,0],[s*(.23*j-.16),.22*j+.32,0],.063);
      }
    }
  }
  function shed(g,kind){
    const barn=kind==='barn',church=kind==='chapel',dairy=kind==='dairy';
    const h=church?3.24:2.55;
    box(g,church?plaster:oak,0,h/2,-.23,3.8,h,2.77);
    for(let n=0;n<9;n++)box(g,church?plaster:honey,0,h+n*.164,-.23,3.85-n*.417,.172,2.82);
    const cap=group(g,0,0,-.23);roof(cap,3.91,2.84,h,1.51,church?slate:0x775241);
    for(const s of [-1,1]){
      const side=group(g,s*1.9,0,0);side.rotation.y=s*Math.PI/2;
      windowBay(side,0,1.36,.06,slate);
      box(g,beam,s*1.81,h/2,1.18,.16,h,.17);
      if(!barn&&!dairy)windowBay(g,s*1.16,1.33,1.171,slate);
    }
    box(g,0x36251e,0,1,1.177,barn||dairy?3.34:.98,2,.12);
    if(barn){
      for(const s of [-1,1]){
        box(g,honey,s*1.25,.95,1.32,.84,1.9,.13);
        link(g,beam,[s*1.62,.12,1.42],[s*.91,1.8,1.42],.105);
      }
      for(let j=-4;j<=4;j++)box(g,0xb99056,j*.38,.44,1.61,.062,.84,.069);
      box(g,oak,0,.78,1.61,3.37,.092,.116);
    }else if(dairy){
      for(let n=0;n<3;n++){
        box(g,honey,0,.44+n*.52,1.46,3.32,.087,.48);
        for(let k=-2;k<=2;k++)round(g,k%2?0xf9bd48:0xe6972f,k*.59,.614+n*.52,1.455,.24,.257);
      }
      for(const x of [-1.22,1.21])round(g,0xbdb7a5,x,.39,1.98,.24,.78,.164);
    }else if(church){
      const t=group(g,0,0,.76);
      box(t,plaster,0,4.53,0,1.43,2.19,1.4);
      windowBay(t,0,4.98,.71,oak);
      round(t,slate,0,6.34,0,1.25,1.61,.184,8);
      box(t,brass,0,7.46,0,.084,.88,.084);box(t,brass,0,7.57,0,.49,.076,.073);
    }else{
      flowerBox(g,1.2,.89,1.48,.93);
      box(g,slate,0,2.16,1.29,1.39,.4,.18);
      for(let j=-1;j<=1;j++)round(g,0x91aa52,j*.32,2.19,1.39,.169,.294,0,5);
    }
  }
  function tower(g){
    for(const x of [-1,1])for(const z of [-1,1]){
      link(g,oak,[x*1.29,0,z*1.29],[x*.87,5,z*.87],.183);
      link(g,honey,[x*1.18,.62,z*1.18],[-x*.98,3.37,z*.98],.119);
      box(g,oak,x*1.13,3.78,0,.087,.52,2.31);
      box(g,honey,0,3.78,z*1.13,2.31,.52,.087);
    }
    box(g,beam,0,3.46,0,2.61,.174,2.61);
    roof(g,2.56,2.55,5.02,1.03,0x77533a);
    for(const x of [-.34,.34])link(g,oak,[x,0,2.05],[x,3.53,1.24],.095);
    for(let n=0;n<12;n++)box(g,honey,0,.184+n*.29,2.02-n*.066,.82,.061,.099);
  }
  return {roof,house,shed,tower};
})();