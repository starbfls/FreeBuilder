// Sparse single-cell natural landmarks. Parts inherit the same LOD morph
// anchors, orientation and tint variation as the original landmarks.
function atlasWildSite(id,lod,oval,stem){
  const tau=Math.PI*2;
  const point=(a,r,y)=>[Math.cos(a)*r,y,Math.sin(a)*r];
  const stone=(p,r,h,t,n=6)=>oval(...p,r,h,r*.87,t,n);
  const wood=0x594130,leaf=0x496b36,green=0x809047;
  function rubble(shade){
    for(let j=0;j<13;j++){
      const r=.027+.046*Math.abs(Math.sin(j*3.47));
      stone(point(j*2.4,.327+.061*Math.cos(j*2),r*.41),r,r*.83,shade[j%shade.length]);
    }
  }
  if(id==='basalt' ||id==='seaStacks'){
    const sea=id==='seaStacks',rock=sea?[0x826d59,0x948677,0x6e625a]:[0x4b4951,0x68626a,0x575560];
    for(let j=0;j<(sea?3:14);j++){
      const angle=j*2.4,r=Math.sqrt(j)*.093;
      const [x,,z]=sea?[[.18,0,.064],[-.143,0,-.076],[-.295,0,.12]][j]:point(angle,r,0);
      const h=sea?[.81,.499,.267][j]:.64-r*1.14+.069*Math.sin(j*7);
      const width=sea? .196-.043*j:.091;
      const tip=[x+(sea? .097:.024),h,z+(sea?-.066:.018)];
      if(!lod)stem([x,-.12,z],tip,width,sea?width*.55:width*.96,rock[j%3],6);
      if(lod===1){
        stone(tip,width*(sea? .65:.96),sea? .052:.018,sea?green:0x858087);
        if(sea)for(let k=0;k<5;k++){
          const r=width*(1-.094*k);
          stone([x+.02*k,h*k/5,z-.013*k],r*1.14,.056,rock[(k+j)%3]);
          stem([x-r*.72,-.03,z+r*.42],[x-r*.34,h*(.42+.095*k),z+r*.24],r*.58,r*.28,rock[k%3],5);
        }
      }
      if(lod===2&&sea)for(let k=0;k<7;k++){
        const [u,,v]=point(k*tau/7,width*1.02,0);
        stone([x+u,.018,z+v],.047,.014,0xc0ebe1);
      }
    }
    if(lod===2)rubble(rock);
  }else if(id==='hoodoo'){
    for(let j=0;j<2;j++){
      const x=j? .257:-.104,s=j? .49:1,z=j? .104:0;
      const bands=[0xa75732,0xc47344,0xd78d57,0xb75f39,0xde8e59,0xa75231,0xc47a4b];
      const radii=[.269,.17,.126,.107,.115,.189,.281,.23];
      const p=k=>[x-.021*Math.sin(k)*s,s*(k*.102-.069),z];
      if(!lod)for(let k=0;k<7;k++)stem(p(k),p(k+1),radii[k]*s,radii[k+1]*s,bands[k],9);
      if(lod===1){
        oval(...p(7),.26*s,.066*s,.234*s,0xe29b60,9);
        for(const k of [1,3,6])stone(p(k),radii[k]*1.17*s,.029*s,0xe09453);
      }
    }
    if(lod===2)rubble([0xca7544,0xb46138,0xe0965c]);
  }else if(id==='iceGate'){
    for(const s of [-1,1]){
      const a=[s*.263,-.092,0],b=[s*.226,.388+s*.045,s*.034],c=[-.018,.489,0];
      if(!lod){
        stem(a,b,.181,.113,0x76bdcf,6);stem(b,c,.145,.12,0xa5dfeb,6);
      }else if(lod===1){
        stone(b,.157,.087,0xe4fafc);stone([s*.082,.562+s*.032,0],.172,.067,0xf5ffff);
        stem([s*.32,-.036,.1],[s*.27,.33,.111],.101,.022,0xb1e5f1);
      }else for(let j=0;j<5;j++){
        const x=s*(.02+j*.042);
        stem([x,.497,.097],[x,.367-.13*Math.abs(Math.sin(7*j)),.103],.024,.001,0xc6f3fd,5);
      }
    }
    if(lod===2)rubble([0x84b7d1,0xd0edf7]);
  }else if(id==='quartz'){
    if(!lod)stone([0,.021,0],.376,.134,0x6b6469,9);
    for(let j=0;j<12;j++){
      const a=j*2.4,r=.078*Math.sqrt(j),height=.66-r*1.76+.056*Math.cos(j*4);
      const p=point(a,r,.034),q=point(a,r*1.24,height),tip=point(a,r*1.36,height+.116);
      if(!lod)stem(p,q,.075,.061,j%2?0xa9a2c9:0x8a839e);
      else if(lod===1)stem(q,tip,.062,.002,j%2?0xece7fd:0xc2badb);
      else stem(point(a,r+.052,.067),point(a,r*1.24+.055,height),.013,.008,0xe6e1f3,3);
    }
    if(lod===2)rubble([0x726976,0x908288,0xa9a2c9]);
  }else if(id==='nurseLog'){
    if(!lod){
      stem([-.374,.127,0],[.386,.079,0],.141,.089,wood,10);
      stem([.386,.079,0],[.394,.079,0],.077,.077,0xd7ae79,9);
      for(let j=0;j<7;j++)stem([-.32,.139,0],[-.407,.14+.197*Math.cos(j),.197*Math.sin(j)],.046,.012,wood);
    }else if(lod===1)for(let j=0;j<8;j++){
      stone([-.31+j*.082,.224-j*.01,0],.088,.055,j%2?green:leaf);
      if(j%3===0)stem([-.29+j*.082,.16,0],[-.21+j*.082,.286,.043],.034,.009,wood);
    }else for(let j=0;j<10;j++){
      const x=-.253+j*.054,y=.143+.046*Math.sin(j*4);
      stem([x,y,.088],[x,y+.048,.12],.009,.008,0xffecba);
      stone([x,y+.055,.12],.035,.021,0xe77c31);
    }
  }else if(id==='windPine'){
    const root=[-.172,.132,0],mid=[-.218,.39,0],fork=[.108,.573,0];
    if(!lod){
      stone([-.073,.02,0],.331,.195,0x80766b);
      stem(root,mid,.078,.047,wood);stem(mid,fork,.052,.025,wood);
    }
    for(let j=0;j<6;j++){
      const p=[-.114+j*.077,.51+.151*Math.sin(j*2.2),.11*Math.cos(j*5)];
      if(!lod){stem(j<3?mid:fork,p,.026,.008,wood);oval(...p,.213,.082,.141,0x335844)}
      else if(lod===1)oval(p[0]+.046,p[1]+.054,p[2],.155,.061,.118,0x56794a);
      else for(let k=0;k<6;k++)stone([p[0]+.114*Math.cos(k),p[1]+.086,p[2]+.086*Math.sin(k)],.052,.035,0x779055);
    }
  }else if(id==='strangler'){
    if(!lod)stem([0,-.12,0],[0,1.05,0],.129,.071,wood,8);
    for(let j=0;j<9;j++){
      const a=j*2.4,p=point(a,.248,.91+.19*Math.cos(a*4));
      if(!lod){
        stem([0,.581,0],p,.049,.016,wood);
        stone(p,.219,.164,leaf);
        stem(point(a,.352,-.05),point(a+.77,.069,.551),.057,.031,0x896142);
      }else if(lod===1){
        stem(p,point(a,.218,.019),.016,.009,0x69743a,4);
        stone(point(a,.213,p[1]+.118),.164,.106,green);
      }else for(let k=0;k<6;k++){
        const q=point(a,.223+.037*Math.sin(k),p[1]-k*.112);
        stone(q,.038,.023,k%3?0x5e8037:0xd681ab);
      }
    }
  }
}
if(typeof module!=='undefined')module.exports=atlasWildSite;

