// Silhouette first, then secondary branches, foliage, fruit and flowers.
// Palette and placement IDs are shared with the ecology worker.
function atlasFloraMesh(id,{twig,tuft,blade,bloom,face,polar,color,tau}){
  const palette={
    elm:0x72973f,poplar:0x9dae49,chestnut:0x63833a,linden:0x94aa52,siberianPine:0x305b50,
    dwarfBirch:0x9d9040,juniper:0x466659,plum:0xcc3957,peach:0xf897a8,magnolia:0xffe6d4,
    camellia:0x32603c,dipterocarp:0x488044,treeFern:0x5c9d43,traveller:0x79a344,orchid:0x547934,
    euphrates:0xd9a032,dragonTree:0x819149,agave:0x5b9885,saguaro:0x51814a,azalea:0x599248,
    rose:0x698241,blueberry:0x618846,thorn:0x867638,tulip:0x61a045,dandelion:0x7d9d36,
    wildLily:0x428344,edelweiss:0x9ca77f,lichen:0xb8bd8c,mushroom:0xb56237,liana:0x53883b
  };
  if(!palette[id])return null;
  const leaf=color(palette[id]),ivory=color(0xffefd7),gold=color(0xf5c63a);
  const wood=color(id==='poplar'||id==='dwarfBirch'?0xd6c6ab:id==='plum'?0x522e30:0x714832);
  const origin=[0,-.024,0],at=(p,r,a,h)=>polar(p[0],p[1]+h,p[2],r,a);
  const stem=(a,b,r,t=wood,n=4)=>twig(a,b,r,t,n);
  const flowering=['plum','peach','magnolia'].includes(id);
  function grove(level){
    const tall=id==='dipterocarp',column=id==='poplar',twist=id==='euphrates'||id==='plum';
    const h=tall?1.39:column?1.12:flowering? .74:twist? .87:.97;
    const spread=column? .079:id==='elm'? .261:tall? .283:flowering? .211:.224;
    const joint=[twist?-.077:.024,.34*h,.01],fork=[twist? .063:0,(tall? .69:.56)*h,-.012];
    if(!level){
      stem(origin,joint,tall? .076:.053,wood,7);stem(joint,fork,.037,wood,6);
      if(tall)for(let k=0;k<6;k++){
        const a=k*1.047;
        face(origin,at(origin,.19,a,0),joint,wood,origin,.93+.1*Math.cos(a));
      }
    }
    const count=column?7:6;
    for(let j=0;j<count;j++){
      const a=j*2.4,r=spread*Math.sqrt((j+.15)/count);
      const y=h*(.94-j*(column? .09:tall? .024:id==='elm'? .032:.055)+.044*Math.sin(a));
      const p=polar(0,y,0,r,a),start=j===5&&!tall?joint:fork;
      const mid=at(start,r*.7,a+.27,(y-start[1])*.38);
      const radius=column? .098:tall? .205:flowering? .131:id==='chestnut'? .183:.146;
      const height=column? .202:tall? .115:id==='linden'? .175:radius*.89;
      if(!level){
        stem(start,p,.023);
        tuft(p,radius,height,leaf,.87+.17*Math.cos(j),6);
      }else if(level===1){
        stem(start,mid,.017);stem(mid,p,.012);
        for(const s of [-1,1]){
          const tip=at(p,radius*.7,a+s*1.14,.033*s);
          tuft(tip,radius*.617,height*.67,leaf,1.02+s*.09);
        }
      }else for(let k=0;k<4;k++){
        const d=a+k*1.57,t=at(p,radius*.745,d,height*(.22+.22*Math.cos(k*3)));
        if(flowering){
          bloom(t,id==='magnolia'? .047:.033,k%3?leaf:ivory);
          blade(t,d,.049,.034,.014,color(0x688543));
        }else{
          tuft(t,radius*.35,height*.43,leaf,1.16,4);
          if(id==='chestnut'&&k%2)tuft(at(t,.015,d,-.07),.022,.027,color(0xcc953f));
          if(id==='linden'&&k===1)bloom(t,.022,ivory);
        }
      }
    }
  }
  function evergreen(level){
    const pine=id==='siberianPine',h=pine?1.16:.38;
    if(!level)stem(origin,[0,h,0],pine? .047:.019);
    for(let j=0;j<5;j++){
      const y=h*(.24+j*.147),r=(pine? .301:.176)*(1-j*.149);
      if(!level)tuft([0,y,0],r,.254*h,leaf,.72+j*.091,7);
      else for(let k=0;k<6;k++){
        const a=k*1.047+j*2.4,p=polar(0,y,0,r,a);
        if(level===1){
          const q=at(p,-r*.31,a,.054*h);
          tuft(q,r*.42,.105*h,leaf,.94+.15*Math.sin(j+k));
        }else{
          for(const s of [-1,1])blade(p,a+s*2.46,.092*h,.065*h,.026*h,leaf,1.17);
          if(!pine&&k===1)tuft(p,.013,.012,color(0x536780));
        }
      }
    }
  }
  function tropical(level){
    const fan=id==='traveller',fern=id==='treeFern';
    const root=[0,fan? .23:fern? .516:.486,0];
    if(!level)stem(origin,root,fan? .039:.06,wood,7);
    for(let j=0;j<(fan?9:8);j++){
      const a=fan?(j<4?3.14:0):j*2.4,t=(j-4)*.322;
      if(fan){
        const q=[Math.sin(t)*.172,.324+.21*Math.cos(t),.012*Math.sin(7*j)];
        if(!level)stem(root,q,.012,leaf);
        const length=.32*Math.abs(Math.sin(t))+.015,rise=.422*Math.cos(t);
        if(!level){
          const end=at(q,length,a,rise);
          const x=j<4?-1:1;
          const mid=at(q,length*.53,a,rise*.55);
          for(const s of sides){
            const edge=[mid[0]+s*rise*.147,mid[1]-x*s*length*.17,mid[2]+s*.069];
            face(q,mid,edge,leaf,q,.9+s*.098);
            face(edge,mid,end,leaf,q,1.02+s*.09);
          }
        }
        else if(level===1)stem(q,at(q,length,a,rise),.006,color(0xb7bd60));
        else for(let k=1;k<5;k++)blade(at(q,length*k/5,a,rise*k/5),a+(k%2?1:-1)*1.44,.064,.03,.013,leaf,1.22);
      }else if(fern){
        const d=.29+.087*Math.cos(j),tip=at(root,d,a,.092+.09*Math.sin(j));
        const mid=at(root,d*.48,a,.204);
        if(!level){stem(root,mid,.013,leaf);stem(mid,tip,.01,leaf);blade(root,a,d,tip[1]-root[1],.046,leaf,1,.144)}
        else for(let k=level;k<=6;k+=2){
          const f=k/7,q=at(root,d*f,a,(tip[1]-root[1])*f+.141*Math.sin(f*3.14));
          for(const s of sides)blade(q,a+s*1.12,.093,-.035,.021,leaf,1.14);
        }
      }else{
        const q=at(root,.214*Math.sin(j+1),a,.224+.045*Math.cos(j));
        if(!level){stem(root,q,.032);tuft(q,.149,.063,leaf,1)}
        else for(let k=0;k<5;k++)blade(q,k*1.257+level*.5,.151,.069-.04*level,.024,leaf,1+.08*level);
      }
    }
  }
  const sides=[-1,1];
  function arid(level){
    if(id==='agave'){
      for(let j=0;j<8;j++)blade(origin,j*.785+level*.34,.218-level*.061,.103+.083*level,.045,leaf,.8+.17*level,-.033);
      return;
    }
    const green=color(0x80a967);
    for(let j=0;j<3;j++){
      const s=j===1?-1:j===2?1:0,h=[.73,.54,.42][j];
      const p=[s*.139,j? .206:.0,.015*s],q=[s*.139,h,.015*s];
      if(!level){
        if(j)stem([0,p[1],0],p,.047,leaf,7);
        stem(p,q,.055,leaf,8);tuft(q,.033,.036,leaf);
      }else if(level===1){
        for(let k=0;k<6;k++)stem(at(p,.051,k*1.047,0),at(q,.028,k*1.047,0),.005,green,3);
      }else bloom(at(q,0,0,.026),.033,j?ivory:color(0xf37357));
    }
  }
  function brush(level){
    const thorn=id==='thorn',birch=id==='dwarfBirch';
    const head=color(({rose:0xffa4ac,azalea:0xef699b,camellia:0xc72239,blueberry:0x414472})[id]||0xb9ab5d);
    for(let j=0;j<6;j++){
      const a=j*2.4,p=polar(0,.162+.064*Math.cos(j*4),0,.136,a);
      if(!level){
        stem(origin,p,.013);
        if(!thorn)tuft(p,.114,birch? .078:.104,leaf,.93+.12*Math.sin(a));
      }else for(let k=0;k<3;k++){
        const d=a+k*2.094,q=at(p,.081,d,.041*Math.sin(k*4)+.036);
        if(level===1){
          stem(p,q,.007);
          blade(q,d,.064,.028,.032,leaf,1.16);
        }else if(birch||thorn){
          if(thorn)stem(q,at(q,.052,d,.039),.006);
          else tuft(q,.046,.039,leaf,1.19,4);
        }else if(id==='blueberry')tuft(q,.016,.018,head,1.13);
        else bloom(q,id==='camellia'? .046:.033,head,id==='rose'?5:7);
      }
    }
  }
  function understory(level){
    if(id==='liana'){
      for(let j=0;j<2;j++)for(let k=0;k<8;k++){
        const point=t=>[.07*Math.cos(t*.98+j*2),t*.086,.065*Math.sin(t*.98+j*2)];
        const p=point(k);
        if(!level)stem(p,point(k+1),.01,color(0x6a6430));
        else blade(p,k+j+level*2,.087,-.048,.035,leaf,1.08);
      }
      return;
    }
    const fungi=id==='mushroom',crust=id==='lichen';
    const head=color(({tulip:0xf35a31,orchid:0xd981d8,wildLily:0xfff0bc,dandelion:0xffcf27})[id]||0xf3f1db);
    for(let j=0;j<(crust?9:4);j++){
      const a=j*2.4,h=crust? .023:fungi? .091:id==='edelweiss'? .108:.196;
      const p=polar(0,0,0,.039+.024*j,a),q=at(p,.018,a,h*(1+.27*Math.cos(4*j)));
      if(crust){
        tuft(at(q,.031*level,a+level,.007*level),.063-.015*level,.019,leaf,.8+.18*level,4);
      }else if(fungi){
        if(!level){stem(p,q,.017,ivory);tuft(q,.058,.045,leaf)}
        else if(level===1)tuft(at(q,0,0,-.013),.061,.014,color(0xdcbfa0));
        else for(let k=0;k<4;k++)tuft(at(q,.028,1.57*k,.021),.009,.008,ivory,1,3);
      }else if(!level){
        stem(p,q,.005,leaf);
        blade(p,a,.088,h*.62,.018,leaf);
        tuft(q,.027,id==='tulip'? .053:.026,head);
      }else if(level===1){
        const n=id==='dandelion'?10:6;
        for(let k=0;k<n;k++)blade(q,k*tau/n,id==='tulip'? .027:.048,id==='tulip'? .065:.021,.017,head);
      }else{
        blade(p,a+2.4,.083,h*.54,.021,leaf,1.19);
        bloom(at(q,0,0,.023),.021,id==='orchid'?color(0xac277a):head);
        if(id==='orchid')bloom(at(q,.024,a,-.045),.039,head);
      }
    }
  }
  if(['siberianPine','juniper'].includes(id))return evergreen;
  if(['traveller','treeFern','dragonTree'].includes(id))return tropical;
  if(['agave','saguaro'].includes(id))return arid;
  if(['dwarfBirch','azalea','rose','blueberry','camellia','thorn'].includes(id))return brush;
  if(['tulip','orchid','dandelion','wildLily','edelweiss','mushroom','lichen','liana'].includes(id))return understory;
  return grove;
}
if(typeof module!=='undefined')module.exports=atlasFloraMesh;

