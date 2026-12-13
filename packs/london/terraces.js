const londonRows=(()=>{
  const {windowAt,arch}=londonArchitecture;
  const iron=0x203438,stonework=0xe0c69e,gold=0xd09c4d,slate=0x384652;
  const brick=[0x944936,0xaa5944,0x854237,0xb86d50,0x99523d];
  const trims=[0x17473e,0x702c31,0x273c54,0x573835,0x354e43];
  // Paint varies without consuming more of the saved layout's random stream.
  const shops=[
    {name:'PEN & INK', walls:[0x944936,0xaa5944],trim:0x233d43,awning:0x395661},
    {name:'THE LARK',  walls:[0xae7664,0xb67d70],trim:0x642e35,awning:0x96444a},
    {name:'LACE & CO.',walls:[0xd6c4ac,0xe3cdb3],trim:0x594054,awning:0x8c6373},
    {name:'HART BROS', walls:[0x8d674e,0x966049],trim:0x353d35,awning:0x506452},
    {name:'CLOVER',    walls:[0x8ea88d,0x789688],trim:0x194439,awning:0x366555},
    {name:'BELL TEAS', walls:[0xc69457,0xd1a66e],trim:0x60372d,awning:0x9d542e},
    {name:'WREN & SON',walls:[0x9a4936,0x884234],trim:0x263e35,awning:0x47604d},
    {name:'FINE HATS', walls:[0x7793a9,0x839fae],trim:0x243953,awning:0x3e5873}
  ];
  const boards=new Map();
  function shopSign(p,{name,trim},y,z,w){
    if(!boards.has(name)){
      const sample=new THREE.Group();
      londonStreet.sign(sample,name,0,0,0,1,1,'#'+trim.toString(16).padStart(6,'0'));
      boards.set(name,sample.children[0]);
    }
    const sign=boards.get(name).clone();
    sign.scale.set(w,.355,1);sign.position.set(0,y,z);p.add(sign);
  }
  function rail(p,x,y,z,w){
    for(const dy of [.09,.51])box(p,iron,x,y+dy,z,w,.049,.051);
    const count=Math.ceil(w/.165);
    for(let i=0;i<=count;i++){
      const u=x+w*(i/count-.5);
      box(p,iron,u,y+.265,z,.028,.53,.031);
      if(i%3===0)round(p,gold,u,y+.566,z,.052,.095,.006,5);
    }
  }
  function bay(p,x,y,z){
    const g=group(p,x,y,z);
    box(g,stonework,0,0,.135,1.02,1.49,.33);
    windowAt(g,0,0,.438,.71,1.21);
    for(const s of [-1,1]){
      const flank=group(g,s*.611,0,.225);flank.rotation.y=s*.81;
      windowAt(flank,0,0,0,.464,1.19);
    }
    for(const sign of [-1,1]){
      const cap=round(g,stonework,0,sign*.728,.052,.915,.113,.915,8);
      cap.scale.z=.63;cap.rotation.y=Math.PI/8;
    }
  }
  function display(g,name,rng){
    const shelf=group(g,.47,.451,1.71);
    if(name==='BELL TEAS'||name==='THE LARK'){
      for(let j=-2;j<=2;j++){
        const x=j*.312;
        round(shelf,stonework,x,.021,0,.142,.037,.142,12);
        round(shelf,0xffe6bd,x,.142,0,.083,.194,.124,12);
        round(shelf,0x563325,x,.244,0,.097,.012);
        round(shelf,gold,x+.117,.151,0,.06,.044,.06,8).rotation.x=Math.PI/2;
      }
    }else if(name==='FINE HATS'||name==='HART BROS'){
      for(let j=-1;j<=1;j++){
        const x=j*.558,c=j===0?0x824235:iron;
        round(shelf,gold,x,.142,0,.027,.29);
        round(shelf,c,x,.274,0,.248,.041,.248,12);
        round(shelf,c,x,.391,0,.148,.225,.153,12);
        round(shelf,stonework,x,.336,0,.157,.041,.157,12);
      }
    }else if(name==='CLOVER'){
      for(const x of [-.54,0,.54]){
        round(shelf,0xac583a,x,.144,0,.135,.282,.187);
        flowerBox(shelf,x,.266,0,.42);
      }
    }else if(name==='LACE & CO.'){
      for(let j=-2;j<=2;j++){
        const h=.31+rng()*.27;
        round(shelf,trims[j+2],j*.321,h/2,0,.131,h);
        round(shelf,gold,j*.321,h*.67,0,.137,.033);
      }
    }else{
      for(let i=-5;i<=5;i++){
        const h=.14+rng()*.37;
        box(shelf,trims[Math.floor(rng()*5)],i*.144,h/2,0,.122,h,.074);
        box(shelf,gold,i*.144,.061,.042,.114,.021,.019);
      }
    }
  }
  function gable(g,h,trim){
    const face=group(g,0,h-.05,1.44);
    const shape=new THREE.Shape();
    shape.moveTo(-1.27,0);shape.lineTo(1.27,0);shape.lineTo(0,1.27);shape.closePath();
    mesh(face,new THREE.ExtrudeGeometry(shape,{depth:.166,bevelEnabled:false}),trim,0,0,-.076);
    for(const s of [-1,1]){
      box(face,stonework,s*.655,.655,.079,1.95,.104,.184).rotation.z=-s*Math.PI/4;
      box(face,stonework,s*1.284,.164,.08,.134,.512,.225);
      stone(face,gold,s*1.284,.476,.08,.092);
    }
    for(const [z,r,c] of [[.103,.343,stonework],[.156,.264,iron],[.197,.209,0xf5c789]])
      round(face,c,0,.487,z,r,.067,r,16).rotation.x=Math.PI/2;
    box(face,iron,0,.487,.234,.026,.441,.032);
    box(face,iron,0,.487,.234,.441,.026,.032);
    const rear=group(g,0,h+.47,.766);
    for(const s of [-1,1])box(rear,slate,s*.591,.128,0,1.742,.098,1.438).rotation.z=-s*.785;
  }
  function shopfront(p,w,shop,rng){
    const {name,trim,awning}=shop;
    box(p,trim,0,1.14,1.424,w,2.28,.19);
    box(p,iron,-.96,.97,1.548,.793,1.93,.11);
    windowAt(p,-.96,1.19,1.624,.529,.94,trim);
    stone(p,gold,-.713,.65,1.709,.05);
    windowAt(p,.47,1.05,1.546,1.83,1.27,trim,0xf1ba71);
    display(p,name,rng);
    for(let i=-5;i<=5;i++){
      const c=i%2?0xf0d9ae:awning;
      box(p,c,i*.29,1.924,1.87,.29,.066,.829).rotation.x=.31;
      box(p,c,i*.29,1.715,2.256,.29,.17,.054);
    }
    box(p,trim,0,2.31,1.57,w,.48,.26);
    shopSign(p,shop,2.314,1.711,w-.23);
    for(const s of [-1,1]){
      box(p,trim,s*(w/2-.117),1.01,1.578,.157,2.04,.26);
      box(p,gold,s*(w/2-.117),1.944,1.597,.267,.098,.28);
    }
  }
  function front(g,w,height,style,rng,shop,accent){
    const trim=trims[Math.floor(accent*trims.length)],apartment=style==='edwardFlats';
    if(shop)shopfront(g,w,shop,rng);
    else{
      const door=group(g,-.983,0,1.423);
      arch(door,0,.21,0,1.29,2.12,stonework);
      arch(door,0,.21,.091,1.04,1.986,iron);
      arch(door,0,.35,.17,.86,1.74,0xf8cb80);
      box(door,trim,0,1.045,.28,.893,1.59,.094);
      for(const s of [-1,1])for(const y of [.68,1.45]){
        box(door,iron,s*.191,y,.331,.337,.56,.052);
        box(door,trim,s*.191,y,.364,.266,.489,.048);
      }
      box(door,gold,0,1.061,.406,.33,.074,.035);
      stone(door,gold,.317,1.14,.42,.046);
      londonArchitecture.steps(door,.819,1.25);
      lantern(door,.578,1.61,.376);
      bay(g,.62,1.336,1.364);
      rail(g,.636,.045,2.371,1.844);
      box(g,0x756e61,.628,.073,2.275,1.96,.129,.333);
    }
    const floors=apartment?3:2;
    const balcony=apartment||rng()<.28;
    const upperBay=apartment||(!shop&&rng()<.54);
    for(let j=0;j<floors;j++){
      const y=3.462+j*1.711;
      if(upperBay&&j<(apartment?2:1))bay(g,.62,y,1.364);
      for(const s of [-1,1]){
        if(s===1&&upperBay&&j<(apartment?2:1))continue;
        const x=s*.808;
        windowAt(g,x,y,1.401,.777,1.129,stonework,rng()<.45?0xffc97d:0x536e76);
        box(g,stonework,x,y+.674,1.461,1.013,.126,.212);
        box(g,0xf3dbb4,x,y+.653,1.553,.191,.195,.093);
        if(!apartment&&j===0&&rng()<.54)flowerBox(g,x,y-.583,1.615,.792);
      }
      if(balcony&&j===floors-1){
        box(g,stonework,0,y-.646,1.611,w-.21,.126,.593);
        rail(g,0,y-.596,1.867,w-.228);
      }
    }
    box(g,stonework,0,2.61,1.399,w,.151,.245);
    for(let j=-4;j<=4;j++)box(g,stonework,j*.357,height-.19,1.465,.16,.22,.21);
    round(g,iron,w/2-.098,height/2,1.495,.056,height);
    for(let j=0;j<=floors;j++){
      const back=group(g,0,j?1.722*j+1.689:1.26,-1.401);
      back.rotation.y=Math.PI;
      for(const x of [-.79,.79])windowAt(back,x,0,0,.643,.994,stonework,0x466167);
    }
  }
  function row({body,left,right,length},rng,type){
    const w=width/2,count=2*length,h=type==='edwardFlats'?7.84:6.13;
    const start=-width/2,end=start+width*length;
    const tone=brick[Math.floor(rng()*brick.length)],walls=[];
    const first=Math.floor(rng()*shops.length);
    const stride=rng()<.5?3:5;
    for(let j=0;j<count;j++){
      const x=start+w*(j+.5),g=group(body,x,0,0);
      const masonryTone=j%2?brick[Math.floor(rng()*brick.length)]:tone;
      const shop=type==='fogArcade'?shops[(first+j*stride)%shops.length]:null;
      const accent=rng(),wall=shop?shop.walls[Number(accent>.5)]:masonryTone;
      walls.push(wall);
      // Open sides, including the gable. Only exposed ends get a wall.
      for(const sign of [-1,1]){
        box(g,wall,0,h/2,sign*1.34,w,h,.12);
        box(g,stonework,0,h,sign*1.39,w,.188,.29);
        box(g,0x8c8173,0,.154,sign*1.39,w,.267,.147);
        const slope=group(g,0,h+.66,sign*.784);
        slope.rotation.x=sign*.673;
        box(slope,slate,0,0,0,w,.137,2.05);
        for(let k=-3;k<=3;k++)box(slope,iron,0,.073,k*.249,w,.022,.038);
      }
      box(g,iron,0,h+1.312,0,w,.152,.173);
      front(g,w,h,type,rng,shop,accent);
      const chimney=group(g,(rng()<.5?1:-1)*1.194,h+1.056,-.31);
      box(chimney,masonryTone,0,0,0,.575,1.71,.526);
      box(chimney,stonework,0,.805,0,.677,.127,.626);
      for(const s of [-1,1]){
        const y=.999+rng()*.126;
        round(chimney,0x974737,s*.144,y,0,.106,.424,.093,10);
        round(chimney,0x6a392a,s*.144,y+.207,0,.124,.088);
        round(chimney,iron,s*.144,y+.254,0,.078,.01);
      }
      if(rng()<.26)gable(g,h,wall);
      else if(rng()<.81){
        const d=group(g,0,h+.634,1.086);
        box(d,slate,0,0,-.256,.926,.879,.677);
        windowAt(d,0,0,.091,.616,.61);
        londonArchitecture.hip(d,0,.423,-.165,1.154,1,.337);
      }
    }
    for(const [side,target] of [[-1,left],[1,right]]){
      const g=group(target,(side<0?start:end)-side*.046,0,0);
      g.rotation.y=side*Math.PI/2;
      const endWall=walls[side<0?0:count-1];
      box(g,endWall,0,h/2,0,2.8,h,.092);
      const shape=new THREE.Shape();
      shape.moveTo(-1.43,0);shape.lineTo(1.43,0);shape.lineTo(0,1.23);shape.closePath();
      mesh(g,new THREE.ExtrudeGeometry(shape,{depth:.087,bevelEnabled:false}),endWall,0,h,-.044);
      for(let y=1.38;y<h-.44;y+=1.71)windowAt(g,0,y,.051,.723,.959);
      for(const s of [-1,1])masonry(g,s*1.29,.041,.19,h-.29,.148);
      londonFinish.bake(target);
    }
    londonFinish.bake(body);
  }
  function register(ids,labels){
    labels.victorianRow='连排街屋';
    for(const [type,title,length] of [['victorianRow','维多利亚联排住宅',1],['edwardFlats','爱德华式公寓',1],['fogArcade','伦敦商业街 · 2格',2]]){
      catalog[type]=title;ids.add(type);
      buildingRows.register(type,length,(parts,rng)=>row(parts,rng,type));
    }
  }
  return {register};
})();
